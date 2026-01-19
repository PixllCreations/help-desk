import { type NextRequest } from "next/server";
import { container } from "@/di/container";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import {
  GetSystemMetrics,
  TeamPerformanceResponse,
  TicketStatsResponse,
} from "@/src/application/use-cases/Metrics.uc";
import { makeError, makeSafeSuccess, makeSuccess } from "@/src/entities/schemas";
import type { Logger } from "@/src/infrastructure/logger";
import { authorizeStaffAccess } from "@/src/interface-adapters/middleware/staff-auth.middleware";
import { validateMetricsRequest } from "@/src/interface-adapters/middleware/metrics-validation.middleware";
import { createApiResponse } from "@/src/interface-adapters/middleware/response.middleware";
import { SystemMetrics, SystemMetricsSchema } from "@/src/entities/models";
import { TicketStatus } from "@/src/entities/enums/ticket";
import { MetricsType } from "@/src/entities/enums";

export const dynamic = "force-dynamic";
export const revalidate = 60; // Cache metrics for 1 minute

export async function GET(request: NextRequest) {
  const logger = container.resolve<Logger>(INJECTION_TOKENS.ILogger);

  try {
    // Verify staff authorization
    const authResult = await authorizeStaffAccess(request);
    if (!authResult.authorized) {
      logger.warn("Unauthorized metrics access attempt", {
        headers: Object.fromEntries(request.headers),
      });
      return authResult.response;
    }

    // Validate request parameters
    const validationResult = await validateMetricsRequest(request, logger);
    if (validationResult instanceof Response) {
      return validationResult;
    }

    // Fetch metrics
    const metricsUseCase = container.resolve<GetSystemMetrics>(INJECTION_TOKENS.GetSystemMetrics);

    const result = await metricsUseCase.execute({
      period: validationResult.period,
      type: validationResult.type,
    });

    if (validationResult.type === MetricsType.Tickets) {
      return createApiResponse(makeSuccess(result as TicketStatsResponse));
    }

    if (validationResult.type === MetricsType.Team) {
      return createApiResponse(makeSuccess(result as TeamPerformanceResponse));
    }

    return createApiResponse(makeSafeSuccess(SystemMetricsSchema, result as SystemMetrics));
  } catch (error) {
    logger.error(`Unhandled error in metrics endpoint: ${error}`);
    return createApiResponse(makeError("Failed to fetch metrics due to internal error"), 500);
  }
}
