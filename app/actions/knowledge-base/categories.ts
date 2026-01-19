"use server";

import { container } from "@/di/container";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import { ArticleController } from "@/src/interface-adapters/controllers/Article.controller";
import { CategoryController } from "@/src/interface-adapters/controllers/Category.controller";
import { ArticleDTO } from "@/src/interface-adapters/dtos/article.dto";
import { CategoryDTO } from "@/src/interface-adapters/dtos/category.dto";
import { revalidatePath } from "next/cache";

export interface KnowledgeBaseArticle {
  id: string;
  title: string;
  category: string;
  excerpt: string;
  updatedAt: string;
  tags: string[];
  status: string;
  views: number;
}

export interface KnowledgeBaseFolder {
  id: string;
  title: string;
  category: string;
  articleCount: number;
  excerpt: string;
}

export interface KnowledgeBaseCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  articleCount: number;
}

export async function getKnowledgeBaseArticles(): Promise<{
  success: boolean;
  articles?: KnowledgeBaseArticle[];
  folders?: KnowledgeBaseFolder[];
  error?: string;
}> {
  try {
    const articleController = container.resolve<ArticleController>(
      INJECTION_TOKENS.ArticleController,
    );

    const result = await articleController.searchArticles({
      query: "",
      limit: 100,
      offset: 0,
    });

    if (!result.success || !result.data) {
      return {
        success: false,
        error: result.error || "Failed to fetch articles",
      };
    }

    const articles: KnowledgeBaseArticle[] = result.data.map((article: ArticleDTO) => ({
      id: article.id,
      title: article.title,
      category: article.categoryId,
      excerpt: article.content.substring(0, 150) + "...",
      updatedAt: formatRelativeTime(new Date(article.updatedAt)),
      tags: article.tags || [],
      status: article.status,
      views: article.views || 0,
    }));

    const folders: KnowledgeBaseFolder[] = [];

    return {
      success: true,
      articles,
      folders,
    };
  } catch (error) {
    console.error("Error fetching knowledge base articles:", error);
    return {
      success: false,
      error: "Internal server error",
    };
  }
}

export async function getArticlesByCategory(categoryName: string): Promise<{
  success: boolean;
  articles?: KnowledgeBaseArticle[];
  error?: string;
}> {
  try {
    const categoryController = container.resolve<CategoryController>(
      INJECTION_TOKENS.CategoryController,
    );

    const categoryResult = await categoryController.searchCategories({
      query: categoryName,
      limit: 1,
      offset: 0,
    });

    if (!categoryResult.success || !categoryResult.data || categoryResult.data.length === 0) {
      return {
        success: false,
        error: `Category "${categoryName}" not found`,
      };
    }

    const category = categoryResult.data.find((cat) => cat.name === categoryName);
    if (!category) {
      return {
        success: false,
        error: `Category "${categoryName}" not found`,
      };
    }

    const articleController = container.resolve<ArticleController>(
      INJECTION_TOKENS.ArticleController,
    );

    const result = await articleController.getArticlesByCategory(category.id);

    if (!result.success || !result.data) {
      return {
        success: false,
        error: result.error || "Failed to fetch articles by category",
      };
    }

    const articles: KnowledgeBaseArticle[] = result.data.map((article: ArticleDTO) => ({
      id: article.id,
      title: article.title,
      category: categoryName,
      excerpt: article.content.substring(0, 150) + "...",
      updatedAt: formatRelativeTime(new Date(article.updatedAt)),
      tags: article.tags || [],
      status: article.status,
      views: article.views || 0,
    }));

    return {
      success: true,
      articles,
    };
  } catch (error) {
    console.error("Error fetching articles by category:", error);
    return {
      success: false,
      error: "Internal server error",
    };
  }
}

export async function searchKnowledgeBaseArticles(query: string): Promise<{
  success: boolean;
  articles?: KnowledgeBaseArticle[];
  error?: string;
}> {
  try {
    const articleController = container.resolve<ArticleController>(
      INJECTION_TOKENS.ArticleController,
    );

    const result = await articleController.searchArticles({
      query,
      limit: 50,
      offset: 0,
    });

    if (!result.success || !result.data) {
      return {
        success: false,
        error: result.error || "Failed to search articles",
      };
    }

    const articles: KnowledgeBaseArticle[] = result.data.map((article: ArticleDTO) => ({
      id: article.id,
      title: article.title,
      category: article.categoryId || "General",
      excerpt: article.content.substring(0, 150) + "...",
      updatedAt: formatRelativeTime(new Date(article.updatedAt)),
      tags: article.tags || [],
      status: article.status,
      views: article.views || 0,
    }));

    return {
      success: true,
      articles,
    };
  } catch (error) {
    console.error("Error searching articles:", error);
    return {
      success: false,
      error: "Internal server error",
    };
  }
}

export async function getMostViewedArticles(limit: number = 10): Promise<{
  success: boolean;
  articles?: KnowledgeBaseArticle[];
  error?: string;
}> {
  try {
    const articleController = container.resolve<ArticleController>(
      INJECTION_TOKENS.ArticleController,
    );

    const result = await articleController.getMostViewedArticles(limit);

    if (!result.success || !result.data) {
      return {
        success: false,
        error: result.error || "Failed to fetch most viewed articles",
      };
    }

    const articles: KnowledgeBaseArticle[] = result.data.map((article: ArticleDTO) => ({
      id: article.id,
      title: article.title,
      category: article.categoryId || "General",
      excerpt: article.content.substring(0, 150) + "...",
      updatedAt: formatRelativeTime(new Date(article.updatedAt)),
      tags: article.tags || [],
      status: article.status,
      views: article.views || 0,
    }));

    return {
      success: true,
      articles,
    };
  } catch (error) {
    console.error("Error fetching most viewed articles:", error);
    return {
      success: false,
      error: "Internal server error",
    };
  }
}

export async function getKnowledgeBaseCategories(): Promise<{
  success: boolean;
  categories?: KnowledgeBaseCategory[];
  error?: string;
}> {
  try {
    const categoryController = container.resolve<CategoryController>(
      INJECTION_TOKENS.CategoryController,
    );

    const result = await categoryController.searchCategories({
      query: "",
      limit: 100,
      offset: 0,
    });

    if (!result.success || !result.data) {
      return {
        success: false,
        error: result.error || "Failed to fetch categories",
      };
    }

    const categories: KnowledgeBaseCategory[] = result.data.map((category: CategoryDTO) => ({
      id: category.id,
      name: category.name,
      description: category.description,
      icon: category.icon || "📁",
      color: category.color || "#A29BFE",
      articleCount: category.articleCount || 0,
    }));

    return {
      success: true,
      categories,
    };
  } catch (error) {
    console.error("Error fetching categories:", error);
    return {
      success: false,
      error: "Internal server error",
    };
  }
}

export async function revalidateKnowledgeBase() {
  revalidatePath("/dashboard/knowledge-base");
}

// Helper function to format relative time
function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diffInMs = now.getTime() - date.getTime();
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

  if (diffInDays === 0) {
    return "Today";
  } else if (diffInDays === 1) {
    return "1 day ago";
  } else if (diffInDays < 7) {
    return `${diffInDays} days ago`;
  } else if (diffInDays < 14) {
    return "1 week ago";
  } else if (diffInDays < 30) {
    return `${Math.floor(diffInDays / 7)} weeks ago`;
  } else if (diffInDays < 60) {
    return "1 month ago";
  } else {
    return `${Math.floor(diffInDays / 30)} months ago`;
  }
}
