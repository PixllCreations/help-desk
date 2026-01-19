import { z } from "zod";
import { BaseAuditSchema, OmitSystemFields, WithId } from "@/src/entities/schemas/Common.schema";
import { TicketAuditActionSchema } from "@/src/entities/enums/ticket/ticket-audit.enum";

export const TicketAuditSchema = BaseAuditSchema.omit({
  actionType: true,
}).extend({
  ticketId: z.string().uuid(),
  actionType: TicketAuditActionSchema,
});

export const TicketAuditCreateOptionsSchema = TicketAuditSchema.omit({
  ...OmitSystemFields,
});

export const TicketAuditUpdateOptionsSchema = WithId(
  TicketAuditSchema.omit({
    ...OmitSystemFields,
  }).partial(),
);

export type TicketAuditLog = z.infer<typeof TicketAuditSchema>;
export type TicketAuditCreateOptions = z.infer<typeof TicketAuditCreateOptionsSchema>;
export type TicketAuditUpdateOptions = z.infer<typeof TicketAuditUpdateOptionsSchema>;
