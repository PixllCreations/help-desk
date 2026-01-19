import type { TeamSettings } from "@/src/entities/models/TeamSettings.entity";
import { Result } from "@/src/entities/schemas";

export interface ITeamSettingsRepository {
  get(id: string): Promise<Result<TeamSettings>>;
  findByTeamId(teamId: string): Promise<Result<TeamSettings>>;
  create(data: Omit<TeamSettings, "id" | "createdAt" | "updatedAt">): Promise<Result<TeamSettings>>;
  update(id: string, data: Partial<TeamSettings>): Promise<Result<TeamSettings>>;
  delete(id: string): Promise<Result<void>>;
}
