import { inject, injectable } from "tsyringe";
import { type IEmailParser } from "@/src/application/services/email-parser.service";
import { type IEmailService } from "@/src/application/services/email.service";
import { type ITicketRepository } from "@/src/application/repositories/ticket.repository";
import { type ITicketMessageRepository } from "@/src/application/repositories/ticket.message.repository";
import { type ILogger } from "@/src/application/services/Logger.service";
import { Role } from "@/src/entities/enums/user/UserRole.enum";
import { CreateTicketMessageOptions } from "@/src/entities/models/ticket/ticket.message.model";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";

export interface AppendReplyToTicketInput {
  messageId: string;
}

/**
 * Appends an incoming email reply to an existing ticket's conversation thread.
 * Matches emails to tickets via Gmail thread ID.
 */
@injectable()
export class AppendReplyToTicket {
  constructor(
    @inject(INJECTION_TOKENS.IEmailParser) private readonly parser: IEmailParser,
    @inject(INJECTION_TOKENS.IEmailService) private readonly email: IEmailService,
    @inject(INJECTION_TOKENS.ITicketRepository) private readonly ticketRepo: ITicketRepository,
    @inject(INJECTION_TOKENS.ITicketMessageRepository)
    private readonly messageRepo: ITicketMessageRepository,
    @inject(INJECTION_TOKENS.ILogger) private readonly logger: ILogger,
  ) {}

  /**
   * Executes the use case to append a reply message to an existing ticket.
   * @param input - Contains the Email message ID to process
   * @throws Error if email cannot be fetched, parsed, or no matching ticket found
   */
  async execute(input: AppendReplyToTicketInput): Promise<void> {
    this.logger.info(`[AppendReplyToTicket] Starting execution for messageId: ${input.messageId}`);
    try {
      //  Fetch the raw email message
      const rawMessage = await this.email.get(input.messageId);
      this.logger.info(`Successfully fetched email message: ${input.messageId}`);

      // Parse into domain-safe EmailMessage
      const emailMessage = this.parser.parse(rawMessage);
      this.logger.info(`Successfully parsed email message: ${input.messageId}`);

      // Look up existing ticket by email thread ID
      const tResult = await this.ticketRepo.findByEmailThreadId(emailMessage.threadId);

      if (!tResult.success || !tResult.data) {
        this.logger.error(`No ticket found for Email thread ID`, undefined, {
          threadId: emailMessage.threadId,
          messageId: input.messageId,
        });
        throw new Error(`No ticket found for Email thread ID: ${emailMessage.threadId}`);
      }

      const ticket = tResult.data;
      this.logger.info(`Found existing ticket`, {
        ticketId: ticket.id,
        threadId: emailMessage.threadId,
      });

      // Extract sender information
      const fromHeader = emailMessage.payload.headers.find((h) => h.name.toLowerCase() === "from");

      if (!fromHeader) {
        this.logger.error("Email missing required From header", undefined, {
          messageId: input.messageId,
        });
        throw new Error("Email missing required From header");
      }

      // Determine if this is customer reply or internal message
      const senderEmail = this.extractEmailAddress(fromHeader.value);
      const authorType = this.isStaffEmail(senderEmail, ticket.createdByEmail)
        ? Role.Staff
        : Role.User;

      this.logger.info(`Appending reply to ticket`, {
        ticketId: ticket.id,
        senderEmail,
        authorType,
      });

      // Create new TicketMessage entity
      const ticketMessage: CreateTicketMessageOptions = {
        ticketId: ticket.id,
        authorType,
        content: this.extractTextContent(emailMessage),
        authorEmail: senderEmail,
        internalOnly: false,
      };

      // Persist the message
      const mResult = await this.messageRepo.create(ticketMessage);
      if (!mResult.success || !mResult.data) {
        this.logger.error(`Failed to create ticket message`, undefined, {
          messageId: input.messageId,
          ticketId: ticket.id,
          error: mResult.error,
        });
        throw new Error(`Failed to create ticket message: ${mResult.error}`);
      }

      this.logger.info(`Successfully appended reply to ticket`, {
        ticketId: ticket.id,
        messageId: mResult.data.id,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logger.error(`Failed to append reply to ticket`, error as Error, {
        messageId: input.messageId,
      });
      throw new Error(
        `Failed to append reply to ticket for message ${input.messageId}: ${errorMessage}`,
      );
    }
  }

  /**
   * Determines if sender is the original customer or internal staff.
   */
  private isStaffEmail(senderEmail: string, createdByEmail: string): boolean {
    return (
      senderEmail.toLowerCase() !== createdByEmail.toLowerCase() &&
      senderEmail.endsWith("@stiegleredtech.org")
    );
  }

  /**
   * Extracts email address from a From/To header value.
   * Handles formats like "John Doe <john@example.com>" or "john@example.com"
   */
  private extractEmailAddress(headerValue: string): string {
    const emailMatch = headerValue.match(/<([^>]+)>/);
    if (emailMatch) {
      return emailMatch[1];
    }

    const trimmed = headerValue.trim();
    return trimmed.includes("@") ? trimmed : "";
  }

  /**
   * Extracts display name from a From header value.
   * Returns name portion from "John Doe <john@example.com>" or email if no name.
   */
  private extractDisplayName(headerValue: string): string {
    const nameMatch = headerValue.match(/^([^<]+)</);
    if (nameMatch) {
      return nameMatch[1].trim().replace(/^["']|["']$/g, "");
    }

    return this.extractEmailAddress(headerValue);
  }

  /**
   * Extracts plain text content from email message payload.
   * Prefers text/plain parts, falls back to decoded text/html.
   */
  private extractTextContent(emailMessage: any): string {
    // Check main payload first
    if (emailMessage.payload.mimeType === "text/plain" && emailMessage.payload.body.data) {
      return this.decodeBase64(emailMessage.payload.body.data);
    }

    // Check parts for text/plain
    if (emailMessage.payload.parts) {
      for (const part of emailMessage.payload.parts) {
        if (part.mimeType === "text/plain" && part.body.data) {
          return this.decodeBase64(part.body.data);
        }
      }

      // Fallback to text/html if no plain text
      for (const part of emailMessage.payload.parts) {
        if (part.mimeType === "text/html" && part.body.data) {
          return this.stripHtml(this.decodeBase64(part.body.data));
        }
      }
    }

    return emailMessage.snippet || "No content available";
  }

  /**
   * Decodes Gmail's base64url-encoded message content.
   */
  private decodeBase64(data: string): string {
    try {
      const base64 = data.replace(/-/g, "+").replace(/_/g, "/");
      return Buffer.from(base64, "base64").toString("utf8");
    } catch (error) {
      return "Error decoding message content";
    }
  }

  /**
   * Basic HTML tag removal for text/html content.
   */
  private stripHtml(html: string): string {
    return html
      .replace(/<[^>]*>/g, "")
      .replace(/&[^;]+;/g, " ")
      .trim();
  }
}
