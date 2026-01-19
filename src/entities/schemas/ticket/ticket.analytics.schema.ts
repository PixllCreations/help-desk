import { z } from "zod";

export const TicketVolumeTrendSchema = z.object({
  monday: z.number().default(0),
  tuesday: z.number().default(0),
  wednesday: z.number().default(0),
  thursday: z.number().default(0),
  friday: z.number().default(0),
  saturday: z.number().default(0),
  sunday: z.number().default(0),
});

export type TicketVolumeTrend = z.infer<typeof TicketVolumeTrendSchema>;
