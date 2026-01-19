import "reflect-metadata";
import { type NextRequest, NextResponse } from "next/server";
import { CreateTicketOptionsSchema } from "@/src/entities/schemas/ticket";
import { z } from "zod";
import { container } from "@/di/container";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import { TicketController } from "@/src/interface-adapters/controllers";
import {
  CreateTicketDTOSchema,
  TicketSearchDTOSchema,
} from "@/src/interface-adapters/dtos/ticket.dto";
import { makeError, makeSuccess } from "@/src/entities/schemas";
import { createApiResponse } from "@/src/interface-adapters/middleware/response.middleware";

export async function GET(request: NextRequest) {
  try {
    // Parse and validate search params
    const { searchParams } = new URL(request.url);
    const validatedParams = TicketSearchDTOSchema.parse({
      query: searchParams.get("query") || "",
      filters: {
        status: searchParams.get("status")?.split(",") || undefined,
        priority: searchParams.get("priority")?.split(",") || undefined,
        category: searchParams.get("category") || undefined,
        assignedTo: searchParams.get("assignedTo") || undefined,
        userEmail: searchParams.get("userEmail") || undefined,
        teamId: searchParams.get("teamId") || undefined,
        slaStatus: searchParams.get("slaStatus") || undefined,
        hasAttachments: searchParams.get("hasAttachments") === "true",
        dateRange:
          searchParams.has("from") || searchParams.has("to")
            ? {
                from: searchParams.get("from") || undefined,
                to: searchParams.get("to") || undefined,
              }
            : undefined,
      },
      sort: searchParams.get("sort") || undefined,
      limit: Number.parseInt(searchParams.get("limit") || "20"),
      offset: Number.parseInt(searchParams.get("offset") || "0"),
      order: (searchParams.get("order") as "asc" | "desc") || "desc",
    });

    const ticketController = container.resolve<TicketController>(INJECTION_TOKENS.TicketController);
    const result = await ticketController.searchTickets(validatedParams);

    return result;
  } catch (error) {
    // Handle validation errors
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request parameters", details: error.errors },
        { status: 400 },
      );
    }

    // Handle unexpected errors
    console.error("Error in GET /api/tickets:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    // Parse and validate request body
    const body = await request.json();
    const validatedData = CreateTicketDTOSchema.parse(body);

    const ticketController = container.resolve<TicketController>(INJECTION_TOKENS.TicketController);
    const result = await ticketController.createTicket(validatedData);

    if (!result.success) {
      return createApiResponse(makeError(result.error || "Failed to create ticket"));
    }
    return createApiResponse(makeSuccess(result.data));
  } catch (error) {
    // Handle validation errors
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request body", details: error.errors },
        { status: 400 },
      );
    }

    // Handle unexpected errors
    console.error("Error in POST /api/tickets:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
