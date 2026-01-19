import { z } from "zod";
import { RoleSchema, StaffRoleSchema } from "@/src/entities/enums/user";
import { BaseEntitySchema, OmitSystemFields, WithId } from "../Common.schema";

export const UserSchema = BaseEntitySchema.extend({
  authId: z.string(),
  email: z.string().email(),
  phone: z.string().optional(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  avatarUrl: z.string().optional(),
  role: RoleSchema,
  isActive: z.boolean().optional(),
});

export const CreateUserOptionsSchema = UserSchema.omit({
  ...OmitSystemFields,
  isActive: true,
});

export const UpdateUserOptionsSchema = WithId(
  UserSchema.omit({
    ...OmitSystemFields,
    isActive: true,
  }).partial(),
);

export const StaffSchema = UserSchema.extend({ role: StaffRoleSchema });

export type User = z.infer<typeof UserSchema>;
export type CreateUserOptions = z.infer<typeof CreateUserOptionsSchema>;
export type UpdateUserOptions = z.infer<typeof UpdateUserOptionsSchema>;
export type Staff = z.infer<typeof StaffSchema>;
