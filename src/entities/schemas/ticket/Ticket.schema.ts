import { z } from "zod";
import { BaseEntitySchema, OmitSystemFields, WithId } from "../Common.schema";
import { TicketPriority } from "@/src/entities/enums/ticket";
import { TicketStatus } from "@/src/entities/enums/ticket/TicketStatus.enum";

export const TicketSchema = BaseEntitySchema.extend({
  subject: z.string().min(1),
  emailThreadId: z.string().nullable().optional(),
  description: z.string(),
  status: z.nativeEnum(TicketStatus),
  priority: z.nativeEnum(TicketPriority),
  categoryId: z.string().uuid().nullable().optional(),
  createdById: z.string().uuid().nullable().optional(),
  createdByEmail: z.string().email(),
  assignedToId: z.string().uuid().nullable().optional(),
  teamId: z.string().uuid().nullable().optional(),
  slaExpiry: z.date().nullable().optional(),
  closedAt: z.date().nullable().optional(),
  responseTimeMs: z.number().optional().nullable(),
  resolutionTimeMs: z.number().optional().nullable(),
  closeReason: z.string().nullable().optional(),
});

export const UpdateTicketOptionsSchema = WithId(
  TicketSchema.omit({
    closedAt: true,
    ...OmitSystemFields,
  }).partial(),
);

export const CreateTicketOptionsSchema = TicketSchema.omit({
  closedAt: true,
  closeReason: true,
  ...OmitSystemFields,
});

export type Ticket = z.infer<typeof TicketSchema>;
export type CreateTicketOptions = z.infer<typeof CreateTicketOptionsSchema>;
export type UpdateTicketOptions = z.infer<typeof UpdateTicketOptionsSchema>;
