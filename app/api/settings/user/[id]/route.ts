import "reflect-metadata";
import { NextRequest } from "next/server";
import { container } from "tsyringe";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import { userAuthMiddleware } from "@/src/interface-adapters/middleware/user-auth.middleware";
import { createApiResponse } from "@/src/interface-adapters/middleware/response.middleware";
import { makeError, makeSafeSuccess, makeSuccess } from "@/src/entities/schemas";
import { UserSettingsSchema, type UserSettings } from "@/src/entities/models/UserSettings.entity";
import {
  GetUserSettingsById,
  UpdateUserSettings,
  DeleteUserSettings,
  ResetUserSettings,
} from "@/src/application/use-cases/Settings.uc";
import { type Logger } from "@/src/infrastructure/logger";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const logger = container.resolve<Logger>(INJECTION_TOKENS.ILogger);
  const { id } = await params;

  const authResult = await userAuthMiddleware(request, id, logger);
  if (authResult instanceof Response) return authResult;

  try {
    const useCase = container.resolve<GetUserSettingsById>(INJECTION_TOKENS.GetUserSettingsById);
    const result = await useCase.execute({ id });

    if (!result.success || !result.data) {
      logger.warn("Failed to get user settings", { error: result.error, userId: id });
      return createApiResponse(makeError(result.error ?? "Failed to get user settings"), 400);
    }

    return createApiResponse(makeSafeSuccess(UserSettingsSchema, result.data));
  } catch (error) {
    logger.error("Error getting user settings", { error, userId: id });
    return createApiResponse(makeError("Internal server error"), 500);
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const logger = container.resolve<Logger>(INJECTION_TOKENS.ILogger);
  const { id } = await params;

  const authResult = await userAuthMiddleware(request, id, logger);
  if (authResult instanceof Response) return authResult;

  try {
    const body = await request.json();
    const useCase = container.resolve<UpdateUserSettings>(INJECTION_TOKENS.UpdateUserSettings);
    const result = await useCase.execute({ id, settings: body });

    if (!result.success || !result.data) {
      logger.warn("Failed to update user settings", { error: result.error, userId: id });
      return createApiResponse(makeError(result.error ?? "Failed to update user settings"), 400);
    }

    return createApiResponse(makeSafeSuccess(UserSettingsSchema, result.data));
  } catch (error) {
    logger.error("Error updating user settings", { error, userId: id });
    return createApiResponse(makeError("Internal server error"), 500);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const logger = container.resolve<Logger>(INJECTION_TOKENS.ILogger);
  const { id } = await params;

  const authResult = await userAuthMiddleware(request, id, logger);
  if (authResult instanceof Response) return authResult;

  try {
    const useCase = container.resolve<DeleteUserSettings>(INJECTION_TOKENS.DeleteUserSettings);
    const result = await useCase.execute({ id });

    if (!result.success) {
      logger.warn("Failed to delete user settings", { error: result.error, userId: id });
      return createApiResponse(makeError(result.error ?? "Failed to delete user settings"), 400);
    }

    return createApiResponse(
      makeSuccess({ message: "User settings deleted successfully" } as const),
    );
  } catch (error) {
    logger.error("Error deleting user settings", { error, userId: id });
    return createApiResponse(makeError("Internal server error"), 500);
  }
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const logger = container.resolve<Logger>(INJECTION_TOKENS.ILogger);
  const { id } = await params;

  const authResult = await userAuthMiddleware(request, id, logger);
  if (authResult instanceof Response) return authResult;

  try {
    const useCase = container.resolve<ResetUserSettings>(INJECTION_TOKENS.ResetUserSettings);
    const result = await useCase.execute({ id });

    if (!result.success || !result.data) {
      logger.warn("Failed to reset user settings", { error: result.error, userId: id });
      return createApiResponse(makeError(result.error ?? "Failed to reset user settings"), 400);
    }

    return createApiResponse(makeSafeSuccess(UserSettingsSchema, result.data));
  } catch (error) {
    logger.error("Error resetting user settings", { error, userId: id });
    return createApiResponse(makeError("Internal server error"), 500);
  }
}
