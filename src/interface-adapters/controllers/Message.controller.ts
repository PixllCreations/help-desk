import type {
  CreateTicketMessage,
  UpdateTicketMessage,
  DeleteTicketMessage,
  GetTicketMessage,
  GetTicketMessages,
} from "../../application/use-cases/Message.uc";
import { BaseController, ControllerResponse } from "./Base.controller";
import { injectable, inject } from "tsyringe";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import {
  CreateTicketMessageDTO,
  TicketMessageDTO,
  UpdateTicketMessageDTO,
} from "../dtos/message.dto";

@injectable()
export class MessageController extends BaseController {
  constructor(
    @inject(INJECTION_TOKENS.CreateTicketMessage)
    private readonly createMessageUseCase: CreateTicketMessage,
    @inject(INJECTION_TOKENS.UpdateTicketMessage)
    private readonly updateMessageUseCase: UpdateTicketMessage,
    @inject(INJECTION_TOKENS.DeleteTicketMessage)
    private readonly deleteMessageUseCase: DeleteTicketMessage,
    @inject(INJECTION_TOKENS.GetTicketMessage)
    private readonly getMessageUseCase: GetTicketMessage,
    @inject(INJECTION_TOKENS.GetMessagesByTicket)
    private readonly getMessagesByTicketUseCase: GetTicketMessages,
  ) {
    super();
  }

  async createMessage(data: CreateTicketMessageDTO): Promise<ControllerResponse<TicketMessageDTO>> {
    return this.execute(
      async () => {
        const result = await this.createMessageUseCase.execute({ data });
        if (!result.success) {
          return this.error(result.error ?? "Failed to create message");
        }
        return this.success(result.data);
      },
      { data },
    );
  }

  async updateMessage(
    updates: UpdateTicketMessageDTO,
  ): Promise<ControllerResponse<TicketMessageDTO>> {
    return this.execute(
      async () => {
        const result = await this.updateMessageUseCase.execute({ id: updates.id, updates });
        if (!result.success) {
          return this.error(result.error ?? "Failed to update message");
        }
        return this.success(result.data);
      },
      { updates },
    );
  }

  async deleteMessage(id: string): Promise<ControllerResponse<{ message: string }>> {
    return this.execute(
      async () => {
        const result = await this.deleteMessageUseCase.execute({ id });
        if (!result.success) {
          return this.error(result.error ?? "Failed to delete message");
        }
        return this.success(result.data);
      },
      { id },
    );
  }

  async getMessage(id: string): Promise<ControllerResponse<TicketMessageDTO>> {
    return this.execute(
      async () => {
        const result = await this.getMessageUseCase.execute({ id });
        if (!result.success) {
          return this.error(result.error ?? "Failed to get message");
        }
        return this.success(result.data);
      },
      { id },
    );
  }

  async getMessagesByTicketId(id: string): Promise<ControllerResponse<TicketMessageDTO[]>> {
    return this.execute(
      async () => {
        const result = await this.getMessagesByTicketUseCase.execute({ ticketId: id });
        if (!result.success) {
          return this.error(result.error ?? "Failed to get messages");
        }
        return this.success(result.data);
      },
      { id },
    );
  }
}
