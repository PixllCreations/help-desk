import { z } from "zod";

export enum TeamRole {
  Member = "MEMBER",
  Manager = "MANAGER",
}
export const TeamRoleSchema = z.nativeEnum(TeamRole);
