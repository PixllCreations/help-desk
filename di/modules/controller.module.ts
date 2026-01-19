import { container } from "@/di/container";
import {
  TicketController,
  MessageController,
  TeamController,
  UserController,
  ArticleController,
  UserSettingsController,
  TeamSettingsController,
  CategoryController,
  GmailWebhookController,
} from "@/src/interface-adapters/controllers";
import { INJECTION_TOKENS } from "../types/injection-tokens";

export function configureControllerModule(): void {
  container.register(INJECTION_TOKENS.TicketController, {
    useClass: TicketController,
  });

  container.register(INJECTION_TOKENS.MessageController, {
    useClass: MessageController,
  });

  container.register(INJECTION_TOKENS.TeamController, {
    useClass: TeamController,
  });

  container.register(INJECTION_TOKENS.UserController, {
    useClass: UserController,
  });

  container.register(INJECTION_TOKENS.ArticleController, {
    useClass: ArticleController,
  });

  container.register(INJECTION_TOKENS.CategoryController, {
    useClass: CategoryController,
  });

  container.register(INJECTION_TOKENS.UserSettingsController, {
    useClass: UserSettingsController,
  });

  container.register(INJECTION_TOKENS.TeamSettingsController, {
    useClass: TeamSettingsController,
  });

  container.register(INJECTION_TOKENS.GmailWebhookController, {
    useClass: GmailWebhookController,
  });
}
