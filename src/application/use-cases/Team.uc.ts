import type {
  ITeamRepository,
  ITeamMemberRepository,
  ITeamPerformanceRepository,
} from "../repositories/team.repository";
import {
  PerformancePeriod,
  TeamMember,
  type Team,
  type CreateTeamOptions,
  type UpdateTeamOptions,
  type TeamSearch,
  TeamSchema,
} from "../../entities/models/team.entity";
import {
  makeError,
  makeSafeSuccess,
  makeSuccess,
  TeamMemberSchema,
  type Result,
} from "@/src/entities/schemas";
import { TeamPerformance, TeamPerformanceSchema, TicketStatus } from "@/src/entities/models";
import { TeamRole } from "@/src/entities/enums/team/TeamRole.enum";
import { inject, injectable } from "tsyringe";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import { EnrichedTeam, EnrichedTeamSchema } from "@/src/entities/schemas/team/team.enriched.schema";
import { type IUserRepository } from "../repositories/User.repository";
import { type ITicketRepository } from "../repositories/ticket.repository";

export interface CreateTeamRequest {
  data: CreateTeamOptions;
}

@injectable()
export class CreateTeam {
  constructor(
    @inject(INJECTION_TOKENS.ITeamRepository)
    private readonly teamRepository: ITeamRepository,
  ) {}

  async execute(request: CreateTeamRequest): Promise<Result<Team>> {
    const { data } = request;

    try {
      const res = await this.teamRepository.create(data);

      if (!res.success || !res.data) {
        return makeError(res.error ?? "Failed to create team");
      }

      return makeSafeSuccess(TeamSchema, res.data);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
      return makeError(errorMessage);
    }
  }
}

export interface UpdateTeamRequest {
  id: string;
  updates: UpdateTeamOptions;
}

@injectable()
export class UpdateTeam {
  constructor(
    @inject(INJECTION_TOKENS.ITeamRepository)
    private readonly teamRepository: ITeamRepository,
  ) {}

  async execute(request: UpdateTeamRequest): Promise<Result<Team>> {
    const { updates } = request;

    try {
      const res = await this.teamRepository.update(updates);

      if (!res.success || !res.data) {
        return makeError(res.error ?? "Failed to update team");
      }

      return makeSafeSuccess(TeamSchema, res.data);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
      return makeError(errorMessage);
    }
  }
}

@injectable()
export class GetTeam {
  constructor(
    @inject(INJECTION_TOKENS.ITeamRepository)
    private readonly teamRepository: ITeamRepository,
  ) {}

  async execute(request: { id: string }): Promise<Result<Team>> {
    const { id } = request;

    try {
      const res = await this.teamRepository.findById(id);

      if (!res.success || !res.data) {
        return makeError(res.error ?? "Team not found");
      }

      return makeSafeSuccess(TeamSchema, res.data);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
      return makeError(errorMessage);
    }
  }
}

export interface GetTeamsByUserRequest {
  userId: string;
}

@injectable()
export class GetTeamsByUser {
  constructor(
    @inject(INJECTION_TOKENS.ITeamRepository)
    private readonly teamRepository: ITeamRepository,
  ) {}

  async execute(request: GetTeamsByUserRequest): Promise<Result<Team[]>> {
    const { userId } = request;

    try {
      const res = await this.teamRepository.findByUserId(userId);

      if (!res.success) {
        return makeError(res.error ?? "Failed to get teams");
      }

      return makeSafeSuccess(TeamSchema.array(), res.data);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
      return makeError(errorMessage);
    }
  }
}

export interface DeleteTeamRequest {
  id: string;
}

@injectable()
export class DeleteTeam {
  constructor(
    @inject(INJECTION_TOKENS.ITeamRepository)
    private readonly teamRepository: ITeamRepository,
    @inject(INJECTION_TOKENS.ITeamMemberRepository)
    private readonly teamMemberRepository: ITeamMemberRepository,
    @inject(INJECTION_TOKENS.ITeamPerformanceRepository)
    private readonly teamPerformanceRepository: ITeamPerformanceRepository,
  ) {}

