import {
  type IMetricsService,
  type ISystemMetrics,
} from "@/src/application/services/metrics-service";
import type { Logger } from "@/src/infrastructure/logger";
import { PerformancePeriod } from "@/src/entities/enums/team/PerformancePeriod.enum";
import { inject, injectable } from "tsyringe";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import { MetricsType } from "@/src/entities/enums/team";
import { TeamPerformance, TicketStats } from "@/src/entities/models";

export interface GetSystemMetricsRequest {
  period?: PerformancePeriod;
  type?: MetricsType;
}

export interface TeamPerformanceResponse {
  teamPerformances: TeamPerformance[];
  timestamp: string;
}

export interface TicketStatsResponse {
  ticketStats: TicketStats;
  timestamp: string;
}

@injectable()
export class GetSystemMetrics {
  constructor(
    @inject(INJECTION_TOKENS.IMetricsService)
    private readonly metricsService: IMetricsService,
    @inject(INJECTION_TOKENS.ILogger)
    private readonly logger: Logger,
  ) {}

  async execute(
    input: GetSystemMetricsRequest,
  ): Promise<ISystemMetrics | TeamPerformanceResponse | TicketStatsResponse> {
    try {
      this.logger.info("Fetching system metrics", { input });

      const { period = PerformancePeriod.Month, type } = input;

      let ticketStats: TicketStats | undefined;
      let teamPerformances: TeamPerformance[] | undefined;

      const tasks: Promise<void>[] = [];

      if (!input.type) {
        tasks.push(
          this.metricsService.getAllTeamPerformance(period).then((result) => {
            if (!result.success) {
              throw new Error(`Failed to fetch team performance: ${result.error}`);
            }
            teamPerformances = result.data;
          }),
        );

        tasks.push(
          this.metricsService.getTicketStats().then((result) => {
            if (!result.success) {
              throw new Error(`Failed to fetch ticket stats: ${result.error}`);
            }
            ticketStats = result.data;
          }),
        );
      } else {
        switch (type) {
          case MetricsType.Team:
            tasks.push(
              this.metricsService.getAllTeamPerformance(period).then((result) => {
                if (!result.success) {
                  throw new Error(`Failed to fetch team performance: ${result.error}`);
                }
                teamPerformances = result.data as TeamPerformance[];
              }),
            );
            break;

          case MetricsType.Tickets:
            tasks.push(
              this.metricsService.getTicketStats().then((result) => {
                if (!result.success) {
                  throw new Error(`Failed to fetch ticket stats: ${result.error}`);
                }
                ticketStats = result.data as TicketStats;
              }),
            );
            break;

          default:
            throw new Error(`Invalid report type: ${type}`);
        }
      }

      await Promise.all(tasks);

      if (ticketStats && teamPerformances) {
        const metrics: ISystemMetrics = {
          ticketStats,
          teamPerformances,
          timestamp: new Date().toISOString(),
        };

        return metrics;
      }

      if (teamPerformances) {
        return {
          teamPerformances: teamPerformances,
          timestamp: new Date().toISOString(),
        };
      }

      if (ticketStats) {
        return {
          ticketStats,
          timestamp: new Date().toISOString(),
        };
      }
      throw new Error("Failed to fetch system metrics");
    } catch (error) {
      throw new Error(`Failed to fetch system metrics: ${error}`);
    }
  }
}
