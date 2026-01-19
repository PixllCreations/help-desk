"use server";

import { container } from "@/di/container";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import { CategoryController } from "@/src/interface-adapters/controllers";
import type {
  CategoryDTO,
  CreateCategoryDTO,
  UpdateCategoryDTO,
  CategorySearchDTO,
} from "@/src/interface-adapters/dtos/category.dto";
import type { ControllerResponse } from "@/src/interface-adapters/controllers/Base.controller";

// -----------------------------------------------------------------------------
// Dependency resolution
// -----------------------------------------------------------------------------

// Resolve the CategoryController from the IoC container. This guarantees that
// the implementation can evolve independently from the consumer (this file),
// fully respecting the Dependency Inversion principle.
const categoryController = container.resolve<CategoryController>(
  INJECTION_TOKENS.CategoryController,
);

// -----------------------------------------------------------------------------
// Public API (server actions)
// -----------------------------------------------------------------------------

export const findAll = async (): Promise<ControllerResponse<CategoryDTO[]>> => {
  // Using an empty search criteria returns all categories.
  const res = await categoryController.searchCategories({} as CategorySearchDTO);
  return res;
};

export const create = async (data: CreateCategoryDTO): Promise<ControllerResponse<CategoryDTO>> => {
  const res = await categoryController.createCategory(data);

  return res;
};

export const update = async (
  id: string,
  updates: UpdateCategoryDTO,
): Promise<ControllerResponse<CategoryDTO>> => {
  const res = await categoryController.updateCategory(id, updates);
  return res;
};

export const remove = async (id: string): Promise<ControllerResponse<{ message: string }>> => {
  const res = await categoryController.deleteCategory(id);
  return res;
};

export const getCategoryRepository = async () => {
  const categoryRepository = {
    findAll,
    create,
    update,
    delete: remove,
  };
  return categoryRepository;
};
