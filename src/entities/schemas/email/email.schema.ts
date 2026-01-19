import { z } from "zod";

/**
 * Represents a single email header (e.g., "From", "Subject").
 */
export const EmailHeaderSchema = z.object({
  name: z.string(),
  value: z.string(),
});

/**
 * Represents the body of an email part.
 */
export const EmailBodySchema = z.object({
  attachmentId: z.string().nullable().optional(),
  size: z.number(),
  data: z.string().nullable().optional(),
});

/**
 * Represents a single MIME part (for multipart messages).
 */
export const EmailPartSchema = z.object({
  partId: z.string(),
  mimeType: z.string(),
  filename: z.string(),
  headers: z.array(EmailHeaderSchema),
  body: EmailBodySchema,
});

/**
 * The payload of the email (may include sub-parts).
 */
export const EmailPayloadSchema = z.object({
  partId: z.string(),
  mimeType: z.string(),
  filename: z.string(),
  headers: z.array(EmailHeaderSchema),
  body: EmailBodySchema,
  parts: z.array(EmailPartSchema).optional(),
});

/**
 * Represents a full parsed email message.
 */
export const EmailMessageSchema = z.object({
  id: z.string(),
  threadId: z.string(),
  labelIds: z.array(z.string()),
  snippet: z.string(),
  historyId: z.string(),
  internalDate: z.string(),
  payload: EmailPayloadSchema,
  sizeEstimate: z.number(),
  raw: z.string().optional(),
});

export const EmailMetadataSchema = z.object({
  id: z.string(),
  threadId: z.string(),
});

// Types
export type EmailHeader = z.infer<typeof EmailHeaderSchema>;
export type EmailBody = z.infer<typeof EmailBodySchema>;
export type EmailPart = z.infer<typeof EmailPartSchema>;
export type EmailPayload = z.infer<typeof EmailPayloadSchema>;
export type EmailMessage = z.infer<typeof EmailMessageSchema>;
export type EmailMetadata = z.infer<typeof EmailMetadataSchema>;
