import { injectable, inject } from "tsyringe";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import {
  GetUserSettings,
  UpdateUserSettings,
  DeleteUserSettings,
  ResetUserSettings,
  GetUserSettingsById,
  CreateUserSettings,
} from "@/src/application/use-cases/Settings.uc";
import { BaseController, ControllerResponse } from "./Base.controller";
import {
  UserSettingsDTO,
  CreateUserSettingsDTO,
  UpdateUserSettingsDTO,
} from "../dtos/userSettings.dto";

@injectable()
export class UserSettingsController extends BaseController {
  constructor(
    @inject(INJECTION_TOKENS.GetUserSettings)
    private readonly getUserSettingsUseCase: GetUserSettings,
    @inject(INJECTION_TOKENS.UpdateUserSettings)
    private readonly updateUserSettingsUseCase: UpdateUserSettings,
    @inject(INJECTION_TOKENS.DeleteUserSettings)
    private readonly deleteUserSettingsUseCase: DeleteUserSettings,
    @inject(INJECTION_TOKENS.ResetUserSettings)
    private readonly resetUserSettingsUseCase: ResetUserSettings,
    @inject(INJECTION_TOKENS.CreateUserSettings)
    private readonly createUserSettingsUseCase: CreateUserSettings,
    @inject(INJECTION_TOKENS.GetUserSettingsById)
    private readonly getUserSettingsByIdUseCase: GetUserSettingsById,
  ) {
    super();
  }

  async getSettings(id: string): Promise<ControllerResponse<UserSettingsDTO>> {
    return this.execute(
      async () => {
        const result = await this.getUserSettingsUseCase.execute({ userId: id });
        if (!result.success) {
          return this.error(result.error ?? "Settings not found");
        }
        return this.success(result.data);
      },
      { id },
    );
  }

  async getUserSettings(userId: string): Promise<ControllerResponse<UserSettingsDTO>> {
    return this.execute(
      async () => {
        const result = await this.getUserSettingsUseCase.execute({ userId });
        if (!result.success) {
          return this.error(result.error ?? "User settings not found");
        }
        return this.success(result.data);
      },
      { userId },
    );
  }

  async createSettings(data: CreateUserSettingsDTO): Promise<ControllerResponse<UserSettingsDTO>> {
    return this.execute(
      async () => {
        const result = await this.createUserSettingsUseCase.execute({
          userId: data.userId,
          settings: data,
        });
        if (!result.success) {
          return this.error(result.error ?? "Failed to create settings");
        }
        return this.success(result.data);
      },
      { data },
    );
  }

  async updateSettings(
    id: string,
    updates: UpdateUserSettingsDTO,
  ): Promise<ControllerResponse<UserSettingsDTO>> {
    return this.execute(
      async () => {
        const result = await this.updateUserSettingsUseCase.execute({
          id,
          settings: updates,
        });
        if (!result.success) {
          return this.error(result.error ?? "Settings not found");
        }
        return this.success(result.data);
      },
      { id, updates },
    );
  }

  async deleteSettings(id: string): Promise<ControllerResponse<{ message: string }>> {
    return this.execute(
      async () => {
        await this.deleteUserSettingsUseCase.execute({ id });
        return this.success({ message: "Settings deleted successfully" });
      },
      { id },
    );
  }

  async resetSettings(id: string): Promise<ControllerResponse<UserSettingsDTO>> {
    return this.execute(
      async () => {
        const result = await this.resetUserSettingsUseCase.execute({ id });
        if (!result.success) {
          return this.error(result.error ?? "Settings not found");
        }
        return this.success(result.data);
      },
      { id },
    );
  }
}
