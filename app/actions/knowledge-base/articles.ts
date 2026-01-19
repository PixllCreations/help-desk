"use server";

import { container } from "@/di/container";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import { ArticleController } from "@/src/interface-adapters/controllers";
import type {
  ArticleDTO,
  CreateArticleDTO,
  UpdateArticleDTO,
  ArticleSearchDTO,
} from "@/src/interface-adapters/dtos/article.dto";
import type { ControllerResponse } from "@/src/interface-adapters/controllers/Base.controller";

// -----------------------------------------------------------------------------
// Dependency resolution
// -----------------------------------------------------------------------------

// Resolve the ArticleController from the IoC container.
const articleController = container.resolve<ArticleController>(INJECTION_TOKENS.ArticleController);

// -----------------------------------------------------------------------------
// Public API (server actions)
// -----------------------------------------------------------------------------

export const findAll = async (
  searchParams: ArticleSearchDTO = {} as ArticleSearchDTO,
): Promise<ControllerResponse<ArticleDTO[]>> => {
  const res = await articleController.searchArticles(searchParams);
  return res;
};

export const getById = async (id: string): Promise<ControllerResponse<ArticleDTO>> => {
  const res = await articleController.getArticle(id);
  return res;
};

export const getArticleCount = async (): Promise<number> => {
  try {
    const res = await articleController.searchArticles();
    if (res.success && res.data) {
      return res.data.length;
    }
    return 0;
  } catch (error) {
    console.error("Error getting article count:", error);
    return 0;
  }
};

export const create = async (data: CreateArticleDTO): Promise<ControllerResponse<ArticleDTO>> => {
  const res = await articleController.createArticle(data);
  return res;
};

export const update = async (
  id: string,
  updates: UpdateArticleDTO,
): Promise<ControllerResponse<ArticleDTO>> => {
  const res = await articleController.updateArticle(id, updates);
  return res;
};

export const remove = async (id: string): Promise<ControllerResponse<{ message: string }>> => {
  const res = await articleController.deleteArticle(id);
  return res;
};

// -----------------------------------------------------------------------------
// Repository facade helper (convenience)
// -----------------------------------------------------------------------------

export const getArticleRepository = async () => {
  const articleRepository = {
    findAll,
    create,
    update,
    delete: remove,
  } as const;

  return articleRepository;
};
