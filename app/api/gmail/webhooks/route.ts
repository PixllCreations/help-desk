import { NextRequest, NextResponse } from "next/server";
import { container } from "@/di/container";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import { GmailWebhookController } from "@/src/interface-adapters/controllers/GmailWebhook.controller";
import { ILogger } from "@/src/application/services/Logger.service";

export const config = {
  runtime: "nodejs",
  unstable_cache: "no-store",
};

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const controller = container.resolve<GmailWebhookController>(INJECTION_TOKENS.GmailWebhookController);
    const logger = container.resolve<ILogger>(INJECTION_TOKENS.ILogger);

    const body = await request.json();

    console.log("Handling Pub/Sub");
    await controller.handlePubSub(body, logger);
    console.log("Pub/Sub handled");

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error("Gmail webhook route error:", error);
    // Always return 200 for Pub/Sub
    return NextResponse.json({ status: "error" }, { status: 200 });
  }
}
