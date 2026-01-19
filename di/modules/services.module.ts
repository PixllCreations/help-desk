import { container } from "@/di/container";
import { INJECTION_TOKENS } from "../types/injection-tokens";
import { MetricsService } from "@/src/infrastructure/services/Metrics.service";
import { NotificationService } from "@/src/infrastructure/services/Notification.service";
import { ClerkAuthService } from "@/src/infrastructure/services/Auth.service";
import { Logger } from "@/src/infrastructure/services/Logger.service";
import { ILogger } from "@/src/application/services/Logger.service";
import { GmailService } from "@/src/infrastructure/services/Gmail.service";
import { GmailWatchService } from "@/src/infrastructure/services/GmailWatch.service";
import { GmailParserService } from "@/src/infrastructure/services/gmail-parser.service";
import { gmail } from "@/lib/config/gmail.config";
import { StorageService } from "@/src/infrastructure/services/storage.service";
import { IStorageService } from "@/src/application/services/storage-service";
import { GetSystemMetrics } from "@/src/application/use-cases/Metrics.uc";
import { SystemHealthService } from "@/src/infrastructure/services/Health.service";
import { TicketNotificationService } from "@/src/infrastructure/services/ticket-notification.service";
import { ITicketNotificationService } from "@/src/application/services/ticket-notification.service";

export function configureServicesModule(): void {
  container.register(INJECTION_TOKENS.IMetricsService, {
    useClass: MetricsService,
  });

  container.register(INJECTION_TOKENS.INotificationService, {
    useClass: NotificationService,
  });

  container.register(INJECTION_TOKENS.IAuthService, {
    useClass: ClerkAuthService,
  });

  container.register<ILogger>(INJECTION_TOKENS.ILogger, {
    useClass: Logger,
  });

  // Register Gmail client
  container.register(INJECTION_TOKENS.GmailClient, {
    useValue: gmail,
  });

  container.register(INJECTION_TOKENS.IEmailService, {
    useClass: GmailService,
  });

  container.registerSingleton(INJECTION_TOKENS.GmailWatchService, GmailWatchService);

  container.register(INJECTION_TOKENS.IEmailParser, {
    useClass: GmailParserService,
  });

  container.register<IStorageService>(INJECTION_TOKENS.IStorageService, {
    useClass: StorageService,
  });

  container.register(INJECTION_TOKENS.GetSystemMetrics, {
    useClass: GetSystemMetrics,
  });

  container.register(INJECTION_TOKENS.HealthService, {
    useClass: SystemHealthService,
  });

  container.register<ITicketNotificationService>(INJECTION_TOKENS.ITicketNotificationService, {
    useClass: TicketNotificationService,
  });

  container.registerSingleton(INJECTION_TOKENS.GmailWatchService, GmailWatchService);
}
