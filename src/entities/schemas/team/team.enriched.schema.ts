import { z } from "zod";
import { UserSchema } from "../user/User.schema";
import { TeamSchema } from "./Team.schema";

export const EnrichedTeamSchema = TeamSchema.extend({
  manager: UserSchema.optional().nullable(),
  memberCount: z.number(),
  activeTickets: z.number(),
  slaCompliance: z.number().optional(), // SLA compliance percentage (0-100)
  resolvedThisMonth: z.number().optional(), // Number of tickets resolved this month
});

export type EnrichedTeam = z.infer<typeof EnrichedTeamSchema>;
