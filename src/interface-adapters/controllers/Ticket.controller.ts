import { inject, injectable } from "tsyringe";
import { NextResponse } from "next/server";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import {
  CreateTicket,
  UpdateTicket,
  DeleteTicket,
  GetTicket,
  SearchTickets,
  GetTicketsByUser,
  GetTicketsByTeam,
  GetTicketAnalytics,
} from "@/src/application/use-cases/ticket";
import { CreateTicketDTO, TicketDTO, TicketSearchDTO, UpdateTicketDTO } from "../dtos/ticket.dto";
import { ControllerResponse } from "./Base.controller";
import { BaseController } from "./Base.controller";

@injectable()
export class TicketController extends BaseController {
  constructor(
    @inject(INJECTION_TOKENS.CreateTicket)
    private readonly createTicketUseCase: CreateTicket,
    @inject(INJECTION_TOKENS.UpdateTicket)
    private readonly updateTicketUseCase: UpdateTicket,
    @inject(INJECTION_TOKENS.DeleteTicket)
    private readonly deleteTicketUseCase: DeleteTicket,
    @inject(INJECTION_TOKENS.GetTicket)
    private readonly getTicketUseCase: GetTicket,
    @inject(INJECTION_TOKENS.SearchTickets)
    private readonly searchTicketsUseCase: SearchTickets,
    @inject(INJECTION_TOKENS.GetTicketsByUser)
    private readonly getTicketsByUserUseCase: GetTicketsByUser,
    @inject(INJECTION_TOKENS.GetTicketsByTeam)
    private readonly getTicketsByTeamUseCase: GetTicketsByTeam,
    @inject(INJECTION_TOKENS.GetTicketAnalytics)
    private readonly getTicketAnalyticsUseCase: GetTicketAnalytics,
  ) {
    super();
  }

  async createTicket(input: CreateTicketDTO): Promise<ControllerResponse<TicketDTO>> {
    try {
      const result = await this.createTicketUseCase.execute({ data: input });

      if (!result.success) {
        return this.error(result.error ?? "Failed to create ticket");
      }

      return this.success(result.data);
    } catch (error) {
      return this.error("Internal server error");
    }
  }

  async updateTicket(input: UpdateTicketDTO): Promise<ControllerResponse<TicketDTO>> {
    try {
      const result = await this.updateTicketUseCase.execute({
        id: input.id,
        updates: input,
      });

      if (!result.success) {
        return this.error(result.error ?? "Failed to update ticket");
      }

      return this.success(result.data);
    } catch (error) {
      return this.error("Internal server error");
    }
  }

  async deleteTicket(id: string, authId: string | undefined): Promise<NextResponse> {
    try {
      if (!authId) {
        throw new Error("Unauthorized");
      }

      const result = await this.deleteTicketUseCase.execute({ id });

      if (!result.success) {
        return NextResponse.json(
          {
            success: false,
            error: result.error ?? "Failed to delete ticket",
            timestamp: new Date().toISOString(),
          },
          { status: 400 },
        );
      }

      return NextResponse.json({
        success: true,
        data: result.data,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      return NextResponse.json(
        {
          success: false,
          error: "Internal server error",
          timestamp: new Date().toISOString(),
        },
        { status: 500 },
      );
    }
  }

  async getTicket(id: string): Promise<{
    success: boolean;
    data: TicketDTO;
    timestamp: string;
  }> {
    try {
      const result = await this.getTicketUseCase.execute({ id });

      if (!result.success) {
        throw new Error(result.error ?? "Failed to get ticket");
      }

      return {
        success: true,
        data: result.data,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      throw new Error("Internal server error");
    }
  }

  async getTicketsByUser(userId: string, authId: string | undefined): Promise<NextResponse> {
    try {
      if (!authId) {
        throw new Error("Unauthorized");
      }

      const result = await this.getTicketsByUserUseCase.execute({ userId });

      if (!result.success) {
        return NextResponse.json(
          {
            success: false,
            error: result.error ?? "Failed to get user tickets",
            timestamp: new Date().toISOString(),
          },
          { status: 404 },
        );
      }

      return NextResponse.json({
        success: true,
        data: result.data,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      return NextResponse.json(
        {
          success: false,
          error: "Internal server error",
          timestamp: new Date().toISOString(),
        },
        { status: 500 },
      );
    }
  }

  async getTicketsByTeam(teamId: string, authId: string | undefined): Promise<NextResponse> {
    try {
      if (!authId) {
        throw new Error("Unauthorized");
      }

      const result = await this.getTicketsByTeamUseCase.execute({ teamId });

      if (!result.success) {
        return NextResponse.json(
          {
            success: false,
            error: result.error ?? "Failed to get team tickets",
            timestamp: new Date().toISOString(),
          },
          { status: 404 },
        );
      }

      return NextResponse.json({
        success: true,
        data: result.data,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      return NextResponse.json(
        {
          success: false,
          error: "Internal server error",
          timestamp: new Date().toISOString(),
        },
        { status: 500 },
      );
    }
  }

  async searchTickets(input: TicketSearchDTO): Promise<NextResponse> {
    try {
      const result = await this.searchTicketsUseCase.execute({
        limit: input.limit ?? 10,
        offset: input.offset ?? 0,
        page: input.page ?? 1,
        sort: input.sort ?? "createdAt",
        order: input.order ?? "desc",
        query: input.query ?? "",
        filters: input.filters,
      });

      if (!result.success) {
        return NextResponse.json(
          {
            success: false,
            error: result.error ?? "Failed to search tickets",
            timestamp: new Date().toISOString(),
          },
          { status: 400 },
        );
      }

      return NextResponse.json({
        success: true,
        data: result.data,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      return NextResponse.json(
        {
          success: false,
          error: "Internal server error",
          timestamp: new Date().toISOString(),
        },
        { status: 500 },
      );
    }
  }

  async getTicketAnalytics(authId: string | undefined): Promise<NextResponse> {
    try {
      if (!authId) {
        throw new Error("Unauthorized");
      }

      const result = await this.getTicketAnalyticsUseCase.execute();

      if (!result.success) {
        return NextResponse.json(
          {
            success: false,
            error: result.error ?? "Failed to get ticket analytics",
            timestamp: new Date().toISOString(),
          },
          { status: 400 },
        );
      }

      return NextResponse.json({
        success: true,
        data: result.data,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      return NextResponse.json(
        {
          success: false,
          error: "Internal server error",
          timestamp: new Date().toISOString(),
        },
        { status: 500 },
      );
    }
  }
}
