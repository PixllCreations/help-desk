import type {
  CreateTeam,
  UpdateTeam,
  DeleteTeam,
  SearchTeams,
  GetTeam,
  UpdateTeamMembers,
  GetEnrichedTeams,
  GetTeamMembers,
  AddTeamMember,
  RemoveTeamMember,
  UpdateTeamMemberRole,
} from "../../application/use-cases/Team.uc";
import { PerformancePeriod } from "@/src/entities/enums/team/PerformancePeriod.enum";
import { BaseController, ControllerResponse } from "./Base.controller";
import { injectable, inject } from "tsyringe";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import {
  CreateTeamDTO,
  TeamDTO,
  TeamMemberDTO,
  TeamSearchDTO,
  UpdateTeamDTO,
  UpdateTeamMemberDTO,
} from "../dtos/team.dto";
import { TeamPerformance } from "@/src/entities/models";
import { EnrichedTeam } from "@/src/entities/schemas/team/team.enriched.schema";

@injectable()
export class TeamController extends BaseController {
  constructor(
    @inject(INJECTION_TOKENS.CreateTeam)
    private readonly createTeamUseCase: CreateTeam,
    @inject(INJECTION_TOKENS.UpdateTeam)
    private readonly updateTeamUseCase: UpdateTeam,
    @inject(INJECTION_TOKENS.DeleteTeam)
    private readonly deleteTeamUseCase: DeleteTeam,
    @inject(INJECTION_TOKENS.GetTeam)
    private readonly getTeamUseCase: GetTeam,
    @inject(INJECTION_TOKENS.SearchTeams)
    private readonly searchTeamsUseCase: SearchTeams,
    @inject(INJECTION_TOKENS.UpdateTeamMembers)
    private readonly updateTeamMembersUseCase: UpdateTeamMembers,
    @inject(INJECTION_TOKENS.GetEnrichedTeams)
    private readonly getEnrichedTeamsUseCase: GetEnrichedTeams,
    @inject(INJECTION_TOKENS.GetTeamMembers)
    private readonly getTeamMembersUseCase: GetTeamMembers,
    @inject(INJECTION_TOKENS.AddTeamMember)
    private readonly addTeamMemberUseCase: AddTeamMember,
    @inject(INJECTION_TOKENS.RemoveTeamMember)
    private readonly removeTeamMemberUseCase: RemoveTeamMember,
    @inject(INJECTION_TOKENS.UpdateTeamMemberRole)
    private readonly updateTeamMemberRoleUseCase: UpdateTeamMemberRole,
  ) {
    super();
  }

  async createTeam(data: CreateTeamDTO): Promise<ControllerResponse<TeamDTO>> {
    return this.execute(
      async () => {
        const result = await this.createTeamUseCase.execute({ data });
        if (!result.success) {
          return this.error(result.error ?? "Failed to create team");
        }
        return this.success(result.data);
      },
      { data },
    );
  }

  async updateTeam(updates: UpdateTeamDTO): Promise<ControllerResponse<TeamDTO>> {
    return this.execute(
      async () => {
        const result = await this.updateTeamUseCase.execute({ id: updates.id, updates });
        if (!result.success) {
          return this.error(result.error ?? "Failed to update team");
        }
        return this.success(result.data);
      },
      { updates },
    );
  }

  async deleteTeam(id: string): Promise<ControllerResponse<{ message: string }>> {
    return this.execute(
      async () => {
        const result = await this.deleteTeamUseCase.execute({ id });
        if (!result.success) {
          return this.error(result.error ?? "Failed to delete team");
        }
        return this.success(result.data);
      },
      { id },
    );
  }

  async getTeam(id: string): Promise<ControllerResponse<TeamDTO>> {
    return this.execute(
      async () => {
        const result = await this.getTeamUseCase.execute({ id });
        if (!result.success || !result.data) {
          return this.error(result.error ?? "Failed to get team details");
        }
        return this.success(result.data);
      },
      { id },
    );
  }

