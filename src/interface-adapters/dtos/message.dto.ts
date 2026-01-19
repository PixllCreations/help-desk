import { z } from "zod";
import { BaseEntitySchema, WithId } from "@/src/entities/schemas/Common.schema";
import { Role } from "@/src/entities/enums";

export const TicketMessageDTOSchema = BaseEntitySchema.extend({
  ticketId: z.string().uuid(),
  content: z.string().min(1),
  authorEmail: z.string().email(),
  internalOnly: z.boolean(),
  authorId: z.string().uuid().optional(),
  authorType: z.nativeEnum(Role),
});

export const CreateTicketMessageDTOSchema = TicketMessageDTOSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const UpdateTicketMessageDTOSchema = WithId(
  TicketMessageDTOSchema.omit({
    id: true,
    createdAt: true,
    updatedAt: true,
  }),
);

export type TicketMessageDTO = z.infer<typeof TicketMessageDTOSchema>;
export type CreateTicketMessageDTO = z.infer<typeof CreateTicketMessageDTOSchema>;
export type UpdateTicketMessageDTO = z.infer<typeof UpdateTicketMessageDTOSchema>;
