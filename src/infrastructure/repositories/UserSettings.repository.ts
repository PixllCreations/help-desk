import { injectable } from "tsyringe";
import { db, userSettings } from "@/src/infrastructure/database";
import { eq } from "drizzle-orm";
import type { IUserSettingsRepository } from "@/src/application/repositories/UserSettings.repository";
import { UserSettingsSchema } from "@/src/entities/models/UserSettings.entity";
import type { UserSettings } from "@/src/entities/models/UserSettings.entity";
import { makeError, makeSuccess, makeSafeSuccess, Result } from "@/src/entities/schemas";
import { randomUUID } from "crypto";
import { Theme } from "@/app/styles/Colors";

@injectable()
export class UserSettingsRepositoryImpl implements IUserSettingsRepository {
  private mapToentities(row: typeof userSettings.$inferSelect | undefined): UserSettings | null {
    if (!row) return null;

    const defaultNotifications = { email: true, escalation: true };
    const defaultTheme = Theme.System;

    return {
      id: row.id,
      userId: row.userId,
      theme: (row.theme || defaultTheme) as Theme,
      notifications: row.notifications || defaultNotifications,
      createdAt: row.createdAt || new Date(),
      updatedAt: row.updatedAt || new Date(),
    };
  }

  async get(id: string): Promise<Result<UserSettings>> {
    const result = await db.query.userSettings.findFirst({
      where: eq(userSettings.id, id),
    });

    const settings = this.mapToentities(result);
    return settings ? makeSafeSuccess(UserSettingsSchema, settings) : makeError("User settings not found");
  }

  async findByUserId(userId: string): Promise<Result<UserSettings>> {
    const result = await db.query.userSettings.findFirst({
      where: eq(userSettings.userId, userId),
    });

    const settings = this.mapToentities(result);
    return settings ? makeSafeSuccess(UserSettingsSchema, settings) : makeError("User settings not found");
  }

  async create(data: Omit<UserSettings, "id" | "createdAt" | "updatedAt">): Promise<Result<UserSettings>> {
    try {
      const now = new Date();
      const [result] = await db
        .insert(userSettings)
        .values({
          id: randomUUID(),
          ...data,
          createdAt: now,
          updatedAt: now,
        })
        .returning();

      const settings = this.mapToentities(result);
      return settings ? makeSafeSuccess(UserSettingsSchema, settings) : makeError("Failed to create user settings");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      return makeError(`Failed to create user settings: ${message}`);
    }
  }

  async update(id: string, data: Partial<UserSettings>): Promise<Result<UserSettings>> {
    try {
      const [result] = await db
        .update(userSettings)
        .set({
          ...data,
          updatedAt: new Date(),
        })
        .where(eq(userSettings.id, id))
        .returning();

      const settings = this.mapToentities(result);
      return settings ? makeSafeSuccess(UserSettingsSchema, settings) : makeError("User settings not found");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      return makeError(`Failed to update user settings: ${message}`);
    }
  }

  async delete(id: string): Promise<Result<void>> {
    try {
      await db.delete(userSettings).where(eq(userSettings.id, id));
      return makeSuccess(undefined);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      return makeError(`Failed to delete user settings: ${message}`);
    }
  }

  async resetToDefaults(id: string): Promise<Result<UserSettings>> {
    try {
      const [result] = await db
        .update(userSettings)
        .set({
          theme: Theme.System,
          notifications: {
            email: true,
            escalation: true,
          },
          updatedAt: new Date(),
        })
        .where(eq(userSettings.id, id))
        .returning();

      const settings = this.mapToentities(result);
      return settings ? makeSafeSuccess(UserSettingsSchema, settings) : makeError("User settings not found");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      return makeError(`Failed to reset user settings: ${message}`);
    }
  }
}
