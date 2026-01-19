import "reflect-metadata";
import { type NextRequest } from "next/server";
import { container } from "@/di/container";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import { type TeamSettings } from "@/src/entities/models/TeamSettings.entity";
import { makeError, makeSuccess } from "@/src/entities/schemas";
import type { Logger } from "@/src/infrastructure/logger";
import { authorizeTeamMember } from "@/src/interface-adapters/middleware/team-member-auth.middleware";
import { createApiResponse } from "@/src/interface-adapters/middleware/response.middleware";
import {
  GetTeamSettingsById,
  UpdateTeamSettings,
  DeleteTeamSettings,
} from "@/src/application/use-cases/Settings.uc";

export const dynamic = "force-dynamic";
export const revalidate = 0; // Don't cache team settings

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const logger = container.resolve<Logger>(INJECTION_TOKENS.ILogger);

  try {
    const { id } = await params;

    // Verify team member authorization
    const authResult = await authorizeTeamMember(request, id);
    if (!authResult.authorized) {
      return authResult.response;
    }

    // Get team settings
    const getTeamSettings = container.resolve<GetTeamSettingsById>(
      INJECTION_TOKENS.GetTeamSettingsById,
    );

    const result = await getTeamSettings.execute({ id });

    if (!result.success) {
      logger.error("Failed to get team settings", { error: result.error });
      return createApiResponse(makeError(result.error), 500);
    }

    logger.info("Successfully retrieved team settings", {
      teamId: id,
      userId: authResult.user?.id,
    });
    return createApiResponse(makeSuccess(result.data));
  } catch (error) {
    logger.error("Unhandled error in team settings endpoint", { error });
    return createApiResponse(makeError("Failed to get team settings due to internal error"), 500);
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const logger = container.resolve<Logger>(INJECTION_TOKENS.ILogger);

  try {
    // Verify team member authorization
    const { id } = await params;
    const authResult = await authorizeTeamMember(request, id);
    if (!authResult.authorized) {
      return authResult.response;
    }

    // Parse and validate request body
    let body: Partial<TeamSettings>;
    try {
      body = await request.json();
    } catch (error) {
      logger.warn("Invalid request body", { error });
      return createApiResponse(makeError("Invalid request body"), 400);
    }

    // Update team settings
    const updateTeamSettings = container.resolve<UpdateTeamSettings>(
      INJECTION_TOKENS.UpdateTeamSettings,
    );

    const result = await updateTeamSettings.execute({
      id,
      settings: body,
    });

    if (!result.success) {
      logger.error("Failed to update team settings", { error: result.error });
      return createApiResponse(makeError(result.error), 500);
    }

    logger.info("Successfully updated team settings", {
      teamId: id,
      userId: authResult.user?.id,
    });
    return createApiResponse(makeSuccess(result.data));
  } catch (error) {
    logger.error("Unhandled error in team settings endpoint", { error });
    return createApiResponse(
      makeError("Failed to update team settings due to internal error"),
      500,
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const logger = container.resolve<Logger>(INJECTION_TOKENS.ILogger);

  try {
    // Verify team member authorization
    const { id } = await params;
    const authResult = await authorizeTeamMember(request, id);
    if (!authResult.authorized) {
      return authResult.response;
    }

    // Delete team settings
    const deleteTeamSettings = container.resolve<DeleteTeamSettings>(
      INJECTION_TOKENS.DeleteTeamSettings,
    );

    const result = await deleteTeamSettings.execute({ id });

    if (!result.success) {
      logger.error("Failed to delete team settings", { error: result.error });
      return createApiResponse(makeError(result.error), 500);
    }

    logger.info("Successfully deleted team settings", {
      teamId: id,
      userId: authResult.user?.id,
    });
    return createApiResponse(makeSuccess(result.data));
  } catch (error) {
    logger.error("Unhandled error in team settings endpoint", { error });
    return createApiResponse(
      makeError("Failed to delete team settings due to internal error"),
      500,
    );
  }
}
