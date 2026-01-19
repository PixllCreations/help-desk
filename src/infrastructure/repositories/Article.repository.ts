import { randomUUID } from "crypto";
import { eq, and, or, like, desc, asc, sql } from "drizzle-orm";
import { articles } from "../database/schema";
import type { IArticleRepository } from "@/src/application/repositories/Article.repository";
import { Article, ArticleStatus } from "@/src/entities/models/Article.entity";
import { makeError, makeSuccess, Result } from "@/src/entities/schemas";
import { db } from "../database";
import {
  ArticleDTO,
  ArticleSearchDTO,
  CreateArticleDTO,
  UpdateArticleDTO,
} from "@/src/interface-adapters/dtos/article.dto";

export class ArticleRepositoryImpl implements IArticleRepository {
  constructor() {}

  private mapToDTO(entity: Article): ArticleDTO {
    return {
      id: entity.id,
      title: entity.title,
      content: entity.content,
      categoryId: entity.categoryId,
      authorId: entity.authorId,
      views: entity.views,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
      status: entity.status,
      tags: entity.tags,
    };
  }

  private mapToentities(dto: ArticleDTO): Article {
    return {
      id: dto.id,
      title: dto.title,
      content: dto.content,
      categoryId: dto.categoryId,
      authorId: dto.authorId,
      views: dto.views,
      createdAt: dto.createdAt,
      updatedAt: dto.updatedAt,
      status: dto.status,
      tags: dto.tags,
    };
  }

  private mapDbToDTO(row: typeof articles.$inferSelect): ArticleDTO {
    return {
      id: row.id,
      title: row.title,
      content: row.content,
      categoryId: row.categoryId,
      authorId: row.authorId,
      views: row.views ?? 0,
      createdAt: row.createdAt!,
      updatedAt: row.updatedAt!,
      status: row.status as ArticleStatus,
      tags: row.tags ?? [],
    };
  }

  async findAll(): Promise<Result<ArticleDTO[]>> {
    const rows = await db.select().from(articles);
    const dtos = rows.map(this.mapDbToDTO);
    return makeSuccess(dtos.map(this.mapToentities));
  }

  async findById(id: string): Promise<Result<Article>> {
    const [row] = await db.select().from(articles).where(eq(articles.id, id));
    if (!row) return makeError("Article not found");
    const dto = this.mapDbToDTO(row);
    return makeSuccess(this.mapToentities(dto));
  }

  async create(data: CreateArticleDTO): Promise<Result<Article>> {
    const id = randomUUID();
    const [row] = await db
      .insert(articles)
      .values({
        id,
        title: data.title,
        content: data.content,
        categoryId: data.categoryId,
        authorId: data.authorId,
        views: 0,
        tags: data.tags,
        status: ArticleStatus.Published,
      })
      .returning();
    const dto = this.mapDbToDTO(row);
    return makeSuccess(this.mapToentities(dto));
  }

  async update(id: string, updates: UpdateArticleDTO): Promise<Result<Article>> {
    const updateData: Record<string, any> = {
      updatedAt: new Date(),
    };
    if (updates.title !== undefined) updateData.title = updates.title;
    if (updates.content !== undefined) updateData.content = updates.content;
    if (updates.categoryId !== undefined) updateData.categoryId = updates.categoryId;

    const [row] = await db.update(articles).set(updateData).where(eq(articles.id, id)).returning();
    if (!row) return makeError("Article not found");

    const dto = this.mapDbToDTO(row);
    return makeSuccess(this.mapToentities(dto));
  }

  async delete(id: string): Promise<Result<void>> {
    await db.delete(articles).where(eq(articles.id, id));
    return makeSuccess(undefined);
  }

  async search(searchParams: ArticleSearchDTO): Promise<Result<Article[]>> {
    const { query, filters, sort, page = 1, limit = 10 } = searchParams;
    const offset = (page - 1) * limit;
    let whereClause = undefined;

    if (query || filters) {
      const conditions = [];
      if (query) {
        conditions.push(or(like(articles.title, `%${query}%`), like(articles.content, `%${query}%`)));
      }
      if (filters) {
        if (filters.categoryId) {
          conditions.push(eq(articles.categoryId, filters.categoryId));
        }
        if (filters.authorId) {
          conditions.push(eq(articles.authorId, filters.authorId));
        }
      }
      if (conditions.length > 0) {
        whereClause = and(...conditions);
      }
    }

    const rows = await db
      .select()
      .from(articles)
      .where(whereClause)
      .orderBy(sort ? (sort === "title" ? asc(articles.title) : desc(articles.createdAt)) : desc(articles.createdAt))
      .limit(limit)
      .offset(offset);

    const dtos = rows.map(this.mapDbToDTO);
    return makeSuccess(dtos.map(this.mapToentities));
  }

  async getByCategory(category: string): Promise<Result<Article[]>> {
    const rows = await db.select().from(articles).where(eq(articles.categoryId, category));
    const dtos = rows.map(this.mapDbToDTO);
    return makeSuccess(dtos.map(this.mapToentities));
  }

  async getMostViewed(limit: number): Promise<Result<Article[]>> {
    const rows = await db.select().from(articles).orderBy(desc(articles.views)).limit(limit);
    const dtos = rows.map(this.mapDbToDTO);
    return makeSuccess(dtos.map(this.mapToentities));
  }

  async incrementViewCount(id: string): Promise<Result<void>> {
    await db
      .update(articles)
      .set({ views: sql`${articles.views} + 1` })
      .where(eq(articles.id, id));
    return makeSuccess(undefined);
  }
}
