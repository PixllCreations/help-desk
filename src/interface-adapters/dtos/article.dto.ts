import { z } from "zod";
import {
  ArticleSchema,
  CreateArticleOptionsSchema,
  UpdateArticleOptionsSchema,
  ArticleSearchSchema,
} from "@/src/entities/schemas/article";

// Re-export the inferred types from the entities schemas
export type ArticleDTO = z.infer<typeof ArticleSchema>;
export type CreateArticleDTO = z.infer<typeof CreateArticleOptionsSchema>;
export type UpdateArticleDTO = z.infer<typeof UpdateArticleOptionsSchema>;
export type ArticleSearchDTO = z.infer<typeof ArticleSearchSchema>;

// Re-export the schemas as well for validation
export const ArticleDTOSchema = ArticleSchema;
export const CreateArticleDTOSchema = CreateArticleOptionsSchema;
export const UpdateArticleDTOSchema = UpdateArticleOptionsSchema;
export const ArticleSearchDTOSchema = ArticleSearchSchema;
