import { gmail_v1 } from "googleapis";
import { IEmailService } from "@/src/application/services/email.service";
import { EmailMessage, EmailMetadata } from "@/src/entities/schemas/email/email.schema";
import { injectable, inject } from "tsyringe";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";

/**
 * Gmail API service wrapper
 * Provides minimal, typed Gmail operations
 * Watch functionality is handled by GmailWatchService
 */
@injectable()
export class GmailService implements IEmailService {
  constructor(
    @inject(INJECTION_TOKENS.GmailClient)
    private readonly gmailClient: gmail_v1.Gmail
  ) {}

  /**
   * Lists Gmail messages matching a query and optional label filters.
   * @param query - Gmail search string (e.g. "is:unread")
   * @param labelIds - Optional list of Gmail label IDs
   * @returns Array of message headers (id and threadId only)
   */
  async list(query: string, labelIds?: string[]): Promise<EmailMetadata[]> {
    try {
      const response = await this.gmailClient.users.messages.list({
        userId: "me",
        q: query,
        labelIds,
        maxResults: 500, // Gmail API default
      });

      if (!response.data.messages) {
        return [];
      }

      return response.data.messages.map((msg) => ({
        id: msg.id!,
        threadId: msg.threadId!,
      }));
    } catch (error) {
      throw new Error(
        `Failed to list Gmail messages: ${
          error instanceof Error ? error.message : "Unknown error"
        }`,
      );
    }
  }

  /**
   * Fetches full Gmail message content by ID.
   * @param messageId - The Gmail message ID
   * @returns Parsed Gmail message (headers, body, attachments, etc.)
   */
  async get(messageId: string): Promise<EmailMessage> {
    try {
      const response = await this.gmailClient.users.messages.get({
        userId: "me",
        id: messageId,
        format: "full",
      });

      const message = response.data;
      return {
        id: message.id!,
        threadId: message.threadId!,
        labelIds: message.labelIds || [],
        snippet: message.snippet || "",
        historyId: message.historyId!,
        internalDate: message.internalDate!,
        payload: {
          partId: message.payload?.partId || "",
          mimeType: message.payload?.mimeType || "",
          filename: message.payload?.filename || "",
          headers: (message.payload?.headers || [])
            .filter((h) => h.name && h.value)
            .map((h) => ({
              name: h.name!,
              value: h.value!,
            })),
          body: {
            attachmentId: message.payload?.body?.attachmentId || null,
            size: message.payload?.body?.size || 0,
            data: message.payload?.body?.data || null,
          },
          parts: message.payload?.parts?.map((part) => ({
            partId: part.partId || "",
            mimeType: part.mimeType || "",
            filename: part.filename || "",
            headers: (part.headers || [])
              .filter((h) => h.name && h.value)
              .map((h) => ({
                name: h.name!,
                value: h.value!,
              })),
            body: {
              attachmentId: part.body?.attachmentId || null,
              size: part.body?.size || 0,
              data: part.body?.data || null,
            },
          })),
        },
        sizeEstimate: message.sizeEstimate || 0,
        raw: message.raw || undefined,
      };
    } catch (error) {
      throw new Error(
        `Failed to get Gmail message ${messageId}: ${
          error instanceof Error ? error.message : "Unknown error"
        }`,
      );
    }
  }

  /**
   * Sends a raw RFC822 email.
   * @param rawMime - Base64-encoded raw MIME email string
   * @param threadId - Optional thread ID to send message to existing thread
   * @returns The ID of the sent Gmail message
   */
  async send(rawMime: string, threadId?: string): Promise<string> {
    try {
      const requestBody: any = {
        raw: rawMime,
      };

      // If threadId is provided, add it to the request to reply in existing thread
      if (threadId) {
        requestBody.threadId = threadId;
      }

      const response = await this.gmailClient.users.messages.send({
        userId: "me",
        requestBody,
      });

      if (!response.data.id) {
        throw new Error("Gmail API did not return a message ID after sending");
      }

      return response.data.id;
    } catch (error) {
      throw new Error(
        `Failed to send Gmail message: ${error instanceof Error ? error.message : "Unknown error"}`,
      );
    }
  }

