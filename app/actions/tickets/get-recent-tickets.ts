"use server";

import { IAuthService } from "@/src/application/services/Auth.service";
import { container } from "@/di/container";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import { TicketController } from "@/src/interface-adapters/controllers";
import { z } from "zod";
import { TicketSearchDTO, TicketSearchDTOSchema } from "@/src/interface-adapters/dtos/ticket.dto";

export async function getRecentTicketsAction() {
  try {
    const ticketController = container.resolve<TicketController>(INJECTION_TOKENS.TicketController);
    const authService = container.resolve<IAuthService>(INJECTION_TOKENS.IAuthService);

    // Authenticate request
    const currentUser = await authService.getCurrentUser();
    if (!currentUser.success || !currentUser.data) {
      throw new Error("Unauthorized");
    }

    // Calculate date range for last 7 days
    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    // Set up search parameters
    const searchParams: TicketSearchDTO = {
      query: "",
      filters: {
        dateRange: {
          from: sevenDaysAgo,
          to: now,
        },
      },
      sort: "createdAt",
      limit: 10,
      offset: 0,
      order: "desc" as const,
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
    console.error("Error fetching recent tickets:", error);
    throw error;
  }
}
