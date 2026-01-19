import { z } from "zod";
import { Theme } from "@/app/styles/Colors";
import { BaseEntitySchema } from "../schemas";

export const UserSettingsSchema = BaseEntitySchema.extend({
  userId: z.string().uuid(),
  theme: z.enum([Theme.Light, Theme.Dark, Theme.System]).default(Theme.System),
  notifications: z
    .object({
      email: z.boolean().default(true),
      escalation: z.boolean().default(true),
    })
    .default({}),
});

export type UserSettings = z.infer<typeof UserSettingsSchema>;
