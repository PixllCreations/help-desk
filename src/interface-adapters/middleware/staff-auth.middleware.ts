import { type NextRequest } from "next/server";
import { container } from "tsyringe";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import { IAuthService } from "@/src/application/services/Auth.service";
import { UserController } from "@/src/interface-adapters/controllers";
import { makeError } from "@/src/entities/schemas";
import { createApiResponse } from "@/src/interface-adapters/middleware/response.middleware";
import { Role } from "@/src/entities/enums/user/UserRole.enum";
import type { Logger } from "@/src/infrastructure/logger";
import { CreateUserDTOSchema } from "@/src/interface-adapters/dtos/user.dto";

export interface StaffAuthResult {
  authorized: boolean;
  response?: Response;
  user?: {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    role: Role;
  };
}

export async function authorizeStaffAccess(request: NextRequest): Promise<StaffAuthResult> {
  const logger = container.resolve<Logger>(INJECTION_TOKENS.ILogger);
  const authService = container.resolve<IAuthService>(INJECTION_TOKENS.IAuthService);

  try {
    const currentUserId = await authService.getCurrentUserId();

    if (!currentUserId.success || !currentUserId.data) {
      logger.warn("Unauthorized access attempt - no user ID", {
        headers: Object.fromEntries(request.headers),
      });
      return {
        authorized: false,
        response: createApiResponse(makeError("Unauthorized"), 401),
      };
    }

    // Get complete user information from database
    const userController = container.resolve<UserController>(INJECTION_TOKENS.UserController);

    // First try to find user by authId
    let userResult = await userController.getUserByAuthId(currentUserId.data);

    // If user doesn't exist by authId, get Clerk data and check by email
    if (!userResult.success || !userResult.data) {
      logger.info("User not found by authId, checking by email", {
        authId: currentUserId.data,
      });

      // Get user data from Clerk
      const clerkUserResult = await authService.getCurrentUser();
      if (!clerkUserResult.success || !clerkUserResult.data) {
        logger.warn("Failed to get Clerk user data", {
          userId: currentUserId.data,
          error: clerkUserResult.error,
        });
        return {
          authorized: false,
          response: createApiResponse(makeError("User not found"), 401),
        };
      }

      const clerkUser = clerkUserResult.data;

      // Try to find user by email
      const userByEmailResult = await userController.getUserByEmail(clerkUser.email ?? "");

      if (userByEmailResult.success && userByEmailResult.data) {
        // User exists with same email but different authId - update the authId
        logger.info("User found by email with different authId, updating authId", {
          existingUserId: userByEmailResult.data.id,
          oldAuthId: userByEmailResult.data.authId,
          newAuthId: currentUserId.data,
          email: clerkUser.email ?? "",
        });

        const updateResult = await userController.updateUser({
          id: userByEmailResult.data.id,
          authId: currentUserId.data,
          firstName: clerkUser.firstName ?? "",
          lastName: clerkUser.lastName ?? "",
        });

        if (!updateResult.success || !updateResult.data) {
          logger.error("Failed to update user authId during authorization", {
            error: updateResult.error,
            userId: userByEmailResult.data.id,
            email: clerkUser.email ?? "",
          });
          return {
            authorized: false,
            response: createApiResponse(makeError("Failed to update user account"), 500),
          };
        }

        logger.info("Successfully updated user authId during authorization", {
          userId: userByEmailResult.data.id,
          email: clerkUser.email ?? "",
          newAuthId: currentUserId.data,
        });

        userResult = updateResult;
      } else {
        // User doesn't exist at all - create new user
        logger.info("User not found by email either, creating new user", {
          authId: currentUserId.data,
          email: clerkUser.email ?? "",
        });

        // Determine role based on email entities
        const isStaff = clerkUser.email.endsWith("@stiegleredtech.org");
        const role = isStaff ? Role.Staff : Role.User;

        // Validate user data against schema
        const userData = {
          authId: currentUserId.data,
          email: clerkUser.email ?? "",
          firstName: clerkUser.firstName ?? "",
          lastName: clerkUser.lastName ?? "",
          role: role,
          isActive: true,
        };

        try {
          const validatedData = CreateUserDTOSchema.parse(userData);

          logger.info("Creating user with validated data", validatedData);

          // Create user in database
          const createUserResult = await userController.createUser(validatedData);

          logger.info("User creation result", {
            success: createUserResult.success,
            error: createUserResult.error,
            hasData: !!createUserResult.data,
            timestamp: createUserResult.timestamp,
          });

          if (!createUserResult.success || !createUserResult.data) {
            logger.error("Failed to create user in database during authorization", {
              error: createUserResult.error,
              errorCode: createUserResult.errorCode,
              userId: currentUserId.data,
              email: clerkUser.email ?? "",
              fullResult: createUserResult,
            });
            return {
              authorized: false,
              response: createApiResponse(makeError("Failed to create user account"), 500),
            };
          }

          logger.info("Successfully created user in database during authorization", {
            userId: currentUserId.data,
            email: clerkUser.email ?? "",
            role: role,
            createdUserId: createUserResult.data.id,
          });

          userResult = createUserResult;
        } catch (error) {
          logger.error("Failed to validate user data during authorization", {
            error: error instanceof Error ? error.message : String(error),
            userId: currentUserId.data,
            email: clerkUser.email ?? "",
            userData,
          });
          return {
            authorized: false,
            response: createApiResponse(makeError("Invalid user data"), 400),
          };
        }
      }
    }

    const user = userResult.data!;

    // Allow access if user is staff or admin
    if (user.role === Role.Staff || user.role === Role.Admin) {
      logger.info("Staff access granted", {
        userId: user.id,
        role: user.role,
      });
      return {
        authorized: true,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName ?? "",
          lastName: user.lastName ?? "",
          role: user.role,
        },
      };
    }

    logger.warn("Unauthorized access attempt - insufficient role", {
      userId: user.id,
      role: user.role,
    });
    return {
      authorized: false,
      response: createApiResponse(makeError("Forbidden - Staff access only"), 403),
    };
  } catch (error) {
    logger.error("Error during staff authorization", {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    });
    return {
      authorized: false,
      response: createApiResponse(makeError("Authorization failed"), 500),
    };
  }
}
