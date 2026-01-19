import "reflect-metadata";
import { type NextRequest } from "next/server";
import { container } from "@/di/container";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import { type IGetSystemAnalyticsUseCase } from "@/src/application/use-cases/Analytics.uc";
import { makeError, makeSafeSuccess } from "@/src/entities/schemas";
import type { Logger } from "@/src/infrastructure/logger";
import { authorizeStaffAccess } from "@/src/interface-adapters/middleware/staff-auth.middleware";
import { createApiResponse } from "@/src/interface-adapters/middleware/response.middleware";
import { SystemAnalyticsSchema } from "@/src/entities/models";

export const dynamic = "force-dynamic";
export const revalidate = 300; // Cache analytics for 5 minutes

export async function GET(request: NextRequest) {
  const logger = container.resolve<Logger>(INJECTION_TOKENS.ILogger);

  try {
    // Verify staff authorization
    const authResult = await authorizeStaffAccess(request);
    if (!authResult.authorized) {
      logger.warn("Unauthorized analytics access attempt", {
        headers: Object.fromEntries(request.headers),
      });
      return authResult.response;
    }

    // Fetch analytics
    const analyticsUseCase = container.resolve<IGetSystemAnalyticsUseCase>(
      INJECTION_TOKENS.GetSystemAnalytics,
    );

    const result = await analyticsUseCase.execute();

    if (!result.success || !result.data) {
      logger.error("Failed to fetch analytics", { error: result.error });
      return createApiResponse(
        makeError(result.error ?? "Failed to fetch analytics"),
        result.error ? 400 : 500,
      );
    }

    // Log analytics summary
    logger.info("Successfully fetched analytics", {
      user: authResult.user?.id,
      role: authResult.user?.role,
      summary: {
        ticketStats: {
          total: Object.values(result.data.tickets.statusCounts).reduce((a, b) => a + b, 0),
          createdInRange: result.data.tickets.createdInRange,
          expiringSoon: result.data.tickets.expiringSoon,
          overdue: result.data.tickets.overdue,
        },
        teamMetrics: {
          count: result.data.performance.teamMetrics.length,
          period: result.data.performance.period,
        },
        topTeam: result.data.trends.teamPerformance?.topTeam,
        topSupporter: result.data.trends.teamPerformance?.topSupporter,
      },
    });

    return createApiResponse(makeSafeSuccess(SystemAnalyticsSchema, result.data));
  } catch (error) {
    logger.error("Unhandled error in analytics endpoint", { error });
    return createApiResponse(makeError("Failed to fetch analytics due to internal error"), 500);
  }
}
