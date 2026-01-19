"use server";

import { db } from "@/src/infrastructure/database/client";
import { teams, tickets } from "@/src/infrastructure/database/schema";
import { eq, and, gte, lte, count, sql } from "drizzle-orm";
import { TicketStatus } from "@/src/entities/enums";

interface TeamPerformanceData {
  name: string;
  resolved: number;
  total: number;
  rate: number;
}

export async function getTeamPerformanceData(): Promise<TeamPerformanceData[]> {
  try {
    // Get current month date range
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    // Get all teams first
    const allTeams = await db.select({ id: teams.id, name: teams.name }).from(teams);

    // For each team, get their ticket performance
    const performanceData: TeamPerformanceData[] = await Promise.all(
      allTeams.map(async (team) => {
        // Get total tickets for this team in the current month
        const totalTicketsResult = await db
          .select({ count: count(tickets.id) })
          .from(tickets)
          .where(
            and(
              eq(tickets.teamId, team.id),
              gte(tickets.createdAt, firstDayOfMonth),
              lte(tickets.createdAt, lastDayOfMonth)
            )
          );

        // Get resolved tickets for this team in the current month
        const resolvedTicketsResult = await db
          .select({ count: count(tickets.id) })
          .from(tickets)
          .where(
            and(
              eq(tickets.teamId, team.id),
              gte(tickets.createdAt, firstDayOfMonth),
              lte(tickets.createdAt, lastDayOfMonth),
              eq(tickets.status, TicketStatus.Resolved)
            )
          );

        const total = totalTicketsResult[0]?.count || 0;
        const resolved = resolvedTicketsResult[0]?.count || 0;
        const rate = total > 0 ? (resolved / total) * 100 : 0;

        return {
          name: team.name,
          resolved,
          total,
          rate,
        };
      })
    );

    return performanceData;
  } catch (error) {
    console.error("Error getting team performance data:", error);
    return [];
  }
}