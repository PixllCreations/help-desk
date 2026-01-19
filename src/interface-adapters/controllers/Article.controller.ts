import { inject, injectable } from "tsyringe";
import type {
  UpdateArticle,
  DeleteArticle,
  GetArticle,
  SearchArticles,
  GetMostViewedArticles,
  GetArticlesByCategory,
  CreateArticle,
} from "../../application/use-cases/Article.uc";
import { CreateArticleOptions } from "../../entities/models/Article.entity";
import { BaseController, ControllerResponse } from "./Base.controller";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import { ArticleDTO, ArticleSearchDTO, UpdateArticleDTO } from "../dtos/article.dto";

@injectable()
export class ArticleController extends BaseController {
  constructor(
    @inject(INJECTION_TOKENS.CreateArticle)
    private readonly createArticleUseCase: CreateArticle,
    @inject(INJECTION_TOKENS.UpdateArticle)
    private readonly updateArticleUseCase: UpdateArticle,
    @inject(INJECTION_TOKENS.DeleteArticle)
    private readonly deleteArticleUseCase: DeleteArticle,
    @inject(INJECTION_TOKENS.GetArticle)
    private readonly getArticleUseCase: GetArticle,
    @inject(INJECTION_TOKENS.SearchArticles)
    private readonly searchArticlesUseCase: SearchArticles,
    @inject(INJECTION_TOKENS.GetMostViewedArticles)
    private readonly getMostViewedArticlesUseCase: GetMostViewedArticles,
    @inject(INJECTION_TOKENS.GetArticlesByCategory)
    private readonly getArticlesByCategoryUseCase: GetArticlesByCategory,
  ) {
    super();
  }

  async createArticle(data: CreateArticleOptions): Promise<ControllerResponse<ArticleDTO>> {
    return this.execute(
      async () => {
        const result = await this.createArticleUseCase.execute({ data });
        if (!result.success) {
          return this.error(result.error ?? "Failed to create article");
        }
        return this.success(result.data);
      },
      { data },
    );
  }

  async updateArticle(
    id: string,
    updates: UpdateArticleDTO,
  ): Promise<ControllerResponse<ArticleDTO>> {
    return this.execute(
      async () => {
        const result = await this.updateArticleUseCase.execute({ id, updates });
        if (!result.success) {
          return this.error(result.error ?? "Failed to update article");
        }
        return this.success(result.data);
      },
      { id, updates },
    );
  }

  async deleteArticle(id: string): Promise<ControllerResponse<{ message: string }>> {
    return this.execute(
      async () => {
        const result = await this.deleteArticleUseCase.execute({ id });
        if (!result.success) {
          return this.error(result.error ?? "Failed to delete article");
        }
        return this.success(result.data);
      },
      { id },
    );
  }

  async getArticle(id: string): Promise<ControllerResponse<ArticleDTO>> {
    return this.execute(
      async () => {
        const result = await this.getArticleUseCase.execute({ id });
        if (!result.success) {
          return this.error(result.error ?? "Failed to get article");
        }
        return this.success(result.data);
      },
      { id },
    );
  }

  async searchArticles(searchParams?: ArticleSearchDTO): Promise<ControllerResponse<ArticleDTO[]>> {
    return this.execute(
      async () => {
        const result = await this.searchArticlesUseCase.execute(
          searchParams ? { searchParams } : undefined,
        );
        if (!result.success) {
          return this.error(result.error ?? "Failed to search articles");
        }
        return this.success(result.data);
      },
      { searchParams },
    );
  }

  async getMostViewedArticles(limit: number): Promise<ControllerResponse<ArticleDTO[]>> {
    return this.execute(
      async () => {
        const result = await this.getMostViewedArticlesUseCase.execute({ limit });
        if (!result.success) {
          return this.error(result.error ?? "Failed to get most viewed articles");
        }
        return this.success(result.data);
      },
      { limit },
    );
  }

  async getArticlesByCategory(category: string): Promise<ControllerResponse<ArticleDTO[]>> {
    return this.execute(
      async () => {
        const result = await this.getArticlesByCategoryUseCase.execute({ category });
        if (!result.success) {
          return this.error(result.error ?? "Failed to get articles by category");
        }
        return this.success(result.data);
      },
      { category },
    );
  }
}
