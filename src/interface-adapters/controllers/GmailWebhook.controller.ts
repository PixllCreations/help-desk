import { inject, injectable } from "tsyringe";
import { type IEmailService } from "@/src/application/services/email.service";
import { type IEmailParser } from "@/src/application/services/email-parser.service";
import { type ITicketRepository } from "@/src/application/repositories/ticket.repository";
import { CreateTicketFromEmail } from "@/src/application/use-cases/email/email.create.uc";
import { AppendReplyToTicket } from "@/src/application/use-cases/email/email.appendReplyToTicket.uc";
import { UpdateTicketStatusFromLabel } from "@/src/application/use-cases/email/email.updateTicketStatusByLabel.uc";
import { EmailMessage } from "@/src/entities/schemas/email/email.schema";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import { NextRequest, NextResponse } from "next/server";
import { BaseController } from "./Base.controller";
import { ILogger } from "@/src/application/services/Logger.service";
import { gmail_v1 } from "googleapis";

interface PubSubMessage {
  data: string; // base64-encoded JSON
  messageId: string;
  publishTime: string;
}

interface PubSubPayload {
  message: PubSubMessage;
  subscription: string;
}

interface GmailNotification {
  emailAddress: string;
  historyId: string;
}

/**
 * Handles Gmail Pub/Sub webhook notifications and routes to appropriate use cases.
 * Entry point for Gmail message updates and label changes.
 */
@injectable()
export class GmailWebhookController extends BaseController {
  constructor(
    @inject(INJECTION_TOKENS.IEmailService) private readonly email: IEmailService,
    @inject(INJECTION_TOKENS.IEmailParser) private readonly parser: IEmailParser,
    @inject(INJECTION_TOKENS.ITicketRepository) private readonly ticketRepo: ITicketRepository,
    @inject(INJECTION_TOKENS.CreateTicketFromEmail)
    private readonly createTicket: CreateTicketFromEmail,
    @inject(INJECTION_TOKENS.AppendReplyToTicket) private readonly appendReply: AppendReplyToTicket,
    @inject(INJECTION_TOKENS.UpdateTicketStatusFromLabel)
    private readonly updateFromLabel: UpdateTicketStatusFromLabel,
  ) {
    super();
  }

  /**
   * Handles Gmail Pub/Sub push notifications.
   * Always returns 200 OK to satisfy Pub/Sub requirements.
   */
  async handlePubSub(req: any, logger: ILogger): Promise<NextResponse> {
    try {
      logger.info(`Raw Pub/Sub payload: ${JSON.stringify(req, null, 2)}`);

      const payload = this.decodePubSubPayload(req);
      if (!payload) {
        console.warn("Decoded Pub/Sub payload was null");
        return NextResponse.json({ status: "ignored" }, { status: 200 });
      }

      logger.info(`Decoded Pub/Sub payload: ${JSON.stringify(payload, null, 2)}`);

      // 1. Ensure all TicketStatus labels exist in Gmail before processing webhooks
      await this.updateFromLabel.ensureLabelsExist();
      logger.info("Ensured all TicketStatus labels exist in Gmail");

      // 2. Get recent messages from Gmail API using historyId
      const messageIds = await this.getRecentMessageIds(payload.historyId);
      logger.info(`Found ${messageIds.length} messages to process`, { messageIds });

      // 3. Process each message
      for (const messageId of messageIds) {
        logger.info(`Processing message: ${messageId}`);
        await this.processMessage(messageId, logger);
        logger.info(`Completed processing message: ${messageId}`);
      }

      return NextResponse.json({ status: "processed" }, { status: 200 });
    } catch (error) {
      console.error("Gmail webhook processing failed:", error);
      // Always return 200 to prevent Pub/Sub retries
      return NextResponse.json(
        { status: "error", error: "Internal processing failed" },
        { status: 200 },
      );
    }
  }

  /**
   * Decodes base64 Pub/Sub message to extract Gmail notification data.
   */
  private decodePubSubPayload(body: any): GmailNotification | null {
    try {
      const pubSubPayload = body as PubSubPayload;

      if (!pubSubPayload.message?.data) {
        return null;
      }

      const decodedData = Buffer.from(pubSubPayload.message.data, "base64").toString("utf8");
      return JSON.parse(decodedData) as GmailNotification;
    } catch (error) {
      console.error("Failed to decode Pub/Sub payload:", error);
      return null;
    }
  }

