import "reflect-metadata";
import { type NextRequest } from "next/server";
import { makeError } from "@/src/entities/schemas";
import { createApiResponse } from "@/src/interface-adapters/middleware/response.middleware";
import { authorizeStaffAccess } from "@/src/interface-adapters/middleware/staff-auth.middleware";
import { container } from "@/di/container";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import { GetTicketAnalytics } from "@/src/application/use-cases/ticket";

export async function GET(request: NextRequest) {
  try {
    // Verify staff access
    const authResult = await authorizeStaffAccess(request);
    if (!authResult.authorized) {
      return authResult.response;
    }

    // Get analytics data using the use case
    const getTicketAnalytics = container.resolve<GetTicketAnalytics>(
      INJECTION_TOKENS.GetTicketAnalytics,
    );
    const result = await getTicketAnalytics.execute();

    if (!result.success) {
      return createApiResponse(makeError(result.error ?? "Failed to fetch ticket analytics"));
    }

    return createApiResponse(result);
  } catch (error) {
    return createApiResponse(makeError("Internal server error"));
  }
}
