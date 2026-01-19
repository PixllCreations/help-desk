import { inject, injectable } from "tsyringe";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import { Result } from "@/src/entities/schemas";
import { TeamPerformance } from "@/src/entities/models";
import { GetTicketAnalytics } from "@/src/application/use-cases/ticket";
import { PerformancePeriod } from "@/src/entities/enums/team/PerformancePeriod.enum";
import { TicketAnalyticsDTO } from "@/src/interface-adapters/dtos/ticket.dto";
import { GetAllTeamPerformance, GetTeamPerformance } from "@/src/application/use-cases/Team.uc";

@injectable()
export class MetricsService {
  constructor(
    @inject(INJECTION_TOKENS.GetTicketAnalytics)
    private readonly getTicketAnalyticsUseCase: GetTicketAnalytics,
    @inject(INJECTION_TOKENS.GetTeamPerformance)
    private readonly getTeamPerformanceUseCase: GetTeamPerformance,
    @inject(INJECTION_TOKENS.GetAllTeamPerformance)
    private readonly getAllTeamPerformanceUseCase: GetAllTeamPerformance,
  ) {}

  async getTicketStats(): Promise<Result<TicketAnalyticsDTO>> {
    return this.getTicketAnalyticsUseCase.execute();
  }

  async getTeamPerformance(
    teamId: string,
    period: PerformancePeriod,
  ): Promise<Result<TeamPerformance>> {
    return this.getTeamPerformanceUseCase.execute(teamId, period);
  }

  async getAllTeamPerformance(period: PerformancePeriod): Promise<Result<TeamPerformance[]>> {
    return this.getAllTeamPerformanceUseCase.execute(period);
  }
}
