import { Ticket } from "@/src/entities/models/ticket/ticket.model";
import { TicketMessage } from "@/src/entities/models/ticket/ticket.message.model";

/**
 * Service for sending ticket-related email notifications
 */
export interface ITicketNotificationService {
  /**
   * Sends a notification email to support when a new ticket is created
   * @param ticket - The newly created ticket
   * @returns The email thread ID from the sent notification
   */
  sendTicketCreatedNotification(ticket: Ticket): Promise<string>;

  /**
   * Sends a notification email when a ticket is updated
   * @param ticket - The updated ticket
   * @param changes - Description of what changed
   * @returns The message ID of the sent notification
   */
  sendTicketUpdatedNotification(ticket: Ticket, changes: string): Promise<string>;

  /**
   * Sends an email for a new message in a ticket thread
   * @param ticket - The ticket the message belongs to
   * @param message - The message being sent
   * @returns The message ID of the sent email
   */
  sendMessageNotification(ticket: Ticket, message: TicketMessage): Promise<string>;
}