import { EmailMessage, EmailMetadata } from "@/src/entities/schemas/email/email.schema";
import { gmail_v1 } from "googleapis";

/**
 * Abstract interface for email operations.
 * Implemented by infrastructure-specific services like Gmail.
 */
export interface IEmailService {
  /**
   * Lists messages matching a query and optional labels.
   * @param query - Search string (e.g. "is:unread")
   * @param labelIds - Optional Gmail label IDs
   */
  list(query: string, labelIds?: string[]): Promise<EmailMetadata[]>;

  /**
   * Fetches a full email message by ID.
   * @param messageId - The message ID
   */
  get(messageId: string): Promise<EmailMessage>;

  /**
   * Sends a raw RFC822 email.
   * @param rawMime - Base64-encoded MIME string
   * @param threadId - Optional thread ID to send message to existing thread
   */
  send(rawMime: string, threadId?: string): Promise<string>;

  /**
   * Adds a label to a message.
   * @param messageId - Message ID
   * @param labelId - Label ID to add
   */
  addLabel(messageId: string, labelId: string): Promise<void>;

  /**
   * Removes a label from a message.
   * @param messageId - Message ID
   * @param labelId - Label ID to remove
   */
  removeLabel(messageId: string, labelId: string): Promise<void>;

  /**
   * Gets Gmail history from a specific history ID
   * Used by watch service to detect changes
   */
  getHistory?(startHistoryId: string): Promise<gmail_v1.Schema$History[]>;

  /**
   * Gets a Gmail thread by message ID contained within the thread
   * @param messageId - Any message ID within the thread
   * @returns The complete thread with all messages
   */
  getThreadByMessageId?(messageId: string): Promise<gmail_v1.Schema$Thread>;

  /**
   * Lists all Gmail labels
   * @returns Array of Gmail labels
   */
  listLabels?(): Promise<gmail_v1.Schema$Label[]>;

  /**
   * Creates a new Gmail label
   * @param name - The name of the label to create
   * @returns The created label
   */
  createLabel?(name: string): Promise<gmail_v1.Schema$Label>;

  /**
   * Gets label information by name
   * @param name - The name of the label
   * @returns The label if found
   */
  getLabelByName?(name: string): Promise<gmail_v1.Schema$Label | null>;
}
