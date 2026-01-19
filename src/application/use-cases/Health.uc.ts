import { makeError, makeSuccess, type Result } from "@/src/entities/schemas";
import { type HealthService } from "@/src/application/services/health-service";
import type { Logger } from "@/src/infrastructure/logger";
import { type SystemHealth } from "@/src/entities/models";
import { inject, injectable } from "tsyringe";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";

export interface ISystemHealthCheckUseCase {
  execute(): Promise<Result<SystemHealth>>;
}

@injectable()
export class SystemHealthCheckUseCase implements ISystemHealthCheckUseCase {
  constructor(
    @inject(INJECTION_TOKENS.HealthService)
    private readonly healthService: HealthService,
    @inject(INJECTION_TOKENS.ILogger)
    private readonly logger: Logger,
  ) {}

  async execute(): Promise<Result<SystemHealth>> {
    try {
      const startTime = Date.now();
      this.logger.info("Starting system health check");

      // Check all services in parallel
      const [dbHealth, authHealth, serverHealth, gmailHealth] = await Promise.all([
        this.healthService.checkDatabaseHealth(),
        this.healthService.checkAuthenticationHealth(),
        this.healthService.checkServerHealth(),
        this.healthService.checkCustomService("gmail"),
      ]);

      const responseTime = Date.now() - startTime;

      // Determine overall system health
      const isHealthy = [dbHealth, authHealth, serverHealth, gmailHealth].every(
        (service) => service.status === "healthy",
      );

      const healthStatus: SystemHealth = {
        status: isHealthy ? "healthy" : "unhealthy",
        timestamp: new Date().toISOString(),
        responseTime: `${responseTime}ms`,
        services: {
          database: dbHealth,
          authentication: authHealth,
          server: serverHealth,
          gmail: gmailHealth,
        },
        version: process.env.npm_package_version || "unknown",
        environment: (process.env.NODE_ENV || "development") as SystemHealth["environment"],
      };

      this.logger.info("Health check completed", {
        status: healthStatus.status,
        responseTime: healthStatus.responseTime,
        services: Object.entries(healthStatus.services).reduce(
          (acc, [name, health]) => ({
            ...acc,
            [name]: health.status,
          }),
          {},
        ),
      });
      return makeSuccess(healthStatus);
    } catch (error) {
      this.logger.error("Failed to check system health", { error });
      return makeError(`Health check failed: ${error}`);
    }
  }
}
