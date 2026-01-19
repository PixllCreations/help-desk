import { auth, currentUser, createClerkClient } from "@clerk/nextjs/server";
import { injectable } from "tsyringe";

import type { IAuthService, UserWithRoles } from "@/src/application/services/Auth.service";
import { makeError, makeSuccess, Result } from "@/src/entities/schemas";

/**
 * Clerk Authentication Service Implementation
 * Handles authentication using Clerk
 */
@injectable()
export class ClerkAuthService implements IAuthService {
  private readonly clerkClient = createClerkClient({
    secretKey: process.env.CLERK_SECRET_KEY!,
  });

  async getCurrentUserId(): Promise<Result<string>> {
    try {
      const { userId } = await auth();
      return { success: true, data: userId ?? "" };
    } catch (error) {
      return {
        success: false,
        error: `Failed to get current user ID: ${
          error instanceof Error ? error.message : "Unknown error"
        }`,
      };
    }
  }

  async getCurrentUser(): Promise<Result<UserWithRoles>> {
    try {
      const user = await currentUser();
      if (!user) {
        return { success: false, error: "User not found" };
      }

      // Map Clerk user to our expected format - only include serializable properties
      const mappedUser: UserWithRoles = {
        id: user.id,
        email: user.primaryEmailAddress?.emailAddress || "",
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        avatar: user.imageUrl,
        isStaff: user.emailAddresses.some(
          (email) =>
            email.emailAddress.endsWith("@stiegleredtech.org") &&
            email.verification?.status === "verified",
        ),
      };

      return makeSuccess(mappedUser);
    } catch (error) {
      return makeError(
        `Failed to get current user: ${error instanceof Error ? error.message : "Unknown error"}`,
      );
    }
  }

  async validateUser(clerkId: string): Promise<Result<boolean>> {
    try {
      const user = await this.clerkClient.users.getUser(clerkId);
      return makeSuccess(Boolean(user));
    } catch (error) {
      if ((error as any)?.status === 404) {
        return makeSuccess(false);
      }
      return makeError(
        `Failed to validate user: ${error instanceof Error ? error.message : "Unknown error"}`,
      );
    }
  }

  async getSessionToken(): Promise<Result<string>> {
    try {
      const { getToken } = await auth();
      const token = await getToken();
      return makeSuccess(token as string);
    } catch (error) {
      return makeError(
        `Failed to get session token: ${error instanceof Error ? error.message : "Unknown error"}`,
      );
    }
  }

  async signOut(): Promise<Result<{ message: string }>> {
    // Note: For Next.js App Router, sign out is typically handled client-side
    // This method exists to satisfy the interface but may need to redirect to a sign-out URL
    return makeError("Sign out should be handled client-side in Next.js App Router");
  }

  // Additional helper methods for internal use
  async getUserById(userId: string): Promise<Result<UserWithRoles>> {
    try {
      const user = await this.clerkClient.users.getUser(userId);
      if (!user) {
        return makeError("User not found");
      }

      // Map Clerk user to our expected format - only include serializable properties
      const mappedUser: UserWithRoles = {
        id: user.id,
        email: user.primaryEmailAddress?.emailAddress || "",
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        avatar: user.imageUrl,
        isStaff: user.emailAddresses.some(
          (email) =>
            email.emailAddress.endsWith("@stiegleredtech.org") &&
            email.verification?.status === "verified",
        ),
      };

      return makeSuccess(mappedUser);
    } catch (error) {
      if ((error as any)?.status === 404) {
        return makeError("User not found");
      }
      return makeError(
        `Failed to get user by ID: ${error instanceof Error ? error.message : "Unknown error"}`,
      );
    }
  }

  async isAuthenticated(): Promise<Result<boolean>> {
    try {
      const { userId } = await auth();
      return { success: true, data: Boolean(userId) };
    } catch (error) {
      return {
        success: false,
        error: `Failed to check authentication status: ${
          error instanceof Error ? error.message : "Unknown error"
        }`,
      };
    }
  }

  async hasPermission(permission: string): Promise<Result<boolean>> {
    try {
      const user = await currentUser();
      if (!user) {
        return { success: true, data: false };
      }

      // Check if user has the required permission
      // This would depend on how you structure permissions in Clerk
      // For now, we'll check against user metadata or role
      const userRole = user.publicMetadata?.role as string;
      const permissions = user.publicMetadata?.permissions as string[];

      const hasPermission =
        permissions?.includes(permission) ||
        userRole === "admin" || // Admin has all permissions
        false;

      return { success: true, data: hasPermission };
    } catch (error) {
      return {
        success: false,
        error: `Failed to check permission: ${
          error instanceof Error ? error.message : "Unknown error"
        }`,
      };
    }
  }

  async validateSession(): Promise<Result<boolean>> {
    try {
      const { userId, sessionId } = await auth();

      if (!userId || !sessionId) {
        return { success: true, data: false };
      }

      // Validate the session with Clerk
      const session = await this.clerkClient.sessions.getSession(sessionId);
      const isValid = session && session.status === "active";

      return { success: true, data: isValid };
    } catch (error) {
      return {
        success: false,
        error: `Failed to validate session: ${
          error instanceof Error ? error.message : "Unknown error"
        }`,
      };
    }
  }

  async updateUserMetadata(userId: string, metadata: Record<string, any>): Promise<Result<void>> {
    try {
      await this.clerkClient.users.updateUserMetadata(userId, {
        publicMetadata: metadata,
      });

      return { success: true, data: undefined };
    } catch (error) {
      return {
        success: false,
        error: `Failed to update user metadata: ${
          error instanceof Error ? error.message : "Unknown error"
        }`,
      };
    }
  }
}
