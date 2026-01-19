"use server";

import { container } from "@/di/container";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import { TeamController } from "@/src/interface-adapters/controllers";
import { TeamDTO } from "@/src/interface-adapters/dtos/team.dto";
import { EnrichedTeam } from "@/src/entities/schemas/team/team.enriched.schema";
import { CreateTeamOptions, UpdateTeamOptions } from "@/src/entities/schemas/team/Team.schema";
import { revalidatePath } from "next/cache";

export async function getTeams(): Promise<TeamDTO[]> {
  try {
    const teamController = container.resolve<TeamController>(INJECTION_TOKENS.TeamController);
    const result = await teamController.searchTeams({ limit: 100, offset: 0 });

    if (!result.success || !result.data) {
      return [];
    }

    return result.data;
  } catch (error) {
    console.error("Error getting teams:", error);
    return [];
  }
}

export async function getEnrichedTeams(): Promise<EnrichedTeam[]> {
  try {
    const controller = container.resolve<TeamController>(INJECTION_TOKENS.TeamController);
    const result = await controller.getEnrichedTeams();

    if (!result.success || !result.data) {
      console.error("GetEnrichedTeams failed:", result.error);
      return [];
    }

    return result.data;
  } catch (error) {
    console.error("Error getting enriched teams:", error);
    return [];
  }
}

export async function createTeam(
  data: CreateTeamOptions,
): Promise<{ success: boolean; error?: string; team?: TeamDTO }> {
  try {
    const teamController = container.resolve<TeamController>(INJECTION_TOKENS.TeamController);
    const result = await teamController.createTeam(data);

    if (!result.success || !result.data) {
      return { success: false, error: result.error || "Failed to create team" };
    }

    revalidatePath("/dashboard/teams");
    return { success: true, team: result.data };
  } catch (error) {
    console.error("Error creating team:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to create team",
    };
  }
}

export async function updateTeam(
  data: UpdateTeamOptions,
): Promise<{ success: boolean; error?: string; team?: TeamDTO }> {
  try {
    const teamController = container.resolve<TeamController>(INJECTION_TOKENS.TeamController);
    const result = await teamController.updateTeam(data);

    if (!result.success || !result.data) {
      return { success: false, error: result.error || "Failed to update team" };
    }

    revalidatePath("/dashboard/teams");
    return { success: true, team: result.data };
  } catch (error) {
    console.error("Error updating team:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to update team",
    };
  }
}

export async function addTeamMember(
  teamId: string,
  userEmail: string,
  role: string,
): Promise<{ success: boolean; error?: string; member?: any }> {
  try {
    console.log("addTeamMember server action: Input received:", { teamId, userEmail, role });

    const teamController = container.resolve<TeamController>(INJECTION_TOKENS.TeamController);
    console.log("addTeamMember server action: Controller resolved");

    const result = await teamController.addTeamMember(teamId, userEmail, role);
    console.log("addTeamMember server action: Controller result:", result);

    if (!result.success || !result.data) {
      console.error("addTeamMember server action: Controller failed:", result.error);
      return { success: false, error: result.error || "Failed to add team member" };
    }

    console.log("addTeamMember server action: Success, revalidating path");
    revalidatePath("/dashboard/teams");
    return { success: true, member: result.data };
  } catch (error) {
    console.error("addTeamMember server action: Exception:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to add team member",
    };
  }
}

export async function removeTeamMember(
  teamId: string,
  userId: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    console.log("removeTeamMember server action: Input received:", { teamId, userId });

    const teamController = container.resolve<TeamController>(INJECTION_TOKENS.TeamController);
    const result = await teamController.removeTeamMember(teamId, userId);

    if (!result.success) {
      console.error("removeTeamMember server action: Controller failed:", result.error);
      return { success: false, error: result.error || "Failed to remove team member" };
    }

    console.log("removeTeamMember server action: Success, revalidating path");
    revalidatePath("/dashboard/teams");
    return { success: true };
  } catch (error) {
    console.error("removeTeamMember server action: Exception:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to remove team member",
    };
  }
}

export async function updateTeamMemberRole(
  teamId: string,
  userId: string,
  newRole: string,
): Promise<{ success: boolean; error?: string; member?: any }> {
  try {
    console.log("updateTeamMemberRole server action: Input received:", { teamId, userId, newRole });

    const teamController = container.resolve<TeamController>(INJECTION_TOKENS.TeamController);
    const result = await teamController.updateTeamMemberRole(teamId, userId, newRole);

    if (!result.success || !result.data) {
      console.error("updateTeamMemberRole server action: Controller failed:", result.error);
      return { success: false, error: result.error || "Failed to update team member role" };
    }

    console.log("updateTeamMemberRole server action: Success, revalidating path");
    revalidatePath("/dashboard/teams");
    return { success: true, member: result.data };
  } catch (error) {
    console.error("updateTeamMemberRole server action: Exception:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to update team member role",
    };
  }
}

export async function deleteTeam(teamId: string): Promise<{ success: boolean; error?: string }> {
  try {
    console.log("deleteTeam server action: Input received:", { teamId });

    const teamController = container.resolve<TeamController>(INJECTION_TOKENS.TeamController);
    const result = await teamController.deleteTeam(teamId);

    console.log("deleteTeam server action: Controller result:", result);

    if (!result.success) {
      console.error("deleteTeam server action: Controller failed:", result.error);
      return { success: false, error: result.error || "Failed to delete team" };
    }

    console.log("deleteTeam server action: Success, revalidating path");
    revalidatePath("/dashboard/teams");
    return { success: true };
  } catch (error) {
    console.error("deleteTeam server action: Exception:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to delete team",
    };
  }
}
