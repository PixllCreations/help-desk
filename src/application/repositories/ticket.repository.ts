import { Result } from "@/src/entities/schemas/Common.schema";
import { CreateTicketOptions, Ticket } from "@/src/entities/models/ticket/ticket.model";
import { TicketSearchParams } from "@/src/entities/models/ticket/ticket.model";
import { TicketStatus } from "@/src/entities/models/ticket/ticket.model";
import { TicketVolumeTrend } from "@/src/entities/schemas/ticket/ticket.analytics.schema";

export interface ITicketRepository {
  create(options: CreateTicketOptions): Promise<Result<Ticket>>;
  update(id: string, ticket: Partial<Ticket>): Promise<Result<Ticket>>;
  delete(id: string): Promise<Result<boolean>>;
  findById(id: string): Promise<Result<Ticket>>;
  findByUserId(userId: string): Promise<Result<Ticket[]>>;
  findByUserEmail(userEmail: string): Promise<Result<Ticket[]>>;
  findByEmailThreadId(emailThreadId: string): Promise<Result<Ticket>>;
  findByTeamId(teamId: string): Promise<Result<Ticket[]>>;
  search(params: TicketSearchParams): Promise<Result<Ticket[]>>;
  countByStatus(): Promise<Result<Record<TicketStatus, number>>>;
  countCreatedInRange(from: Date, to: Date): Promise<Result<number>>;
  getAverageResponseTime(): Promise<Result<number>>;
  getAverageResolutionTime(): Promise<Result<number>>;
  findExpiringSoon(hours: number): Promise<Result<Ticket[]>>;
  findOverdue(): Promise<Result<Ticket[]>>;
  getTicketVolumeTrends(): Promise<Result<TicketVolumeTrend>>;
}
