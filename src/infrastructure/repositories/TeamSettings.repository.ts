import { injectable } from "tsyringe";
import { db, teamSettings } from "@/src/infrastructure/database";
import { eq } from "drizzle-orm";
import type { ITeamSettingsRepository } from "@/src/application/repositories/TeamSettings.repository";
import { TeamSettingsSchema } from "@/src/entities/models/TeamSettings.entity";
import type { TeamSettings } from "@/src/entities/models/TeamSettings.entity";
import { makeError, makeSuccess, makeSafeSuccess, Result } from "@/src/entities/schemas";
import { randomUUID } from "crypto";

@injectable()
export class TeamSettingsRepositoryImpl implements ITeamSettingsRepository {
  private mapToentities(row: typeof teamSettings.$inferSelect | undefined): TeamSettings | null {
    if (!row) return null;
    return {
      id: row.id,
      teamId: row.teamId,
      supportEmail: row.supportEmail,
      createdAt: row.createdAt || new Date(),
      updatedAt: row.updatedAt || new Date(),
    };
  }

  async get(id: string): Promise<Result<TeamSettings>> {
    try {
      const result = await db.query.teamSettings.findFirst({
        where: eq(teamSettings.id, id),
      });

      const settings = this.mapToentities(result);
      return settings ? makeSafeSuccess(TeamSettingsSchema, settings) : makeError("Team settings not found");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      return makeError(`Failed to get team settings: ${message}`);
    }
  }

  async findByTeamId(teamId: string): Promise<Result<TeamSettings>> {
    try {
      const result = await db.query.teamSettings.findFirst({
        where: eq(teamSettings.teamId, teamId),
      });

      const settings = this.mapToentities(result);
      return settings ? makeSafeSuccess(TeamSettingsSchema, settings) : makeError("Team settings not found");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      return makeError(`Failed to find team settings: ${message}`);
    }
  }

  async create(data: Omit<TeamSettings, "id" | "createdAt" | "updatedAt">): Promise<Result<TeamSettings>> {
    try {
      const now = new Date();
      const [result] = await db
        .insert(teamSettings)
        .values({
          id: randomUUID(),
          teamId: data.teamId,
          supportEmail: data.supportEmail,
          createdAt: now,
          updatedAt: now,
        })
        .returning();

      const settings = this.mapToentities(result);
      return settings ? makeSafeSuccess(TeamSettingsSchema, settings) : makeError("Failed to create team settings");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      return makeError(`Failed to create team settings: ${message}`);
    }
  }

  async update(id: string, data: Partial<TeamSettings>): Promise<Result<TeamSettings>> {
    try {
      const [result] = await db
        .update(teamSettings)
        .set({
          ...data,
          updatedAt: new Date(),
        })
        .where(eq(teamSettings.id, id))
        .returning();

      const settings = this.mapToentities(result);
      return settings ? makeSafeSuccess(TeamSettingsSchema, settings) : makeError("Team settings not found");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      return makeError(`Failed to update team settings: ${message}`);
    }
  }

  async delete(id: string): Promise<Result<void>> {
    try {
      await db.delete(teamSettings).where(eq(teamSettings.id, id));
      return makeSuccess(undefined);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      return makeError(`Failed to delete team settings: ${message}`);
    }
  }
}
