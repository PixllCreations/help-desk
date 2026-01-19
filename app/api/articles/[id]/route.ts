import "reflect-metadata";
import { type NextRequest } from "next/server";
import { container } from "tsyringe";
import { INJECTION_TOKENS } from "@/di";
import { UpdateArticleOptionsSchema } from "@/src/entities/schemas/article";
import { z } from "zod";
import { GetArticle, UpdateArticle, DeleteArticle } from "@/src/application/use-cases/Article.uc";
import { type Logger } from "@/src/infrastructure/logger";
import { createApiResponse } from "@/src/interface-adapters/middleware/response.middleware";
import { makeError, makeSuccess } from "@/src/entities/schemas";
import { authorizeStaffAccess } from "@/src/interface-adapters/middleware/staff-auth.middleware";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const logger = container.resolve<Logger>(INJECTION_TOKENS.ILogger);

  try {
    const { id } = await params;

    logger.info("Fetching article", { articleId: id });

    const getArticle = container.resolve<GetArticle>(INJECTION_TOKENS.GetArticle);
    const result = await getArticle.execute({ id });

    if (!result.success) {
      logger.error("Failed to get article", {
        articleId: id,
        error: result.error,
      });
      return createApiResponse(makeError(result.error || "Failed to get article"));
    }

    logger.info("Article fetched successfully", { articleId: id });
    return createApiResponse(makeSuccess(result.data));
  } catch (error) {
    logger.error("Error fetching article", { error });
    return createApiResponse(makeError("Internal server error"));
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const logger = container.resolve<Logger>(INJECTION_TOKENS.ILogger);

  try {
    const { id } = await params;

    logger.info("Updating article", { articleId: id });

    // Verify staff access
    const authResult = await authorizeStaffAccess(request);
    if (!authResult.authorized) {
      logger.warn("Unauthorized article update attempt", { articleId: id });
      return authResult.response;
    }

    // Parse and validate updates
    const body = await request.json();
    const updates = UpdateArticleOptionsSchema.parse(body);

    // Update article
    const updateArticle = container.resolve<UpdateArticle>(INJECTION_TOKENS.UpdateArticle);
    const result = await updateArticle.execute({ id, updates });

    if (!result.success) {
      logger.error("Failed to update article", {
        articleId: id,
        error: result.error,
      });
      return createApiResponse(makeError(result.error || "Failed to update article"));
    }

    logger.info("Article updated successfully", { articleId: id });
    return createApiResponse(makeSuccess(result.data));
  } catch (error) {
    if (error instanceof z.ZodError) {
      logger.warn("Article validation failed", {
        errors: error.errors,
      });
      return createApiResponse(
        makeError("Validation failed: " + error.errors.map((e) => e.message).join(", ")),
      );
    }

    logger.error("Error updating article", { error });
    return createApiResponse(makeError("Internal server error"));
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const logger = container.resolve<Logger>(INJECTION_TOKENS.ILogger);

  try {
    const { id } = await params;

    logger.info("Deleting article", { articleId: id });

    // Verify staff access
    const authResult = await authorizeStaffAccess(request);
    if (!authResult.authorized) {
      logger.warn("Unauthorized article deletion attempt", { articleId: id });
      return authResult.response;
    }

    // Delete article
    const deleteArticle = container.resolve<DeleteArticle>(INJECTION_TOKENS.DeleteArticle);
    const result = await deleteArticle.execute({ id });

    if (!result.success) {
      logger.error("Failed to delete article", {
        articleId: id,
        error: result.error,
      });
      return createApiResponse(makeError(result.error || "Failed to delete article"));
    }

    logger.info("Article deleted successfully", { articleId: id });
    return createApiResponse(makeSuccess(result.data));
  } catch (error) {
    logger.error("Error deleting article", { error });
    return createApiResponse(makeError("Internal server error"));
  }
}
