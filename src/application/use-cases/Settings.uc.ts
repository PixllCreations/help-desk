import type { IUserSettingsRepository } from "../repositories/UserSettings.repository";
import type { ITeamSettingsRepository } from "../repositories/TeamSettings.repository";
import type { UserSettings } from "@/src/entities/models/UserSettings.entity";
import type { TeamSettings } from "@/src/entities/models/TeamSettings.entity";
import { Theme } from "@/app/styles/Colors";
import { Result, makeSuccess, makeError } from "@/src/entities/schemas";
import {
  type GetUserSettingsRequest,
  type GetUserSettingsByIdRequest,
  type CreateUserSettingsRequest,
  type UpdateUserSettingsRequest,
  type DeleteUserSettingsRequest,
  type ResetUserSettingsRequest,
  type GetTeamSettingsRequest,
  type GetTeamSettingsByIdRequest,
  type CreateTeamSettingsRequest,
  type UpdateTeamSettingsRequest,
  type DeleteTeamSettingsRequest,
  GetUserSettingsRequestSchema,
  GetUserSettingsByIdRequestSchema,
  CreateUserSettingsRequestSchema,
  UpdateUserSettingsRequestSchema,
  DeleteUserSettingsRequestSchema,
  ResetUserSettingsRequestSchema,
  GetTeamSettingsRequestSchema,
  GetTeamSettingsByIdRequestSchema,
  CreateTeamSettingsRequestSchema,
  UpdateTeamSettingsRequestSchema,
  DeleteTeamSettingsRequestSchema,
} from "@/src/entities/schemas/settings/Settings.schema";
import { inject, injectable } from "tsyringe";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";

// User Settings Use Cases
@injectable()
export class GetUserSettings {
  constructor(private userSettingsRepository: IUserSettingsRepository) {}

  async execute(request: GetUserSettingsRequest): Promise<Result<UserSettings>> {
    const validation = GetUserSettingsRequestSchema.safeParse(request);
    if (!validation.success) {
      return makeError(`Invalid request: ${validation.error.message}`);
    }

    const result = await this.userSettingsRepository.findByUserId(validation.data.userId);
    return result;
  }
}

@injectable()
export class GetUserSettingsById {
  constructor(private userSettingsRepository: IUserSettingsRepository) {}

  async execute(request: GetUserSettingsByIdRequest): Promise<Result<UserSettings>> {
    const validation = GetUserSettingsByIdRequestSchema.safeParse(request);
    if (!validation.success) {
      return makeError(`Invalid request: ${validation.error.message}`);
    }

    const result = await this.userSettingsRepository.get(validation.data.id);
    return result;
  }
}

@injectable()
export class CreateUserSettings {
  constructor(
    @inject(INJECTION_TOKENS.IUserSettingsRepository)
    private readonly userSettingsRepository: IUserSettingsRepository,
  ) {}

  async execute(request: CreateUserSettingsRequest): Promise<Result<UserSettings>> {
    const validation = CreateUserSettingsRequestSchema.safeParse(request);
    if (!validation.success) {
      return makeError(`Invalid request: ${validation.error.message}`);
    }

    const defaultSettings: Omit<UserSettings, "id" | "createdAt" | "updatedAt"> = {
      userId: validation.data.userId,
      theme: validation.data.settings.theme ?? Theme.System,
      notifications: validation.data.settings.notifications ?? { email: true, escalation: true },
    };
    return await this.userSettingsRepository.create(defaultSettings);
  }
}

@injectable()
export class UpdateUserSettings {
  constructor(
    @inject(INJECTION_TOKENS.IUserSettingsRepository)
    private readonly userSettingsRepository: IUserSettingsRepository,
  ) {}

  async execute(request: UpdateUserSettingsRequest): Promise<Result<UserSettings>> {
    const validation = UpdateUserSettingsRequestSchema.safeParse(request);
    if (!validation.success) {
      return makeError(`Invalid request: ${validation.error.message}`);
    }

    return await this.userSettingsRepository.update(validation.data.id, validation.data.settings);
  }
}

