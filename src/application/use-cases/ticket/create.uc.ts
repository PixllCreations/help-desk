import { Result, makeError, makeSuccess } from "@/src/entities/schemas/Common.schema";
import { Ticket, TicketStatus } from "@/src/entities/models/ticket";
import { TicketMapper } from "@/src/interface-adapters/mappers/ticket.mapper";
import type { CreateTicketDTO, TicketDTO } from "@/src/interface-adapters/dtos/ticket.dto";
import { type ITicketRepository } from "@/src/application/repositories/ticket.repository";
import { type ITicketNotificationService } from "@/src/application/services/ticket-notification.service";
import { inject, injectable } from "tsyringe";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";

export interface CreateTicketRequest {
  data: CreateTicketDTO;
}

@injectable()
export class CreateTicket {
  constructor(
    @inject(INJECTION_TOKENS.ITicketRepository)
    private readonly ticketRepository: ITicketRepository,
    @inject(INJECTION_TOKENS.ITicketNotificationService)
    private readonly notificationService: ITicketNotificationService,
  ) {}

  async execute(request: CreateTicketRequest): Promise<Result<TicketDTO>> {
    const { data } = request;

    try {
      const entityData = {
        ...TicketMapper.toEntity(data),
        status: TicketStatus.Open,
      };

      // Step 1: Create the ticket
      const createResult = await this.ticketRepository.create(entityData as Required<Ticket>);

      if (!createResult.success || !createResult.data) {
        return makeError(createResult.error ?? "Failed to create ticket");
      }

      const createdTicket = createResult.data;

      try {
        // Step 2: Send email notification and get thread ID
        const emailThreadId = await this.notificationService.sendTicketCreatedNotification(createdTicket);

        // Step 3: Update ticket with email thread ID
        const updateResult = await this.ticketRepository.update(createdTicket.id, {
          emailThreadId,
        });

        if (updateResult.success && updateResult.data) {
          // Return the updated ticket with email thread ID
          return makeSuccess(TicketMapper.toDTO(updateResult.data));
        } else {
          // Email sent but update failed - log warning but continue
          console.warn(`Created ticket ${createdTicket.id} but failed to update with email thread ID: ${updateResult.error}`);
        }
      } catch (emailError) {
        // Email sending failed - log error but still return the created ticket
        console.error(`Failed to send email notification for ticket ${createdTicket.id}:`, emailError);
      }

      // Return the original ticket even if email/update failed
      return makeSuccess(TicketMapper.toDTO(createdTicket));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
      return makeError(errorMessage);
    }
  }
}
