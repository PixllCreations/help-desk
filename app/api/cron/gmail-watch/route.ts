import { NextRequest, NextResponse } from "next/server";
import { container } from "@/di/container";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import { GmailWatchService } from "@/src/infrastructure/services/GmailWatch.service";

export async function GET(request: NextRequest): Promise<NextResponse> {
  console.log("Cron job: Gmail watch maintenance started");

  if (request.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const watchService = container.resolve<GmailWatchService>(INJECTION_TOKENS.GmailWatchService);

    await watchService.ensureStarted();

    const status = watchService.getStatus();

    console.log("✅ Cron job: Gmail watch maintenance completed", {
      isActive: status.isActive,
      isInitialized: status.isInitialized,
      expiresAt: status.expiresAt?.toISOString(),
      timeUntilExpiry: status.timeUntilExpiry ? `${Math.round(status.timeUntilExpiry / 1000 / 60)} minutes` : null,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Gmail watch maintenance completed",
        status: status,
        timestamp: new Date().toISOString(),
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("❌ Cron job: Gmail watch maintenance failed", error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    );
  }
}
