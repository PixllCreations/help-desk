import { toZodEnum } from "@/lib/utils/enums";
import { z } from "zod";

export enum TicketStatus {
  Open = "OPEN",
  Resolved = "RESOLVED",
  Escalated = "ESCALATED",
}

export type TicketStatusUnion = TicketStatus.Open | TicketStatus.Resolved | TicketStatus.Escalated;
export type ClosedTicketStatuses = Extract<TicketStatusUnion, TicketStatus.Resolved>;
export type ActiveTicketStatuses = Exclude<TicketStatusUnion, ClosedTicketStatuses>;

export const TicketStatusSchema = toZodEnum(TicketStatus);
export const TicketStatusArraySchema = z.array(TicketStatusSchema);
