import { z } from "zod";
import { TeamSettingsSchema } from "@/src/entities/models/TeamSettings.entity";

// Create DTO schemas
export const CreateTeamSettingsDTOSchema = z.object({
  teamId: z.string().uuid(),
  supportEmail: z.string().email(),
});

export const UpdateTeamSettingsDTOSchema = z.object({
  supportEmail: z.string().email().optional(),
});

// Re-export the inferred types from the schemas
export type TeamSettingsDTO = z.infer<typeof TeamSettingsSchema>;
export type CreateTeamSettingsDTO = z.infer<typeof CreateTeamSettingsDTOSchema>;
export type UpdateTeamSettingsDTO = z.infer<typeof UpdateTeamSettingsDTOSchema>;

// Re-export the schemas as well for validation
export const TeamSettingsDTOSchema = TeamSettingsSchema;
