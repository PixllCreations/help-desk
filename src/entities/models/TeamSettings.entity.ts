import { z } from "zod";
import { timestampsSchema } from "../schemas";

export const TeamSettingsSchema = timestampsSchema.extend({
  id: z.string().uuid(),
  teamId: z.string().uuid(),
  supportEmail: z.string().email(),
});

export type TeamSettings = z.infer<typeof TeamSettingsSchema>;
