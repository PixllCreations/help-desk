import { z } from "zod";

export const ServiceHealthSchema = z.object({
  status: z.enum(["healthy", "unhealthy", "unknown"]),
  error: z.string().nullable().optional(),
  details: z.record(z.unknown()).optional(),
});

export const SystemHealthSchema = z.object({
  status: z.enum(["healthy", "unhealthy"]),
  timestamp: z.string().datetime(),
  responseTime: z.string().regex(/^\d+ms$/),
  services: z
    .object({
      database: ServiceHealthSchema,
      authentication: ServiceHealthSchema,
      server: ServiceHealthSchema,
    })
    .and(z.record(ServiceHealthSchema)),
  version: z.string(),
  environment: z.enum(["development", "test", "staging", "production"]),
});

export type ServiceHealth = z.infer<typeof ServiceHealthSchema>;
export type SystemHealth = z.infer<typeof SystemHealthSchema>;
