import { toZodEnum } from "@/lib/utils/enums";

/**
 * Base audit actions shared across domains (e.g. Tickets, Users).
 *
 * These are generic CRUD-style actions used across all audit logs.
 *
 * @example
 * AuditAction.Create // "CREATE"
 */
export const AuditAction = {
  Create: "CREATE",
  Update: "UPDATE",
  Delete: "DELETE",
} as const;

/**
 * Type union of all possible AuditAction values.
 *
 * @example
 * const action: AuditAction = "UPDATE";
 */
export type AuditAction = (typeof AuditAction)[keyof typeof AuditAction];

/**
 * Zod schema for base audit actions.
 *
 * @example
 * AuditActionSchema.parse("UPDATE"); // returns "UPDATE"
 * AuditActionSchema.parse("BAN");   // throws
 */
export const AuditActionSchema = toZodEnum(AuditAction);
