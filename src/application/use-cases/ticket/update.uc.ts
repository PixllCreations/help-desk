import { Result, makeError, makeSuccess } from "@/src/entities/schemas/Common.schema";
import { TicketMapper } from "@/src/interface-adapters/mappers/ticket.mapper";
import type { UpdateTicketDTO, TicketDTO } from "@/src/interface-adapters/dtos/ticket.dto";
import { type ITicketRepository } from "@/src/application/repositories/ticket.repository";
import { type ILogger } from "@/src/application/services/Logger.service";
import { SyncTicketStatusToGmail } from "@/src/application/use-cases/email/email.syncStatusToGmail.uc";
import { TicketStatus } from "@/src/entities/models/ticket/ticket.model";
import { inject, injectable } from "tsyringe";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";

export interface UpdateTicketRequest {
  id: string;
  updates: UpdateTicketDTO;
}

@injectable()
export class UpdateTicket {
  constructor(
    @inject(INJECTION_TOKENS.ITicketRepository)
    private readonly ticketRepository: ITicketRepository,
    @inject(INJECTION_TOKENS.SyncTicketStatusToGmail)
    private readonly syncToGmail: SyncTicketStatusToGmail,
    @inject(INJECTION_TOKENS.ILogger)
    private readonly logger: ILogger,
  ) {}

  async execute(request: UpdateTicketRequest): Promise<Result<TicketDTO>> {
    const { id, updates } = request;

    try {
      // Get the current ticket to check for status changes
      const currentTicketResult = await this.ticketRepository.findById(id);
      if (!currentTicketResult.success || !currentTicketResult.data) {
        return makeError(currentTicketResult.error ?? "Ticket not found");
      }

      const currentTicket = currentTicketResult.data;
      const previousStatus = currentTicket.status;

      // Update the ticket
      const res = await this.ticketRepository.update(id, TicketMapper.toEntity(updates));

      if (!res.success || !res.data) {
        return makeError(res.error ?? "Failed to update ticket");
      }

      const updatedTicket = res.data;

      // Check if status changed and sync to Gmail if it did
      if (updates.status && updates.status !== previousStatus) {
        this.logger.info(
          `Ticket status changed from ${previousStatus} to ${updates.status}, syncing to Gmail`,
        );

        try {
          await this.syncToGmail.execute({
            ticketId: id,
            newStatus: updates.status as TicketStatus,
            previousStatus: previousStatus as TicketStatus,
          });

          this.logger.info(`Successfully synced ticket ${id} status change to Gmail`);
        } catch (error) {
          // Log the error but don't fail the entire update operation
          this.logger.error(`Failed to sync ticket ${id} status to Gmail`, error as Error);
        }
      }

      return makeSuccess(TicketMapper.toDTO(updatedTicket));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
      return makeError(errorMessage);
    }
  }
}
