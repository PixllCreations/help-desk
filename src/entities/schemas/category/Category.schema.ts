import { z } from "zod";
import { timestampsSchema } from "../Common.schema";

export const CreateCategoryOptionsSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().min(1).max(500),
  icon: z.string().min(1).max(50),
  color: z
    .string()
    .regex(/^#[0-9A-F]{6}$/i)
    .optional(),
  parentId: z.string().optional(),
});

export const UpdateCategoryOptionsSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().min(1).max(500).optional(),
  icon: z.string().min(1).max(50).optional(),
  color: z
    .string()
    .regex(/^#[0-9A-F]{6}$/i)
    .optional(),
  parentId: z.string().uuid().optional(),
});

// Define the base schema first
const BaseCategorySchema = CreateCategoryOptionsSchema.extend({
  id: z.string().uuid(),
  articleCount: z.number(),
}).merge(timestampsSchema);

// Define the recursive type
type CategoryType = z.infer<typeof BaseCategorySchema> & {
  children?: CategoryType[];
};

// Create a recursive schema for categories with children
export const CategorySchema: z.ZodType<CategoryType> = z.lazy(() =>
  BaseCategorySchema.extend({
    children: z.array(CategorySchema).optional(),
  }),
);

// Export inferred types
export type BaseCategory = z.infer<typeof BaseCategorySchema>;
export type Category = z.infer<typeof CategorySchema>;
export type CreateCategoryOptions = z.infer<typeof CreateCategoryOptionsSchema>;
export type UpdateCategoryOptions = z.infer<typeof UpdateCategoryOptionsSchema>;
