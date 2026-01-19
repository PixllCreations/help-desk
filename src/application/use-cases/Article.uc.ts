import type { IArticleRepository } from "../repositories/Article.repository";
import {
  Article,
  ArticleSchema,
  ArticleSearch,
  CreateArticleOptions,
  UpdateArticleOptions,
} from "../../entities/models/Article.entity";
import { makeError, makeSafeSuccess, type Result } from "@/src/entities/schemas";
import { inject, injectable } from "tsyringe";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";

export interface CreateArticleRequest {
  data: CreateArticleOptions;
}

@injectable()
export class CreateArticle {
  constructor(
    @inject(INJECTION_TOKENS.IArticleRepository)
    private readonly articleRepository: IArticleRepository,
  ) {}

  async execute(request: CreateArticleRequest): Promise<Result<Article>> {
    const { data } = request;

    try {
      const res = await this.articleRepository.create(data);

      if (!res.success || !res.data) {
        return makeError(res.error ?? "Failed to create article");
      }

      return makeSafeSuccess(ArticleSchema, res.data);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
      return makeError(errorMessage);
    }
  }
}

export interface UpdateArticleRequest {
  id: string;
  updates: UpdateArticleOptions;
}

@injectable()
export class UpdateArticle {
  constructor(
    @inject(INJECTION_TOKENS.IArticleRepository)
    private readonly articleRepository: IArticleRepository,
  ) {}

  async execute(request: UpdateArticleRequest): Promise<Result<Article>> {
    const { id, updates } = request;

    try {
      const res = await this.articleRepository.update(id, updates);

      if (!res.success || !res.data) {
        return makeError(res.error ?? "Failed to update article");
      }

      return makeSafeSuccess(ArticleSchema, res.data);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
      return makeError(errorMessage);
    }
  }
}

@injectable()
export class GetArticle {
  constructor(
    @inject(INJECTION_TOKENS.IArticleRepository)
    private readonly articleRepository: IArticleRepository,
  ) {}

  async execute(request: { id: string }): Promise<Result<Article>> {
    const { id } = request;

    try {
      const res = await this.articleRepository.findById(id);

      if (!res.success || !res.data) {
        return makeError(res.error ?? "Article not found");
      }

      await this.articleRepository.incrementViewCount(id);
      return makeSafeSuccess(ArticleSchema, res.data);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
      return makeError(errorMessage);
    }
  }
}

export interface SearchArticlesRequest {
  searchParams: ArticleSearch;
}

@injectable()
export class SearchArticles {
  constructor(
    @inject(INJECTION_TOKENS.IArticleRepository)
    private readonly articleRepository: IArticleRepository,
  ) {}

  async execute(request?: SearchArticlesRequest): Promise<Result<Article[]>> {
    const { searchParams } = request ?? {};

    try {
      const res = await this.articleRepository.search(searchParams);

      if (!res.success) {
        return makeError(res.error ?? "Failed to search articles");
      }

      return makeSafeSuccess(ArticleSchema.array(), res.data);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
      return makeError(errorMessage);
    }
  }
}

export interface DeleteArticleRequest {
  id: string;
}

@injectable()
export class DeleteArticle {
  constructor(
    @inject(INJECTION_TOKENS.IArticleRepository)
    private readonly articleRepository: IArticleRepository,
  ) {}

  async execute(request: DeleteArticleRequest): Promise<Result<{ message: string }>> {
    const { id } = request;

    try {
      const article = await this.articleRepository.findById(id);
      if (!article.success || !article.data) {
        return makeError("Article not found");
      }

      await this.articleRepository.delete(id);
      return { success: true, data: { message: "Article deleted successfully" } };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
      return makeError(errorMessage);
    }
  }
}

export interface GetMostViewedArticlesRequest {
  limit: number;
}

@injectable()
export class GetMostViewedArticles {
  constructor(
    @inject(INJECTION_TOKENS.IArticleRepository)
    private readonly articleRepository: IArticleRepository,
  ) {}

  async execute(request: GetMostViewedArticlesRequest): Promise<Result<Article[]>> {
    const { limit } = request;

    try {
      const res = await this.articleRepository.getMostViewed(limit);

      if (!res.success) {
        return makeError(res.error ?? "Failed to get most viewed articles");
      }

      return makeSafeSuccess(ArticleSchema.array(), res.data);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
      return makeError(errorMessage);
    }
  }
}

export interface GetArticlesByCategoryRequest {
  category: string;
}

@injectable()
export class GetArticlesByCategory {
  constructor(
    @inject(INJECTION_TOKENS.IArticleRepository)
    private readonly articleRepository: IArticleRepository,
  ) {}

  async execute(request: GetArticlesByCategoryRequest): Promise<Result<Article[]>> {
    const { category } = request;

    try {
      const res = await this.articleRepository.getByCategory(category);

      if (!res.success) {
        return makeError(res.error ?? "Failed to get articles by category");
      }

      return makeSafeSuccess(ArticleSchema.array(), res.data);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
      return makeError(errorMessage);
    }
  }
}
