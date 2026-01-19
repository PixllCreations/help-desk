import { randomUUID } from "crypto";
import { eq, and, or, lte, not, between, sql, like, desc, asc, inArray, gt } from "drizzle-orm";
import { tickets } from "@/src/infrastructure/database/schema";
import { ITicketRepository } from "@/src/application/repositories/ticket.repository";
import { Ticket, TicketSearchParams } from "@/src/entities/models/ticket";
import { TicketStatus } from "@/src/entities/enums";
import {
  makeError,
  makeSuccess,
  Result,
  TicketVolumeTrend,
  UpdateTicketOptions,
  CreateTicketOptions,
  TicketSchema,
  makeSafeSuccess,
} from "@/src/entities/schemas";
import { injectable, inject } from "tsyringe";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import { db } from "@/src/infrastructure/database";
import { type Logger } from "@/src/infrastructure/logger";

const SORTABLE_COLUMNS = {
  subject: tickets.subject,
  createdAt: tickets.createdAt,
  updatedAt: tickets.updatedAt,
  priority: tickets.priority,
  status: tickets.status,
} as const;

@injectable()
export class TicketRepositoryImpl implements ITicketRepository {
  constructor(
    @inject(INJECTION_TOKENS.ILogger)
    private readonly logger: Logger,
  ) {}

  async findAll(): Promise<Result<Ticket[]>> {
    try {
      const rows = await db.select().from(tickets);
      return rows.length > 0
        ? makeSafeSuccess(TicketSchema.array(), rows as Ticket[])
        : makeError("No tickets found");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      return makeError(`Failed to fetch tickets: ${message}`);
    }
  }

  async findById(id: string): Promise<Result<Ticket>> {
    try {
      const [row] = await db.select().from(tickets).where(eq(tickets.id, id));
      return row ? makeSafeSuccess(TicketSchema, row as Ticket) : makeError("Ticket not found");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      return makeError(`Failed to fetch ticket: ${message}`);
    }
  }

  async findByEmailThreadId(emailThreadId: string): Promise<Result<Ticket>> {
    try {
      const [row] = await db.select().from(tickets).where(eq(tickets.emailThreadId, emailThreadId));
      return row ? makeSafeSuccess(TicketSchema, row as Ticket) : makeError("Ticket not found");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      return makeError(`Failed to fetch ticket by email thread id: ${message}`);
    }
  }

  async findByUserId(userId: string): Promise<Result<Ticket[]>> {
    try {
      const rows = await db.select().from(tickets).where(eq(tickets.createdById, userId));
      return rows.length > 0
        ? makeSafeSuccess(TicketSchema.array(), rows as Ticket[])
        : makeError("No tickets found for user");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      return makeError(`Failed to fetch user tickets: ${message}`);
    }
  }

  async findByUserEmail(userEmail: string): Promise<Result<Ticket[]>> {
    try {
      const rows = await db.select().from(tickets).where(eq(tickets.createdByEmail, userEmail));
      return rows.length > 0
        ? makeSafeSuccess(TicketSchema.array(), rows as Ticket[])
        : makeError("No tickets found for user email");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      return makeError(`Failed to fetch user tickets by email: ${message}`);
    }
  }

  async findByTeamId(teamId: string): Promise<Result<Ticket[]>> {
    try {
      const rows = await db.select().from(tickets).where(eq(tickets.teamId, teamId));
      return rows.length > 0
        ? makeSafeSuccess(TicketSchema.array(), rows as Ticket[])
        : makeError("No tickets found for team");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      return makeError(`Failed to fetch team tickets: ${message}`);
    }
  }

  async getTicketVolumeTrends(): Promise<Result<TicketVolumeTrend>> {
    try {
      const rows = await db.select().from(tickets);
      if (rows.length === 0) {
        return makeError("No tickets found for volume trends");
      }

      const trends: TicketVolumeTrend = {
        monday: rows.filter((row) => row.createdAt.getDay() === 1).length,
        tuesday: rows.filter((row) => row.createdAt.getDay() === 2).length,
        wednesday: rows.filter((row) => row.createdAt.getDay() === 3).length,
        thursday: rows.filter((row) => row.createdAt.getDay() === 4).length,
        friday: rows.filter((row) => row.createdAt.getDay() === 5).length,
        saturday: rows.filter((row) => row.createdAt.getDay() === 6).length,
        sunday: rows.filter((row) => row.createdAt.getDay() === 0).length,
      };

      return makeSuccess(trends);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      return makeError(`Failed to get ticket volume trends: ${message}`);
    }
  }

  async create(data: CreateTicketOptions): Promise<Result<Ticket>> {
    try {
      const id = randomUUID();
      const rowData: Ticket = {
        ...data,
        id,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
      };

      const [row] = await db.insert(tickets).values(rowData).returning();

      return makeSafeSuccess(TicketSchema, row as Ticket);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      return makeError(`Failed to create ticket: ${message}`);
    }
  }

  async update(id: string, updates: UpdateTicketOptions): Promise<Result<Ticket>> {
    try {
      const [row] = await db
        .update(tickets)
        .set({
          ...updates,
          updatedAt: new Date(),
        })
        .where(eq(tickets.id, id))
        .returning();

      return makeSafeSuccess(TicketSchema, row as Ticket);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      return makeError(`Failed to update ticket: ${message}`);
    }
  }

  async delete(id: string): Promise<Result<boolean>> {
    try {
      await db.delete(tickets).where(eq(tickets.id, id));
      return makeSuccess(true);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      return makeError(`Failed to delete ticket: ${message}`);
    }
  }

