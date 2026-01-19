import { injectable, inject } from "tsyringe";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import type { ITeamSettingsRepository } from "@/src/application/repositories/TeamSettings.repository";
import { BaseController, ControllerResponse } from "./Base.controller";
import {
  TeamSettingsDTO,
  CreateTeamSettingsDTO,
  UpdateTeamSettingsDTO,
} from "../dtos/teamSettings.dto";

@injectable()
export class TeamSettingsController extends BaseController {
  constructor(
    @inject(INJECTION_TOKENS.ITeamSettingsRepository)
    private readonly teamSettingsRepository: ITeamSettingsRepository,
  ) {
    super();
  }

  async getSettings(id: string): Promise<ControllerResponse<TeamSettingsDTO>> {
    return this.execute(
      async () => {
        const result = await this.teamSettingsRepository.get(id);
        if (!result.success || !result.data) {
          return this.error(result.error ?? "Team settings not found");
        }
        return this.success(result.data);
      },
      { id },
    );
  }

  async getTeamSettings(teamId: string): Promise<ControllerResponse<TeamSettingsDTO>> {
    return this.execute(
      async () => {
        const result = await this.teamSettingsRepository.findByTeamId(teamId);
        if (!result.success || !result.data) {
          return this.error(result.error ?? "Team settings not found");
        }
        return this.success(result.data);
      },
      { teamId },
    );
  }

  async createSettings(data: CreateTeamSettingsDTO): Promise<ControllerResponse<TeamSettingsDTO>> {
    return this.execute(
      async () => {
        const result = await this.teamSettingsRepository.create(data);
        if (!result.success || !result.data) {
          return this.error(result.error ?? "Failed to create team settings");
        }
        return this.success(result.data);
      },
      { data },
    );
  }

  async updateSettings(
    id: string,
    updates: UpdateTeamSettingsDTO,
  ): Promise<ControllerResponse<TeamSettingsDTO>> {
    return this.execute(
      async () => {
        const result = await this.teamSettingsRepository.update(id, updates);
        if (!result.success || !result.data) {
          return this.error(result.error ?? "Team settings not found");
        }
        return this.success(result.data);
      },
      { id, updates },
    );
  }

  async deleteSettings(id: string): Promise<ControllerResponse<{ message: string }>> {
    return this.execute(
      async () => {
        const result = await this.teamSettingsRepository.delete(id);
        if (!result.success) {
          return this.error(result.error ?? "Failed to delete team settings");
        }
        return this.success({ message: "Team settings deleted successfully" });
      },
      { id },
    );
  }
}
