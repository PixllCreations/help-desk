import { z } from "zod";
import { OmitSystemFields, timestampsSchema, WithId } from "../Common.schema";

export const CreateTeamOptionsSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  categoryIds: z.array(z.string().uuid()).optional().default([]),
  color: z.string(),
  isActive: z.boolean(),
  managerId: z.string().uuid().optional(),
});

export const UpdateTeamOptionsSchema = WithId(CreateTeamOptionsSchema.partial());

export const TeamSchema = CreateTeamOptionsSchema.extend({
  id: z.string().uuid(),
  managerId: z.string().uuid().optional(),
}).merge(timestampsSchema);

export type Team = z.infer<typeof TeamSchema>;
export type CreateTeamOptions = z.infer<typeof CreateTeamOptionsSchema>;
export type UpdateTeamOptions = z.infer<typeof UpdateTeamOptionsSchema>;
