import { toZodEnum } from "@/lib/utils/enums";

/**
 * Represents all valid categories that a support ticket can belong to.
 *
 * Categories are used for routing, filtering, analytics, and triage.
 * These should align with the kinds of inquiries users most frequently submit.
 *
 * @enum {string}
 *
 * @example
 * const category: TicketCategory = TicketCategory.Esports;
 */
export enum TicketCategory {
  /**
   * Issues related to competitive gaming, leagues, or matches.
   */
  Esports = "Esports",

  /**
   * Questions about VESL's internal tools, infrastructure, or "The NotWork".
   */
  TheNotWork = "The NotWork",

  /**
   * Support related to science, technology, engineering, and math events.
   */
  STEM = "STEM",

  /**
   * Issues specific to Discord server access, bots, or permissions.
   */
  Discord = "Discord",

  /**
   * Problems encountered during user or team registration.
   */
  Registration = "Registration",

  /**
   * Reports of misconduct, bugs, rule violations, or other concerns.
   */
  Report = "Report",

  /**
   * Tickets where users seek urgent or mental health-related support.
   */
  CrisisSupport = "Crisis Support",

  /**
   * For issues that do not clearly fit into any other category.
   */
  Other = "Other",
}

/**
 * Default set of categories available for ticket creation.
 *
 * Can be used to seed the database, populate dropdowns, or provide fallback options.
 *
 * @example
 * DefaultCategories.includes(TicketCategory.Report); // true
 */
export const DefaultCategories: TicketCategory[] = [
  TicketCategory.Esports,
  TicketCategory.TheNotWork,
  TicketCategory.STEM,
  TicketCategory.Discord,
  TicketCategory.Registration,
  TicketCategory.Report,
  TicketCategory.CrisisSupport,
  TicketCategory.Other,
];

export const TicketCategorySchema = toZodEnum(TicketCategory);
