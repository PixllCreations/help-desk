"use server";

import { container } from "@/di/container";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import {
  GetSystemMetrics,
  TicketStatsResponse,
  TeamPerformanceResponse,
} from "@/src/application/use-cases/Metrics.uc";
import { PerformancePeriod, SystemMetrics } from "@/src/entities/models";
import { MetricsType } from "@/src/entities/enums";

/**
 * Fetches performance metrics
 *
 * @returns A safe ApiResponse wrapper around the SystemMetrics object.
 */
export async function getSystemMetricsAction(
  period?: PerformancePeriod,
  type?: MetricsType,
): Promise<SystemMetrics | TicketStatsResponse | TeamPerformanceResponse> {
  const metricsUseCase = container.resolve<GetSystemMetrics>(INJECTION_TOKENS.GetSystemMetrics);

  const result = await metricsUseCase.execute({ period, type });

  if (type === MetricsType.Tickets) {
    return result as TicketStatsResponse;
  }

  if (type === MetricsType.Team) {
    return result as TeamPerformanceResponse;
  }

  return result as SystemMetrics;
}
