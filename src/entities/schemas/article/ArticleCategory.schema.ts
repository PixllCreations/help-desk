import { z } from "zod";

export const ArticleCategorySchema = z.object({
  name: z.string(),
  description: z.string(),
  icon: z.string(),
  color: z.string().optional(),
  parentId: z.string().uuid().optional(),
  articleCount: z.number().default(0),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type ArticleCategory = z.infer<typeof ArticleCategorySchema>;
