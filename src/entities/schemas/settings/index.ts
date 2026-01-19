import { z } from "zod";
import { timestampsSchema } from "../Common.schema";

export const CreateSettingsOptionsSchema = z.object({
  supportEmail: z.string().email(),
});

export const UpdateSettingsOptionsSchema = z.object({
  supportEmail: z.string().email().optional(),
});

export const SettingsSchema = CreateSettingsOptionsSchema.extend({
  id: z.string().uuid(),
  ...timestampsSchema.shape,
});

export type Settings = z.infer<typeof SettingsSchema>;
export type CreateSettingsOptions = z.infer<typeof CreateSettingsOptionsSchema>;
export type UpdateSettingsOptions = z.infer<typeof UpdateSettingsOptionsSchema>;
