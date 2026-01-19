import { randomUUID } from "crypto";
import { eq, and, or, like, desc, asc } from "drizzle-orm";
import {
  teams,
  teamMembers,
  teamCategories,
  categories,
  tickets,
  teamSettings,
} from "../database/schema";
import type {
  ITeamRepository,
  ITeamMemberRepository,
  ITeamPerformanceRepository,
} from "@/src/application/repositories/team.repository";
import {
  TeamRole,
  type TeamMember,
  type PerformancePeriod,
  Team,
  CreateTeamOptions,
  UpdateTeamOptions,
  TeamSearch,
  UpdateTeamMemberOptions,
  TeamSchema,
} from "@/src/entities/models/team.entity";
import { TicketCategory } from "@/src/entities/enums";
import { Colors } from "@/app/styles/Colors";
import {
  makeError,
  makeSafeSuccess,
  makeSuccess,
  Result,
  TeamMemberSchema,
} from "@/src/entities/schemas";
import { db } from "../database";
import { TeamPerformance, TeamPerformanceSchema } from "@/src/entities/models";

export class TeamRepositoryImpl implements ITeamRepository {
  private mapToentities(row: typeof teams.$inferSelect, categoryIds: string[] = []): Team {
    return {
      id: row.id,
      name: row.name,
      description: row.description ?? undefined,
      categoryIds,
      color: row.color ?? Colors.Green,
      isActive: row.isActive ?? true,
      managerId: row.managerId ?? undefined,
      createdAt: row.createdAt ?? new Date(),
      updatedAt: row.updatedAt ?? new Date(),
    };
  }

