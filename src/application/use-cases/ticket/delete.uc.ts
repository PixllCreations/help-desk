import { Result, makeError, makeSuccess } from "@/src/entities/schemas/Common.schema";
import { type ITicketRepository } from "../../repositories/ticket.repository";
import { inject, injectable } from "tsyringe";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";

export interface DeleteTicketRequest {
  id: string;
}

@injectable()
export class DeleteTicket {
  constructor(
    @inject(INJECTION_TOKENS.ITicketRepository)
    private readonly ticketRepository: ITicketRepository,
  ) {}

  async execute(request: DeleteTicketRequest): Promise<Result<{ message: string }>> {
    const { id } = request;

    try {
      const ticket = await this.ticketRepository.findById(id);
      if (!ticket.success || !ticket.data) {
        return makeError("Ticket not found");
      }

      const res = await this.ticketRepository.delete(id);
      if (!res.success) {
        return makeError(res.error ?? "Failed to delete ticket");
      }

      return makeSuccess({ message: "Ticket deleted successfully" });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
      return makeError(errorMessage);
    }
  }
}
