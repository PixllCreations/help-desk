import { gmail_v1 } from "googleapis";
import { injectable, inject } from "tsyringe";
import { logger } from "@/lib/utils/logger";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";

/**
 * Dedicated service for managing Gmail PubSub watch subscriptions
 * Handles watch setup, refresh, and lifecycle management
 */
@injectable()
export class GmailWatchService {
  private static readonly TOPIC_NAME = "projects/support-experience-463201/topics/gmail-updates";
  private static readonly WATCH_EXPIRY_BUFFER = 5 * 60 * 1000; // 5 minutes before expiry
  private watchExpirationTime: number | null = null;
  private refreshTimer: NodeJS.Timeout | null = null;
  private isInitialized = false;

  constructor(
    @inject(INJECTION_TOKENS.GmailClient)
    private readonly gmailClient: gmail_v1.Gmail
  ) {
    setTimeout(() => this.initialize(), 0);
  }

  /**
   * Initializes Gmail watch for the configured PubSub topic
   */
  private async initialize(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    try {
      console.log("🔍 Starting Gmail watch initialization...");
      await this.setupWatch();
      this.isInitialized = true;
      console.log("✅ Gmail watch initialization successful");
    } catch (error) {
      console.error("❌ Failed to initialize Gmail watch service", {
        error: error instanceof Error ? error.message : error,
        stack: error instanceof Error ? error.stack : undefined,
      });
      logger.error("Failed to initialize Gmail watch service", {
        error: error instanceof Error ? error.message : error,
      });
      setTimeout(() => this.initialize(), 60000);
    }
  }

  /**
   * Sets up Gmail watch request for the PubSub topic
   */
  private async setupWatch(): Promise<void> {
    console.log("🔍 Setting up Gmail watch with topic:", GmailWatchService.TOPIC_NAME);
    
    const response = await this.gmailClient.users.watch({
      userId: "me",
      requestBody: {
        topicName: GmailWatchService.TOPIC_NAME,
        labelIds: [],
        labelFilterAction: "include",
      },
    });

    console.log("📧 Gmail watch response:", {
      expiration: response.data.expiration,
      historyId: response.data.historyId,
    });

    if (!response.data.expiration) {
      throw new Error("Gmail watch response missing expiration time");
    }

    this.watchExpirationTime = parseInt(response.data.expiration);
    this.scheduleWatchRefresh();
    console.log("⏰ Watch scheduled to expire at:", new Date(this.watchExpirationTime));
  }

  /**
   * Schedules automatic refresh of the Gmail watch before expiration
   */
  private scheduleWatchRefresh(): void {
    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
    }

    if (!this.watchExpirationTime) {
      return;
    }

    const refreshTime = this.watchExpirationTime - Date.now() - GmailWatchService.WATCH_EXPIRY_BUFFER;

    if (refreshTime <= 0) {
      this.refreshWatch();
      return;
    }

    this.refreshTimer = setTimeout(() => {
      this.refreshWatch();
    }, refreshTime);
  }

  /**
   * Refreshes the Gmail watch by stopping and restarting it
   */
  private async refreshWatch(): Promise<void> {
    try {
      try {
        await this.gmailClient.users.stop({ userId: "me" });
      } catch {
        // Ignore errors when stopping (might already be stopped)
      }

      await this.setupWatch();
    } catch (error) {
      logger.error("Failed to refresh Gmail watch", { error });
      setTimeout(() => this.refreshWatch(), 60000);
    }
  }

  /**
   * Ensures the Gmail watch service is started
   * Safe to call multiple times - will only initialize once
   */
  async ensureStarted(): Promise<void> {
    if (!this.isInitialized) {
      await this.initialize();
    }
  }

  /**
   * Manually refreshes the Gmail watch (can be called from external code)
   */
  async forceRefresh(): Promise<void> {
    await this.refreshWatch();
  }

  /**
   * Stops the Gmail watch and cleans up timers
   */
  async stop(): Promise<void> {
    try {
      if (this.refreshTimer) {
        clearTimeout(this.refreshTimer);
        this.refreshTimer = null;
      }

      await this.gmailClient.users.stop({ userId: "me" });
      this.watchExpirationTime = null;
      this.isInitialized = false;
    } catch (error) {
      logger.error("Failed to stop Gmail watch", { error });
      throw error;
    }
  }

  /**
   * Gets the current watch status
   */
  getStatus(): {
    isActive: boolean;
    isInitialized: boolean;
    expiresAt: Date | null;
    timeUntilExpiry: number | null;
  } {
    const now = Date.now();
    const isActive = this.watchExpirationTime !== null && this.watchExpirationTime > now;

    return {
      isActive,
      isInitialized: this.isInitialized,
      expiresAt: this.watchExpirationTime ? new Date(this.watchExpirationTime) : null,
      timeUntilExpiry: this.watchExpirationTime ? this.watchExpirationTime - now : null,
    };
  }
}
