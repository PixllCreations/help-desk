import type { Result } from "@/src/entities/schemas";

export interface UserWithRoles {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  isStaff: boolean;
}

/**
 * Authentication Service Interface
 * Handles external authentication provider integration (e.g., Clerk)
 */
export interface IAuthService {
  // User authentication
  getCurrentUserId(): Promise<Result<string>>;
  getCurrentUser(): Promise<Result<UserWithRoles>>;

  // User validation
  validateUser(clerkId: string): Promise<Result<boolean>>;

  // Session management
  getSessionToken(): Promise<Result<string>>;
  signOut(): Promise<Result<{ message: string }>>;
}