  async execute(request: DeleteTeamRequest): Promise<Result<{ message: string }>> {
    const { id } = request;

    try {
      const team = await this.teamRepository.findById(id);
      if (!team.success || !team.data) {
        return makeError("Team not found");
      }

      await Promise.all([
        this.teamRepository.delete(id),
        this.teamMemberRepository.removeMember(id),
      ]);

      return { success: true, data: { message: "Team deleted successfully" } };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
      return makeError(errorMessage);
    }
  }
}

@injectable()
export class GetTeamDetails {
  constructor(
    @inject(INJECTION_TOKENS.ITeamRepository)
    private readonly teamRepository: ITeamRepository,
    @inject(INJECTION_TOKENS.ITeamMemberRepository)
    private readonly teamMemberRepository: ITeamMemberRepository,
    @inject(INJECTION_TOKENS.ITeamPerformanceRepository)
    private readonly teamPerformanceRepository: ITeamPerformanceRepository,
  ) {}

  async execute(
    id: string,
  ): Promise<Result<Team & { members: TeamMember[]; performance: TeamPerformance | null }>> {
    const team = await this.teamRepository.findById(id);
    if (!team.success || !team.data) {
      return makeError(`Team with id ${id} not found`);
    }

    const [members, performance] = await Promise.all([
      this.teamMemberRepository.findByTeamId(id),
      this.teamPerformanceRepository.findByTeamId(id, PerformancePeriod.Month),
    ]);

    return makeSuccess({
      ...team.data,
      members: members.data ?? [],
      performance: performance.data ?? null,
    });
  }
}

@injectable()
export class GetTeamMembers {
  constructor(
    @inject(INJECTION_TOKENS.ITeamMemberRepository)
    private readonly teamMemberRepository: ITeamMemberRepository,
  ) {}

  async execute(teamId: string): Promise<Result<TeamMember[]>> {
    const res = await this.teamMemberRepository.findByTeamId(teamId);

    if (!res.success || !res.data || !res.data.length) {
      return makeError(res.error ?? "Failed to get team members");
    }

    return makeSafeSuccess(TeamMemberSchema.array(), res.data);
  }
}

@injectable()
export class UpdateTeamMembers {
  constructor(
    @inject(INJECTION_TOKENS.ITeamMemberRepository)
    private readonly teamMemberRepository: ITeamMemberRepository,
  ) {}

  async execute(
    memberUpdates: Array<{ id: string; updates: Partial<TeamMember> }>,
  ): Promise<Result<TeamMember[]>> {
    const updatedMembers = await Promise.all(
      memberUpdates.map(({ id, updates }) => this.teamMemberRepository.updateMember(id, updates)),
    );

    if (!updatedMembers.every((member) => member.success)) {
      return makeError("Failed to update team members");
    }

    return makeSafeSuccess(
      TeamMemberSchema.array(),
      updatedMembers.map((member) => member.data),
    );
  }
}

@injectable()
export class GetTeamPerformance {
  constructor(
    @inject(INJECTION_TOKENS.ITeamPerformanceRepository)
    private readonly teamPerformanceRepository: ITeamPerformanceRepository,
  ) {}

  async execute(teamId: string, period: PerformancePeriod): Promise<Result<TeamPerformance>> {
    const res = await this.teamPerformanceRepository.findByTeamId(teamId, period);

    if (!res.success) {
      return makeError(res.error ?? "Failed to get team performance");
    }

    return makeSafeSuccess(TeamPerformanceSchema, res.data);
  }
}

@injectable()
export class GetAllTeamPerformance {
  constructor(
    @inject(INJECTION_TOKENS.ITeamPerformanceRepository)
    private readonly teamPerformanceRepository: ITeamPerformanceRepository,
  ) {}

  async execute(period: PerformancePeriod): Promise<Result<TeamPerformance[]>> {
    try {
      const res = await this.teamPerformanceRepository.findAllTeamsPerformance(period);

      if (!res.success) {
        return makeError(res.error ?? "Failed to get team performances");
      }

      return makeSafeSuccess(TeamPerformanceSchema.array(), res.data);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
      return makeError(errorMessage);
    }
  }
}

