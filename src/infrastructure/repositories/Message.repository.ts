import { randomUUID } from "crypto";
import { eq, and, or, like, desc, asc } from "drizzle-orm";
import { messages, users } from "../database/schema";
import type { ITicketMessageRepository } from "@/src/application/repositories/ticket.message.repository";
import {
  makeError,
  makeSafeSuccess,
  makeSuccess,
  Result,
  CreateTicketMessageOptions,
  TicketMessageSchema,
  TicketMessageSearch,
  UpdateTicketMessageOptions,
} from "@/src/entities/schemas";
import { injectable } from "tsyringe";
import { db } from "../database";
import { TicketMessageMapper } from "@/src/interface-adapters/mappers/ticket.message.mapper";
import { TicketMessage } from "@/src/entities/models/ticket/ticket.message.model";

@injectable()
export class TicketMessageRepositoryImpl implements ITicketMessageRepository {
  async findAll(): Promise<Result<TicketMessage[]>> {
    const rows = await db.select().from(messages);
    return makeSafeSuccess(TicketMessageSchema.array(), rows.map(TicketMessageMapper.fromRow));
  }

  async findById(id: string): Promise<Result<TicketMessage>> {
    const [row] = await db.select().from(messages).where(eq(messages.id, id));
    return row
      ? makeSafeSuccess(TicketMessageSchema, TicketMessageMapper.fromRow(row))
      : makeError("Message not found");
  }

  async findByTicketId(ticketId: string): Promise<Result<TicketMessage[]>> {
    const rows = await db.select().from(messages).where(eq(messages.ticketId, ticketId)).orderBy(asc(messages.createdAt));
    return makeSafeSuccess(TicketMessageSchema.array(), rows.map(TicketMessageMapper.fromRow));
  }

  async create(data: CreateTicketMessageOptions): Promise<Result<TicketMessage>> {
    const [row] = await db
      .insert(messages)
      .values({
        id: randomUUID(),
        ticketId: data.ticketId,
        authorId: data.authorId,
        authorType: data.authorType,
        authorEmail: data.authorEmail,
        content: data.content,
        internalOnly: data.internalOnly ?? false,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
      })
      .returning();
    return makeSafeSuccess(TicketMessageSchema, TicketMessageMapper.fromRow(row));
  }

  async update(updates: UpdateTicketMessageOptions): Promise<Result<TicketMessage>> {
    const updateData: Record<string, any> = {
      updatedAt: new Date(),
    };
    if (updates.content !== undefined) updateData.content = updates.content;
    if (updates.internalOnly !== undefined) updateData.internalOnly = updates.internalOnly;
    const [row] = await db
      .update(messages)
      .set(updateData)
      .where(eq(messages.id, updates.id))
      .returning();
    return row
      ? makeSafeSuccess(TicketMessageSchema, TicketMessageMapper.fromRow(row))
      : makeError("Message not found");
  }

  async delete(id: string): Promise<Result<void>> {
    await db.delete(messages).where(eq(messages.id, id));
    return makeSuccess(undefined);
  }

  async search(searchParams: TicketMessageSearch): Promise<Result<TicketMessage[]>> {
    const { query, filters, sort, page = 1, limit = 10 } = searchParams;
    const offset = (page - 1) * limit;
    let whereClause = undefined;
    if (query || filters) {
      const conditions = [];
      if (query) {
        conditions.push(
          or(like(messages.content, `%${query}%`), like(messages.authorEmail, `%${query}%`)),
        );
      }
      if (filters) {
        if (filters.ticketId) {
          conditions.push(eq(messages.ticketId, filters.ticketId));
        }
        if (filters.internalOnly !== undefined) {
          conditions.push(eq(messages.internalOnly, filters.internalOnly));
        }
      }
      if (conditions.length > 0) {
        whereClause = and(...conditions);
      }
    }
    const rows = await db
      .select()
      .from(messages)
      .where(whereClause)
      .orderBy(
        sort
          ? sort === "createdAt"
            ? asc(messages.createdAt)
            : desc(messages.createdAt)
          : desc(messages.createdAt),
      )
      .limit(limit)
      .offset(offset);
    return makeSafeSuccess(TicketMessageSchema.array(), rows.map(TicketMessageMapper.fromRow));
  }
}
