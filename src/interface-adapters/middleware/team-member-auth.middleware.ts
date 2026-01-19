import { type NextRequest } from "next/server";
import { container } from "@/di/container";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import { type IAuthService } from "@/src/application/services/Auth.service";
import { type ITeamMemberRepository } from "@/src/application/repositories/team.repository";
import { makeError } from "@/src/entities/schemas";
import { createApiResponse } from "@/src/interface-adapters/middleware/response.middleware";
import type { Logger } from "@/src/infrastructure/logger";

export interface TeamMemberAuthResult {
  authorized: boolean;
  response?: Response;
  user?: {
    id: string;
    teamId: string;
    role: string;
  };
}

export async function authorizeTeamMember(
  request: NextRequest,
  teamId: string,
): Promise<TeamMemberAuthResult> {
  const logger = container.resolve<Logger>(INJECTION_TOKENS.ILogger);
  const authService = container.resolve<IAuthService>(INJECTION_TOKENS.IAuthService);
  const teamMemberRepo = container.resolve<ITeamMemberRepository>(
    INJECTION_TOKENS.ITeamMemberRepository,
  );

  try {
    // Get current user
    const currentUser = await authService.getCurrentUserId();
    if (!currentUser.success || !currentUser.data) {
      logger.warn("Unauthorized team access attempt - no user ID", {
        teamId,
        headers: Object.fromEntries(request.headers),
      });
      return {
        authorized: false,
        response: createApiResponse(makeError("Unauthorized"), 401),
      };
    }

    // Check team membership
    const teamMembers = await teamMemberRepo.findByTeamId(teamId);
    if (!teamMembers.success || !teamMembers.data) {
      logger.error("Failed to verify team membership", {
        teamId,
        userId: currentUser.data,
        error: teamMembers.error,
      });
      return {
        authorized: false,
        response: createApiResponse(makeError("Failed to verify team membership"), 500),
      };
    }

    // Find user's team membership
    const teamMember = teamMembers.data.find((member) => member.userId === currentUser.data);

    if (!teamMember) {
      logger.warn("Unauthorized team access attempt - not a team member", {
        teamId,
        userId: currentUser.data,
      });
      return {
        authorized: false,
        response: createApiResponse(makeError("Forbidden - Not a team member"), 403),
      };
    }

    logger.info("Team member access granted", {
      teamId,
      userId: currentUser.data,
      role: teamMember.role,
    });

    return {
      authorized: true,
      user: {
        id: currentUser.data,
        teamId: teamId,
        role: teamMember.role,
      },
    };
  } catch (error) {
    logger.error("Error during team member authorization", {
      teamId,
      error,
    });
    return {
      authorized: false,
      response: createApiResponse(makeError("Authorization failed"), 500),
    };
  }
}
