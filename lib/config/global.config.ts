import { TicketPriority } from "@/src/entities/enums";

/**
 * Strategies for automatically assigning tickets to team members.
 * - RoundRobin: Cycles through available team members evenly
 * - AI: Uses machine learning to match tickets with the most suitable team
 */
export enum AssignmentStrategy {
  RoundRobin = "ROUND_ROBIN",
  AI = "AI",
}

/**
 * Configuration for automatic ticket assignment.
 * @property enabled - Whether automatic assignment is active
 * @property strategy - The assignment strategy to use, or null if disabled
 */
export interface AutoAssignConfig {
  strategy: AssignmentStrategy | null;
}

/**
 * Service Level Agreement (SLA) configuration for ticket response and resolution times.
 * @property firstResponseTimeMs - Maximum time allowed for first response to a ticket
 * @property resolutionTimeMs - Maximum resolution time for each priority level
 */
export interface SLATargetConfig {
  firstResponseTimeMs: number;
  resolutionTimeMs: SLATargets;
}

/**
 * SLA resolution time targets mapped to ticket priorities.
 * Each value represents the maximum time (in milliseconds) allowed to resolve a ticket
 * of the corresponding priority level.
 */
export type SLATargets = {
  [T in TicketPriority]: number;
};

/**
 * Days of the week for scheduling purposes.
 * Used to define working hours and availability.
 */
export enum DayOfWeek {
  Monday = "MONDAY",
  Tuesday = "TUESDAY",
  Wednesday = "WEDNESDAY",
  Thursday = "THURSDAY",
  Friday = "FRIDAY",
  Saturday = "SATURDAY",
  Sunday = "SUNDAY",
}

/**
 * Schedule configuration for a single day.
 * @property enabled - Whether the team works on this day
 * @property startTime - Workday start time in "HH:mm" format
 * @property endTime - Workday end time in "HH:mm" format
 */
export type DaySchedule = {
  enabled: boolean;
  startTime: string;
  endTime: string;
};

/**
 * Complete weekly schedule configuration.
 * Maps each day of the week to its schedule settings.
 */
export type WeeklySchedule = {
  [D in DayOfWeek]: DaySchedule;
};

/**
 * Working hours configuration for the team.
 * @property timezone - IANA timezone string (e.g., "America/New_York")
 * @property schedule - Weekly schedule configuration
 */
export interface WorkingHoursConfig {
  timezone: string;
  schedule: WeeklySchedule;
}

/**
 * Global configuration interface for the entire project.
 * Contains settings that affect the entire help desk system.
 */
export interface GlobalConfig {
  /** SLA and response time targets */
  slaTargets: SLATargetConfig;
  /** Working hours and timezone settings */
  workingHours: WorkingHoursConfig;
  /** Automatic ticket assignment configuration */
  autoAssignment: AutoAssignConfig;
}

/**
 * Default global configuration values.
 * These serve as the baseline settings for the entire support system.
 */
export const defaultGlobalConfig: GlobalConfig = {
  slaTargets: {
    firstResponseTimeMs: 15 * 60 * 1000, // 15 minutes
    resolutionTimeMs: {
      [TicketPriority.Low]: 24 * 60 * 60 * 1000, // 24 hours
      [TicketPriority.Medium]: 8 * 60 * 60 * 1000, // 8 hours
      [TicketPriority.High]: 4 * 60 * 60 * 1000, // 4 hours
      [TicketPriority.Critical]: 1 * 60 * 60 * 1000, // 1 hour
    },
  },
  workingHours: {
    timezone: "America/New_York",
    schedule: {
      [DayOfWeek.Monday]: { enabled: true, startTime: "09:00", endTime: "17:00" },
      [DayOfWeek.Tuesday]: { enabled: true, startTime: "09:00", endTime: "17:00" },
      [DayOfWeek.Wednesday]: { enabled: true, startTime: "09:00", endTime: "17:00" },
      [DayOfWeek.Thursday]: { enabled: true, startTime: "09:00", endTime: "17:00" },
      [DayOfWeek.Friday]: { enabled: true, startTime: "09:00", endTime: "17:00" },
      [DayOfWeek.Saturday]: { enabled: false, startTime: "09:00", endTime: "17:00" },
      [DayOfWeek.Sunday]: { enabled: false, startTime: "09:00", endTime: "17:00" },
    },
  },
  autoAssignment: {
    strategy: null,
  },
};
