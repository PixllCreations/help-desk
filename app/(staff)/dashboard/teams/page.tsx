import { Suspense } from "react";
import { TeamsList } from "@/app/components/teams/teams-list";
import { TeamsHeader } from "@/app/components/teams/teams-header";
import { TeamsSkeleton } from "@/app/components/teams/teams-skeleton";
import { getEnrichedTeams } from "@/app/actions/teams/get-enriched-team";
import { EnrichedTeam } from "@/src/entities/schemas/team/team.enriched.schema";
import { db } from "@/src/infrastructure/database/client";
import { categories } from "@/src/infrastructure/database/schema";

export const dynamic = "force-dynamic";
export const revalidate = 0;

async function getTeams(): Promise<EnrichedTeam[]> {
  const teams = await getEnrichedTeams();

  return teams.map((team) => ({
    id: team.id,
    name: team.name,
    description: team.description || "",
    categoryIds: team.categoryIds || [],
    color: team.color || "#3B82F6",
    isActive: team.isActive ?? true,
    manager: team.manager || null,
    memberCount: team.memberCount || 0,
    activeTickets: team.activeTickets || 0,
    createdAt: team.createdAt,
    updatedAt: team.updatedAt,
  }));
}

const colorOptions = [
  "#3B82F6", // Blue
  "#10B981", // Green
  "#EF4444", // Red
  "#F59E0B", // Yellow
  "#8B5CF6", // Purple
  "#F97316", // Orange
  "#06B6D4", // Cyan
  "#84CC16", // Lime
];

async function getCategories() {
  const dbCategories = await db.select().from(categories);
  return dbCategories.map((category) => ({
    value: category.id,
    label: category.name,
    color: category.color || "#3B82F6",
  }));
}

export default async function TeamsPage() {
  const teams = (await getTeams()) as EnrichedTeam[];
  const categoryOptions = await getCategories();

  return (
    <div className="container mx-auto py-6">
      <TeamsHeader />
      <Suspense fallback={<TeamsSkeleton />}>
        <TeamsList
          teams={teams}
          categoryOptions={categoryOptions}
          colorOptions={colorOptions}
        />
      </Suspense>
    </div>
  );
}
