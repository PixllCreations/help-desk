import { Result, makeError, makeSuccess } from "@/src/entities/schemas/Common.schema";
import {
  type ITeamPerformanceRepository,
  TeamPerformance,
} from "@/src/entities/interfaces/team.repository";
import { TicketStatus } from "@/src/entities/enums";
import { PerformancePeriod } from "@/src/entities/enums/team/PerformancePeriod.enum";
import type { ITicketRepository } from "../../repositories/ticket.repository";
import { inject, injectable } from "tsyringe";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import type { TicketAnalyticsDTO } from "@/src/interface-adapters/dtos/ticket.dto";
import { TicketMapper } from "@/src/interface-adapters/mappers/ticket.mapper";

@injectable()
export class GetTicketAnalytics {
  constructor(
    @inject(INJECTION_TOKENS.ITicketRepository)
    private readonly ticketRepository: ITicketRepository,
    @inject(INJECTION_TOKENS.ITeamPerformanceRepository)
    private readonly teamPerformanceRepository: ITeamPerformanceRepository,
  ) {}

  async execute(): Promise<Result<TicketAnalyticsDTO>> {
    try {
      const [
        statusCountsRes,
        createdInRange,
        avgResponseTime,
        avgResolutionTime,
        expiringSoonTickets,
        overdueTickets,
        ticketVolumeTrendsRes,
        teamPerformance,
      ] = await Promise.all([
        this.ticketRepository.countByStatus(),
        this.ticketRepository.countCreatedInRange(new Date(), new Date()),
        this.ticketRepository.getAverageResponseTime(),
        this.ticketRepository.getAverageResolutionTime(),
        this.ticketRepository.findExpiringSoon(24),
        this.ticketRepository.findOverdue(),
        this.ticketRepository.getTicketVolumeTrends(),
        this.teamPerformanceRepository
          .findAllTeamsPerformance(PerformancePeriod.Month)
          .then((res: Result<TeamPerformance[]>) => {
            if (!res.success || !res.data.length) return undefined;
            const teams = res.data;
            const topTeam = teams.reduce((a: TeamPerformance, b: TeamPerformance) =>
              a.slaCompliance > b.slaCompliance ? a : b,
            );
            return {
              topTeam: topTeam.teamId,
              topTeamResolutionRate: topTeam.slaCompliance,
              topSupporter: "N/A",
              topSupporterCount: 0,
            };
          }),
      ]);

      // Initialize statusCounts with all possible statuses set to 0
      const statusCounts = {
        [TicketStatus.Open]: statusCountsRes.data?.[TicketStatus.Open] ?? 0,
        [TicketStatus.Resolved]: statusCountsRes.data?.[TicketStatus.Resolved] ?? 0,
        [TicketStatus.Escalated]: statusCountsRes.data?.[TicketStatus.Escalated] ?? 0,
      } as Record<TicketStatus, number>;

      const analytics: TicketAnalyticsDTO = {
        statusCounts,
        createdInRange: createdInRange.data ?? 0,
        avgResponseTime: avgResponseTime.data ?? 0,
        avgResolutionTime: avgResolutionTime.data ?? 0,
        expiringSoon: expiringSoonTickets.data?.map(TicketMapper.toDTO) ?? [],
        overdue: overdueTickets.data?.map(TicketMapper.toDTO) ?? [],
        ticketVolumeTrends: ticketVolumeTrendsRes.data ?? {
          monday: 0,
          tuesday: 0,
          wednesday: 0,
          thursday: 0,
          friday: 0,
          saturday: 0,
          sunday: 0,
        },
        teamPerformance,
      };

      return makeSuccess(analytics);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
      return makeError(errorMessage);
    }
  }
}
