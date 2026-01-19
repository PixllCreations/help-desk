import { type IAuthService } from "@/src/application/services/Auth.service";
import { makeError } from "@/src/entities/schemas";
import { createApiResponse } from "@/src/interface-adapters/middleware/response.middleware";
import type { Logger } from "@/src/infrastructure/logger";
import { type NextRequest } from "next/server";
import { container } from "tsyringe";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import { type User } from "@/src/entities/models/user.entity";

export async function userAuthMiddleware(
  request: NextRequest,
  targetUserId: string,
  logger: Logger,
): Promise<Response | { userId: string }> {
  try {
    const authService = container.resolve<IAuthService>(INJECTION_TOKENS.IAuthService);
    const currentUser = await authService.getCurrentUserId();

    if (!currentUser.success || !currentUser.data) {
      logger.warn("User authentication failed", { error: currentUser.error });
      return createApiResponse(makeError("Unauthorized"), 401);
    }

    if (targetUserId !== (currentUser.data as unknown as User["id"])) {
      logger.warn("User attempted to access unauthorized resource", {
        targetUserId,
        currentUserId: currentUser.data,
      });
      return createApiResponse(makeError("Forbidden - Cannot access other user's resources"), 403);
    }

    return { userId: currentUser.data as unknown as User["id"] };
  } catch (error) {
    logger.error("Error in user auth middleware", { error });
    return createApiResponse(makeError("Internal server error"), 500);
  }
}
