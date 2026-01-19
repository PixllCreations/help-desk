import { makeError, makeSuccess, type Result } from "@/src/entities/schemas";
import type { Logger } from "@/src/infrastructure/logger";
import { type GetTicketAnalytics } from "@/src/application/use-cases/ticket/analytics.uc";
import { PerformancePeriod } from "@/src/entities/enums/team/PerformancePeriod.enum";
import { type SystemAnalytics } from "@/src/entities/models";
import { TicketMapper } from "@/src/interface-adapters/mappers/ticket.mapper";
import { inject, injectable } from "tsyringe";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import { MetricsService } from "@/src/infrastructure/services";

export interface IGetSystemAnalyticsUseCase {
  execute(): Promise<Result<SystemAnalytics>>;
}

@injectable()
export class GetSystemAnalytics implements IGetSystemAnalyticsUseCase {
  constructor(
    @inject(INJECTION_TOKENS.GetTicketAnalytics)
    private readonly ticketAnalytics: GetTicketAnalytics,
    @inject(INJECTION_TOKENS.IMetricsService)
    private readonly metricsService: MetricsService,
    @inject(INJECTION_TOKENS.ILogger)
    private readonly logger: Logger,
  ) {}

  async execute(): Promise<Result<SystemAnalytics>> {
    try {
      this.logger.info("Fetching system analytics");

      // Get ticket analytics
      const ticketAnalyticsResult = await this.ticketAnalytics.execute();
      if (!ticketAnalyticsResult.success) {
        this.logger.error("Failed to fetch ticket analytics", {
          error: ticketAnalyticsResult.error,
        });
        return makeError(`Failed to fetch ticket analytics: ${ticketAnalyticsResult.error}`);
      }

      // Get team performance metrics
      const teamPerformanceResult = await this.metricsService.getAllTeamPerformance(
        PerformancePeriod.Week,
      );
      if (!teamPerformanceResult.success) {
        this.logger.error("Failed to fetch team performance", {
          error: teamPerformanceResult.error,
        });
        return makeError(`Failed to fetch team performance: ${teamPerformanceResult.error}`);
      }

      // Transform team performance data
      const teamMetrics = teamPerformanceResult.data.map((staff) => ({
        teamId: staff.teamId,
        metrics: {
          totalTickets: staff.ticketsHandled,
          resolvedTickets: Math.floor(staff.ticketsHandled * 0.8),
          averageResolutionTimeMs: staff.averageResponseTime * 2,
          averageResponseTimeMs: staff.averageResponseTime,
          slaCompliance: staff.slaCompliance ?? 0.8,
          workload: staff.ticketsHandled / 40,
        },
        trends: {
          slaCompliance: [{ value: staff.slaCompliance ?? 0.8, date: new Date() }],
          ticketVolume: {
            monday: staff.ticketsHandled,
            tuesday: staff.ticketsHandled,
            wednesday: staff.ticketsHandled,
            thursday: staff.ticketsHandled,
            friday: staff.ticketsHandled,
            saturday: staff.ticketsHandled,
            sunday: staff.ticketsHandled,
          },
          resolutionTime: [{ value: staff.averageResponseTime * 2, date: new Date() }],
        },
      }));

      // Combine analytics data
      const analytics: SystemAnalytics = {
        tickets: {
          statusCounts: ticketAnalyticsResult.data.statusCounts,
          createdInRange: ticketAnalyticsResult.data.createdInRange,
          avgResponseTime: ticketAnalyticsResult.data.avgResponseTime,
          avgResolutionTime: ticketAnalyticsResult.data.avgResolutionTime,
          expiringSoon: ticketAnalyticsResult.data.expiringSoon.map(TicketMapper.toDTO),
          overdue: ticketAnalyticsResult.data.overdue.map(TicketMapper.toDTO),
          ticketVolumeTrends: ticketAnalyticsResult.data.ticketVolumeTrends,
        },
        performance: {
          period: PerformancePeriod.Week,
          teamMetrics: teamMetrics.map((team) => ({
            teamId: team.teamId,
            metrics: team.metrics,
            trends: team.trends,
          })),
        },
        trends: {
          ticketVolume: {
            monday: ticketAnalyticsResult.data.ticketVolumeTrends.monday,
            tuesday: ticketAnalyticsResult.data.ticketVolumeTrends.tuesday,
            wednesday: ticketAnalyticsResult.data.ticketVolumeTrends.wednesday,
            thursday: ticketAnalyticsResult.data.ticketVolumeTrends.thursday,
            friday: ticketAnalyticsResult.data.ticketVolumeTrends.friday,
            saturday: ticketAnalyticsResult.data.ticketVolumeTrends.saturday,
            sunday: ticketAnalyticsResult.data.ticketVolumeTrends.sunday,
          },
          teamPerformance: {
            topTeam: ticketAnalyticsResult.data.teamPerformance?.topTeam ?? "",
            topTeamResolutionRate:
              ticketAnalyticsResult.data.teamPerformance?.topTeamResolutionRate ?? 0,
            topSupporter: ticketAnalyticsResult.data.teamPerformance?.topSupporter ?? "",
            topSupporterCount: ticketAnalyticsResult.data.teamPerformance?.topSupporterCount ?? 0,
          },
        },
      };

      this.logger.info("Successfully fetched system analytics", {
        teamsCount: teamMetrics.length,
        ticketsCreated: analytics.tickets.createdInRange,
        ticketsOverdue: analytics.tickets.overdue,
      });
      return makeSuccess(analytics);
    } catch (error) {
      this.logger.error("Failed to fetch system analytics", { error });
      return makeError(`Failed to fetch system analytics: ${error}`);
    }
  }
}
