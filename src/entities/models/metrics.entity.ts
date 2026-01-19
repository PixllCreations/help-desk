import { z } from "zod";
import { TicketStatus } from "@/src/entities/enums/ticket";
import { TicketSchema } from "../schemas";

export const TicketStatsSchema = z.object({
  statusCounts: z.record(z.nativeEnum(TicketStatus), z.number()),
  createdInRange: z.number(),
  avgResponseTime: z.number(),
  avgResolutionTime: z.number(),
  expiringSoon: z.array(TicketSchema),
  overdue: z.array(TicketSchema),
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

export const TeamPerformanceSchema = z.object({
  teamId: z.string(),
  ticketsHandled: z.number(),
  averageResponseTime: z.number(),
  slaCompliance: z.number(),
});

export const SystemMetricsSchema = z.object({
  ticketStats: TicketStatsSchema,
  teamPerformances: z.array(TeamPerformanceSchema),
  timestamp: z.string(),
});

export type SystemMetrics = z.infer<typeof SystemMetricsSchema>;
export type TicketStats = z.infer<typeof TicketStatsSchema>;
export type TeamPerformance = z.infer<typeof TeamPerformanceSchema>;
