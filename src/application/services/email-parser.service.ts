import { gmail_v1 } from "@googleapis/gmail";
import { EmailMessage } from "@/src/entities/schemas/email/email.schema";

/**
 * Abstract interface for parsing Gmail API messages into domain objects.
 */
export interface IEmailParser {
  /**
   * Parses a raw Gmail Schema$Message into a validated EmailMessage object.
   * @param raw - The Gmail API Schema$Message
   * @returns A fully parsed and validated EmailMessage
   * @throws Error if message cannot be parsed or validated
   */
  parse(raw: gmail_v1.Schema$Message): EmailMessage;
}
