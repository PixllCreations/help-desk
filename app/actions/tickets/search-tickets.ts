"use server";

import { IAuthService } from "@/src/application/services/Auth.service";
import { container } from "@/di/container";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import { TicketController } from "@/src/interface-adapters/controllers";
import { z } from "zod";
import { TicketSearchDTO, TicketSearchDTOSchema } from "@/src/interface-adapters/dtos/ticket.dto";
import { TicketStatus, TicketPriority, TicketCategory } from "@/src/entities/enums";

interface SearchTicketsParams {
  query?: string;
  status?: TicketStatus | "All";
  priority?: TicketPriority | "All";
  category?: TicketCategory | "All";
  sort?: "subject" | "createdAt" | "updatedAt" | "priority" | "status";
  order?: "asc" | "desc";
  limit?: number;
  offset?: number;
}

export async function searchTicketsAction(params: SearchTicketsParams) {
  try {
    const ticketController = container.resolve<TicketController>(INJECTION_TOKENS.TicketController);
    const authService = container.resolve<IAuthService>(INJECTION_TOKENS.IAuthService);

    // Authenticate request
    const currentUser = await authService.getCurrentUser();
    if (!currentUser.success || !currentUser.data) {
      throw new Error("Unauthorized");
    }

    // Build search parameters
    const searchParams: TicketSearchDTO = {
      query: params.query || "",
      filters: {
        status: params.status && params.status !== "All" ? [params.status] : undefined,
        priority: params.priority && params.priority !== "All" ? params.priority : undefined,
        categoryId: params.category && params.category !== "All" ? params.category : undefined,
      },
      sort: params.sort || "createdAt",
      limit: params.limit || 50,
      offset: params.offset || 0,
      order: params.order || "desc",
    };

    // Validate search parameters
    const validatedParams = TicketSearchDTOSchema.parse(searchParams);

    // Get tickets using controller
    const result = await ticketController.searchTickets(validatedParams);

    return result.json();
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw new Error("Validation failed: " + error.errors.map((e) => e.message).join(", "));
    }
    console.error("Error searching tickets:", error);
    throw error;
  }
}