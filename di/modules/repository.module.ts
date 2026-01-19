import { container } from "@/di/container";
import { INJECTION_TOKENS } from "../types/injection-tokens";
import {
  TeamMemberRepositoryImpl,
  TeamPerformanceRepositoryImpl,
  TeamRepositoryImpl,
} from "@/src/infrastructure/repositories/team.repository";
import { UserRepositoryImpl } from "@/src/infrastructure/repositories/User.repository";
import { ArticleRepositoryImpl } from "@/src/infrastructure/repositories/Article.repository";
import { UserSettingsRepositoryImpl } from "@/src/infrastructure/repositories/UserSettings.repository";
import { CategoryRepositoryImpl } from "@/src/infrastructure/repositories/category.repository";
import type { ITicketRepository } from "@/src/application/repositories/ticket.repository";
import type { ITicketMessageRepository } from "@/src/application/repositories/ticket.message.repository";
import type {
  ITeamMemberRepository,
  ITeamPerformanceRepository,
  ITeamRepository,
} from "@/src/application/repositories/team.repository";
import type { IUserRepository } from "@/src/application/repositories/User.repository";
import type { IArticleRepository } from "@/src/application/repositories/Article.repository";
import type { IUserSettingsRepository } from "@/src/application/repositories/UserSettings.repository";
import type { ICategoryRepository } from "@/src/application/repositories/category.repository";
import { TicketRepositoryImpl } from "@/src/infrastructure/repositories/ticket/ticket.repository";
import { TicketMessageRepositoryImpl } from "@/src/infrastructure/repositories/Message.repository";
import { AttachmentRepositoryImpl } from "@/src/infrastructure/repositories/attachment.repository";
import type { IAttachmentRepository } from "@/src/application/repositories/attachment.repository";

export function configureRepositoryModule(): void {
  // Register repositories
  container.register<ITicketRepository>(INJECTION_TOKENS.ITicketRepository, {
    useClass: TicketRepositoryImpl,
  });

  container.register<ITicketMessageRepository>(INJECTION_TOKENS.ITicketMessageRepository, {
    useClass: TicketMessageRepositoryImpl,
  });

  container.register<ITeamRepository>(INJECTION_TOKENS.ITeamRepository, {
    useClass: TeamRepositoryImpl,
  });

  container.register<IUserRepository>(INJECTION_TOKENS.IUserRepository, {
    useClass: UserRepositoryImpl,
  });

  container.register<IArticleRepository>(INJECTION_TOKENS.IArticleRepository, {
    useClass: ArticleRepositoryImpl,
  });

  container.register<IUserSettingsRepository>(INJECTION_TOKENS.IUserSettingsRepository, {
    useClass: UserSettingsRepositoryImpl,
  });

  container.register<ICategoryRepository>(INJECTION_TOKENS.ICategoryRepository, {
    useClass: CategoryRepositoryImpl,
  });

  container.register<ITeamMemberRepository>(INJECTION_TOKENS.ITeamMemberRepository, {
    useClass: TeamMemberRepositoryImpl,
  });

  container.register<ITeamPerformanceRepository>(INJECTION_TOKENS.ITeamPerformanceRepository, {
    useClass: TeamPerformanceRepositoryImpl,
  });

  container.register<IAttachmentRepository>(INJECTION_TOKENS.IAttachmentRepository, {
    useClass: AttachmentRepositoryImpl,
  });
}