  async searchTeams(searchParams: TeamSearchDTO): Promise<ControllerResponse<TeamDTO[]>> {
    return this.execute(
      async () => {
        const result = await this.searchTeamsUseCase.execute(searchParams);
        if (!result.success) {
          return this.error(result.error ?? "Failed to search teams");
        }
        return this.success(result.data);
      },
      { searchParams },
    );
  }

  async getTeamMembers(teamId: string): Promise<ControllerResponse<TeamMemberDTO[]>> {
    return this.execute(
      async () => {
        const result = await this.getTeamMembersUseCase.execute(teamId);
        if (!result.success) {
          return this.error(result.error ?? "Failed to get team members");
        }
        return this.success(result.data);
      },
      { teamId },
    );
  }

  async updateTeamMembers(
    memberUpdates: Array<{ id: string; updates: UpdateTeamMemberDTO }>,
  ): Promise<ControllerResponse<TeamMemberDTO[]>> {
    return this.execute(
      async () => {
        const result = await this.updateTeamMembersUseCase.execute(memberUpdates);
        if (!result.success) {
          return this.error(result.error ?? "Failed to update team members");
        }
        return this.success(result.data);
      },
      { memberUpdates },
    );
  }

  async getTeamPerformance(
    teamId: string,
    period: PerformancePeriod,
  ): Promise<ControllerResponse<TeamPerformance | null>> {
    return this.error("Not implemented");
  }

  async addTeamMember(
    teamId: string,
    userEmail: string,
    role: string,
  ): Promise<ControllerResponse<TeamMemberDTO>> {
    return this.execute(
      async () => {
        console.log("TeamController.addTeamMember: Input received:", { teamId, userEmail, role });

        const result = await this.addTeamMemberUseCase.execute({
          teamId,
          userEmail,
          role: role as any, // Convert string to TeamRole enum
        });

        console.log("TeamController.addTeamMember: Use case result:", result);

        if (!result.success) {
          console.error("TeamController.addTeamMember: Use case failed:", result.error);
          return this.error(result.error ?? "Failed to add team member");
        }

        console.log("TeamController.addTeamMember: Success, returning data:", result.data);
        return this.success(result.data);
      },
      { teamId, userEmail, role },
    );
  }

  async removeTeamMember(
    teamId: string,
    userId: string,
  ): Promise<ControllerResponse<{ message: string }>> {
    return this.execute(
      async () => {
        console.log("TeamController.removeTeamMember: Input received:", { teamId, userId });

        const result = await this.removeTeamMemberUseCase.execute({ teamId, userId });

        console.log("TeamController.removeTeamMember: Use case result:", result);

        if (!result.success) {
          console.error("TeamController.removeTeamMember: Use case failed:", result.error);
          return this.error(result.error ?? "Failed to remove team member");
        }

        console.log("TeamController.removeTeamMember: Success");
        return this.success(result.data);
      },
      { teamId, userId },
    );
  }

  async updateTeamMemberRole(
    teamId: string,
    userId: string,
    newRole: string,
  ): Promise<ControllerResponse<TeamMemberDTO>> {
    return this.execute(
      async () => {
        console.log("TeamController.updateTeamMemberRole: Input received:", {
          teamId,
          userId,
          newRole,
        });

        const result = await this.updateTeamMemberRoleUseCase.execute({
          teamId,
          userId,
          newRole: newRole as any, // Convert string to TeamRole enum
        });

        console.log("TeamController.updateTeamMemberRole: Use case result:", result);

        if (!result.success) {
          console.error("TeamController.updateTeamMemberRole: Use case failed:", result.error);
          return this.error(result.error ?? "Failed to update team member role");
        }

        console.log("TeamController.updateTeamMemberRole: Success, returning data:", result.data);
        return this.success(result.data);
      },
      { teamId, userId, newRole },
    );
  }

  async getEnrichedTeams(): Promise<ControllerResponse<EnrichedTeam[]>> {
    const result = await this.getEnrichedTeamsUseCase.execute();

    if (!result.success || !result.data) {
      return this.error(result.error ?? "Failed to fetch enriched teams");
    }

    return this.success(result.data);
  }
}