  /**
   * Gets recent message IDs using Gmail history API.
   * Uses proper history API to get only changed messages since the given historyId.
   */
  private async getRecentMessageIds(historyId: string): Promise<string[]> {
    try {
      console.log(`Getting recent messages for historyId: ${historyId}`);

      if (!this.email.getHistory) {
        console.log("History API not available, falling back to unread messages");
        // Fallback to listing recent unread messages if history API not available
        const messages = await this.email.list("is:unread");
        console.log(`Found ${messages.length} unread messages via fallback`);
        return messages.map((m) => m.id);
      }

      const history = await this.email.getHistory(historyId);
      console.log(`Retrieved ${history.length} history entries`);

      const messageIds = new Set<string>();

      // If no history entries, fall back to checking recent messages with support labels
      if (history.length === 0) {
        console.log(
          `No history entries found for historyId ${historyId}, falling back to recent support messages`,
        );
        try {
          // Look for messages with support labels that might have been recently modified
          // Try different approaches to find support messages
          let supportMessages = [];
          try {
            supportMessages = await this.email.list(
              "label:Support/Open OR label:Support/Resolved OR label:Support/Escalated",
            );
          } catch (queryError) {
            console.log("Failed with slash syntax, trying without spaces");
            supportMessages = await this.email.list("has:Support");
          }
          console.log(`Found ${supportMessages.length} messages with support labels as fallback`);

          // Take the most recent 5 messages to avoid processing too many
          const recentMessages = supportMessages.slice(0, 5);
          return recentMessages.map((m) => m.id);
        } catch (fallbackError) {
          console.log("Fallback to support messages failed, trying unread messages");
          const unreadMessages = await this.email.list("is:unread");
          console.log(`Found ${unreadMessages.length} unread messages as secondary fallback`);
          return unreadMessages.slice(0, 5).map((m) => m.id);
        }
      }

      // Extract unique message IDs from history entries
      history.forEach((entry, index) => {
        console.log(`Processing history entry ${index}:`, {
          messages: entry.messages?.length || 0,
          messagesAdded: entry.messagesAdded?.length || 0,
          messagesDeleted: entry.messagesDeleted?.length || 0,
          labelsAdded: entry.labelsAdded?.length || 0,
          labelsRemoved: entry.labelsRemoved?.length || 0,
        });

        // Log the full entry structure to understand what we're getting
        console.log(`Full history entry ${index}:`, JSON.stringify(entry, null, 2));

        // Gmail history entries can contain messagesAdded, messagesDeleted, labelsAdded, labelsRemoved
        // But also can contain a direct 'messages' array for basic history changes
        if (entry.messages) {
          entry.messages.forEach((msg: any) => {
            if (msg.id) {
              console.log(`Adding message from messages array: ${msg.id}`);
              messageIds.add(msg.id);
            }
          });
        }
        if (entry.messagesAdded) {
          entry.messagesAdded.forEach((msg: any) => {
            if (msg.message?.id) {
              console.log(`Adding message from messagesAdded: ${msg.message.id}`);
              messageIds.add(msg.message.id);
            }
          });
        }
        if (entry.messagesDeleted) {
          entry.messagesDeleted.forEach((msg: any) => {
            if (msg.message?.id) {
              console.log(`Found deleted message: ${msg.message.id}`);
              // Don't add deleted messages to processing queue
            }
          });
        }
        if (entry.labelsAdded) {
          entry.labelsAdded.forEach((msg: any) => {
            if (msg.message?.id) {
              console.log(`Adding message from labelsAdded: ${msg.message.id}`);
              messageIds.add(msg.message.id);
            }
          });
        }
        if (entry.labelsRemoved) {
          entry.labelsRemoved.forEach((msg: any) => {
            if (msg.message?.id) {
              console.log(`Adding message from labelsRemoved: ${msg.message.id}`);
              messageIds.add(msg.message.id);
            }
          });
        }
      });

      const finalMessageIds = Array.from(messageIds);
      console.log(`Final message IDs to process: ${finalMessageIds.length}`, finalMessageIds);
      return finalMessageIds;
    } catch (error) {
      console.error("Failed to get recent messages:", error);
      // Fallback to recent unread messages
      try {
        console.log("Using fallback: listing unread messages");
        const messages = await this.email.list("is:unread");
        console.log(`Fallback found ${messages.length} unread messages`);
        return messages.map((m) => m.id);
      } catch (fallbackError) {
        console.error("Fallback message listing also failed:", fallbackError);
        return [];
      }
    }
  }

