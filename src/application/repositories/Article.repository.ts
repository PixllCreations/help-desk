import { Article } from "../../entities/models/Article.entity";
import {
  ArticleSearch,
  CreateArticleOptions,
  Result,
  UpdateArticleOptions,
} from "@/src/entities/schemas";

export interface IArticleRepository {
  // Core CRUD operations
  create(data: CreateArticleOptions): Promise<Result<Article>>;
  findById(id: string): Promise<Result<Article>>;
  update(id: string, updates: UpdateArticleOptions): Promise<Result<Article>>;
  delete(id: string): Promise<Result<void>>;

  // Search and filtering
  search(searchParams?: ArticleSearch): Promise<Result<Article[]>>;
  findAll(): Promise<Result<Article[]>>;
  getByCategory(category: string): Promise<Result<Article[]>>;
  getMostViewed(limit: number): Promise<Result<Article[]>>;

  // Analytics
  incrementViewCount(id: string): Promise<Result<void>>;
}
