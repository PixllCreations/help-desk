"use server";

import { container } from "@/di/container";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import { TeamController } from "@/src/interface-adapters/controllers";
import { EnrichedTeam } from "@/src/entities/schemas/team/team.enriched.schema";

export async function getEnrichedTeams(): Promise<EnrichedTeam[]> {
  try {
    const controller = container.resolve<TeamController>(INJECTION_TOKENS.TeamController);
    const result = await controller.getEnrichedTeams();

    if (!result.success || !result.data) {
      console.error("GetEnrichedTeams failed:", result.error);
      return [];
    }

    return result.data;
  } catch (error) {
    console.error("Error getting enriched teams:", error);
    return [];
  }
}
