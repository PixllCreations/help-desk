import { type Result } from "@/src/entities/schemas";
import { type TicketStats, type TeamPerformance } from "@/src/entities/models";
import { type PerformancePeriod } from "@/src/entities/enums/team/PerformancePeriod.enum";

export interface ISystemMetrics {
  ticketStats: TicketStats;
  teamPerformances: TeamPerformance[];
  timestamp: string;
}

export interface IMetricsService {
  getTicketStats(): Promise<Result<TicketStats>>;
  getAllTeamPerformance(period: PerformancePeriod): Promise<Result<TeamPerformance[]>>;
  getCustomMetrics(metricName: string): Promise<Result<Record<string, unknown>>>;
}
