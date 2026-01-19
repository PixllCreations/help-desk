import { z } from "zod";
import {
  TicketAttachmentSchema,
  TicketAttachmentCreateOptionsSchema,
  TicketAttachmentUpdateOptionsSchema,
} from "@/src/entities/schemas/ticket/attachment/ticket.attachment.schema";

export type TicketAttachmentDTO = z.infer<typeof TicketAttachmentSchema>;
export type CreateTicketAttachmentDTO = z.infer<typeof TicketAttachmentCreateOptionsSchema>;
export type UpdateTicketAttachmentDTO = z.infer<typeof TicketAttachmentUpdateOptionsSchema>;

export const TicketAttachmentDTOSchema = TicketAttachmentSchema;
export const CreateTicketAttachmentDTOSchema = TicketAttachmentCreateOptionsSchema;
export const UpdateTicketAttachmentDTOSchema = TicketAttachmentUpdateOptionsSchema;