@injectable()
export class AddTeamMember {
  constructor(
    @inject(INJECTION_TOKENS.ITeamMemberRepository)
    private readonly teamMemberRepository: ITeamMemberRepository,
    @inject(INJECTION_TOKENS.IUserRepository)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(input: {
    teamId: string;
    userEmail: string;
    role: TeamRole;
  }): Promise<Result<TeamMember>> {
    const { teamId, userEmail, role } = input;

    try {
      console.log("AddTeamMember: Input received:", { teamId, userEmail, role });

      // Find user by email
      const userResult = await this.userRepository.findByEmail(userEmail);
      console.log("AddTeamMember: User lookup result:", userResult);

      if (!userResult.success || !userResult.data) {
        console.error("AddTeamMember: User not found:", userEmail);
        return makeError("User not found with the provided email");
      }

      const user = userResult.data;
      console.log("AddTeamMember: Found user:", user.id, user.email);

      // Check if user is already a member
      const existingMembers = await this.teamMemberRepository.findByTeamId(teamId);
      console.log("AddTeamMember: Existing members check:", existingMembers);

      if (existingMembers.success && existingMembers.data) {
        const isAlreadyMember = existingMembers.data.some((member) => member.userId === user.id);
        if (isAlreadyMember) {
          console.error("AddTeamMember: User already a member");
          return makeError("User is already a member of this team");
        }
      }

      // Add member to team
      const memberData = {
        isActive: true,
        teamId,
        userId: user.id,
        role,
        permissions: [],
      };

      console.log("AddTeamMember: Adding member with data:", memberData);
      const result = await this.teamMemberRepository.addMember(memberData);
      console.log("AddTeamMember: Repository result:", result);

      if (!result.success || !result.data) {
        console.error("AddTeamMember: Repository failed:", result.error);
        return makeError(result.error ?? "Failed to add team member");
      }

      console.log("AddTeamMember: Successfully added member:", result.data);
      return makeSuccess(result.data);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
      return makeError(errorMessage);
    }
  }
}

@injectable()
export class RemoveTeamMember {
  constructor(
    @inject(INJECTION_TOKENS.ITeamMemberRepository)
    private readonly teamMemberRepository: ITeamMemberRepository,
  ) {}

  async execute(input: { teamId: string; userId: string }): Promise<Result<{ message: string }>> {
    const { teamId, userId } = input;

    try {
      console.log("RemoveTeamMember: Input received:", { teamId, userId });

      // Find the team member record to remove
      const existingMembers = await this.teamMemberRepository.findByTeamId(teamId);
      if (!existingMembers.success || !existingMembers.data) {
        return makeError("Team not found or has no members");
      }

      const memberToRemove = existingMembers.data.find((member) => member.userId === userId);
      if (!memberToRemove) {
        return makeError("User is not a member of this team");
      }

      console.log("RemoveTeamMember: Removing member:", memberToRemove.id);
      const result = await this.teamMemberRepository.removeMember(memberToRemove.id);

      if (!result.success) {
        return makeError(result.error ?? "Failed to remove team member");
      }

      console.log("RemoveTeamMember: Successfully removed member");
      return makeSuccess({ message: "Team member removed successfully" });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
      return makeError(errorMessage);
    }
  }
}

@injectable()
export class UpdateTeamMemberRole {
  constructor(
    @inject(INJECTION_TOKENS.ITeamMemberRepository)
    private readonly teamMemberRepository: ITeamMemberRepository,
  ) {}

