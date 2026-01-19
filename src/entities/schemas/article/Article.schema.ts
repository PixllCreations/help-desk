import { z } from "zod";
import { ArticleStatusSchema } from "../../enums/article/ArticleStatus.enum";
import { timestampsSchema } from "../Common.schema";

export const CreateArticleOptionsSchema = z.object({
  title: z.string().min(1).max(255),
  content: z.string().min(1),
  categoryId: z.string().uuid(),
  tags: z.array(z.string()).default([]),
  authorId: z.string().uuid(),
});

export const UpdateArticleOptionsSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  content: z.string().min(1).optional(),
  categoryId: z.string().uuid(),
  tags: z.array(z.string()).optional(),
  status: ArticleStatusSchema.optional(),
});

export const ArticleSchema = CreateArticleOptionsSchema.extend({
  id: z.string().uuid(),
  status: ArticleStatusSchema,
  views: z.number().default(0),
}).merge(timestampsSchema);

export type Article = z.infer<typeof ArticleSchema>;
export type CreateArticleOptions = z.infer<typeof CreateArticleOptionsSchema>;
export type UpdateArticleOptions = z.infer<typeof UpdateArticleOptionsSchema>;
