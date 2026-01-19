import { z } from "zod";

/**
 * Converts a string literal object into a Zod enum schema.
 *
 * This allows you to build extendable, type-safe enum-like structures
 * and derive both static types and runtime validators from them.
 *
 * @template T - An object with string literal values
 *
 * @param obj - A `const` object of string literals
 * @returns A `ZodEnum` schema representing the union of the object's values
 *
 * @example
 * const Status = {
 *   Open: "OPEN",
 *   Closed: "CLOSED",
 * } as const;
 *
 * const StatusSchema = toZodEnum(Status);
 * type Status = z.infer<typeof StatusSchema>; // "OPEN" | "CLOSED"
 */
export function toZodEnum<T extends Record<string, string>>(obj: T) {
  // Forcing tuple to make Zod happy
  return z.enum(Object.values(obj) as [T[keyof T], ...T[keyof T][]]);
}
