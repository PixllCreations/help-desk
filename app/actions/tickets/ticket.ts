"use server";

import { container } from "@/di/container";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import { TicketController } from "@/src/interface-adapters/controllers";
import { z } from "zod";
import {
  CreateTicketDTO,
  CreateTicketDTOSchema,
  TicketDTO,
  UpdateTicketDTO,
  UpdateTicketDTOSchema,
} from "@/src/interface-adapters/dtos/ticket.dto";
import { TicketPriority, TicketStatus } from "@/src/entities/enums";
import { ITicketRepository } from "@/src/application/repositories/ticket.repository";
import { IAuthService } from "@/src/application/services/Auth.service";
import { auth } from "@clerk/nextjs/server";

export async function getTicket(id: string) {
  try {
    const ticketController = container.resolve<TicketController>(INJECTION_TOKENS.TicketController);
    const result = await ticketController.getTicket(id);
    return result.data;
  } catch (error) {
    console.error("Error getting ticket:", error);
    throw error;
  }
}

export async function updateTicket(updates: UpdateTicketDTO): Promise<TicketDTO> {
  try {
    const validatedUpdates = UpdateTicketDTOSchema.parse(updates);
    const ticketController = container.resolve<TicketController>(INJECTION_TOKENS.TicketController);
    const result = await ticketController.updateTicket(validatedUpdates);

    if (!result.success || result.error || !result.data) {
      throw new Error(result.error || "Failed to update ticket");
    }

    return result.data;
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw new Error("Validation failed: " + error.errors.map((e) => e.message).join(", "));
    }
    console.error("Error updating ticket:", error);
    throw error;
  }
}

// Frontend form data interface (simplified)
interface CreateTicketForm {
  subject: string;
  description: string;
  priority: TicketPriority;
  createdByEmail: string;
  categoryId?: string | null;
}

export async function createTicket(formData: CreateTicketForm) {
  try {
    // Get current user from Clerk
    const { userId } = await auth();
    if (!userId) {
      throw new Error("User not authenticated");
    }

    // Get user email from auth service
    const authService = container.resolve<IAuthService>(INJECTION_TOKENS.IAuthService);
    const currentUser = await authService.getCurrentUser();

    if (!currentUser.success || !currentUser.data?.email) {
      throw new Error("Could not get user email");
    }

    // Get service instances from DI container
    const ticketController = container.resolve<TicketController>(INJECTION_TOKENS.TicketController);

    // Validate request data with all required fields
    const validatedData = CreateTicketDTOSchema.parse({
      subject: formData.subject,
      description: formData.description,
      status: TicketStatus.Open,
      priority: formData.priority || TicketPriority.Medium,
      categoryId: formData.categoryId || null,
      createdById: null, // Will be set by the controller
      emailThreadId: null, // Will be set when first email interaction occurs
      createdByEmail: formData.createdByEmail || currentUser.data.email,
      assignedToId: null,
      teamId: null,
      slaExpiry: null,
      responseTimeMs: null,
      resolutionTimeMs: null,
    });

    // Create ticket using controller
    const result = await ticketController.createTicket(validatedData);

    if (!result.success || !result.data) {
      throw new Error(result.error || "Failed to create ticket");
    }

    return result.data;
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error("Validation errors:", error.errors);
      throw new Error(
        "Validation failed: " +
          error.errors.map((e) => `${e.path.join(".")}: ${e.message}`).join(", "),
      );
    }
    console.error("Error creating ticket:", error);
    throw error;
  }
}

export async function getUserTickets() {
  try {
    // Get current user from Clerk
    const { userId } = await auth();
    if (!userId) {
      throw new Error("User not authenticated");
    }

    // Get user email from auth service
    const authService = container.resolve<IAuthService>(INJECTION_TOKENS.IAuthService);
    const currentUser = await authService.getCurrentUser();

    if (!currentUser.success || !currentUser.data?.email) {
      throw new Error("Could not get user email");
    }

    const userEmail = currentUser.data.email;

    // Get tickets repository
    const ticketRepo = container.resolve<ITicketRepository>(INJECTION_TOKENS.ITicketRepository);
    const result = await ticketRepo.findByUserEmail(userEmail);

    if (!result.success) {
      // Return empty array instead of throwing error for no tickets
      if (result.error === "No tickets found for user email") {
        console.log("No tickets found for user email");
        return [];
      }

      console.log("Error fetching user tickets", result.error);

      throw new Error(result.error || "Failed to fetch user tickets");
    }

    console.log("Tickets found for user email", result.data);

    return result.data || [];
  } catch (error) {
    console.error("Error fetching user tickets:", error);
    throw error;
  }
}

export async function closeTicket(ticketId: string, closeReason?: string): Promise<TicketDTO> {
  try {
    // Get current user from Clerk
    const { userId } = await auth();
    if (!userId) {
      throw new Error("User not authenticated");
    }

    // Update ticket status to Resolved
    const updates: UpdateTicketDTO = {
      id: ticketId,
      status: TicketStatus.Resolved,
      closeReason: closeReason || "Ticket closed by user",
    };

    const validatedUpdates = UpdateTicketDTOSchema.parse(updates);
    const ticketController = container.resolve<TicketController>(INJECTION_TOKENS.TicketController);
    const result = await ticketController.updateTicket(validatedUpdates);

    if (!result.success || result.error || !result.data) {
      throw new Error(result.error || "Failed to close ticket");
    }

    return result.data;
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw new Error("Validation failed: " + error.errors.map((e) => e.message).join(", "));
    }
    console.error("Error closing ticket:", error);
    throw error;
  }
}