@injectable()
export class DeleteUserSettings {
  constructor(
    @inject(INJECTION_TOKENS.IUserSettingsRepository)
    private readonly userSettingsRepository: IUserSettingsRepository,
  ) {}

  async execute(request: DeleteUserSettingsRequest): Promise<Result<void>> {
    const validation = DeleteUserSettingsRequestSchema.safeParse(request);
    if (!validation.success) {
      return makeError(`Invalid request: ${validation.error.message}`);
    }

    return await this.userSettingsRepository.delete(validation.data.id);
  }
}

@injectable()
export class ResetUserSettings {
  constructor(
    @inject(INJECTION_TOKENS.IUserSettingsRepository)
    private readonly userSettingsRepository: IUserSettingsRepository,
  ) {}

  async execute(request: ResetUserSettingsRequest): Promise<Result<UserSettings>> {
    const validation = ResetUserSettingsRequestSchema.safeParse(request);
    if (!validation.success) {
      return makeError(`Invalid request: ${validation.error.message}`);
    }

    return await this.userSettingsRepository.resetToDefaults(validation.data.id);
  }
}

// Team Settings Use Cases
@injectable()
export class GetTeamSettings {
  constructor(
    @inject(INJECTION_TOKENS.ITeamSettingsRepository)
    private readonly teamSettingsRepository: ITeamSettingsRepository,
  ) {}

  async execute(request: GetTeamSettingsRequest): Promise<Result<TeamSettings>> {
    const validation = GetTeamSettingsRequestSchema.safeParse(request);
    if (!validation.success) {
      return makeError(`Invalid request: ${validation.error.message}`);
    }

    return await this.teamSettingsRepository.findByTeamId(validation.data.teamId);
  }
}

@injectable()
export class GetTeamSettingsById {
  constructor(
    @inject(INJECTION_TOKENS.ITeamSettingsRepository)
    private readonly teamSettingsRepository: ITeamSettingsRepository,
  ) {}

  async execute(request: GetTeamSettingsByIdRequest): Promise<Result<TeamSettings>> {
    const validation = GetTeamSettingsByIdRequestSchema.safeParse(request);
    if (!validation.success) {
      return makeError(`Invalid request: ${validation.error.message}`);
    }

    return await this.teamSettingsRepository.get(validation.data.id);
  }
}

@injectable()
export class CreateTeamSettings {
  constructor(
    @inject(INJECTION_TOKENS.ITeamSettingsRepository)
    private readonly teamSettingsRepository: ITeamSettingsRepository,
  ) {}

  async execute(request: CreateTeamSettingsRequest): Promise<Result<TeamSettings>> {
    const validation = CreateTeamSettingsRequestSchema.safeParse(request);
    if (!validation.success) {
      return makeError(`Invalid request: ${validation.error.message}`);
    }

    const defaultSettings: Omit<TeamSettings, "id" | "createdAt" | "updatedAt"> = {
      teamId: validation.data.teamId,
      supportEmail: validation.data.settings.supportEmail ?? "",
    };
    return await this.teamSettingsRepository.create(defaultSettings);
  }
}

@injectable()
export class UpdateTeamSettings {
  constructor(
    @inject(INJECTION_TOKENS.ITeamSettingsRepository)
    private readonly teamSettingsRepository: ITeamSettingsRepository,
  ) {}

  async execute(request: UpdateTeamSettingsRequest): Promise<Result<TeamSettings>> {
    const validation = UpdateTeamSettingsRequestSchema.safeParse(request);
    if (!validation.success) {
      return makeError(`Invalid request: ${validation.error.message}`);
    }

    return await this.teamSettingsRepository.update(validation.data.id, validation.data.settings);
  }
}

@injectable()
export class DeleteTeamSettings {
  constructor(
    @inject(INJECTION_TOKENS.ITeamSettingsRepository)
    private readonly teamSettingsRepository: ITeamSettingsRepository,
  ) {}

  async execute(request: DeleteTeamSettingsRequest): Promise<Result<void>> {
    const validation = DeleteTeamSettingsRequestSchema.safeParse(request);
    if (!validation.success) {
      return makeError(`Invalid request: ${validation.error.message}`);
    }

    return await this.teamSettingsRepository.delete(validation.data.id);
  }
}
