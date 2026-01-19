import { toZodEnum } from "@/lib/utils/enums";
import { AuditAction } from "@/src/entities/enums/audit/AuditAction.enum";

/**
 * Ticket-specific audit actions extending the base AuditAction.
 *
 * This pattern promotes reuse while supporting domain-specific needs.
 *
 * @example
 * TicketAuditAction.Assign // "ASSIGN"
 */
export const TicketAuditAction = {
  ...AuditAction,
  Assign: "ASSIGN",
  Unassign: "UNASSIGN",
  Close: "CLOSE",
  Reopen: "REOPEN",
  Escalate: "ESCALATE",
} as const;

/**
 * Type union of all possible TicketAuditAction values.
 *
 * @example
 * const action: TicketAuditAction = "ESCALATE";
 */
export type TicketAuditAction = (typeof TicketAuditAction)[keyof typeof TicketAuditAction];

/**
 * Zod schema for validating or parsing ticket audit actions.
 *
 * @example
 * TicketAuditActionSchema.parse("CLOSE"); // returns "CLOSE"
 * TicketAuditActionSchema.parse("BAN");   // throws
 */
export const TicketAuditActionSchema = toZodEnum(TicketAuditAction);
