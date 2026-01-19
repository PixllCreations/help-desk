import { z } from "zod";

export enum Role {
  User = "USER",
  Staff = "STAFF",
  Admin = "ADMIN",
  System = "SYSTEM",
}
export const RoleSchema = z.nativeEnum(Role);
const staffRoles = [Role.Staff, Role.Admin] as const;
export const StaffRoleSchema = z.enum(staffRoles);
export type StaffRole = (typeof staffRoles)[number];
