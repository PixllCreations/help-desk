import { Result } from "@/src/entities/schemas/Common.schema";
import {
  TicketAttachment,
  TicketAttachmentCreateOptions,
  TicketAttachmentUpdateOptions,
} from "@/src/entities/models/ticket/ticket.attachment.model";

export interface IAttachmentRepository {
  create(options: TicketAttachmentCreateOptions): Promise<Result<TicketAttachment>>;
  update(id: string, options: TicketAttachmentUpdateOptions): Promise<Result<TicketAttachment>>;
  delete(id: string): Promise<Result<boolean>>;
  findById(id: string): Promise<Result<TicketAttachment>>;
  findByTicketId(ticketId: string): Promise<Result<TicketAttachment[]>>;
}
