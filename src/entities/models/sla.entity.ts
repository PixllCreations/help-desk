import { z } from "zod";

export const SLAConfigSchema = z.object({
  checkIntervalMinutes: z.number().int().min(1),
  warningThresholdHours: z.number().int().min(1),
  enableNotifications: z.boolean(),
});

export const SLAStatisticsSchema = z.object({
  totalTickets: z.number().int().min(0),
  withinSLA: z.number().int().min(0),
  atRisk: z.number().int().min(0),
  breached: z.number().int().min(0),
  averageResolutionTime: z.number().min(0),
  complianceRate: z.number().min(0).max(100),
});

export type SLAConfig = z.infer<typeof SLAConfigSchema>;
export type SLAStatistics = z.infer<typeof SLAStatisticsSchema>;
