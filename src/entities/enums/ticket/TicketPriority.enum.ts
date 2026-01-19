import { toZodEnum } from "@/lib/utils/enums";

export enum TicketPriority {
  Low = "LOW",
  Medium = "MEDIUM",
  High = "HIGH",
  Critical = "CRITICAL",
}

export const TicketPrioritySchema = toZodEnum(TicketPriority);
