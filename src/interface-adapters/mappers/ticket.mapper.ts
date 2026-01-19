import { Ticket } from "@/src/entities/models/ticket";
import { TicketStatus, TicketPriority } from "@/src/entities/enums";
import { TicketDTO, CreateTicketDTO, UpdateTicketDTO } from "../dtos/ticket.dto";
import { randomUUID } from "node:crypto";

export class TicketMapper {
  static toDTO(entity: Ticket): TicketDTO {
    return {
      id: entity.id,
      subject: entity.subject,
      description: entity.description,
      status: entity.status,
      priority: entity.priority,
      categoryId: entity.categoryId ?? null,
      createdById: entity.createdById ?? null,
      emailThreadId: entity.emailThreadId,
      createdByEmail: entity.createdByEmail,
      assignedToId: entity.assignedToId ?? null,
      teamId: entity.teamId ?? null,
      slaExpiry: entity.slaExpiry ?? undefined,
      closedAt: entity.closedAt ?? undefined,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
      responseTimeMs: entity.responseTimeMs ?? null,
      resolutionTimeMs: entity.resolutionTimeMs ?? null,
    };
  }

  static toEntity(dto: CreateTicketDTO | UpdateTicketDTO | TicketDTO): Partial<Ticket> {
    const entity: Partial<Ticket> = {};

    // Only include fields that are explicitly provided
    if ("subject" in dto && dto.subject !== undefined) entity.subject = dto.subject;
    if ("description" in dto && dto.description !== undefined) entity.description = dto.description;
    if ("status" in dto && dto.status !== undefined) entity.status = dto.status as TicketStatus;
    if ("priority" in dto && dto.priority !== undefined)
      entity.priority = dto.priority as TicketPriority;
    if ("categoryId" in dto) entity.categoryId = dto.categoryId ?? null;
    if ("createdById" in dto) entity.createdById = dto.createdById ?? null;
    if ("createdByEmail" in dto && dto.createdByEmail !== undefined)
      entity.createdByEmail = dto.createdByEmail;
    if ("assignedToId" in dto) entity.assignedToId = dto.assignedToId ?? null;
    if ("teamId" in dto) entity.teamId = dto.teamId ?? null;
    if ("slaExpiry" in dto) entity.slaExpiry = dto.slaExpiry ?? null;
    if ("responseTimeMs" in dto) entity.responseTimeMs = dto.responseTimeMs ?? null;
    if ("resolutionTimeMs" in dto) entity.resolutionTimeMs = dto.resolutionTimeMs ?? null;
    if ("emailThreadId" in dto) entity.emailThreadId = dto.emailThreadId ?? null;

    "id" in dto ? (entity.id = dto.id) : (entity.id = randomUUID());

    "updatedAt" in dto ? (entity.updatedAt = dto.updatedAt) : (entity.updatedAt = new Date());
    if ("closedAt" in dto) entity.closedAt = dto.closedAt ?? null;

    return entity;
  }
}
