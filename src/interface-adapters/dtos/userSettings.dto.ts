import { z } from "zod";
import { UserSettingsSchema } from "@/src/entities/models/UserSettings.entity";
import { Theme } from "@/app/styles/Colors";

// Create DTO schemas
export const CreateUserSettingsDTOSchema = z.object({
  userId: z.string().uuid(),
  theme: z.enum([Theme.Light, Theme.Dark, Theme.System]).default(Theme.System),
  notifications: z
    .object({
      email: z.boolean().default(true),
      escalation: z.boolean().default(true),
    })
    .default({}),
});

export const UpdateUserSettingsDTOSchema = z.object({
  theme: z.enum([Theme.Light, Theme.Dark, Theme.System]).optional(),
  notifications: z
    .object({
      email: z.boolean(),
      escalation: z.boolean(),
    })
    .optional(),
});

// Re-export the inferred types from the schemas
export type UserSettingsDTO = z.infer<typeof UserSettingsSchema>;
export type CreateUserSettingsDTO = z.infer<typeof CreateUserSettingsDTOSchema>;
export type UpdateUserSettingsDTO = z.infer<typeof UpdateUserSettingsDTOSchema>;

// Re-export the schemas as well for validation
export const UserSettingsDTOSchema = UserSettingsSchema;
