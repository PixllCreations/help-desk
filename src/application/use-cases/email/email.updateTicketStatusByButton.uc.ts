import { inject, injectable } from "tsyringe";
import { type ITicketRepository } from "@/src/application/repositories/ticket.repository";
import { TicketStatus } from "@/src/entities/models/ticket/ticket.model";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";

export interface UpdateTicketStatusFromEmailButtonInput {
  ticketId: string;
  action: "resolve" | "reopen";
}

/**
 * Updates ticket status based on Email action button clicks.
 * Handles resolve/reopen actions triggered from email interfaces.
 */
@injectable()
export class UpdateTicketStatusFromEmailButton {
  constructor(
    @inject(INJECTION_TOKENS.ITicketRepository) private readonly ticketRepo: ITicketRepository,
  ) {}

  /**
   * Executes the ticket status update based on the specified action.
   * @param input - Contains ticket ID and action to perform
   * @throws Error if ticket not found or action is invalid
   */
  async execute(input: UpdateTicketStatusFromEmailButtonInput): Promise<void> {
    try {
      // Fetch the ticket by ID
      const tResult = await this.ticketRepo.findById(input.ticketId);

      if (!tResult.success || !tResult.data) {
        throw new Error(`Ticket not found with ID: ${input.ticketId}`);
      }

      const ticket = tResult.data;

      // Update status based on action
      switch (input.action) {
        case "resolve":
          ticket.status = TicketStatus.Resolved;
          break;

        case "reopen":
          ticket.status = TicketStatus.Open;
          break;

        default:
          throw new Error(`Invalid action: ${input.action}. Expected 'resolve' or 'reopen'`);
      }

      // Save the updated ticket
      await this.ticketRepo.update(ticket.id, ticket);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      throw new Error(`Failed to update ticket status: ${errorMessage}`);
    }
  }
}
