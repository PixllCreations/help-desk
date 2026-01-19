import { Result } from "@/src/entities/schemas";
import type { UserSettings } from "@/src/entities/models/UserSettings.entity";

export interface IUserSettingsRepository {
  get(id: string): Promise<Result<UserSettings>>;
  findByUserId(userId: string): Promise<Result<UserSettings>>;
  create(data: Omit<UserSettings, "id" | "createdAt" | "updatedAt">): Promise<Result<UserSettings>>;
  update(id: string, data: Partial<UserSettings>): Promise<Result<UserSettings>>;
  delete(id: string): Promise<Result<void>>;
  resetToDefaults(id: string): Promise<Result<UserSettings>>;
}
