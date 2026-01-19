import { db } from "../database/client";
import { categories } from "../database/schema";
import { eq, isNull, like } from "drizzle-orm";
import type { ICategoryRepository } from "../../application/repositories/category.repository";
import type { CategorySearch } from "../../entities/schemas/category";
import { injectable } from "tsyringe";
import { makeError, makeSuccess, makeSafeSuccess, Result } from "@/src/entities/schemas";
import {
  CategorySchema,
  type Category,
  type CreateCategoryOptions,
  type UpdateCategoryOptions,
} from "@/src/entities/schemas/category/Category.schema";
import { randomUUID } from "crypto";

@injectable()
export class CategoryRepositoryImpl implements ICategoryRepository {
  private mapToentities(row: typeof categories.$inferSelect | undefined): Category | null {
    if (!row) return null;
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      icon: row.icon,
      color: row.color || undefined,
      parentId: row.parentId || undefined,
      articleCount: row.articleCount ?? 0,
      createdAt: row.createdAt ?? new Date(),
      updatedAt: row.updatedAt ?? new Date(),
    };
  }

  async findAll(): Promise<Result<Category[]>> {
    try {
      const result = await db.select().from(categories);
      const mappedCategories = result
        .map(this.mapToentities)
        .filter((c): c is Category => c !== null);
      return makeSafeSuccess(CategorySchema.array(), mappedCategories);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      return makeError(`Failed to fetch categories: ${message}`);
    }
  }

  async findById(id: string): Promise<Result<Category>> {
    try {
      const [category] = await db.select().from(categories).where(eq(categories.id, id));
      const mappedCategory = this.mapToentities(category);
      return mappedCategory
        ? makeSafeSuccess(CategorySchema, mappedCategory)
        : makeError("Category not found");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      return makeError(`Failed to fetch category: ${message}`);
    }
  }

  async findByParentId(parentId: string | null): Promise<Result<Category[]>> {
    try {
      const result = await db
        .select()
        .from(categories)
        .where(parentId ? eq(categories.parentId, parentId) : isNull(categories.parentId));

      const mappedCategories = result
        .map(this.mapToentities)
        .filter((c): c is Category => c !== null);
      return makeSafeSuccess(CategorySchema.array(), mappedCategories);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      return makeError(`Failed to fetch categories by parent: ${message}`);
    }
  }

  async create(data: CreateCategoryOptions): Promise<Result<Category>> {
    try {
      const [category] = await db
        .insert(categories)
        .values({
          id: randomUUID(),
          name: data.name,
          description: data.description,
          icon: data.icon,
          color: data.color,
          parentId: data.parentId,
          articleCount: 0,
        })
        .returning();

      const mappedCategory = this.mapToentities(category);
      return mappedCategory
        ? makeSafeSuccess(CategorySchema, mappedCategory)
        : makeError("Failed to create category");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      return makeError(`Failed to create category: ${message}`);
    }
  }

  async update(id: string, data: UpdateCategoryOptions): Promise<Result<Category>> {
    try {
      const [category] = await db
        .update(categories)
        .set({
          name: data.name,
          description: data.description,
          icon: data.icon,
          color: data.color,
          parentId: data.parentId,
        })
        .where(eq(categories.id, id))
        .returning();

      const mappedCategory = this.mapToentities(category);
      return mappedCategory
        ? makeSafeSuccess(CategorySchema, mappedCategory)
        : makeError("Category not found");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      return makeError(`Failed to update category: ${message}`);
    }
  }

  async delete(id: string): Promise<Result<void>> {
    try {
      await db.delete(categories).where(eq(categories.id, id));
      return makeSuccess(undefined);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      return makeError(`Failed to delete category: ${message}`);
    }
  }

  async getHierarchy(): Promise<Result<Category[]>> {
    try {
      const result = await db.select().from(categories);
      const categoriesMap = new Map<string, Category>();
      const rootCategories: Category[] = [];

      // First pass: create map of all categories
      result.forEach((row) => {
        const category = this.mapToentities(row);
        if (category) {
          category.children = [];
          categoriesMap.set(category.id, category);
        }
      });

      // Second pass: build hierarchy
      result.forEach((row) => {
        const category = categoriesMap.get(row.id);
        if (category) {
          if (row.parentId) {
            const parent = categoriesMap.get(row.parentId);
            if (parent) {
              parent.children = parent.children || [];
              parent.children.push(category);
            }
          } else {
            rootCategories.push(category);
          }
        }
      });

      return makeSafeSuccess(CategorySchema.array(), rootCategories);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      return makeError(`Failed to fetch category hierarchy: ${message}`);
    }
  }

  async updateArticleCount(id: string): Promise<Result<void>> {
    try {
      // TODO: Implement article count update logic
      // This would typically involve counting related articles and updating the count
      return makeSuccess(undefined);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      return makeError(`Failed to update article count: ${message}`);
    }
  }

  async search(params: CategorySearch): Promise<Result<Category[]>> {
    try {
      const { query, filters } = params;
      let whereClause = undefined;

      if (query) {
        whereClause = like(categories.name, `%${query}%`);
      }

      if (filters?.parentId !== undefined) {
        whereClause = filters.parentId
          ? eq(categories.parentId, filters.parentId)
          : isNull(categories.parentId);
      }

      const result = await db.select().from(categories).where(whereClause);
      const mappedCategories = result
        .map(this.mapToentities)
        .filter((c): c is Category => c !== null);
      return makeSafeSuccess(CategorySchema.array(), mappedCategories);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      return makeError(`Failed to search categories: ${message}`);
    }
  }
}