  async findAll(): Promise<Result<Team[]>> {
    try {
      const rows = await db.select().from(teams);

      // Fetch category IDs for each team
      const teamsWithCategories = await Promise.all(
        rows.map(async (team) => {
          const categoryRows = await db
            .select({ categoryId: teamCategories.categoryId })
            .from(teamCategories)
            .where(eq(teamCategories.teamId, team.id));

          const categoryIds = categoryRows.map((row) => row.categoryId);
          return this.mapToentities(team, categoryIds);
        }),
      );

      return makeSafeSuccess(TeamSchema.array(), teamsWithCategories);
    } catch (error) {
      console.error("Error in TeamRepository.findAll:", error);
      return makeError(
        `Failed to load teams: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  async findById(id: string): Promise<Result<Team>> {
    try {
      const [row] = await db.select().from(teams).where(eq(teams.id, id));
      if (!row) {
        return makeError("Team not found");
      }

      // Fetch category IDs for this team
      const categoryRows = await db
        .select({ categoryId: teamCategories.categoryId })
        .from(teamCategories)
        .where(eq(teamCategories.teamId, id));

      const categoryIds = categoryRows.map((row) => row.categoryId);
      return makeSafeSuccess(TeamSchema, this.mapToentities(row, categoryIds));
    } catch (error) {
      console.error("Error in TeamRepository.findById:", error);
      return makeError(
        `Failed to load team: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  async findByUserId(userId: string): Promise<Result<Team[]>> {
    try {
      const rows = await db.select().from(teams).where(eq(teams.managerId, userId));

      // Fetch category IDs for each team
      const teamsWithCategories = await Promise.all(
        rows.map(async (team) => {
          const categoryRows = await db
            .select({ categoryId: teamCategories.categoryId })
            .from(teamCategories)
            .where(eq(teamCategories.teamId, team.id));

          const categoryIds = categoryRows.map((row) => row.categoryId);
          return this.mapToentities(team, categoryIds);
        }),
      );

      return makeSafeSuccess(TeamSchema.array(), teamsWithCategories);
    } catch (error) {
      console.error("Error in TeamRepository.findByUserId:", error);
      return makeError(
        `Failed to load user teams: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  async findByCategory(categoryId: string): Promise<Result<Team[]>> {
    try {
      const teamsWithCategory = await db
        .select({
          team: teams,
        })
        .from(teams)
        .innerJoin(teamCategories, eq(teams.id, teamCategories.teamId))
        .where(eq(teamCategories.categoryId, categoryId));

      // Fetch all category IDs for each team
      const teamsWithCategories = await Promise.all(
        teamsWithCategory.map(async ({ team }) => {
          const categoryRows = await db
            .select({ categoryId: teamCategories.categoryId })
            .from(teamCategories)
            .where(eq(teamCategories.teamId, team.id));

          const categoryIds = categoryRows.map((row) => row.categoryId);
          return this.mapToentities(team, categoryIds);
        }),
      );

      return makeSafeSuccess(TeamSchema.array(), teamsWithCategories);
    } catch (error) {
      console.error("Error in TeamRepository.findByCategory:", error);
      return makeError(
        `Failed to load teams by category: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }

  async create(data: CreateTeamOptions): Promise<Result<Team>> {
    try {
      const id = randomUUID();
      const [row] = await db
        .insert(teams)
        .values({
          id,
          name: data.name,
          description: data.description,
          color: data.color,
          isActive: data.isActive,
          managerId: data.managerId,
        })
        .returning();

      // Insert team-category relationships
      if (data.categoryIds && data.categoryIds.length > 0) {
        await db.insert(teamCategories).values(
          data.categoryIds.map((categoryId) => ({
            id: randomUUID(),
            teamId: id,
            categoryId,
          })),
        );
      }

      return makeSafeSuccess(TeamSchema, this.mapToentities(row, data.categoryIds || []));
    } catch (error) {
      console.error("Error creating team:", error);
      return makeError(
        `Failed to create team: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  async update(updates: UpdateTeamOptions): Promise<Result<Team>> {
    try {
      const [row] = await db
        .update(teams)
        .set({
          name: updates.name,
          description: updates.description,
          color: updates.color,
          isActive: updates.isActive,
          updatedAt: new Date(),
        })
        .where(eq(teams.id, updates.id))
        .returning();

      if (!row) {
        return makeError("Team not found");
      }

      // Update team-category relationships if provided
      if (updates.categoryIds !== undefined) {
        // Delete existing relationships
        await db.delete(teamCategories).where(eq(teamCategories.teamId, updates.id));

        // Insert new relationships
        if (updates.categoryIds.length > 0) {
          await db.insert(teamCategories).values(
            updates.categoryIds.map((categoryId) => ({
              id: randomUUID(),
              teamId: updates.id,
              categoryId,
            })),
          );
        }
      }

      return makeSafeSuccess(TeamSchema, this.mapToentities(row, updates.categoryIds || []));
    } catch (error) {
      console.error("Error updating team:", error);
      return makeError(
        `Failed to update team: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  async delete(id: string): Promise<Result<{ message: string }>> {
    try {
      // First check if team exists
      const [team] = await db.select().from(teams).where(eq(teams.id, id));
      if (!team) {
        return makeError("Team not found");
      }

      // Delete related records in the correct order to avoid foreign key constraint issues
      console.log(`Deleting team ${id}: Starting cleanup of related records`);

      // 1. Delete team-category relationships
      await db.delete(teamCategories).where(eq(teamCategories.teamId, id));
      console.log(`Deleted team-category relationships for team ${id}`);

      // 2. Delete team members
      await db.delete(teamMembers).where(eq(teamMembers.teamId, id));
      console.log(`Deleted team members for team ${id}`);

      // 3. Check for tickets assigned to this team - we should unassign them rather than delete
      // Update tickets to remove team assignment (set teamId to null)
      await db.update(tickets).set({ teamId: null }).where(eq(tickets.teamId, id));
      console.log(`Unassigned tickets from team ${id}`);

      // 4. Delete team settings if they exist
      await db.delete(teamSettings).where(eq(teamSettings.teamId, id));
      console.log(`Deleted team settings for team ${id}`);

      // 5. Finally delete the team itself
      const result = await db.delete(teams).where(eq(teams.id, id));
      console.log(`Deleted team ${id} successfully`);

      return makeSuccess({ message: "Team deleted successfully" });
    } catch (error) {
      console.error("Error deleting team:", error);
      return makeError(
        `Failed to delete team: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  async search(searchParams: TeamSearch): Promise<Result<Team[]>> {
    try {
      const { query, filters, sort, page = 1, limit = 10 } = searchParams;
      const offset = (page - 1) * limit;

      let whereClause = undefined;
      if (query || filters) {
        const conditions = [];

        if (query) {
          conditions.push(
            or(like(teams.name, `%${query}%`), like(teams.description, `%${query}%`)),
          );
        }

        if (filters) {
          if (filters.isActive !== undefined) {
            conditions.push(eq(teams.isActive, filters.isActive));
          }

          if (filters.categories?.length) {
            // Use junction table for category filtering
            const teamIdsWithCategories = await db
              .selectDistinct({ teamId: teamCategories.teamId })
              .from(teamCategories)
              .where(
                or(
                  ...filters.categories.map((categoryId) =>
                    eq(teamCategories.categoryId, categoryId),
                  ),
                ),
              );

            if (teamIdsWithCategories.length > 0) {
              conditions.push(
                or(...teamIdsWithCategories.map(({ teamId }) => eq(teams.id, teamId))),
              );
            }
          }

          if (filters.dateRange) {
            const { from, to } = filters.dateRange;
            if (from) {
              conditions.push(teams.createdAt);
            }
            if (to) {
              conditions.push(teams.createdAt);
            }
          }
        }

        if (conditions.length > 0) {
          whereClause = and(...conditions);
        }
      }

      const rows = await db
        .select()
        .from(teams)
        .where(whereClause)
        .orderBy(
          sort ? (sort === "name" ? asc(teams.name) : desc(teams[sort])) : desc(teams.createdAt),
        )
        .limit(limit)
        .offset(offset);

      // Fetch category IDs for each team
      const teamsWithCategories = await Promise.all(
        rows.map(async (team) => {
          const categoryRows = await db
            .select({ categoryId: teamCategories.categoryId })
            .from(teamCategories)
            .where(eq(teamCategories.teamId, team.id));

          const categoryIds = categoryRows.map((row) => row.categoryId);
          return this.mapToentities(team, categoryIds);
        }),
      );

      return makeSafeSuccess(TeamSchema.array(), teamsWithCategories);
    } catch (error) {
      console.error("Error in TeamRepository.search:", error);
      return makeError(
        `Failed to search teams: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }
}

export class TeamMemberRepositoryImpl implements ITeamMemberRepository {
  constructor() {}

  private mapToentities(row: typeof teamMembers.$inferSelect): TeamMember {
    return {
      id: row.id,
      userId: row.userId,
      teamId: row.teamId!,
      role: row.role as TeamRole,
      joinedAt: row.createdAt as Date,
      isActive: row.isActive ?? true,
      permissions: row.permissions ?? [],
    };
  }

  async findByTeamId(teamId: string): Promise<Result<TeamMember[]>> {
    const rows = await db.select().from(teamMembers).where(eq(teamMembers.teamId, teamId));
    return makeSafeSuccess(
      TeamMemberSchema.array(),
      rows.map((row) => this.mapToentities(row)),
    );
  }

  async findByUserId(userId: string): Promise<Result<TeamMember[]>> {
    const rows = await db.select().from(teamMembers).where(eq(teamMembers.userId, userId));
    return makeSafeSuccess(
      TeamMemberSchema.array(),
      rows.map((row) => this.mapToentities(row)),
    );
  }

  async addMember(member: Omit<TeamMember, "id" | "joinedAt">): Promise<Result<TeamMember>> {
    try {
      console.log("TeamMemberRepository.addMember: Input:", member);

      const id = randomUUID();
      const insertData = {
        id,
        teamId: member.teamId,
        userId: member.userId,
        role: member.role,
        isActive: member.isActive,
        permissions: member.permissions,
      };

      console.log("TeamMemberRepository.addMember: Insert data:", insertData);

      const [row] = await db.insert(teamMembers).values(insertData).returning();

      console.log("TeamMemberRepository.addMember: Inserted row:", row);

      const mappedResult = this.mapToentities(row);
      console.log("TeamMemberRepository.addMember: Mapped result:", mappedResult);

      return makeSafeSuccess(TeamMemberSchema, mappedResult);
    } catch (error) {
      console.error("TeamMemberRepository.addMember: Error:", error);
      return makeError(
        `Failed to add team member: ${error instanceof Error ? error.message : "Unknown error"}`,
      );
    }
  }

  async updateMember(id: string, updates: UpdateTeamMemberOptions): Promise<Result<TeamMember>> {
    const updateData: Record<string, any> = {
      updatedAt: new Date(),
    };

    if (updates.role !== undefined) {
      updateData.role = updates.role;
    }
    if (updates.isActive !== undefined) {
      updateData.isActive = updates.isActive;
    }
    if (updates.permissions !== undefined) {
      updateData.permissions = updates.permissions;
    }

    const [row] = await db
      .update(teamMembers)
      .set(updateData)
      .where(eq(teamMembers.id, id))
      .returning();
    return makeSafeSuccess(TeamMemberSchema, this.mapToentities(row));
  }

  async removeMember(id: string): Promise<Result<{ message: string }>> {
    await db.delete(teamMembers).where(eq(teamMembers.id, id));
    return makeSuccess({ message: "Team member removed successfully" });
  }

  async findTeamLead(teamId: string): Promise<Result<TeamMember>> {
    const [row] = await db
      .select()
      .from(teamMembers)
      .where(and(eq(teamMembers.teamId, teamId), eq(teamMembers.role, TeamRole.Manager)));
    return row
      ? makeSafeSuccess(TeamMemberSchema, this.mapToentities(row))
      : makeError("Team lead not found");
  }
}

export class TeamPerformanceRepositoryImpl implements ITeamPerformanceRepository {
  constructor() {}

  async findByTeamId(teamId: string, period: PerformancePeriod): Promise<Result<TeamPerformance>> {
    // TODO: Implement actual performance calculation
    return makeSafeSuccess(TeamPerformanceSchema, {
      teamId,
      ticketsHandled: 0,
      averageResponseTime: 0,
      slaCompliance: 0,
    });
  }

  async findAllTeamsPerformance(period: PerformancePeriod): Promise<Result<TeamPerformance[]>> {
    const teamIds = await db.select({ id: teams.id }).from(teams);
    const performances = await Promise.all(teamIds.map(({ id }) => this.findByTeamId(id, period)));
    return makeSafeSuccess(
      TeamPerformanceSchema.array(),
      performances.filter((p) => p.success && p.data).map((p) => p.data as TeamPerformance),
    );
  }

  async updatePerformance(performance: TeamPerformance): Promise<Result<TeamPerformance>> {
    // TODO: Implement actual performance storage
    return makeSafeSuccess(TeamPerformanceSchema, performance);
  }

  async getPerformanceTrends(teamId: string, days: number): Promise<Result<TeamPerformance>> {
    // TODO: Implement actual trend calculation
    return makeSafeSuccess(TeamPerformanceSchema, {
      teamId,
      ticketsHandled: 0,
      averageResponseTime: 0,
      slaCompliance: 0,
    });
  }
}
