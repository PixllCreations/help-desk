import { Result } from "@/src/entities/schemas";
import type {
  Category,
  CreateCategoryOptions,
  UpdateCategoryOptions,
} from "@/src/entities/schemas/category/Category.schema";
import type { CategorySearch } from "@/src/entities/schemas/category";

export interface ICategoryRepository {
  create(data: CreateCategoryOptions): Promise<Result<Category>>;
  findById(id: string): Promise<Result<Category>>;
  findAll(): Promise<Result<Category[]>>;
  findByParentId(parentId: string | null): Promise<Result<Category[]>>;
  update(id: string, updates: UpdateCategoryOptions): Promise<Result<Category>>;
  delete(id: string): Promise<Result<void>>;
  getHierarchy(): Promise<Result<Category[]>>;
  updateArticleCount(id: string): Promise<Result<void>>;
  search(params: CategorySearch): Promise<Result<Category[]>>;
}
