import "reflect-metadata";
import { type NextRequest } from "next/server";
import { UpdateTicketOptionsSchema } from "@/src/entities/schemas/ticket";
import { z } from "zod";
import { container } from "tsyringe";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import { makeError, makeSuccess } from "@/src/entities/schemas";
import {
  createApiResponse,
  handleValidationError,
  handleUnexpectedError,
} from "../../../../src/interface-adapters/middleware/response.middleware";
import { TicketController } from "@/src/interface-adapters/controllers";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const ticketController = container.resolve<TicketController>(INJECTION_TOKENS.TicketController);
    const { id } = await params;

    const result = await ticketController.getTicket(id);

    if (!result.success) {
      return createApiResponse(makeError("Failed to get ticket"));
    }
    return createApiResponse(makeSuccess(result.data));
  } catch (error) {
    return handleUnexpectedError(error);
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;

    const body = await request.json();
    const updates = UpdateTicketOptionsSchema.parse(body);

    const ticketController = container.resolve<TicketController>(INJECTION_TOKENS.TicketController);
    const result = await ticketController.updateTicket(updates);

    if (!result.success) {
      return createApiResponse(makeError("Failed to update ticket"));
    }
    return createApiResponse(makeSuccess(result.data));
  } catch (error) {
    if (error instanceof z.ZodError) {
      return handleValidationError(error);
    }
    return handleUnexpectedError(error);
  }
}
