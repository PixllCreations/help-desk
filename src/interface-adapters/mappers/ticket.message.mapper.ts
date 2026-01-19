import {
  TicketMessage,
  CreateTicketMessageOptions,
  UpdateTicketMessageOptions,
} from "@/src/entities/models/ticket/ticket.message.model";
import { messages } from "@/src/infrastructure/database/schema";
import { Role } from "@/src/entities/enums";
import { TicketMessageDTO } from "../dtos/message.dto";

export class TicketMessageMapper {
  static toDTO(entity: TicketMessage): TicketMessageDTO {
    return {
      id: entity.id,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
      ticketId: entity.ticketId,
      authorEmail: entity.authorEmail,
      content: entity.content,
      internalOnly: entity.internalOnly,
      deletedAt: entity.deletedAt,
      authorId: entity.authorId,
      authorType: entity.authorType,
    };
  }

  static toEntity(
    dto: CreateTicketMessageOptions | UpdateTicketMessageOptions | TicketMessageDTO,
  ): Partial<TicketMessage> {
    const entity: Partial<TicketMessage> = {
      ticketId: dto.ticketId,
      authorEmail: dto.authorEmail,
      content: dto.content,
      internalOnly: dto.internalOnly,
      authorId: dto.authorId,
      authorType: dto.authorType,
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

  static fromRow(row: typeof messages.$inferSelect): TicketMessage {
    if (!row.id || !row.content || !row.authorEmail) {
      throw new Error("Invalid message data: Missing required fields");
    }

    return {
      id: row.id,
      ticketId: row.ticketId,
      authorEmail: row.authorEmail,
      content: row.content,
      internalOnly: row.internalOnly,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      deletedAt: row.deletedAt ?? null,
      authorId: row.authorId ?? undefined,
      authorType: row.authorType as Role,
    };
  }

  static toRow(entity: Partial<TicketMessage>): Partial<typeof messages.$inferInsert> {
    return {
      id: entity.id,
      ticketId: entity.ticketId,
      authorEmail: entity.authorEmail,
      content: entity.content,
      internalOnly: entity.internalOnly,
      deletedAt: entity.deletedAt,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }
}
