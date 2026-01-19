import {
  TicketMessage,
  CreateTicketMessageOptions,
  UpdateTicketMessageOptions,
} from "@/src/entities/models/ticket/ticket.message.model";
import { Result } from "@/src/entities/schemas";
import { TicketMessageSearch } from "@/src/entities/schemas/ticket/message";

export interface ITicketMessageRepository {
  // Core CRUD operations
  create(data: CreateTicketMessageOptions): Promise<Result<TicketMessage>>;
  findById(id: string): Promise<Result<TicketMessage>>;
  findByTicketId(ticketId: string): Promise<Result<TicketMessage[]>>;
  update(updates: UpdateTicketMessageOptions): Promise<Result<TicketMessage>>;
  delete(id: string): Promise<Result<void>>;

  // Search and filtering
  search(searchParams: TicketMessageSearch): Promise<Result<TicketMessage[]>>;
  findAll(): Promise<Result<TicketMessage[]>>;
}