  /**
   * Processes a single Gmail message and routes to appropriate use case.
   */
  private async processMessage(messageId: string, logger: ILogger): Promise<void> {
    try {
      // 1. Fetch full message
      const rawMessage = await this.email.get(messageId);
      const emailMessage = this.parser.parse(rawMessage);

      // 2. Always try to process labels first for existing tickets
      logger.info(`Checking for label updates on messageId: ${messageId}`);
      try {
        await this.updateFromLabel.execute({ messageId });
        logger.info(`Label processing completed for messageId: ${messageId}`);
      } catch (error) {
        logger.info(
          `Label processing failed or not applicable for messageId: ${messageId} ${error}`,
        );
        // Continue to regular message processing if label processing fails
      }

      logger.info(`Processing messageId: ${messageId}`);

      // Use Gmail threads API to get the complete thread for this message
      let gmailThreadId: string;
      try {
        if (this.email.getThreadByMessageId) {
          logger.info(`=== FETCHING COMPLETE THREAD FOR MESSAGE ${messageId} ===`);
          const gmailThread = await this.email.getThreadByMessageId(messageId);
          gmailThreadId = gmailThread.id!;

          logger.info(`=== COMPLETE GMAIL THREAD RESPONSE ===`);
          logger.info(`Thread ID: ${gmailThread.id}`);
          logger.info(`Snippet: ${gmailThread.snippet}`);
          logger.info(`History ID: ${gmailThread.historyId}`);
          logger.info(`Number of messages in thread: ${gmailThread.messages?.length || 0}`);

          if (gmailThread.messages) {
            gmailThread.messages.forEach((msg: gmail_v1.Schema$Message, index: number) => {
              logger.info(`Message ${index + 1}:`, {
                id: msg.id,
                threadId: msg.threadId,
                snippet: msg.snippet,
                internalDate: msg.internalDate,
                labelIds: msg.labelIds,
              });
            });
          }
          logger.info(`=== END GMAIL THREAD RESPONSE ===`);
        } else {
          // Fallback to the message's threadId if threads API not available
          gmailThreadId = emailMessage.threadId;
          logger.info(`Threads API not available, using message threadId: ${gmailThreadId}`);
        }
      } catch (error) {
        logger.error(`Failed to get thread for message ${messageId}`, error as Error);
        // Fallback to the message's threadId
        gmailThreadId = emailMessage.threadId;
        logger.info(`Falling back to message threadId: ${gmailThreadId}`);
      }

      // 3. Check if thread exists in our system using the Gmail thread ID
      const existingTicketResult = await this.ticketRepo.findByEmailThreadId(gmailThreadId);
      logger.info(
        `Ticket exists? ${
          existingTicketResult.success && !!existingTicketResult.data
        } "Thread ID: ${gmailThreadId}" `,
      );

      if (existingTicketResult.success && existingTicketResult.data) {
        logger.info("Existing conversation - append reply", {
          ticketId: existingTicketResult.data.id,
        });
        // Existing conversation - append reply
        await this.appendReply.execute({ messageId });
      } else {
        logger.info("New conversation - create ticket");
        // New conversation - create ticket
        await this.createTicket.execute({
          messageId,
          threadId: gmailThreadId,
        });
      }
      logger.info("Message processed successfully");
    } catch (error) {
      console.error(`Failed to process message ${messageId}:`, error);
      // Continue processing other messages
    }
  }

  /**
   * Determines if this notification is primarily about label changes.
   * Checks if the message has any support-related labels by looking up label names.
   */
  private async shouldProcessLabels(emailMessage: EmailMessage): Promise<boolean> {
    try {
      if (!this.email.listLabels) {
        console.log("listLabels API not available, assuming label processing needed");
        return true;
      }

      // Get all Gmail labels to map IDs to names
      const allLabels = await this.email.listLabels();
      const labelIdToName = new Map();
      allLabels.forEach((label) => {
        if (label.id && label.name) {
          labelIdToName.set(label.id, label.name);
        }
      });

      // Check if any of the message's labels are support labels
      const supportLabelNames = emailMessage.labelIds
        .map((labelId) => labelIdToName.get(labelId))
        .filter((labelName) => labelName && labelName.startsWith("Support/"));

      console.log(`Message ${emailMessage.id} has support labels:`, supportLabelNames);

      // Always process if we find support labels
      return supportLabelNames.length > 0;
    } catch (error) {
      console.error("Error checking for support labels:", error);
      // If we can't determine, err on the side of processing
      return true;
    }
  }
}
