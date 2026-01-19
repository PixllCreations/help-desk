import { inject, injectable } from "tsyringe";
import { type IEmailService } from "@/src/application/services/email.service";
import { type ITicketRepository } from "@/src/application/repositories/ticket.repository";
import { type ILogger } from "@/src/application/services/Logger.service";
import { TicketStatus } from "@/src/entities/models/ticket/ticket.model";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";

export interface SyncTicketStatusToGmailInput {
  ticketId: string;
  newStatus: TicketStatus;
  previousStatus?: TicketStatus;
}

/**
 * Maps TicketStatus values to Gmail label names
 */
const getTicketStatusLabels = (): Record<TicketStatus, string> => ({
  [TicketStatus.Open]: "Support/Open",
  [TicketStatus.Resolved]: "Support/Resolved", 
  [TicketStatus.Escalated]: "Support/Escalated",
});

/**
 * Synchronizes ticket status changes from dashboard to Gmail labels.
 * Ensures only one status label is applied at a time (exclusive status labels).
 */
@injectable()
export class SyncTicketStatusToGmail {
  constructor(
    @inject(INJECTION_TOKENS.IEmailService) private readonly email: IEmailService,
    @inject(INJECTION_TOKENS.ITicketRepository) private readonly ticketRepo: ITicketRepository,
    @inject(INJECTION_TOKENS.ILogger) private readonly logger: ILogger,
  ) {}

  /**
   * Executes the sync from dashboard ticket status to Gmail labels.
   * Removes old status labels and applies the new one.
   */
  async execute(input: SyncTicketStatusToGmailInput): Promise<void> {
    this.logger.info(`[SyncTicketStatusToGmail] Starting execution for ticketId: ${input.ticketId}`);
    
    try {
      // 1. Get the ticket to find the Gmail thread ID
      const ticketResult = await this.ticketRepo.findById(input.ticketId);
      if (!ticketResult.success || !ticketResult.data) {
        this.logger.error(`Ticket not found: ${input.ticketId}`);
        throw new Error(`Ticket not found: ${input.ticketId}`);
      }

      const ticket = ticketResult.data;
      if (!ticket.emailThreadId) {
        this.logger.info(`Ticket ${input.ticketId} has no email thread ID, skipping Gmail sync`);
        return;
      }

      this.logger.info(`Found ticket with email thread ID: ${ticket.emailThreadId}`);

      // 2. Get all messages in the Gmail thread
      const messageIds = await this.getThreadMessageIds(ticket.emailThreadId);
      if (messageIds.length === 0) {
        this.logger.warn(`No messages found for thread ${ticket.emailThreadId}`);
        return;
      }

      this.logger.info(`Found ${messageIds.length} messages in thread to update`);

      // 3. Ensure status labels exist
      await this.ensureStatusLabelsExist();

      // 4. Get label IDs for status labels
      const statusLabels = getTicketStatusLabels();
      const labelMap = await this.getStatusLabelIds();

      // 5. Update labels on all messages in the thread
      for (const messageId of messageIds) {
        await this.updateMessageStatusLabels(messageId, input.newStatus, input.previousStatus, labelMap);
      }

      this.logger.info(`Successfully synced status ${input.newStatus} to Gmail for ticket ${input.ticketId}`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logger.error(`Failed to sync ticket status to Gmail`, error as Error, { 
        ticketId: input.ticketId,
        newStatus: input.newStatus 
      });
      throw new Error(`Failed to sync ticket status to Gmail for ticket ${input.ticketId}: ${errorMessage}`);
    }
  }

  /**
   * Gets all message IDs in a Gmail thread
   */
  private async getThreadMessageIds(threadId: string): Promise<string[]> {
    try {
      // First, try to get messages by listing with thread ID
      const messages = await this.email.list(`has:support-inbox thread:${threadId}`);
      if (messages.length > 0) {
        return messages.map(m => m.id);
      }

      // Fallback: If we have getThreadByMessageId, try to use any message ID to get the thread
      // This is a simplified approach - in production you might store message IDs with tickets
      this.logger.warn(`Could not find messages for thread ${threadId} using list, trying fallback`);
      return [];
    } catch (error) {
      this.logger.error(`Failed to get thread message IDs for ${threadId}`, error as Error);
      return [];
    }
  }

  /**
   * Updates status labels on a single message, ensuring exclusivity
   */
  private async updateMessageStatusLabels(
    messageId: string, 
    newStatus: TicketStatus, 
    previousStatus: TicketStatus | undefined,
    labelMap: Record<TicketStatus, string>
  ): Promise<void> {
    try {
      // Remove old status labels (all of them to ensure exclusivity)
      const allStatusLabelIds = Object.values(labelMap);
      for (const labelId of allStatusLabelIds) {
        try {
          await this.email.removeLabel(messageId, labelId);
        } catch (error) {
          // Ignore errors when removing labels that might not be present
          this.logger.debug(`Could not remove label ${labelId} from message ${messageId}`, error as Error);
        }
      }

      // Add the new status label
      const newStatusLabelId = labelMap[newStatus];
      if (newStatusLabelId) {
        await this.email.addLabel(messageId, newStatusLabelId);
        this.logger.info(`Added ${newStatus} label to message ${messageId}`);
      }
    } catch (error) {
      this.logger.error(`Failed to update labels on message ${messageId}`, error as Error);
      throw error;
    }
  }

  /**
   * Ensures all status labels exist in Gmail
   */
  private async ensureStatusLabelsExist(): Promise<void> {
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
        }
      } catch (error) {
        this.logger.error(`Failed to ensure label exists: ${labelName}`, error as Error);
      }
    }
  }

  /**
   * Gets the label IDs for all status labels
   */
  private async getStatusLabelIds(): Promise<Record<TicketStatus, string>> {
    const statusLabels = getTicketStatusLabels();
    const labelMap: Record<TicketStatus, string> = {} as Record<TicketStatus, string>;

    if (!this.email.getLabelByName) {
      this.logger.warn('Gmail label lookup not available');
      return labelMap;
    }

    for (const [status, labelName] of Object.entries(statusLabels)) {
      try {
        const label = await this.email.getLabelByName(labelName);
        if (label?.id) {
          labelMap[status as TicketStatus] = label.id;
        }
      } catch (error) {
        this.logger.error(`Failed to get label ID for ${labelName}`, error as Error);
      }
    }

    return labelMap;
  }
}