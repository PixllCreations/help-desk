import { z } from "zod";
import { BaseEntitySchema, OmitSystemFields, WithId } from "../../Common.schema";
import { Role } from "@/src/entities/enums/user/UserRole.enum";

export const TicketMessageSchema = BaseEntitySchema.extend({
  ticketId: z.string().uuid(),
  authorId: z.string().uuid().optional(),
  authorEmail: z.string().email(),
  authorType: z.nativeEnum(Role),
  content: z.string().min(1),
  internalOnly: z.boolean().default(false),
});

export const CreateTicketMessageOptionsSchema = TicketMessageSchema.omit({
  ...OmitSystemFields,
});

export const UpdateTicketMessageOptionsSchema = WithId(
  TicketMessageSchema.omit({
    ...OmitSystemFields,
  }).partial(),
);

export type TicketMessage = z.infer<typeof TicketMessageSchema>;
export type CreateTicketMessageOptions = z.infer<typeof CreateTicketMessageOptionsSchema>;
export type UpdateTicketMessageOptions = z.infer<typeof UpdateTicketMessageOptionsSchema>;
