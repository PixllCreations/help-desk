import { inject, injectable } from "tsyringe";
import { type IEmailParser } from "@/src/application/services/email-parser.service";
import { type IEmailService } from "@/src/application/services/email.service";
import { type ITicketRepository } from "@/src/application/repositories/ticket.repository";
import { type ITicketMessageRepository } from "@/src/application/repositories/ticket.message.repository";
import { type ILogger } from "@/src/application/services/Logger.service";
import { CreateTicketOptions, TicketPriority } from "@/src/entities/models/ticket";
import { CreateTicketMessageOptions } from "@/src/entities/models/ticket/ticket.message.model";
import { TicketStatus } from "@/src/entities/enums/ticket/TicketStatus.enum";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import { Role } from "@/src/entities/enums";

export interface CreateTicketFromEmailInput {
  messageId: string;
  threadId?: string; // Optional Gmail thread ID to use instead of message's threadId
}

/**
 * Creates a new support ticket from an inbound email message.
 * Handles the complete flow: fetch email → parse → create entities → persist.
 */
@injectable()
export class CreateTicketFromEmail {
  constructor(
    @inject(INJECTION_TOKENS.IEmailParser) private readonly parser: IEmailParser,
    @inject(INJECTION_TOKENS.IEmailService) private readonly email: IEmailService,
    @inject(INJECTION_TOKENS.ITicketRepository) private readonly ticketRepo: ITicketRepository,
    @inject(INJECTION_TOKENS.ITicketMessageRepository)
    private readonly messageRepo: ITicketMessageRepository,
    @inject(INJECTION_TOKENS.ILogger) private readonly logger: ILogger,
  ) {}

