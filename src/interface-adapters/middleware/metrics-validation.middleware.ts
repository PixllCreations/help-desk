import { type NextRequest } from "next/server";
import { createApiResponse } from "@/src/interface-adapters/middleware/response.middleware";
import { makeError } from "@/src/entities/schemas";
import { PerformancePeriod } from "@/src/entities/enums/team/PerformancePeriod.enum";
import type { Logger } from "@/src/infrastructure/logger";
import { MetricsType } from "@/src/entities/enums/team/metrics.enum";

export interface MetricsValidationResult {
  period: PerformancePeriod;
  type: MetricsType;
}

function isValidPeriod(value: string | null): value is keyof typeof PerformancePeriod {
  return value !== null && Object.keys(PerformancePeriod).includes(value);
}

function isValidType(value: string | null): value is keyof typeof MetricsType {
  return value !== null && Object.keys(MetricsType).includes(value);
}

export async function validateMetricsRequest(
  request: NextRequest,
  logger: Logger,
): Promise<Response | MetricsValidationResult> {
  try {
    const searchParams = request.nextUrl.searchParams;
    const periodParam = searchParams.get("period");

    if (periodParam && !isValidPeriod(periodParam)) {
      logger.warn("Invalid period parameter", { period: periodParam });
      return createApiResponse(
        makeError(`Invalid period. Must be one of: ${Object.keys(PerformancePeriod).join(", ")}`),
        400,
      );
    }

    const period = isValidPeriod(periodParam)
      ? PerformancePeriod[periodParam]
      : PerformancePeriod.Month;

    const typeParam = searchParams.get("type");
    if (typeParam && !isValidType(typeParam)) {
      logger.warn("Invalid type parameter", { type: typeParam });
      return createApiResponse(
        makeError(`Invalid type. Must be one of: ${Object.keys(MetricsType).join(", ")}`),
        400,
      );
    }

    logger.debug("Validated metrics request", { period });
    return { period, type: typeParam as MetricsType };
  } catch (error) {
    logger.error("Error validating metrics request", { error });
    return createApiResponse(makeError("Invalid request parameters"), 400);
  }
}
