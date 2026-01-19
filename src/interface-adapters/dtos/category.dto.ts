import { z } from "zod";
import {
  CategorySchema,
  CreateCategoryOptionsSchema,
  UpdateCategoryOptionsSchema,
} from "@/src/entities/schemas/category/Category.schema";
import { CategorySearchSchema } from "@/src/entities/schemas/category/CategorySearch.schema";

// Re-export the inferred types from the entities schemas
export type CategoryDTO = z.infer<typeof CategorySchema>;
export type CreateCategoryDTO = z.infer<typeof CreateCategoryOptionsSchema>;
export type UpdateCategoryDTO = z.infer<typeof UpdateCategoryOptionsSchema>;
export type CategorySearchDTO = z.infer<typeof CategorySearchSchema>;

// Re-export the schemas as well for validation
export const CategoryDTOSchema = CategorySchema;
export const CreateCategoryDTOSchema = CreateCategoryOptionsSchema;
export const UpdateCategoryDTOSchema = UpdateCategoryOptionsSchema;
export const CategorySearchDTOSchema = CategorySearchSchema;
