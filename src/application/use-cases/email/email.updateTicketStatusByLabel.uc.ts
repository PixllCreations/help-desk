import { inject, injectable } from "tsyringe";
import { type IEmailService } from "@/src/application/services/email.service";
import { type ITicketRepository } from "@/src/application/repositories/ticket.repository";
import { type ILogger } from "@/src/application/services/Logger.service";
import { TicketStatus } from "@/src/entities/models/ticket/ticket.model";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import { gmail_v1 } from "googleapis";

export interface UpdateTicketStatusFromLabelInput {
  messageId: string;
}

/**
 * Maps TicketStatus values to label names for dynamic label management
 */
const getTicketStatusLabels = (): Record<TicketStatus, string> => ({
  [TicketStatus.Open]: "Support/Open",
  [TicketStatus.Resolved]: "Support/Resolved", 
  [TicketStatus.Escalated]: "Support/Escalated",
});

/**
 * Checks if a label name corresponds to a valid TicketStatus
 */
const getLabelToStatusMap = (): Record<string, TicketStatus> => {
  const statusLabels = getTicketStatusLabels();
  const labelToStatus: Record<string, TicketStatus> = {};
  
  Object.entries(statusLabels).forEach(([status, labelName]) => {
    labelToStatus[labelName] = status as TicketStatus;
  });
  
  return labelToStatus;
};

/**
 * Updates ticket status based on Email label changes.
 * Triggered when labels are applied/removed via Email interface.
 */
@injectable()
export class UpdateTicketStatusFromLabel {
  constructor(
    @inject(INJECTION_TOKENS.IEmailService) private readonly email: IEmailService,
    @inject(INJECTION_TOKENS.ITicketRepository) private readonly ticketRepo: ITicketRepository,
    @inject(INJECTION_TOKENS.ILogger) private readonly logger: ILogger,
  ) {}

