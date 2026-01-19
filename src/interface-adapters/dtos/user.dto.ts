import { z } from "zod";
import {
  UserSchema,
  CreateUserOptionsSchema,
  UpdateUserOptionsSchema,
  StaffSchema,
} from "@/src/entities/schemas/user/User.schema";
import { UserSearchSchema } from "@/src/entities/schemas/user/user.search.schema";

// Re-export the inferred types from the entities schemas
export type UserDTO = z.infer<typeof UserSchema>;
export type CreateUserDTO = z.infer<typeof CreateUserOptionsSchema>;
export type UpdateUserDTO = z.infer<typeof UpdateUserOptionsSchema>;
export type UserSearchDTO = z.infer<typeof UserSearchSchema>;
export type StaffDTO = z.infer<typeof StaffSchema>;

// Re-export the schemas as well for validation
export const UserDTOSchema = UserSchema;
export const CreateUserDTOSchema = CreateUserOptionsSchema;
export const UpdateUserDTOSchema = UpdateUserOptionsSchema;
export const UserSearchDTOSchema = UserSearchSchema;
export const StaffDTOSchema = StaffSchema;
