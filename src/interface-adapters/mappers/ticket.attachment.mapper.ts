import { TicketAttachment } from "@/src/entities/models/ticket/ticket.attachment.model";
import { attachments } from "@/src/infrastructure/database/schema";
import {
  CreateTicketAttachmentDTO,
  UpdateTicketAttachmentDTO,
  TicketAttachmentDTO,
} from "../dtos/ticket.attachment.dto";

export class TicketAttachmentMapper {
  static toDTO(entity: TicketAttachment): TicketAttachmentDTO {
    return {
      id: entity.id,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
      ticketId: entity.ticketId,
      name: entity.name,
      size: entity.size,
      url: entity.url,
      deletedAt: entity.deletedAt,
      mimeType: entity.mimeType,
      uploadedById: entity.uploadedById,
    };
  }

  static toEntity(
    dto: CreateTicketAttachmentDTO | UpdateTicketAttachmentDTO | TicketAttachmentDTO,
  ): Partial<TicketAttachment> {
    const entity: Partial<TicketAttachment> = {
      ticketId: dto.ticketId,
      name: dto.name,
      size: dto.size,
      url: dto.url,
      mimeType: dto.mimeType,
      uploadedById: dto.uploadedById,
    };

    if ("id" in dto) {
      entity.id = dto.id;
    }

    if ("createdAt" in dto) {
      entity.createdAt = dto.createdAt;
    }

    if ("updatedAt" in dto) {
      entity.updatedAt = dto.updatedAt;
    }

    return entity;
  }

  static fromRow(row: typeof attachments.$inferSelect): TicketAttachmentDTO {
    if (!row.id || !row.name || !row.url) {
      throw new Error("Invalid attachment data: Missing required fields");
    }

    return {
      id: row.id,
      ticketId: row.ticketId,
      name: row.name,
      size: row.size,
      url: row.url,
      mimeType: row.mimeType ?? undefined,
      uploadedById: row.uploadedById ?? undefined,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      deletedAt: row.deletedAt ?? null,
    };
  }

  static toRow(entity: Partial<TicketAttachment>): Partial<typeof attachments.$inferInsert> {
    return {
      id: entity.id,
      name: entity.name,
      size: entity.size,
      url: entity.url,
      deletedAt: entity.deletedAt,
      mimeType: entity.mimeType,
      uploadedById: entity.uploadedById,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }
}
