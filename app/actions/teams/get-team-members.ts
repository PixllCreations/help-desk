"use server";

import { container } from "@/di/container";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import { User } from "@/src/entities/schemas";
import { TeamMemberSchema } from "@/src/entities/schemas/team/TeamMember.schema";
import { TeamController } from "@/src/interface-adapters/controllers";
import { TeamMemberDTO } from "@/src/interface-adapters/dtos/team.dto";
import { z } from "zod";
import { getUser, getUsers } from "../users/users";

const TeamMembersResponseSchema = z.array(TeamMemberSchema);

export async function getTeamMembers(teamId: string) {
  try {
    const controller = container.resolve<TeamController>(INJECTION_TOKENS.TeamController);

    const members = await controller.getTeamMembers(teamId);

    if (!members.success) {
      return {
        members: [],
        error: members.error,
      };
    }

    const validatedMembers = TeamMembersResponseSchema.parse(members.data);

    return {
      members: validatedMembers,
      error: null,
    };
  } catch (error) {
    console.error("Error fetching team members:", error);
    return {
      members: [],
      error: "Failed to fetch team members",
    };
  }
}

export async function getUsersFromTeamId(teamId: string): Promise<User[]> {
  const teamMembers = await getTeamMembers(teamId);
  if (teamMembers.error || teamMembers.members.length === 0) {
    return [];
  }
  const users: User[] = [];
  await Promise.all(
    teamMembers.members.map(async (member) => {
      const user = await getUser(member.userId);
      if (user) {
        users.push(user);
      }
    }),
  );

  return users;
}
