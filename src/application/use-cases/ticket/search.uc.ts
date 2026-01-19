import { Result, makeError, makeSuccess } from "@/src/entities/schemas/Common.schema";
import { TicketMapper } from "@/src/interface-adapters/mappers/ticket.mapper";
import type { TicketDTO } from "@/src/interface-adapters/dtos/ticket.dto";
import { type ITicketRepository } from "../../repositories/ticket.repository";
import { inject, injectable } from "tsyringe";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import { TicketSearchParams } from "@/src/entities/schemas/ticket/ticket.search.schema";

@injectable()
export class SearchTickets {
  constructor(
    @inject(INJECTION_TOKENS.ITicketRepository)
    private readonly ticketRepository: ITicketRepository,
  ) {}

  async execute(request: TicketSearchParams): Promise<Result<TicketDTO[]>> {
    try {
      const res = await this.ticketRepository.search(request);

      if (!res.success || !res.data) {
        return makeError(res.error ?? "Failed to search tickets");
      }

      return makeSuccess(res.data.map(TicketMapper.toDTO));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
      return makeError(errorMessage);
    }
  }
}
