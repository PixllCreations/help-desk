import { z } from "zod";
import { searchParamsSchema, paginationParamsSchema } from "../Common.schema";
import { TicketCategorySchema } from "@/src/entities/enums/ticket/TicketCategory.enum";

export const TeamSearchSchema = searchParamsSchema
  .extend({
    filters: z
      .object({
        isActive: z.boolean().optional(),
        hasManager: z.boolean().optional(),
        categories: z.array(TicketCategorySchema).optional(),
        dateRange: z
          .object({
            from: z.date().optional(),
            to: z.date().optional(),
          })
          .optional(),
      })
      .optional(),
    sort: z.enum(["name", "createdAt", "updatedAt"]).optional(),
  })
  .merge(paginationParamsSchema);

export type TeamSearch = z.infer<typeof TeamSearchSchema>;
