import { gmail_v1 } from "@googleapis/gmail";
import {
  EmailMessage,
  EmailMessageSchema,
  EmailHeader,
  EmailBody,
  EmailPart,
  EmailPayload,
} from "@/src/entities/schemas/email/email.schema";
import { IEmailParser } from "@/src/application/services/email-parser.service";
import { injectable } from "tsyringe";

/**
 * Parses Gmail API Schema$Message objects into validated EmailMessage domain objects.
 * Uses Zod validation to ensure type safety and data integrity.
 */
@injectable()
export class GmailParserService implements IEmailParser {
  /**
   * Parses a raw Gmail Schema$Message into a validated EmailMessage object.
   * @param raw - The Gmail API Schema$Message
   * @returns A fully parsed and validated EmailMessage
   * @throws Error if message cannot be parsed or validated
   */
  parse(raw: gmail_v1.Schema$Message): EmailMessage {
    try {
      // Extract and normalize the raw message data
      const normalizedMessage = {
        id: raw.id || "",
        threadId: raw.threadId || "",
        labelIds: raw.labelIds || [],
        snippet: raw.snippet || "",
        historyId: raw.historyId || "",
        internalDate: raw.internalDate || "",
        payload: this.parsePayload(raw.payload),
        sizeEstimate: raw.sizeEstimate || 0,
        raw: raw.raw || undefined,
      };

      // Validate using Zod schema
      return EmailMessageSchema.parse(normalizedMessage);
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Failed to parse Gmail message: ${error.message}`);
      }
      throw new Error("Failed to parse Gmail message: Unknown error");
    }
  }

  /**
   * Parses Gmail message payload into normalized EmailPayload.
   */
  private parsePayload(payload?: gmail_v1.Schema$MessagePart): EmailPayload {
    if (!payload) {
      throw new Error("Message payload is missing");
    }

    return {
      partId: payload.partId || "",
      mimeType: payload.mimeType || "",
      filename: payload.filename || "",
      headers: this.parseHeaders(payload.headers),
      body: this.parseBody(payload.body),
      parts: payload.parts ? payload.parts.map((part) => this.parsePart(part)) : undefined,
    };
  }

  /**
   * Parses Gmail message headers into normalized EmailHeader array.
   */
  private parseHeaders(headers?: gmail_v1.Schema$MessagePartHeader[]): EmailHeader[] {
    if (!headers) {
      return [];
    }

    return headers
      .filter((header) => header.name && header.value)
      .map((header) => ({
        name: header.name!,
        value: header.value!,
      }));
  }

  /**
   * Parses Gmail message body into normalized EmailBody.
   */
  private parseBody(body?: gmail_v1.Schema$MessagePartBody): EmailBody {
    return {
      attachmentId: body?.attachmentId || null,
      size: body?.size || 0,
      data: body?.data || null,
    };
  }

  /**
   * Parses Gmail message part into normalized EmailPart.
   */
  private parsePart(part: gmail_v1.Schema$MessagePart): EmailPart {
    return {
      partId: part.partId || "",
      mimeType: part.mimeType || "",
      filename: part.filename || "",
      headers: this.parseHeaders(part.headers),
      body: this.parseBody(part.body),
    };
  }
}
