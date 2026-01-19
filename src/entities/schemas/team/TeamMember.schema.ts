import { z } from "zod";
import { TeamRoleSchema } from "../../enums/team/TeamRole.enum";
import { TeamPermissionSchema, TeamPermission } from "../../enums/team/TeamPermission.enum";

const restrictedMemberPermissions: TeamPermission[] = [
  TeamPermission.ManageSettings,
  TeamPermission.ManageMembers,
];

export const TeamMemberPermissionsSchema = TeamPermissionSchema.array().refine(
  (permissions) => !permissions.some((p) => restrictedMemberPermissions.includes(p)),
  {
    message: `Team members cannot have the following permissions: ${restrictedMemberPermissions.join(
      ", ",
    )}`,
  },
);
export type TeamMemberPermissions = z.infer<typeof TeamMemberPermissionsSchema>;

export const TeamManagerPermissionsSchema = TeamPermissionSchema.array();
export type TeamManagerPermissions = z.infer<typeof TeamManagerPermissionsSchema>;

export const CreateTeamMemberOptionsSchema = z.object({
  userId: z.string().uuid(),
  teamId: z.string().uuid(),
  role: TeamRoleSchema,
  isActive: z.boolean().default(true),
  permissions: TeamPermissionSchema.array().default([]),
});

export const UpdateTeamMemberOptionsSchema = z.object({
  role: TeamRoleSchema.optional(),
  isActive: z.boolean().optional(),
  permissions: TeamPermissionSchema.array().optional(),
});

export const TeamMemberSchema = CreateTeamMemberOptionsSchema.extend({
  id: z.string().uuid(),
  joinedAt: z.date(),
});

export type TeamMember = z.infer<typeof TeamMemberSchema>;
export type CreateTeamMemberOptions = z.infer<typeof CreateTeamMemberOptionsSchema>;
export type UpdateTeamMemberOptions = z.infer<typeof UpdateTeamMemberOptionsSchema>;
