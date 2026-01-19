import { z } from "zod";
import { BaseEntitySchema, OmitSystemFields, WithId } from "../../Common.schema";

export const TicketAttachmentSchema = BaseEntitySchema.extend({
  ticketId: z.string().uuid(),
  name: z.string(),
  mimeType: z.string().optional(),
  size: z.number(),
  url: z.string().url(),
  uploadedById: z.string().uuid().optional(),
});

export const TicketAttachmentCreateOptionsSchema = TicketAttachmentSchema.omit({
  ...OmitSystemFields,
});

export const TicketAttachmentUpdateOptionsSchema = WithId(
  TicketAttachmentSchema.omit({
    ...OmitSystemFields,
  }).partial(),
);

export type TicketAttachment = z.infer<typeof TicketAttachmentSchema>;
export type TicketAttachmentCreateOptions = z.infer<typeof TicketAttachmentCreateOptionsSchema>;
export type TicketAttachmentUpdateOptions = z.infer<typeof TicketAttachmentUpdateOptionsSchema>;
