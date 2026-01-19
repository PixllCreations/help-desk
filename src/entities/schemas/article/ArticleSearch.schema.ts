import { z } from "zod";
import { searchParamsSchema, paginationParamsSchema } from "../Common.schema";
import { ArticleStatusSchema } from "../../enums/article/ArticleStatus.enum";

export const ArticleSearchSchema = searchParamsSchema
  .extend({
    filters: z
      .object({
        status: ArticleStatusSchema.optional(),
        categoryId: z.string().uuid().optional(),
        authorId: z.string().uuid().optional(),
        tags: z.array(z.string()).optional(),
        dateRange: z
          .object({
            from: z.date().optional(),
            to: z.date().optional(),
          })
          .optional(),
      })
      .optional(),
    sort: z.enum(["title", "createdAt", "updatedAt", "views", "aiRelevanceScore"]).optional(),
  })
  .merge(paginationParamsSchema);

export type ArticleSearch = z.infer<typeof ArticleSearchSchema>;
