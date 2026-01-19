import { z } from "zod";
import { searchParamsSchema, paginationParamsSchema } from "../Common.schema";

export const CategorySearchSchema = searchParamsSchema
  .extend({
    filters: z
      .object({
        parentId: z.string().uuid().optional(),
        hasChildren: z.boolean().optional(),
        articleCount: z
          .object({
            min: z.number().int().min(0).optional(),
            max: z.number().int().min(0).optional(),
          })
          .optional(),
      })
      .optional(),
    sort: z.enum(["name", "articleCount", "createdAt", "updatedAt"]).optional(),
  })
  .merge(paginationParamsSchema);

export type CategorySearch = z.infer<typeof CategorySearchSchema>;
