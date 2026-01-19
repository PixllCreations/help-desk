import { z } from "zod";
import { PerformancePeriod } from "@/src/entities/enums/team/PerformancePeriod.enum";
import { TicketVolumeTrendSchema } from "@/src/entities/schemas/ticket/ticket.analytics.schema";
import { TicketAnalyticsDTOSchema } from "@/src/interface-adapters/dtos/ticket.dto";

export const TeamAnalyticsMetricsSchema = z.object({
  totalTickets: z.number(),
  resolvedTickets: z.number(),
  averageResolutionTimeMs: z.number(),
  averageResponseTimeMs: z.number(),
  slaCompliance: z.number(),
  workload: z.number(),
});

export const TeamAnalyticsTrendsSchema = z.object({
  slaCompliance: z.array(
    z.object({
      value: z.number(),
      date: z.date(),
    }),
  ),
  ticketVolume: TicketVolumeTrendSchema,
  resolutionTime: z.array(
    z.object({
      value: z.number(),
      date: z.date(),
    }),
  ),
});

export const TeamAnalyticsSchema = z.object({
  teamId: z.string(),
  metrics: TeamAnalyticsMetricsSchema,
  trends: TeamAnalyticsTrendsSchema,
});

export const TeamAnalyticsStatsSchema = z.object({
  topTeam: z.string(),
  topTeamResolutionRate: z.number(),
  topSupporter: z.string(),
  topSupporterCount: z.number(),
});

export const SystemAnalyticsSchema = z.object({
  tickets: TicketAnalyticsDTOSchema,
  performance: z.object({
    period: z.nativeEnum(PerformancePeriod),
    teamMetrics: z.array(TeamAnalyticsSchema),
  }),
  trends: z.object({
    ticketVolume: TicketVolumeTrendSchema,
    teamPerformance: TeamAnalyticsStatsSchema.optional(),
  }),
});

export type SystemAnalytics = z.infer<typeof SystemAnalyticsSchema>;
export type TeamAnalyticsMetrics = z.infer<typeof TeamAnalyticsMetricsSchema>;
export type TeamAnalyticsTrends = z.infer<typeof TeamAnalyticsTrendsSchema>;
export type TeamAnalytics = z.infer<typeof TeamAnalyticsSchema>;
export type TeamAnalyticsStats = z.infer<typeof TeamAnalyticsStatsSchema>;
