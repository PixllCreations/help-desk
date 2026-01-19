import { container } from "tsyringe";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import { IAuthService } from "@/src/application/services/Auth.service";
import { TicketController } from "@/src/interface-adapters/controllers";
import { makeError } from "@/src/entities/schemas";
import { createApiResponse } from "@/src/interface-adapters/middleware/response.middleware";
import { Role } from "@/src/entities/enums/user/UserRole.enum";
import { UserController } from "@/src/interface-adapters/controllers";

export async function authorizeTicketAccess(ticketId: string) {
  const authService = container.resolve<IAuthService>(INJECTION_TOKENS.IAuthService);
  const currentUserId = await authService.getCurrentUserId();

  if (!currentUserId.success || !currentUserId.data) {
    return { authorized: false, response: createApiResponse(makeError("Unauthorized")) };
  }

  // Get complete user information from database
  const userController = container.resolve<UserController>(INJECTION_TOKENS.UserController);
  const userResult = await userController.getUserByAuthId(currentUserId.data);

  if (!userResult.success || !userResult.data) {
    return {
      authorized: false,
      response: createApiResponse(makeError("User not found")),
    };
  }

  const user = userResult.data;

  // Allow access if user is staff or admin
  if (user.role === Role.Staff || user.role === Role.Admin) {
    const ticketController = container.resolve<TicketController>(INJECTION_TOKENS.TicketController);
    let result;
    try {
      result = await ticketController.getTicket(ticketId);
    } catch (err) {
      return {
        authorized: false,
        response: createApiResponse(makeError((err as Error).message ?? "Failed to get ticket")),
      };
    }

    return { authorized: true, ticket: result.data };
  }

  // For non-staff users, check if they are the ticket creator
  const ticketController = container.resolve<TicketController>(INJECTION_TOKENS.TicketController);
  let result;
  try {
    result = await ticketController.getTicket(ticketId);
  } catch (err) {
    return {
      authorized: false,
      response: createApiResponse(makeError((err as Error).message ?? "Failed to get ticket")),
    };
  }

  const ticket = result.data;

  if (ticket.createdByEmail === user.email) {
    return { authorized: true, ticket };
  }

  return {
    authorized: false,
    response: createApiResponse(makeError("Forbidden - Not authorized to access this ticket")),
  };
}
