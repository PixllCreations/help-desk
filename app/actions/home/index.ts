"use server";

import { container } from "@/di/container";
import type { IAuthService, UserWithRoles } from "@/src/application/services/Auth.service";
import { ensureUserExists } from "@/app/actions/users/users";

export async function getUserWithRoles(): Promise<UserWithRoles> {
  const authService = container.resolve<IAuthService>("IAuthService");

  // User should already exist in database due to middleware sync
  // But we'll keep this as a backup for edge cases
  await ensureUserExists();

  const user = await authService.getCurrentUser();

  if (!user.success) {
    throw new Error(user.error);
  }

  return user.data;
}
