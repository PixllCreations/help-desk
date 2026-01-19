import { container } from "@/di/container";
import { INJECTION_TOKENS } from "../types/injection-tokens";
import {
  CreateTicket,
  GetRecentTickets,
  GetTicketsByTeam,
  GetTicketsByUser,
} from "@/src/application/use-cases/ticket";
import { UpdateTicket } from "@/src/application/use-cases/ticket";
import { GetTicket } from "@/src/application/use-cases/ticket";
import { SearchTickets } from "@/src/application/use-cases/ticket";
import { DeleteTicket } from "@/src/application/use-cases/ticket";
import { GetTicketAnalytics } from "@/src/application/use-cases/ticket";
import {
  CreateTicketMessage,
  UpdateTicketMessage,
  GetTicketMessages,
} from "@/src/application/use-cases/Message.uc";
import { GetTicketMessage } from "@/src/application/use-cases/Message.uc";
import {
  CreateTeam,
  DeleteTeam,
  GetAllTeamPerformance,
  GetTeamPerformance,
  GetTeamsByUser,
  GetTeam,
  SearchTeams,
  UpdateTeam,
  GetEnrichedTeams,
  UpdateTeamMembers,
  GetTeamMembers,
  AddTeamMember,
  UpdateTeamMemberRole,
  RemoveTeamMember,
} from "@/src/application/use-cases/Team.uc";
import { GetSystemMetrics } from "@/src/application/use-cases/Metrics.uc";
import {
  CreateArticle,
  UpdateArticle,
  DeleteArticle,
  GetArticle,
  SearchArticles,
  GetMostViewedArticles,
  GetArticlesByCategory,
} from "@/src/application/use-cases/Article.uc";
import {
  DeleteUser,
  GetUser,
  GetUserByEmail,
  SearchUsers,
  UpdateUser,
  GetUserByAuthId,
  CreateUser,
} from "@/src/application/use-cases/User.uc";
import { CreateTicketFromEmail } from "@/src/application/use-cases/email/email.create.uc";
import { AppendReplyToTicket } from "@/src/application/use-cases/email/email.appendReplyToTicket.uc";
import { UpdateTicketStatusFromLabel } from "@/src/application/use-cases/email/email.updateTicketStatusByLabel.uc";
import { UpdateTicketStatusFromEmailButton } from "@/src/application/use-cases/email/email.updateTicketStatusByButton.uc";
import { SyncTicketStatusToGmail } from "@/src/application/use-cases/email/email.syncStatusToGmail.uc";
import { GetSystemAnalytics } from "@/src/application/use-cases/Analytics.uc";
import { SystemHealthCheckUseCase } from "@/src/application/use-cases/Health.uc";

