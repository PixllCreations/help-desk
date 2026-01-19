import { injectable, inject } from "tsyringe";
import { ITicketNotificationService } from "@/src/application/services/ticket-notification.service";
import type { IEmailService } from "@/src/application/services/email.service";
import { Ticket } from "@/src/entities/models/ticket/ticket.model";
import { TicketMessage } from "@/src/entities/models/ticket/ticket.message.model";
import { Role, TicketStatus } from "@/src/entities/enums";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";

@injectable()
export class TicketNotificationService implements ITicketNotificationService {
  private readonly supportEmail = process.env.SUPPORT_EMAIL || "zx-support@stiegleredtech.org";
  private readonly portalBaseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  constructor(
    @inject(INJECTION_TOKENS.IEmailService)
    private readonly emailService: IEmailService,
  ) {}

  async sendTicketCreatedNotification(ticket: Ticket): Promise<string> {
    const subject = `New Support Ticket: ${ticket.subject}`;
    const ticketUrl = `${this.portalBaseUrl}/portal/tickets/${ticket.id}`;

    const emailBody = `
A new support ticket has been created.

Ticket Details:
- ID: ${ticket.id}
- Subject: ${ticket.subject}
- Priority: ${ticket.priority}
- Created by: ${ticket.createdByEmail}
- Created at: ${new Date(ticket.createdAt).toLocaleString()}

Description:
${ticket.description}

View ticket: ${ticketUrl}

Please respond to this email to communicate with the customer.
    `.trim();

    const rawMime = this.createMimeEmail({
      from: this.supportEmail,
      to: this.supportEmail,
      subject,
      body: emailBody,
      replyTo: ticket.createdByEmail,
    });

    const messageId = await this.emailService.send(rawMime);

    // Get the thread ID for the sent message
    const threadId = await this.getThreadIdFromMessage(messageId);

    // Apply the "Open" status label to the email thread
    await this.applyStatusLabel(messageId, TicketStatus.Open);

    return threadId;
  }

  async sendTicketUpdatedNotification(ticket: Ticket, changes: string): Promise<string> {
    const subject = `Ticket Updated: ${ticket.subject}`;
    const ticketUrl = `${this.portalBaseUrl}/portal/tickets/${ticket.id}`;

    const emailBody = `
Ticket #${ticket.id} has been updated.

Changes: ${changes}

Current Status: ${ticket.status}
Priority: ${ticket.priority}

View ticket: ${ticketUrl}
    `.trim();

    const rawMime = this.createMimeEmail({
      from: this.supportEmail,
      to: this.supportEmail,
      subject,
      body: emailBody,
      replyTo: ticket.createdByEmail,
      inReplyTo: ticket.emailThreadId,
    });

    return await this.emailService.send(rawMime);
  }

  async sendMessageNotification(ticket: Ticket, message: TicketMessage): Promise<string> {
    // Don't send emails for internal-only messages
    if (message.internalOnly) {
      return "";
    }

    // Must have an email thread ID to reply to
    if (!ticket.emailThreadId) {
      throw new Error(
        `Cannot send message notification - ticket ${ticket.id} has no email thread ID`,
      );
    }

    const ticketUrl = `${this.portalBaseUrl}/portal/tickets/${ticket.id}`;

    // Determine email direction based on message author
    const isFromStaff = message.authorType === Role.Staff || message.authorType === Role.Admin;

    let from: string;
    let to: string;
    let subject: string;

    if (isFromStaff) {
      // Staff message → send to customer
      from = this.supportEmail;
      to = ticket.createdByEmail;
      subject = `Re: ${ticket.subject}`;
    } else {
      // Customer message → send to support
      from = message.authorEmail;
      to = this.supportEmail;
      subject = `Re: ${ticket.subject}`;
    }

    const emailBody = `${message.content}

View ticket: ${ticketUrl}
    `.trim();

    const rawMime = this.createMimeEmail({
      from,
      to,
      subject,
      body: emailBody,
      inReplyTo: ticket.emailThreadId,
    });

    return await this.emailService.send(rawMime, ticket.emailThreadId);
  }

  private createMimeEmail(options: {
    from: string;
    to: string;
    subject: string;
    body: string;
    replyTo?: string;
    inReplyTo?: string | null;
  }): string {
    const { from, to, subject, body, replyTo, inReplyTo } = options;

    const headers = [
      `From: ${from}`,
      `To: ${to}`,
      `Subject: ${subject}`,
      `Content-Type: text/plain; charset=utf-8`,
      `Content-Transfer-Encoding: quoted-printable`,
    ];

    if (replyTo) {
      headers.push(`Reply-To: ${replyTo}`);
    }

    if (inReplyTo) {
      headers.push(`In-Reply-To: ${inReplyTo}`);
      headers.push(`References: ${inReplyTo}`);
    }

    const mimeContent = [...headers, "", body].join("\r\n");

    // Encode to base64 for Gmail API
    return Buffer.from(mimeContent)
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
  }

  private async getThreadIdFromMessage(messageId: string): Promise<string> {
    try {
      // Use the Gmail service to get the thread ID from the message
      if (this.emailService.getThreadByMessageId) {
        const thread = await this.emailService.getThreadByMessageId(messageId);
        return thread.id || messageId;
      }

      // Fallback: assume messageId is also threadId (often the case for new emails)
      return messageId;
    } catch (error) {
      console.error("Failed to get thread ID from message:", error);
      return messageId; // Fallback to message ID
    }
  }

  /**
   * Applies the appropriate status label to an email message/thread
   * @param messageId - The Gmail message ID
   * @param status - The ticket status to apply
   */
  private async applyStatusLabel(messageId: string, status: TicketStatus): Promise<void> {
    if (
      !this.emailService.getLabelByName ||
      !this.emailService.createLabel ||
      !this.emailService.addLabel
    ) {
      console.warn("Gmail label management not available");
      return;
    }

    try {
      const labelName = this.getStatusLabelName(status);

      // Ensure the label exists
      let label = await this.emailService.getLabelByName(labelName);
      if (!label) {
        console.log(`Creating missing status label: ${labelName}`);
        label = await this.emailService.createLabel(labelName);
      }

      // Apply the label to the message
      if (label.id) {
        await this.emailService.addLabel(messageId, label.id);
        console.log(`Applied ${labelName} label to message ${messageId}`);
      }
    } catch (error) {
      console.error(`Failed to apply status label ${status} to message ${messageId}:`, error);
    }
  }

  /**
   * Gets the Gmail label name for a given ticket status
   */
  private getStatusLabelName(status: TicketStatus): string {
    const statusLabels = {
      [TicketStatus.Open]: "Support/Open",
      [TicketStatus.Resolved]: "Support/Resolved",
      [TicketStatus.Escalated]: "Support/Escalated",
    };

    return statusLabels[status];
  }
}