  /**
   * Adds a label to the specified Gmail message.
   * @param messageId - The Gmail message ID
   * @param labelId - The ID of the label to add
   */
  async addLabel(messageId: string, labelId: string): Promise<void> {
    try {
      await this.gmailClient.users.messages.modify({
        userId: "me",
        id: messageId,
        requestBody: {
          addLabelIds: [labelId],
        },
      });
    } catch (error) {
      throw new Error(
        `Failed to add label ${labelId} to message ${messageId}: ${
          error instanceof Error ? error.message : "Unknown error"
        }`,
      );
    }
  }

  /**
   * Removes a label from the specified Gmail message.
   * @param messageId - The Gmail message ID
   * @param labelId - The ID of the label to remove
   */
  async removeLabel(messageId: string, labelId: string): Promise<void> {
    try {
      await this.gmailClient.users.messages.modify({
        userId: "me",
        id: messageId,
        requestBody: {
          removeLabelIds: [labelId],
        },
      });
    } catch (error) {
      throw new Error(
        `Failed to remove label ${labelId} from message ${messageId}: ${
          error instanceof Error ? error.message : "Unknown error"
        }`,
      );
    }
  }

  /**
   * Gets Gmail history from a specific history ID
   * Used by watch service to detect changes
   */
  async getHistory(startHistoryId: string): Promise<gmail_v1.Schema$History[]> {
    try {
      const response = await this.gmailClient.users.history.list({
        userId: "me",
        startHistoryId,
        maxResults: 100,
      });

      return response.data.history || [];
    } catch (error) {
      throw new Error(
        `Failed to get Gmail history from ${startHistoryId}: ${
          error instanceof Error ? error.message : "Unknown error"
        }`,
      );
    }
  }

  /**
   * Gets a Gmail thread by finding which thread contains the given message ID
   * First gets the message to find its thread ID, then fetches the complete thread
   * @param messageId - Any message ID within the thread
   * @returns The complete thread with all messages
   */
  async getThreadByMessageId(messageId: string): Promise<gmail_v1.Schema$Thread> {
    try {
      // Step 1: Get the message to find its thread ID
      const messageResponse = await this.gmailClient.users.messages.get({
        userId: "me",
        id: messageId,
        format: "minimal", // Only need threadId
      });

      const threadId = messageResponse.data.threadId;
      if (!threadId) {
        throw new Error(`No thread ID found for message ${messageId}`);
      }

      // Step 2: Get the complete thread
      const threadResponse = await this.gmailClient.users.threads.get({
        userId: "me",
        id: threadId,
      });

      return threadResponse.data;
    } catch (error) {
      throw new Error(
        `Failed to get thread for message ${messageId}: ${
          error instanceof Error ? error.message : "Unknown error"
        }`,
      );
    }
  }

  /**
   * Lists all Gmail labels for the authenticated user
   * @returns Array of Gmail labels
   */
  async listLabels(): Promise<gmail_v1.Schema$Label[]> {
    try {
      const response = await this.gmailClient.users.labels.list({
        userId: "me",
      });

      return response.data.labels || [];
    } catch (error) {
      throw new Error(
        `Failed to list Gmail labels: ${error instanceof Error ? error.message : "Unknown error"}`,
      );
    }
  }

  /**
   * Creates a new Gmail label
   * @param name - The name of the label to create
   * @returns The created label
   */
  async createLabel(name: string): Promise<gmail_v1.Schema$Label> {
    try {
      const response = await this.gmailClient.users.labels.create({
        userId: "me",
        requestBody: {
          name,
          labelListVisibility: "labelShow",
          messageListVisibility: "show",
        },
      });

      if (!response.data) {
        throw new Error("Gmail API did not return label data");
      }

      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to create Gmail label "${name}": ${error instanceof Error ? error.message : "Unknown error"}`,
      );
    }
  }

  /**
   * Gets a Gmail label by name
   * @param name - The name of the label to find
   * @returns The label if found, null otherwise
   */
  async getLabelByName(name: string): Promise<gmail_v1.Schema$Label | null> {
    try {
      const labels = await this.listLabels();
      return labels.find(label => label.name === name) || null;
    } catch (error) {
      throw new Error(
        `Failed to get Gmail label by name "${name}": ${error instanceof Error ? error.message : "Unknown error"}`,
      );
    }
  }
}