import { Result } from "../schemas/Common.schema";
import { PerformancePeriod } from "../enums/team/PerformancePeriod.enum";

export interface TeamPerformance {
  teamId: string;
  slaCompliance: number;
}

export interface ITeamPerformanceRepository {
  findAllTeamsPerformance(period: PerformancePeriod): Promise<Result<TeamPerformance[]>>;
}