  async countByStatus(): Promise<Result<Record<TicketStatus, number>>> {
    try {
      const counts = await db
        .select({ status: tickets.status, count: sql<number>`count(*)` })
        .from(tickets)
        .groupBy(tickets.status);

      const result: Record<TicketStatus, number> = {
        [TicketStatus.Open]: 0,
        [TicketStatus.Resolved]: 0,
        [TicketStatus.Escalated]: 0,
      };

      counts.forEach((count) => {
        if (count.status) {
          const status = count.status as TicketStatus;
          result[status] = Number(count.count);
        }
      });

      return makeSuccess(result);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      return makeError(`Failed to count tickets by status: ${message}`);
    }
  }

  async countCreatedInRange(start: Date, end: Date): Promise<Result<number>> {
    try {
      const result = await db
        .select({ count: sql<number>`count(*)` })
        .from(tickets)
        .where(between(tickets.createdAt, start, end));
      return makeSuccess(Number(result[0].count));
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      return makeError(`Failed to count tickets in range: ${message}`);
    }
  }

  async getAverageResponseTime(): Promise<Result<number>> {
    try {
      const result = await db
        .select({ avg: sql<number>`avg(response_time_ms)` })
        .from(tickets)
        .where(sql`response_time_ms is not null`);
      return makeSuccess(Number(result[0].avg || 0) / (60 * 1000)); // Convert to hours
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      return makeError(`Failed to get average response time: ${message}`);
    }
  }

  async getAverageResolutionTime(): Promise<Result<number>> {
    try {
      const result = await db
        .select({ avg: sql<number>`avg(resolution_time_ms)` })
        .from(tickets)
        .where(sql`resolution_time_ms is not null`);
      return makeSuccess(Number(result[0].avg || 0) / (60 * 1000)); // Convert to hours
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      return makeError(`Failed to get average resolution time: ${message}`);
    }
  }

  async findExpiringSoon(hours: number): Promise<Result<Ticket[]>> {
    try {
      const now = new Date();
      const future = new Date(now.getTime() + hours * 60 * 60 * 1000);

      const rows = await db
        .select()
        .from(tickets)
        .where(
          and(
            gt(tickets.slaExpiry, now),
            lte(tickets.slaExpiry, future),
            not(inArray(tickets.status, [TicketStatus.Resolved])),
          ),
        );

      this.logger.info("Found approaching SLA tickets", {
        count: rows.length,
        hours,
      });

      return rows.length > 0
        ? makeSafeSuccess(TicketSchema.array(), rows as Ticket[])
        : makeError("No tickets approaching SLA deadline");
    } catch (error) {
      this.logger.error("Error finding approaching SLA tickets", { error, hours });
      return makeError("Failed to find approaching SLA tickets");
    }
  }

  async findOverdue(): Promise<Result<Ticket[]>> {
    try {
      const now = new Date();

      const rows = await db
        .select()
        .from(tickets)
        .where(
          and(lte(tickets.slaExpiry, now), not(inArray(tickets.status, [TicketStatus.Resolved]))),
        );

      this.logger.info("Found overdue SLA tickets", {
        count: rows.length,
      });

      return rows.length > 0
        ? makeSafeSuccess(TicketSchema.array(), rows as Ticket[])
        : makeError("No overdue tickets found");
    } catch (error) {
      this.logger.error("Error finding overdue SLA tickets", { error });
      return makeError("Failed to find overdue SLA tickets");
    }
  }

  async updateSLAStatus(ticketId: string, expiry: Date): Promise<Result<void>> {
    try {
      await db
        .update(tickets)
        .set({
          slaExpiry: expiry,
        })
        .where(eq(tickets.id, ticketId));
      return makeSuccess(undefined);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      return makeError(`Failed to update SLA status: ${message}`);
    }
  }

  async search(params: TicketSearchParams): Promise<Result<Ticket[]>> {
    try {
      const { query, filters, sort, page = 1, limit = 10 } = params;
      const offset = (page - 1) * limit;

      let whereClause = undefined;
      if (query || filters) {
        const conditions = [];

        if (query) {
          conditions.push(
            or(
              like(tickets.subject, `%${query}%`),
              like(tickets.description, `%${query}%`),
              like(tickets.createdByEmail, `%${query}%`),
            ),
          );
        }

        if (filters) {
          if (filters.status) {
            conditions.push(inArray(tickets.status, filters.status));
          }
          if (filters.priority) {
            conditions.push(eq(tickets.priority, filters.priority));
          }
          if (filters.category) {
            conditions.push(eq(tickets.categoryId, filters.category));
          }
          if (filters.teamId) {
            conditions.push(eq(tickets.teamId, filters.teamId));
          }
          if (filters.assignedTo) {
            conditions.push(eq(tickets.assignedToId, filters.assignedTo));
          }
        }

        if (conditions.length > 0) {
          whereClause = and(...conditions);
        }
      }

      const rows = await db
        .select()
        .from(tickets)
        .where(whereClause)
        .orderBy(
          sort && sort in SORTABLE_COLUMNS
            ? sort === "subject"
              ? asc(SORTABLE_COLUMNS[sort])
              : desc(SORTABLE_COLUMNS[sort])
            : desc(tickets.createdAt),
        )
        .limit(limit)
        .offset(offset);

      return makeSafeSuccess(TicketSchema.array(), rows as Ticket[]);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      return makeError(`Failed to search tickets: ${message}`);
    }
  }
}
