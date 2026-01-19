"use server";

import { container } from "@/di/container";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import { UserController } from "@/src/interface-adapters/controllers";
import { UserDTO, CreateUserDTOSchema } from "@/src/interface-adapters/dtos/user.dto";
import { IAuthService } from "@/src/application/services/Auth.service";
import { IUserRepository } from "@/src/application/repositories/User.repository";
import { Role } from "@/src/entities/enums";

export async function getUsers(): Promise<UserDTO[]> {
  try {
    const userController = container.resolve<UserController>(INJECTION_TOKENS.UserController);
    const result = await userController.searchUsers({ limit: 100, offset: 0 });

    if (!result.success || !result.data) {
      return [];
    }

    return result.data;
  } catch (error) {
    console.error("Error getting users:", error);
    return [];
  }
}

export async function getUser(id: string): Promise<UserDTO | null> {
  try {
    const userController = container.resolve<UserController>(INJECTION_TOKENS.UserController);
    const result = await userController.getUser(id);

    if (!result.success || !result.data) {
      return null;
    }

    return result.data;
  } catch (error) {
    console.error("Error getting user:", error);
    return null;
  }
}

export async function ensureUserExists(): Promise<UserDTO> {
  try {
    const authService = container.resolve<IAuthService>(INJECTION_TOKENS.IAuthService);
    const userRepository = container.resolve<IUserRepository>(INJECTION_TOKENS.IUserRepository);
    const userController = container.resolve<UserController>(INJECTION_TOKENS.UserController);

    // Get current user from Clerk
    const currentUserResult = await authService.getCurrentUser();
    if (!currentUserResult.success || !currentUserResult.data) {
      throw new Error("User not authenticated");
    }

    const clerkUser = currentUserResult.data;
    const currentUserId = await authService.getCurrentUserId();

    if (!currentUserId.success || !currentUserId.data) {
      throw new Error("Could not get user ID");
    }

    // First, try to find user by authId
    const existingUserByAuthId = await userRepository.findByAuthId(currentUserId.data);

    if (existingUserByAuthId.success && existingUserByAuthId.data) {
      return existingUserByAuthId.data;
    }

    // If not found by authId, try by email
    const existingUserByEmail = await userRepository.findByEmail(clerkUser.email);

    if (existingUserByEmail.success && existingUserByEmail.data) {
      // User exists with this email but different authId, update the authId
      const updateResult = await userController.updateUser({
        id: existingUserByEmail.data.id,
        authId: currentUserId.data,
      });

      if (updateResult.success && updateResult.data) {
        return updateResult.data;
      }
    }

    // User doesn't exist, create it
    const isStaff = clerkUser.isStaff;
    const role = isStaff ? Role.Staff : Role.User;

    const userData = {
      authId: currentUserId.data,
      email: clerkUser.email,
      firstName: clerkUser.firstName,
      lastName: clerkUser.lastName,
      role: role,
      isActive: true,
    };

    const validatedData = CreateUserDTOSchema.parse(userData);
    const createResult = await userController.createUser(validatedData);

    if (!createResult.success || !createResult.data) {
      throw new Error("Failed to create user");
    }

    return createResult.data;
  } catch (error) {
    console.error("Error ensuring user exists:", error);
    throw error;
  }
}