export function configureUseCasesModule(): void {
  // Register ticket use cases
  container.register(INJECTION_TOKENS.CreateTicket, {
    useClass: CreateTicket,
  });

  container.register(INJECTION_TOKENS.UpdateTicket, {
    useClass: UpdateTicket,
  });

  container.register(INJECTION_TOKENS.GetTicket, {
    useClass: GetTicket,
  });

  container.register(INJECTION_TOKENS.SearchTickets, {
    useClass: SearchTickets,
  });

  container.register(INJECTION_TOKENS.DeleteTicket, {
    useClass: DeleteTicket,
  });

  container.register(INJECTION_TOKENS.GetTicketAnalytics, {
    useClass: GetTicketAnalytics,
  });

  // Register message use cases
  container.register(INJECTION_TOKENS.CreateTicketMessage, {
    useClass: CreateTicketMessage,
  });

  container.register(INJECTION_TOKENS.UpdateTicketMessage, {
    useClass: UpdateTicketMessage,
  });

  container.register(INJECTION_TOKENS.GetTicketMessage, {
    useClass: GetTicketMessage,
  });

  container.register(INJECTION_TOKENS.GetMessagesByTicket, {
    useClass: GetTicketMessages,
  });

  container.register(INJECTION_TOKENS.GetTeamPerformance, {
    useClass: GetTeamPerformance,
  });

  container.register(INJECTION_TOKENS.GetAllTeamPerformance, {
    useClass: GetAllTeamPerformance,
  });

  container.register(INJECTION_TOKENS.GetRecentTickets, {
    useClass: GetRecentTickets,
  });

  // Register metrics and analytics use cases
  container.register(INJECTION_TOKENS.GetSystemMetrics, {
    useClass: GetSystemMetrics,
  });

  container.register(INJECTION_TOKENS.GetSystemAnalytics, {
    useClass: GetSystemAnalytics,
  });

  container.register(INJECTION_TOKENS.SystemHealthCheck, {
    useClass: SystemHealthCheckUseCase,
  });

  // Register article use cases
  container.register(INJECTION_TOKENS.CreateArticle, {
    useClass: CreateArticle,
  });

  container.register(INJECTION_TOKENS.UpdateArticle, {
    useClass: UpdateArticle,
  });

  container.register(INJECTION_TOKENS.DeleteArticle, {
    useClass: DeleteArticle,
  });

  container.register(INJECTION_TOKENS.GetArticle, {
    useClass: GetArticle,
  });

  container.register(INJECTION_TOKENS.SearchArticles, {
    useClass: SearchArticles,
  });

  container.register(INJECTION_TOKENS.GetMostViewedArticles, {
    useClass: GetMostViewedArticles,
  });

  container.register(INJECTION_TOKENS.GetArticlesByCategory, {
    useClass: GetArticlesByCategory,
  });

  container.register(INJECTION_TOKENS.GetTicketsByUser, {
    useClass: GetTicketsByUser,
  });

  container.register(INJECTION_TOKENS.GetTicketsByTeam, {
    useClass: GetTicketsByTeam,
  });

  container.register(INJECTION_TOKENS.CreateTeam, {
    useClass: CreateTeam,
  });

  container.register(INJECTION_TOKENS.UpdateTeam, {
    useClass: UpdateTeam,
  });

  container.register(INJECTION_TOKENS.UpdateTeamMembers, {
    useClass: UpdateTeamMembers,
  });

  container.register(INJECTION_TOKENS.DeleteTeam, {
    useClass: DeleteTeam,
  });

  container.register(INJECTION_TOKENS.GetTeam, {
    useClass: GetTeam,
  });

  container.register(INJECTION_TOKENS.GetTeamsByUser, {
    useClass: GetTeamsByUser,
  });

  container.register(INJECTION_TOKENS.SearchTeams, {
    useClass: SearchTeams,
  });

  container.register(INJECTION_TOKENS.GetUser, {
    useClass: GetUser,
  });

  container.register(INJECTION_TOKENS.UpdateUser, {
    useClass: UpdateUser,
  });

  container.register(INJECTION_TOKENS.DeleteUser, {
    useClass: DeleteUser,
  });

  container.register(INJECTION_TOKENS.SearchUsers, {
    useClass: SearchUsers,
  });

  container.register(INJECTION_TOKENS.GetUserByEmail, {
    useClass: GetUserByEmail,
  });

  container.register(INJECTION_TOKENS.GetUserByAuthId, {
    useClass: GetUserByAuthId,
  });

  container.register(INJECTION_TOKENS.CreateUser, {
    useClass: CreateUser,
  });

  container.register(INJECTION_TOKENS.CreateTicketFromEmail, {
    useClass: CreateTicketFromEmail,
  });

  container.register(INJECTION_TOKENS.AppendReplyToTicket, {
    useClass: AppendReplyToTicket,
  });

  container.register(INJECTION_TOKENS.UpdateTicketStatusFromLabel, {
    useClass: UpdateTicketStatusFromLabel,
  });

  container.register(INJECTION_TOKENS.UpdateTicketStatusFromEmailButton, {
    useClass: UpdateTicketStatusFromEmailButton,
  });

  container.register(INJECTION_TOKENS.SyncTicketStatusToGmail, {
    useClass: SyncTicketStatusToGmail,
  });

  container.register(INJECTION_TOKENS.GetEnrichedTeams, {
    useClass: GetEnrichedTeams,
  });

  container.register(INJECTION_TOKENS.GetTeamMembers, {
    useClass: GetTeamMembers,
  });

  container.register(INJECTION_TOKENS.AddTeamMember, {
    useClass: AddTeamMember,
  });

  container.register(INJECTION_TOKENS.UpdateTeamMemberRole, {
    useClass: UpdateTeamMemberRole,
  });

  container.register(INJECTION_TOKENS.RemoveTeamMember, {
    useClass: RemoveTeamMember,
  });
}
