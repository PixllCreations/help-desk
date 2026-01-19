import { Result, makeError, makeSuccess } from "@/src/entities/schemas/Common.schema";
import { TicketMapper } from "@/src/interface-adapters/mappers/ticket.mapper";
import type { TicketDTO } from "@/src/interface-adapters/dtos/ticket.dto";
import { type ITicketRepository } from "@/src/application/repositories/ticket.repository";
import { inject, injectable } from "tsyringe";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";

export interface GetTicketRequest {
  id: string;
}

export interface GetTicketsByUserRequest {
  userId: string;
}

export interface GetTicketsByTeamRequest {
  teamId: string;
}

@injectable()
export class GetTicket {
  constructor(
    @inject(INJECTION_TOKENS.ITicketRepository)
    private readonly ticketRepository: ITicketRepository,
  ) {}

  async execute(request: GetTicketRequest): Promise<Result<TicketDTO>> {
    const { id } = request;

    try {
      const res = await this.ticketRepository.findById(id);

      if (!res.success || !res.data) {
        return makeError(res.error ?? "Ticket not found");
      }

      return makeSuccess(TicketMapper.toDTO(res.data));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
      return makeError(errorMessage);
    }
  }
}

@injectable()
export class GetTicketsByUser {
  constructor(
    @inject(INJECTION_TOKENS.ITicketRepository)
    private readonly ticketRepository: ITicketRepository,
  ) {}

  async execute(request: GetTicketsByUserRequest): Promise<Result<TicketDTO[]>> {
    const { userId } = request;

    try {
      const res = await this.ticketRepository.findByUserId(userId);

      if (!res.success || !res.data) {
        return makeError(res.error ?? "Failed to get tickets");
      }

      return makeSuccess(res.data.map(TicketMapper.toDTO));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
      return makeError(errorMessage);
    }
  }
}

@injectable()
export class GetTicketsByTeam {
  constructor(
    @inject(INJECTION_TOKENS.ITicketRepository)
    private readonly ticketRepository: ITicketRepository,
  ) {}

  async execute(request: GetTicketsByTeamRequest): Promise<Result<TicketDTO[]>> {
    const { teamId } = request;

    try {
      const res = await this.ticketRepository.findByTeamId(teamId);

      if (!res.success || !res.data) {
        return makeError(res.error ?? "Failed to get tickets");
      }

      return makeSuccess(res.data.map(TicketMapper.toDTO));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
      return makeError(errorMessage);
    }
  }
}

@injectable()
export class GetRecentTickets {
  constructor(
    @inject(INJECTION_TOKENS.ITicketRepository)
    private readonly ticketRepository: ITicketRepository,
  ) {}

  async execute(): Promise<Result<TicketDTO[]>> {
    try {
      const res = await this.ticketRepository.search({
        limit: 10,
        offset: 0,
        sort: "createdAt",
        order: "desc",
      });

      if (!res.success || !res.data) {
        return makeError(res.error ?? "Failed to get recent tickets");
      }

      return makeSuccess(res.data.map(TicketMapper.toDTO));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
      return makeError(errorMessage);
    }
  }
}
