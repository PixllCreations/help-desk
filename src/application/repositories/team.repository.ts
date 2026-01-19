import type {
  Team,
  CreateTeamOptions,
  UpdateTeamOptions,
  TeamSearch,
} from "../../entities/schemas/team";
import type { TeamMember } from "../../entities/schemas/team/TeamMember.schema";
import type { PerformancePeriod } from "../../entities/enums/team/PerformancePeriod.enum";
import type { Result } from "@/src/entities/schemas";
import type { TeamPerformance } from "@/src/entities/models";

export interface ITeamRepository {
  findAll(): Promise<Result<Team[]>>;
  findById(id: string): Promise<Result<Team>>;
  findByCategory(category: string): Promise<Result<Team[]>>;
  create(data: CreateTeamOptions): Promise<Result<Team>>;
  update(updates: UpdateTeamOptions): Promise<Result<Team>>;
  delete(id: string): Promise<Result<{ message: string }>>;
  search(searchParams: TeamSearch): Promise<Result<Team[]>>;
  findByUserId(userId: string): Promise<Result<Team[]>>;
}

export interface ITeamMemberRepository {
  findByTeamId(teamId: string): Promise<Result<TeamMember[]>>;
  findByUserId(userId: string): Promise<Result<TeamMember[]>>;
  addMember(member: Omit<TeamMember, "id" | "joinedAt">): Promise<Result<TeamMember>>;
  updateMember(id: string, updates: Partial<TeamMember>): Promise<Result<TeamMember>>;
  removeMember(id: string): Promise<Result<{ message: string }>>;
  findTeamLead(teamId: string): Promise<Result<TeamMember>>;
}

export interface ITeamPerformanceRepository {
  findByTeamId(teamId: string, period: PerformancePeriod): Promise<Result<TeamPerformance>>;
  findAllTeamsPerformance(period: PerformancePeriod): Promise<Result<TeamPerformance[]>>;
  updatePerformance(performance: TeamPerformance): Promise<Result<TeamPerformance>>;
  getPerformanceTrends(teamId: string, days: number): Promise<Result<TeamPerformance>>;
}