  async execute(input: {
    teamId: string;
    userId: string;
    newRole: TeamRole;
  }): Promise<Result<TeamMember>> {
    const { teamId, userId, newRole } = input;

    try {
      console.log("UpdateTeamMemberRole: Input received:", { teamId, userId, newRole });

      // Find the team member record to update
      const existingMembers = await this.teamMemberRepository.findByTeamId(teamId);
      if (!existingMembers.success || !existingMembers.data) {
        return makeError("Team not found or has no members");
      }

      const memberToUpdate = existingMembers.data.find((member) => member.userId === userId);
      if (!memberToUpdate) {
        return makeError("User is not a member of this team");
      }

      console.log("UpdateTeamMemberRole: Updating member:", memberToUpdate.id, "to role:", newRole);
      const result = await this.teamMemberRepository.updateMember(memberToUpdate.id, {
        role: newRole,
      });

      if (!result.success || !result.data) {
        return makeError(result.error ?? "Failed to update team member role");
      }

      console.log("UpdateTeamMemberRole: Successfully updated member role");
      return makeSuccess(result.data);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
      return makeError(errorMessage);
    }
  }
}

@injectable()
export class SearchTeams {
  constructor(
    @inject(INJECTION_TOKENS.ITeamRepository)
    private readonly teamRepository: ITeamRepository,
  ) {}

  async execute(searchParams: TeamSearch): Promise<Result<Team[]>> {
    const res = await this.teamRepository.search(searchParams);

    if (!res.success) {
      return makeError(res.error ?? "Failed to search teams");
    }

    return makeSafeSuccess(TeamSchema.array(), res.data);
  }
}

@injectable()
export class GetEnrichedTeams {
  constructor(
    @inject(INJECTION_TOKENS.ITeamRepository)
    private readonly teamRepository: ITeamRepository,
    @inject(INJECTION_TOKENS.ITeamMemberRepository)
    private readonly teamMemberRepository: ITeamMemberRepository,
    @inject(INJECTION_TOKENS.ITicketRepository)
    private readonly ticketRepository: ITicketRepository,
    @inject(INJECTION_TOKENS.IUserRepository)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(): Promise<Result<EnrichedTeam[]>> {
    console.log("GetEnrichedTeams: Starting execution");

    const teamsRes = await this.teamRepository.findAll();
    console.log("GetEnrichedTeams: Teams result:", teamsRes);

    if (!teamsRes.success || !teamsRes.data) {
      console.error("GetEnrichedTeams: Failed to load teams:", teamsRes.error);
      return makeError("Failed to load teams");
    }

    console.log("GetEnrichedTeams: Found teams:", teamsRes.data.length);
    const enrichedTeams: EnrichedTeam[] = [];

    for (const team of teamsRes.data) {
      console.log("GetEnrichedTeams: Processing team:", team.id, team.name);

      try {
        const [leaderRes, membersRes, ticketsRes] = await Promise.all([
          this.teamMemberRepository.findTeamLead(team.id),
          this.teamMemberRepository.findByTeamId(team.id),
          this.ticketRepository.findByTeamId(team.id),
        ]);

        console.log("GetEnrichedTeams: Team data for", team.name, {
          leader: leaderRes.success,
          membersCount: membersRes.data?.length ?? 0,
          ticketsCount: ticketsRes.data?.length ?? 0,
        });

        const leader =
          leaderRes.success && leaderRes.data
            ? await this.userRepository.findById(leaderRes.data.userId)
            : null;

        const enrichedTeam = {
          ...team,
          manager: leader?.success ? leader.data : null,
          memberCount: membersRes.data?.length ?? 0,
          activeTickets:
            ticketsRes.data?.filter((t) => t.status !== TicketStatus.Resolved).length ?? 0,
        };

        console.log("GetEnrichedTeams: Created enriched team:", enrichedTeam);
        enrichedTeams.push(enrichedTeam);
      } catch (error) {
        console.error("GetEnrichedTeams: Error processing team", team.id, error);
        // Continue with other teams even if one fails
        enrichedTeams.push({
          ...team,
          manager: null,
          memberCount: 0,
          activeTickets: 0,
        });
      }
    }

    console.log("GetEnrichedTeams: Final enriched teams count:", enrichedTeams.length);
    return makeSafeSuccess(EnrichedTeamSchema.array(), enrichedTeams);
  }
}
