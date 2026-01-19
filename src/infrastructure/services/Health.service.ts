import { injectable, inject } from "tsyringe";
import { HealthService, ServiceHealth } from "@/src/application/services/health-service";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import { db } from "@/src/infrastructure/database/client";
import { GmailWatchService } from "./GmailWatch.service";
import { gmail_v1 } from "googleapis";

@injectable()
export class SystemHealthService implements HealthService {
  constructor(
    @inject(INJECTION_TOKENS.GmailWatchService)
    private readonly gmailWatchService: GmailWatchService,
    @inject(INJECTION_TOKENS.GmailClient)
    private readonly gmailClient: gmail_v1.Gmail,
  ) {}

  async checkDatabaseHealth(): Promise<ServiceHealth> {
    try {
      await db.execute("SELECT 1");
      return {
        status: "healthy",
        details: { connection: "active" },
      };
    } catch (error) {
      return {
        status: "unhealthy",
        error: error instanceof Error ? error.message : "Database connection failed",
        details: { connection: "failed" },
      };
    }
  }

  async checkAuthenticationHealth(): Promise<ServiceHealth> {
    try {
      return {
        status: "healthy",
        details: { provider: "clerk" },
      };
    } catch (error) {
      return {
        status: "unhealthy",
        error: error instanceof Error ? error.message : "Authentication service failed",
      };
    }
  }

  async checkServerHealth(): Promise<ServiceHealth> {
    try {
      const memoryUsage = process.memoryUsage();
      const uptime = process.uptime();

      return {
        status: "healthy",
        details: {
          uptime: `${Math.floor(uptime)}s`,
          memory: {
            rss: `${Math.round(memoryUsage.rss / 1024 / 1024)}MB`,
            heapUsed: `${Math.round(memoryUsage.heapUsed / 1024 / 1024)}MB`,
            heapTotal: `${Math.round(memoryUsage.heapTotal / 1024 / 1024)}MB`,
          },
        },
      };
    } catch (error) {
      return {
        status: "unhealthy",
        error: error instanceof Error ? error.message : "Server health check failed",
      };
    }
  }

  async checkCustomService(serviceName: string): Promise<ServiceHealth> {
    switch (serviceName) {
      case "gmail":
        return this.checkGmailHealth();
      default:
        return {
          status: "unknown",
          error: `Unknown service: ${serviceName}`,
        };
    }
  }

  private async checkGmailHealth(): Promise<ServiceHealth> {
    try {
      // Ensure Gmail watch service is started before checking status
      await this.gmailWatchService.ensureStarted();
      
      // Check Gmail watch service status
      const watchStatus = this.gmailWatchService.getStatus();

      // Test Gmail API connectivity
      await this.gmailClient.users.getProfile({ userId: "me" });

      return {
        status: watchStatus.isActive && watchStatus.isInitialized ? "healthy" : "unhealthy",
        details: {
          watchActive: watchStatus.isActive,
          watchInitialized: watchStatus.isInitialized,
          watchExpiresAt: watchStatus.expiresAt?.toISOString(),
          timeUntilExpiry: watchStatus.timeUntilExpiry
            ? `${Math.round(watchStatus.timeUntilExpiry / 1000 / 60)}min`
            : null,
          apiConnectivity: "ok",
        },
      };
    } catch (error) {
      return {
        status: "unhealthy",
        error: error instanceof Error ? error.message : "Gmail service check failed",
        details: {
          watchActive: false,
          apiConnectivity: "failed",
        },
      };
    }
  }
}
