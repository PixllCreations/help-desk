import { z } from "zod";
import { searchParamsSchema, paginationParamsSchema } from "../Common.schema";
import { RoleSchema } from "../../enums/user/UserRole.enum";

export const UserSearchSchema = searchParamsSchema
  .extend({
    filters: z
      .object({
        role: RoleSchema.optional(),
        hasPhone: z.boolean().optional(),
        isActive: z.boolean().optional(),
        dateRange: z
          .object({
            from: z.date().optional(),
            to: z.date().optional(),
          })
          .optional(),
      })
      .optional(),
    sort: z.enum(["email", "firstName", "lastName", "createdAt", "updatedAt"]).optional(),
  })
  .merge(paginationParamsSchema);

export type UserSearch = z.infer<typeof UserSearchSchema>;
