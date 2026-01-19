import { z } from "zod";
import {
  CreateTicketDTOSchema,
  UpdateTicketDTOSchema,
  TicketSearchDTOSchema,
} from "../dtos/ticket.dto";

// Request validation schemas
export const CreateTicketRequestSchema = z.object({
  body: CreateTicketDTOSchema,
});

export const UpdateTicketRequestSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: UpdateTicketDTOSchema,
});

export const GetTicketRequestSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const DeleteTicketRequestSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const GetTicketsByUserRequestSchema = z.object({
  params: z.object({
    userId: z.string().uuid(),
  }),
});

export const GetTicketsByTeamRequestSchema = z.object({
  params: z.object({
    teamId: z.string().uuid(),
  }),
});

export const SearchTicketsRequestSchema = z.object({
  query: TicketSearchDTOSchema,
});