  /**
   * Executes the use case to create a ticket from an email message.
   * @param input - Contains the Gmail message ID to process
   * @throws Error if email cannot be fetched, parsed, or persisted
   */
  async execute(input: CreateTicketFromEmailInput): Promise<void> {
    this.logger.info(`[CreateTicketFromEmail] Starting execution for messageId: ${input.messageId}`);
    try {
      // Fetch the raw email message
      const rawMessage = await this.email.get(input.messageId);
      this.logger.info(`Successfully fetched email message: ${input.messageId}`);

      // Parse into domain-safe EmailMessage
      const emailMessage = this.parser.parse(rawMessage);
      this.logger.info(`Successfully parsed email message: ${input.messageId}`);

      // Extract email metadata for ticket creation
      const fromHeader = emailMessage.payload.headers.find((h) => h.name.toLowerCase() === "from");
      const subjectHeader = emailMessage.payload.headers.find((h) => h.name.toLowerCase() === "subject");

      if (!fromHeader) {
        this.logger.error("Email missing required From header", undefined, { messageId: input.messageId });
        throw new Error("Email missing required From header");
      }

      const ticketOptions: CreateTicketOptions = {
        subject: subjectHeader?.value || "No Subject",
        createdByEmail: this.extractEmailAddress(fromHeader.value),
        description: this.extractTextContent(emailMessage),
        status: TicketStatus.Open,
        priority: TicketPriority.Medium, // Default Priority
        emailThreadId: input.threadId || emailMessage.threadId, // Use provided threadId or fallback to message's threadId
      };

      this.logger.info(`Creating ticket with options`, { 
        subject: ticketOptions.subject,
        createdByEmail: ticketOptions.createdByEmail,
        emailThreadId: ticketOptions.emailThreadId
      });

      // Create new Ticket entity
      const tResult = await this.ticketRepo.create(ticketOptions);
      if (!tResult.success || !tResult.data) {
        this.logger.error(`Failed to create ticket from email`, undefined, { 
          messageId: input.messageId, 
          error: tResult.error 
        });
        throw new Error(`Failed to create ticket from email ${input.messageId}: ${tResult.error}`);
      }
      const ticket = tResult.data;
      this.logger.info(`Successfully created ticket`, { ticketId: ticket.id, messageId: input.messageId });

      // Create initial TicketMessage entity
      const messageOptions: CreateTicketMessageOptions = {
        ticketId: ticket.id,
        authorType: Role.User,
        content: this.extractTextContent(emailMessage),
        authorEmail: this.extractEmailAddress(fromHeader.value),
        internalOnly: false,
      };

      this.logger.info(`Creating ticket message`, { 
        ticketId: messageOptions.ticketId,
        authorEmail: messageOptions.authorEmail
      });

      const mResult = await this.messageRepo.create(messageOptions);
      if (!mResult.success || !mResult.data) {
        this.logger.error(`Failed to create ticket message from email`, undefined, { 
          messageId: input.messageId, 
          ticketId: ticket.id,
          error: mResult.error 
        });
        throw new Error(`Failed to create ticket message from email ${input.messageId}: ${mResult.error}`);
      }

      this.logger.info(`Successfully created ticket message`, { 
        messageId: mResult.data.id, 
        ticketId: ticket.id 
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logger.error(`Failed to create ticket from email`, error as Error, { messageId: input.messageId });
      throw new Error(`Failed to create ticket from email ${input.messageId}: ${errorMessage}`);
    }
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

    // Fallback: assume the entire value is an email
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
      return nameMatch[1].trim().replace(/^["']|["']$/g, ""); // Remove quotes
    }

    // Fallback to email address
    return this.extractEmailAddress(headerValue);
  }

  /**
   * Extracts plain text content from email message payload.
   * Prefers text/plain parts, falls back to decoded text/html.
   * Parses threaded conversations to extract only the latest message.
   */
  private extractTextContent(emailMessage: any): string {
    let rawContent = "";

    // Check main payload first
    if (emailMessage.payload.mimeType === "text/plain" && emailMessage.payload.body.data) {
      rawContent = this.decodeBase64(emailMessage.payload.body.data);
    }

    // Check parts for text/plain
    if (!rawContent && emailMessage.payload.parts) {
      for (const part of emailMessage.payload.parts) {
        if (part.mimeType === "text/plain" && part.body.data) {
          rawContent = this.decodeBase64(part.body.data);
          break;
        }
      }

      // Fallback to text/html if no plain text
      if (!rawContent) {
        for (const part of emailMessage.payload.parts) {
          if (part.mimeType === "text/html" && part.body.data) {
            rawContent = this.stripHtml(this.decodeBase64(part.body.data));
            break;
          }
        }
      }
    }

    // Ultimate fallback to snippet
    if (!rawContent) {
      return emailMessage.snippet || "No content available";
    }

    // Parse threaded conversation to extract only the latest message
    return this.extractLatestMessageFromThread(rawContent);
  }

  /**
   * Extracts the latest (top-most) message from a threaded email conversation.
   * Email threads contain quoted previous messages separated by "On [date] ... wrote:" patterns.
   */
  private extractLatestMessageFromThread(content: string): string {
    // Split on common email thread separators
    const threadSeparators = [
      /\n\s*On\s+.+?wrote:\s*\n/i,
      /\n\s*From:\s+.+?\n/i,
      /\n\s*-+\s*Original Message\s*-+/i,
      /\n\s*>{1,}\s*.+/m, // Lines starting with > (quoted text)
    ];

    let latestMessage = content.trim();

    // Try each separator pattern to find where the thread history starts
    for (const separator of threadSeparators) {
      const match = latestMessage.match(separator);
      if (match && match.index !== undefined) {
        // Extract content before the thread history
        const beforeThread = latestMessage.substring(0, match.index).trim();
        if (beforeThread.length > 0) {
          latestMessage = beforeThread;
          break;
        }
      }
    }

    // Clean up any remaining quoted lines at the end
    const lines = latestMessage.split('\n');
    const cleanLines = [];
    
    for (const line of lines) {
      // Stop at quoted text blocks (lines starting with >)
      if (line.trim().startsWith('>')) {
        break;
      }
      cleanLines.push(line);
    }

    const result = cleanLines.join('\n').trim();
    
    // Return the cleaned message or fallback to original if too short
    return result.length > 10 ? result : content.trim();
  }

  /**
   * Decodes Gmail's base64url-encoded message content.
   */
  private decodeBase64(data: string): string {
    try {
      // Convert base64url to base64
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