  /**
   * Executes ticket status update based on Email message labels.
   * @param input - Contains Email message ID to process
   * @throws Error if message not found or ticket lookup fails
   */
  async execute(input: UpdateTicketStatusFromLabelInput): Promise<void> {
    this.logger.info(`[UpdateTicketStatusFromLabel] Starting execution for messageId: ${input.messageId}`);
    try {
      // Fetch the Email message with labels
      const message = await this.email.get(input.messageId);
      this.logger.info(`Successfully fetched email message: ${input.messageId}`);

      // Get label names from label IDs
      const labelNames = await this.getLabelNames(message.labelIds);
      this.logger.info(`Message labels:`, { messageId: input.messageId, labels: labelNames });

      // Extract relevant status from labels
      const relevantAction = await this.extractStatusAction(labelNames);

      if (!relevantAction) {
        this.logger.info(`No relevant status labels found for message: ${input.messageId}`);
        return;
      }

      this.logger.info(`Found relevant status action`, { messageId: input.messageId, action: relevantAction });

      // Look up ticket by Email thread ID
      const tResult = await this.ticketRepo.findByEmailThreadId(message.threadId);

      if (!tResult.success || !tResult.data) {
        this.logger.error(`No ticket found for Email thread ID`, undefined, { 
          threadId: message.threadId, 
          messageId: input.messageId 
        });
        throw new Error(`No ticket found for Email thread ID: ${message.threadId}`);
      }

      const ticket = tResult.data;
      this.logger.info(`Found existing ticket`, { ticketId: ticket.id, currentStatus: ticket.status });

      // Only update if status actually changed
      if (ticket.status.toLowerCase() === relevantAction.toLowerCase()) {
        this.logger.info(`Ticket status already matches target status`, { 
          ticketId: ticket.id, 
          currentStatus: ticket.status 
        });
        return;
      }

      this.logger.info(`Updating ticket status`, { 
        ticketId: ticket.id, 
        fromStatus: ticket.status, 
        toStatus: relevantAction 
      });

      // Persist changes
      const updateResult = await this.ticketRepo.update(ticket.id, { status: relevantAction });
      if (!updateResult.success) {
        this.logger.error(`Failed to update ticket status`, undefined, { 
          ticketId: ticket.id, 
          error: updateResult.error 
        });
        throw new Error(`Failed to update ticket status: ${updateResult.error}`);
      }

      // Ensure exclusive status labels in Gmail (remove other status labels from all messages in thread)
      await this.enforceExclusiveStatusLabels(message.threadId, relevantAction);
      
      this.logger.info(`Successfully updated ticket status`, { 
        ticketId: ticket.id, 
        newStatus: relevantAction 
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logger.error(`Failed to update ticket status from label`, error as Error, { messageId: input.messageId });
      throw new Error(
        `Failed to update ticket status from label for message ${input.messageId}: ${errorMessage}`,
      );
    }
  }

  /**
   * Converts label IDs to label names by fetching from Gmail API
   */
  private async getLabelNames(labelIds: string[]): Promise<string[]> {
    if (!this.email.listLabels) {
      return [];
    }

    try {
      const allLabels = await this.email.listLabels();
      const labelNames = labelIds
        .map(id => allLabels.find(label => label.id === id)?.name)
        .filter(Boolean) as string[];
      
      return labelNames;
    } catch (error) {
      this.logger.error(`Failed to get label names`, error as Error, { labelIds });
      return [];
    }
  }

  /**
   * Ensures all TicketStatus labels exist in Gmail
   */
  async ensureLabelsExist(): Promise<void> {
    if (!this.email.createLabel || !this.email.getLabelByName) {
      this.logger.warn('Gmail label management not available');
      return;
    }

    const statusLabels = getTicketStatusLabels();
    
    for (const [status, labelName] of Object.entries(statusLabels)) {
      try {
        const existingLabel = await this.email.getLabelByName(labelName);
        
        if (!existingLabel) {
          this.logger.info(`Creating missing label: ${labelName}`);
          await this.email.createLabel(labelName);
          this.logger.info(`Successfully created label: ${labelName}`);
        } else {
          this.logger.info(`Label already exists: ${labelName}`);
        }
      } catch (error) {
        this.logger.error(`Failed to ensure label exists: ${labelName}`, error as Error);
      }
    }
  }

  /**
   * Extracts the relevant status action from Email label names.
   * Returns the first matching action found, or null if none match.
   */
  private async extractStatusAction(labelNames: string[]): Promise<TicketStatus | null> {
    const labelToStatus = getLabelToStatusMap();
    
    for (const labelName of labelNames) {
      if (labelToStatus[labelName]) {
        return labelToStatus[labelName];
      }
    }

    return null;
  }

  /**
   * Ensures only one status label exists on all messages in a Gmail thread.
   * Removes other status labels to maintain exclusivity.
   */
  private async enforceExclusiveStatusLabels(threadId: string, keepStatus: TicketStatus): Promise<void> {
    try {
      if (!this.email.getThreadByMessageId || !this.email.getLabelByName) {
        this.logger.warn('Gmail thread/label APIs not available, skipping exclusive label enforcement');
        return;
      }

      // Get all messages in the thread
      const thread = await this.email.getThreadByMessageId(threadId);
      if (!thread.messages || thread.messages.length === 0) {
        this.logger.warn(`No messages found in thread ${threadId}`);
        return;
      }

      // Get all status label IDs
      const statusLabels = getTicketStatusLabels();
      const statusLabelIds: string[] = [];
      
      for (const [status, labelName] of Object.entries(statusLabels)) {
        try {
          const label = await this.email.getLabelByName(labelName);
          if (label?.id) {
            statusLabelIds.push(label.id);
          }
        } catch (error) {
          this.logger.debug(`Could not find label ${labelName}`, error as Error);
        }
      }

      // Get the label ID for the status we want to keep
      const keepLabelName = statusLabels[keepStatus];
      const keepLabel = await this.email.getLabelByName(keepLabelName);
      const keepLabelId = keepLabel?.id;

      if (!keepLabelId) {
        this.logger.warn(`Could not find label ID for status ${keepStatus} (${keepLabelName})`);
        return;
      }

      // Process each message in the thread
      for (const message of thread.messages) {
        if (!message.id) continue;

        try {
          // Remove all status labels
          for (const labelId of statusLabelIds) {
            try {
              await this.email.removeLabel(message.id, labelId);
            } catch (error) {
              // Ignore errors when removing labels that might not be present
              this.logger.debug(`Could not remove label ${labelId} from message ${message.id}`, error as Error);
            }
          }

          // Add back only the desired status label
          await this.email.addLabel(message.id, keepLabelId);
          this.logger.info(`Enforced exclusive status label ${keepStatus} on message ${message.id}`);
        } catch (error) {
          this.logger.error(`Failed to enforce exclusive labels on message ${message.id}`, error as Error);
        }
      }

      this.logger.info(`Successfully enforced exclusive status label ${keepStatus} on thread ${threadId}`);
    } catch (error) {
      this.logger.error(`Failed to enforce exclusive status labels on thread ${threadId}`, error as Error);
      // Don't throw here - this is a nice-to-have feature, not critical
    }
  }
}
