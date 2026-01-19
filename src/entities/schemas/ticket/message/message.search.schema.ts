import { z } from "zod";
import { searchParamsSchema, paginationParamsSchema } from "../../Common.schema";
import { RoleSchema } from "@/src/entities/enums/user/UserRole.enum";

export const TicketMessageSearchSchema = searchParamsSchema
  .extend({
    filters: z
      .object({
        ticketId: z.string().optional(),
        authorType: RoleSchema.optional(),
        authorEmail: z.string().email().optional(),
        internalOnly: z.boolean().optional(),
        dateRange: z
          .object({
            from: z.date().optional(),
            to: z.date().optional(),
          })
          .optional(),
      })
      .optional(),
    sort: z.enum(["createdAt", "updatedAt", "authorType", "deletedAt", "internalOnly"]).optional(),
  })
  .merge(paginationParamsSchema);

export type TicketMessageSearch = z.infer<typeof TicketMessageSearchSchema>;
