import { TicketStatus, TicketPriority } from "@/src/entities/enums/ticket";
import { BaseEntitySchema, WithId } from "@/src/entities/schemas";
import { z } from "zod";

// Base DTO Schema
export const TicketDTOSchema = BaseEntitySchema.extend({
  subject: z.string().min(1),
  description: z.string(),
  status: z.nativeEnum(TicketStatus),
  priority: z.nativeEnum(TicketPriority),
  categoryId: z.string().uuid().nullable(),
  createdById: z.string().uuid().nullable(),
  emailThreadId: z.string().nullable().optional(),
  createdByEmail: z.string().email(),
  assignedToId: z.string().uuid().nullable().optional(),
  teamId: z.string().uuid().nullable(),
  slaExpiry: z.date().nullable().optional(),
  closedAt: z.date().nullable().optional(),
  responseTimeMs: z.number().nullable().optional(),
  resolutionTimeMs: z.number().nullable().optional(),
  closeReason: z.string().nullable().optional(),
});

// Create DTO Schema
export const CreateTicketDTOSchema = TicketDTOSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  closedAt: true,
  closeReason: true,
}).partial({
  teamId: true,
  assignedToId: true,
});

// Update DTO Schema
export const UpdateTicketDTOSchema = WithId(
  TicketDTOSchema.omit({
    id: true,
    createdAt: true,
    updatedAt: true,
  }).partial(),
);

// Search DTO Schema
export const TicketSearchFiltersDTOSchema = z.object({
  status: z.array(z.nativeEnum(TicketStatus)).optional(),
  priority: z.nativeEnum(TicketPriority).optional(),
  categoryId: z.string().uuid().optional(),
  userEmail: z.string().email().optional(),
  assignedToId: z.string().uuid().nullable().optional(),
  teamId: z.string().uuid().optional(),
  hasAttachments: z.boolean().optional(),
  dateRange: z
    .object({
      from: z.date().optional(),
      to: z.date().optional(),
    })
    .optional(),
});

export const TicketSearchDTOSchema = z.object({
  limit: z.number().int().min(1).max(100).default(10).optional(),
  offset: z.number().int().min(0).default(0).optional(),
  page: z.number().int().min(1).default(1).optional(),
  sort: z.enum(["subject", "createdAt", "updatedAt", "priority", "status"]).optional(),
  order: z.enum(["asc", "desc"]).default("desc"),
  filters: TicketSearchFiltersDTOSchema.optional(),
  query: z.string().optional(),
});

export const TicketAnalyticsDTOSchema = z.object({
  statusCounts: z.record(z.nativeEnum(TicketStatus), z.number()),
  createdInRange: z.number(),
  avgResponseTime: z.number(),
  avgResolutionTime: z.number(),
  expiringSoon: z.array(TicketDTOSchema),
  overdue: z.array(TicketDTOSchema),
  ticketVolumeTrends: z.object({
    monday: z.number(),
    tuesday: z.number(),
    wednesday: z.number(),
    thursday: z.number(),
    friday: z.number(),
    saturday: z.number(),
    sunday: z.number(),
  }),
  teamPerformance: z
    .object({
      topTeam: z.string(),
      topTeamResolutionRate: z.number(),
      topSupporter: z.string(),
      topSupporterCount: z.number(),
    })
    .optional(),
});

// Inferred Types
export type TicketDTO = z.infer<typeof TicketDTOSchema>;
export type CreateTicketDTO = z.infer<typeof CreateTicketDTOSchema>;
export type UpdateTicketDTO = z.infer<typeof UpdateTicketDTOSchema>;
export type TicketSearchFiltersDTO = z.infer<typeof TicketSearchFiltersDTOSchema>;
export type TicketSearchDTO = z.infer<typeof TicketSearchDTOSchema>;
export type TicketAnalyticsDTO = z.infer<typeof TicketAnalyticsDTOSchema>;
