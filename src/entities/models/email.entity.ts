import { z } from "zod";

export const EmailSchema = z.object({
  id: z.string(),
  subject: z.string(),
  from: z.string().email(),
  to: z.array(z.string().email()),
  cc: z.array(z.string().email()).optional(),
  bcc: z.array(z.string().email()).optional(),
  body: z.string(),
  html: z.string().optional(),
  attachments: z
    .array(
      z.object({
        filename: z.string(),
        contentType: z.string(),
        size: z.number(),
        content: z.instanceof(Buffer),
      }),
    )
    .optional(),
  headers: z.record(z.string()).optional(),
  receivedAt: z.date(),
  processedAt: z.date().optional(),
  error: z.string().optional(),
});

export const EmailProcessingStatusSchema = z.enum(["success", "partial_success", "failure"]);

export const EmailProcessingResultSchema = z.object({
  processed: z.number().int().min(0),
  errors: z.number().int().min(0),
  details: z.array(z.string()),
  timestamp: z.string().datetime(),
  status: EmailProcessingStatusSchema,
});

export type Email = z.infer<typeof EmailSchema>;
export type EmailProcessingStatus = z.infer<typeof EmailProcessingStatusSchema>;
export type EmailProcessingResult = z.infer<typeof EmailProcessingResultSchema>;
