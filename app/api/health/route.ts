import "reflect-metadata";
import { type NextRequest } from "next/server";
import { container } from "@/di/container";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import { type ISystemHealthCheckUseCase } from "@/src/application/use-cases/Health.uc";
import { makeError, makeSafeSuccess } from "@/src/entities/schemas";
import { type Logger } from "@/src/infrastructure/logger";
import { createApiResponse } from "@/src/interface-adapters/middleware/response.middleware";
import { SystemHealthSchema } from "@/src/entities/models";

export const dynamic = "force-dynamic";
export const revalidate = 0; // Disable caching for health checks

export async function GET(request: NextRequest) {
  const logger = container.resolve<Logger>(INJECTION_TOKENS.ILogger);

  try {
    const healthCheck = container.resolve<ISystemHealthCheckUseCase>(
      INJECTION_TOKENS.SystemHealthCheck,
    );

    const result = await healthCheck.execute();

    if (!result.success || !result.data) {
      logger.error(`Health check failed: ${result.error}`);
      return createApiResponse(makeError(result.error ?? "Health check failed"), 503);
    }

    // Log health check summary
    logger.info("Health check completed", {
      status: result.data.status,
      responseTime: result.data.responseTime,
      services: Object.entries(result.data.services).reduce(
        (acc, [name, health]) => ({
          ...acc,
          [name]: health.status,
        }),
        {},
      ),
      version: result.data.version,
      environment: result.data.environment,
    });

    const statusCode = result.data.status === "healthy" ? 200 : 503;
    return createApiResponse(makeSafeSuccess(SystemHealthSchema, result.data), statusCode);
  } catch (error) {
    logger.error(`Unhandled error in health check: ${error}`);
    return createApiResponse(makeError("Health check failed due to internal error"), 503);
  }
}
