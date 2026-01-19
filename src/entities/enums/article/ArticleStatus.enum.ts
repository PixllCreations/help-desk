import { z } from "zod";

export enum ArticleStatus {
  Draft = "DRAFT",
  Published = "PUBLISHED",
  Archived = "ARCHIVED",
}

export const ArticleStatusSchema = z.nativeEnum(ArticleStatus);
