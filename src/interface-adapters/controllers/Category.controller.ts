import { injectable, inject } from "tsyringe";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import type { ICategoryRepository } from "@/src/application/repositories/category.repository";
import { BaseController, ControllerResponse } from "./Base.controller";
import {
  CategoryDTO,
  CreateCategoryDTO,
  UpdateCategoryDTO,
  CategorySearchDTO,
} from "../dtos/category.dto";

@injectable()
export class CategoryController extends BaseController {
  constructor(
    @inject(INJECTION_TOKENS.ICategoryRepository)
    private readonly categoryRepository: ICategoryRepository,
  ) {
    super();
  }

  async createCategory(data: CreateCategoryDTO): Promise<ControllerResponse<CategoryDTO>> {
    return this.execute(
      async () => {
        const result = await this.categoryRepository.create(data);
        if (!result.success || !result.data) {
          return this.error(result.error ?? "Failed to create category");
        }
        return this.success(result.data);
      },
      { data },
    );
  }

  async getCategory(id: string): Promise<ControllerResponse<CategoryDTO>> {
    return this.execute(
      async () => {
        const result = await this.categoryRepository.findById(id);
        if (!result.success || !result.data) {
          return this.error(result.error ?? "Category not found");
        }
        return this.success(result.data);
      },
      { id },
    );
  }

  async updateCategory(
    id: string,
    updates: UpdateCategoryDTO,
  ): Promise<ControllerResponse<CategoryDTO>> {
    return this.execute(
      async () => {
        const result = await this.categoryRepository.update(id, updates);
        if (!result.success || !result.data) {
          return this.error(result.error ?? "Category not found");
        }
        return this.success(result.data);
      },
      { id, updates },
    );
  }

  async deleteCategory(id: string): Promise<ControllerResponse<{ message: string }>> {
    return this.execute(
      async () => {
        const result = await this.categoryRepository.delete(id);
        if (!result.success) {
          return this.error(result.error ?? "Failed to delete category");
        }
        return this.success({ message: "Category deleted successfully" });
      },
      { id },
    );
  }

  async searchCategories(
    searchParams: CategorySearchDTO,
  ): Promise<ControllerResponse<CategoryDTO[]>> {
    return this.execute(
      async () => {
        const result = await this.categoryRepository.search(searchParams);
        if (!result.success || !result.data) {
          return this.error(result.error ?? "Failed to search categories");
        }
        return this.success(result.data);
      },
      { searchParams },
    );
  }
}
