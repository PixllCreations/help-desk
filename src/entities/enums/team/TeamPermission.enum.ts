import { z } from "zod";

export enum TeamPermission {
  ViewTickets = "VIEW_TICKETS",
  CreateTickets = "CREATE_TICKETS",
  EditTickets = "EDIT_TICKETS",
  DeleteTickets = "DELETE_TICKETS",
  ManageMembers = "MANAGE_MEMBERS",
  ViewAnalytics = "VIEW_ANALYTICS",
  ManageSettings = "MANAGE_SETTINGS",
}
export const TeamPermissionSchema = z.nativeEnum(TeamPermission);
