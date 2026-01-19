import "reflect-metadata";
import { type NextRequest } from "next/server";
import { CreateTicketMessageOptionsSchema } from "@/src/entities/schemas/ticket/message/Message.schema";
import { z } from "zod";
import { container } from "@/di/container";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import { IAuthService } from "@/src/application/services/Auth.service";
import { validateFiles } from "@/src/interface-adapters/middleware/file-validation.middleware";
import { authorizeTicketAccess } from "@/src/interface-adapters/middleware/ticket-auth.middleware";
import { createApiResponse } from "@/src/interface-adapters/middleware/response.middleware";
import { makeError } from "@/src/entities/schemas";
import {
  CreateTicketMessage,
  type GetTicketMessages,
} from "@/src/application/use-cases/Message.uc";
import { type Logger } from "@/src/infrastructure/logger";

// File validation constants
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_FILES = 5;
const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
  "application/zip",
];

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const logger = container.resolve<Logger>(INJECTION_TOKENS.ILogger);

  try {
    const { id: ticketId } = await params;

    logger.info("Creating new message", { ticketId });

    // Verify ticket access
    const authResult = await authorizeTicketAccess(ticketId);
    if (!authResult.authorized) {
      logger.warn("Unauthorized ticket access attempt", { ticketId });
      return authResult.response;
    }

    const formData = await request.formData();

    // Extract message content and type
    const content = formData.get("content") as string;
    const type = formData.get("type") as string;

    // Get current user
    const authService = container.resolve<IAuthService>(INJECTION_TOKENS.IAuthService);
    const currentUser = await authService.getCurrentUser();
    if (!currentUser.success || !currentUser.data) {
      logger.warn("Failed to get current user", { error: currentUser.error });
      return createApiResponse(makeError("Unauthorized"));
    }

    // Validate message data
    const messageData = CreateTicketMessageOptionsSchema.parse({
      ticketId,
      content: content,
      authorEmail: currentUser.data.email,
      authorType: type,
      internalOnly: false,
      authorId: currentUser.data.id,
    });

    // Validate that either content or files are provided
    const files = formData.getAll("files") as File[];
    if (!messageData.content.trim() && files.length === 0) {
      logger.warn("Empty message attempt", { ticketId });
      return createApiResponse(makeError("Message content or files are required"));
    }

    // Validate files
    const fileValidation = validateFiles(files);
    if (!fileValidation.success && fileValidation.error) {
      logger.warn("File validation failed", {
        ticketId,
        error: fileValidation.error.message,
      });
      return createApiResponse(makeError(fileValidation.error.message));
    }

    // Create message
    const createMessage = container.resolve<CreateTicketMessage>(
      INJECTION_TOKENS.CreateTicketMessage,
    );
    const result = await createMessage.execute({
      data: messageData,
      files: fileValidation.validatedFiles || [],
    });

    if (!result.success) {
      logger.error("Failed to create message", {
        ticketId,
        error: result.error,
      });
      return createApiResponse(makeError(result.error || "Failed to create message"));
    }

    logger.info("Message created successfully", {
      ticketId,
      messageId: result.data.id,
    });

    return createApiResponse(result);
  } catch (error) {
    if (error instanceof z.ZodError) {
      logger.warn("Message validation failed", {
        errors: error.errors,
      });
      return createApiResponse(
        makeError("Validation failed: " + error.errors.map((e) => e.message).join(", ")),
      );
    }

    logger.error("Error creating message", { error });
    return createApiResponse(makeError("Internal server error"));
  }
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const logger = container.resolve<Logger>(INJECTION_TOKENS.ILogger);

  try {
    const { id: ticketId } = await params;

    logger.info("Fetching messages", { ticketId });

    // Verify ticket access
    const authResult = await authorizeTicketAccess(ticketId);
    if (!authResult.authorized) {
      logger.warn("Unauthorized ticket access attempt", { ticketId });
      return authResult.response;
    }

    // Get messages
    const getMessages = container.resolve<GetTicketMessages>(INJECTION_TOKENS.GetMessagesByTicket);
    const result = await getMessages.execute({ ticketId });

    if (!result.success) {
      logger.error("Failed to get messages", {
        ticketId,
        error: result.error,
      });
      return createApiResponse(makeError(result.error || "Failed to get messages"));
    }

    logger.info("Messages fetched successfully", {
      ticketId,
      count: result.data.length,
    });

    return createApiResponse(result);
  } catch (error) {
    logger.error("Error fetching messages", { error });
    return createApiResponse(makeError("Internal server error"));
  }
}
