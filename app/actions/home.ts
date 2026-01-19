"use server";

import { container } from "@/di/container";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import { IAuthService, UserWithRoles } from "@/src/application/services/Auth.service";
import { Role } from "@/src/entities/models/user.entity";
import { UserController } from "@/src/interface-adapters/controllers";

export async function getUserWithRoles(): Promise<UserWithRoles | null> {
  try {
    const authService = container.resolve<IAuthService>(INJECTION_TOKENS.IAuthService);
    const result = await authService.getCurrentUser();

    if (!result.success || !result.data) {
      console.error("Error getting current user", result.error);
      return null;
    }

    const controller = container.resolve<UserController>(INJECTION_TOKENS.UserController);
    const userRes = await controller.getUserByAuthId(result.data.id);

    if (userRes.success && userRes.data) {
      return {
        id: userRes.data.id,
        email: userRes.data.email,
        firstName: userRes.data.firstName ?? "",
        lastName: userRes.data.lastName ?? "",
        avatar: userRes.data.avatarUrl ?? "",
        isStaff: userRes.data.role === Role.Staff,
      };
    }

    // If user not found by authId, try by email
    if (!userRes.success && userRes.error === "User not found") {
      console.log("User not found by authId, checking by email");

      // Try to find user by email
      const userByEmailRes = await controller.getUserByEmail(result.data.email);

      if (userByEmailRes.success && userByEmailRes.data) {
        console.log("User found by email, updating authId");

        // User exists with this email but different authId, update it
        const updateRes = await controller.updateUser({
          id: userByEmailRes.data.id,
          authId: result.data.id,
          firstName: result.data.firstName,
          lastName: result.data.lastName,
          avatarUrl: result.data.avatar,
        });

        if (updateRes.success && updateRes.data) {
          console.log("Successfully updated user authId");
          return {
            id: updateRes.data.id,
            email: updateRes.data.email,
            firstName: updateRes.data.firstName ?? "",
            lastName: updateRes.data.lastName ?? "",
            avatar: updateRes.data.avatarUrl ?? "",
            isStaff: updateRes.data.role === Role.Staff,
          };
        }
      }

      // User doesn't exist at all, create new one
      console.log("User not found by email either, creating new user");

      const createRes = await controller.createUser({
        authId: result.data.id,
        email: result.data.email,
        role: result.data.isStaff ? Role.Staff : Role.User,
        firstName: result.data.firstName,
        lastName: result.data.lastName,
        avatarUrl: result.data.avatar,
      });

      if (!createRes.success || !createRes.data) {
        console.error("Error creating user in db", createRes.error);
        throw new Error("Internal Server Error");
      }

      console.log("Successfully created new user");
      return {
        id: createRes.data.id,
        email: createRes.data.email,
        firstName: createRes.data.firstName ?? "",
        lastName: createRes.data.lastName ?? "",
        avatar: createRes.data.avatarUrl ?? "",
        isStaff: createRes.data.role === Role.Staff,
      };
    } else if (!userRes.success) {
      // Some other error occurred
      console.error("Error getting user by auth id", userRes.error);
      throw new Error("Internal Server Error");
    }

    // This should never be reached, but just in case
    console.error("Unexpected state in getUserWithRoles");
    return null;
  } catch (error) {
    console.error("Error getting user with roles:", error);
    return null;
  }
}
