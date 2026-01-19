import { z } from "zod";
import { UserSettingsSchema } from "../../models/UserSettings.entity";
import { TeamSettingsSchema } from "../../models/TeamSettings.entity";

// User Settings Request Schemas
export const GetUserSettingsRequestSchema = z.object({
  userId: z.string().uuid(),
});

export const GetUserSettingsByIdRequestSchema = z.object({
  id: UserSettingsSchema.shape.id,
});

export const CreateUserSettingsRequestSchema = z.object({
  userId: z.string().uuid(),
  settings: z.object({
    theme: UserSettingsSchema.shape.theme.optional(),
    notifications: UserSettingsSchema.shape.notifications.optional(),
  }),
});

export const UpdateUserSettingsRequestSchema = z.object({
  id: UserSettingsSchema.shape.id,
  settings: z.object({
    theme: UserSettingsSchema.shape.theme.optional(),
    notifications: UserSettingsSchema.shape.notifications.optional(),
  }),
});

export const DeleteUserSettingsRequestSchema = z.object({
  id: UserSettingsSchema.shape.id,
});

export const ResetUserSettingsRequestSchema = z.object({
  id: UserSettingsSchema.shape.id,
});

// Team Settings Request Schemas
export const GetTeamSettingsRequestSchema = z.object({
  teamId: z.string().uuid(),
});

export const GetTeamSettingsByIdRequestSchema = z.object({
  id: TeamSettingsSchema.shape.id,
});

export const CreateTeamSettingsRequestSchema = z.object({
  teamId: z.string().uuid(),
  settings: z.object({
    supportEmail: TeamSettingsSchema.shape.supportEmail.optional(),
  }),
});

export const UpdateTeamSettingsRequestSchema = z.object({
  id: TeamSettingsSchema.shape.id,
  settings: z.object({
    supportEmail: TeamSettingsSchema.shape.supportEmail.optional(),
  }),
});

export const DeleteTeamSettingsRequestSchema = z.object({
  id: TeamSettingsSchema.shape.id,
});

// Export inferred types
export type GetUserSettingsRequest = z.infer<typeof GetUserSettingsRequestSchema>;
export type GetUserSettingsByIdRequest = z.infer<typeof GetUserSettingsByIdRequestSchema>;
export type CreateUserSettingsRequest = z.infer<typeof CreateUserSettingsRequestSchema>;
export type UpdateUserSettingsRequest = z.infer<typeof UpdateUserSettingsRequestSchema>;
export type DeleteUserSettingsRequest = z.infer<typeof DeleteUserSettingsRequestSchema>;
export type ResetUserSettingsRequest = z.infer<typeof ResetUserSettingsRequestSchema>;

export type GetTeamSettingsRequest = z.infer<typeof GetTeamSettingsRequestSchema>;
export type GetTeamSettingsByIdRequest = z.infer<typeof GetTeamSettingsByIdRequestSchema>;
export type CreateTeamSettingsRequest = z.infer<typeof CreateTeamSettingsRequestSchema>;
export type UpdateTeamSettingsRequest = z.infer<typeof UpdateTeamSettingsRequestSchema>;
export type DeleteTeamSettingsRequest = z.infer<typeof DeleteTeamSettingsRequestSchema>;
