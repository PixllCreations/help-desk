import { injectable } from "tsyringe";
import {
  makeError,
  makeSafeSuccess,
  makeSuccess,
  Result,
} from "@/src/entities/schemas/Common.schema";
import { IAttachmentRepository } from "@/src/application/repositories/attachment.repository";
import {
  TicketAttachment,
  TicketAttachmentCreateOptions,
  TicketAttachmentSchema,
  TicketAttachmentUpdateOptions,
} from "@/src/entities/models/ticket/ticket.attachment.model";
import { db } from "@/src/infrastructure/database/client";
import { attachments } from "@/src/infrastructure/database/schema";
import { eq } from "drizzle-orm";
import { TicketAttachmentMapper } from "@/src/interface-adapters/mappers/ticket.attachment.mapper";

@injectable()
export class AttachmentRepositoryImpl implements IAttachmentRepository {
  async create(options: TicketAttachmentCreateOptions): Promise<Result<TicketAttachment>> {
    try {
      const [attachment] = await db.insert(attachments).values(options).returning();
      return makeSafeSuccess(TicketAttachmentSchema, TicketAttachmentMapper.fromRow(attachment));
    } catch (error) {
      return makeError("Failed to create attachment");
    }
  }

  async update(
    id: string,
    options: TicketAttachmentUpdateOptions,
  ): Promise<Result<TicketAttachment>> {
    try {
      const [attachment] = await db
        .update(attachments)
        .set(options)
        .where(eq(attachments.id, id))
        .returning();
      return makeSafeSuccess(TicketAttachmentSchema, TicketAttachmentMapper.fromRow(attachment));
    } catch (error) {
      return makeError("Failed to update attachment");
    }
  }

  async delete(id: string): Promise<Result<boolean>> {
    try {
      await db.delete(attachments).where(eq(attachments.id, id));
      return makeSuccess(true);
    } catch (error) {
      return makeError("Failed to delete attachment");
    }
  }

  async findById(id: string): Promise<Result<TicketAttachment>> {
    try {
      const [attachment] = await db.select().from(attachments).where(eq(attachments.id, id));
      if (!attachment) {
        return makeError("Attachment not found");
      }
      return makeSafeSuccess(TicketAttachmentSchema, TicketAttachmentMapper.fromRow(attachment));
    } catch (error) {
      return makeError("Failed to find attachment");
    }
  }

  async findByTicketId(ticketId: string): Promise<Result<TicketAttachment[]>> {
    try {
      const attachmentsList = await db
        .select()
        .from(attachments)
        .where(eq(attachments.ticketId, ticketId));
      return makeSafeSuccess(
        TicketAttachmentSchema.array(),
        attachmentsList.map(TicketAttachmentMapper.fromRow),
      );
    } catch (error) {
      return makeError("Failed to find attachments");
    }
  }
}
