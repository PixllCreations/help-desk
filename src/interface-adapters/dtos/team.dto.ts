import { z } from "zod";
import {
  TeamSchema,
  CreateTeamOptionsSchema,
  UpdateTeamOptionsSchema,
} from "@/src/entities/schemas/team/Team.schema";
import {
  TeamMemberSchema,
  CreateTeamMemberOptionsSchema,
  UpdateTeamMemberOptionsSchema,
} from "@/src/entities/schemas/team/TeamMember.schema";
import { TeamSearchSchema } from "@/src/entities/schemas/team/TeamSearch.schema";

// Re-export the inferred types from the entities schemas
export type TeamDTO = z.infer<typeof TeamSchema>;
export type CreateTeamDTO = z.infer<typeof CreateTeamOptionsSchema>;
export type UpdateTeamDTO = z.infer<typeof UpdateTeamOptionsSchema>;
export type TeamSearchDTO = z.infer<typeof TeamSearchSchema>;

export type TeamMemberDTO = z.infer<typeof TeamMemberSchema>;
export type CreateTeamMemberDTO = z.infer<typeof CreateTeamMemberOptionsSchema>;
export type UpdateTeamMemberDTO = z.infer<typeof UpdateTeamMemberOptionsSchema>;

// Re-export the schemas as well for validation
export const TeamDTOSchema = TeamSchema;
export const CreateTeamDTOSchema = CreateTeamOptionsSchema;
export const UpdateTeamDTOSchema = UpdateTeamOptionsSchema;
export const TeamSearchDTOSchema = TeamSearchSchema;

export const TeamMemberDTOSchema = TeamMemberSchema;
export const CreateTeamMemberDTOSchema = CreateTeamMemberOptionsSchema;
export const UpdateTeamMemberDTOSchema = UpdateTeamMemberOptionsSchema;
