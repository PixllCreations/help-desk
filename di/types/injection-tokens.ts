import { GetEnrichedTeams } from "@/src/application/use-cases/Team.uc";

export const INJECTION_TOKENS = {
  // Controllers
  TicketController: Symbol("TicketController"),
  MessageController: Symbol("MessageController"),
  TeamController: Symbol("TeamController"),
  UserController: Symbol("UserController"),
  ArticleController: Symbol("ArticleController"),
  CategoryController: Symbol("CategoryController"),
  UserSettingsController: Symbol("UserSettingsController"),
  TeamSettingsController: Symbol("TeamSettingsController"),
  GmailWebhookController: Symbol("GmailWebhookController"),

  // Use Cases
  CreateTicket: Symbol.for("CreateTicket"),
  UpdateTicket: Symbol.for("UpdateTicket"),
  GetTicket: Symbol.for("GetTicket"),
  GetUserTickets: Symbol("GetUserTickets"),
  SearchTickets: Symbol("SearchTickets"),
  DeleteTicket: Symbol.for("DeleteTicket"),
  GetTicketAnalytics: Symbol("GetTicketAnalytics"),
  CreateTicketMessage: Symbol("CreateTicketMessage"),
  UpdateTicketMessage: Symbol("UpdateTicketMessage"),
  DeleteTicketMessage: Symbol("DeleteTicketMessage"),
  GetTicketMessage: Symbol("GetTicketMessage"),
  GetMessagesByTicket: Symbol("GetMessagesByTicket"),
  CreateArticle: Symbol("CreateArticle"),
  UpdateArticle: Symbol("UpdateArticle"),
  DeleteArticle: Symbol("DeleteArticle"),
  GetArticle: Symbol("GetArticle"),
  SearchArticles: Symbol("SearchArticles"),
  GetMostViewedArticles: Symbol("GetMostViewedArticles"),
  GetArticlesByCategory: Symbol("GetArticlesByCategory"),
  CreateTeam: Symbol.for("CreateTeam"),
  UpdateTeam: Symbol.for("UpdateTeam"),
  DeleteTeam: Symbol.for("DeleteTeam"),
  GetTeam: Symbol.for("GetTeam"),
  GetTeamsByUser: Symbol.for("GetTeamsByUser"),
  SearchTeams: Symbol.for("SearchTeams"),
  GetUserSettings: Symbol.for("GetUserSettings"),
  UpdateUserSettings: Symbol.for("UpdateUserSettings"),
  GetTeamSettings: Symbol.for("GetTeamSettings"),
  UpdateTeamSettings: Symbol.for("UpdateTeamSettings"),
  DeleteTeamSettings: Symbol.for("DeleteTeamSettings"),
  ResetTeamSettings: Symbol.for("ResetTeamSettings"),
  DeleteUserSettings: Symbol.for("DeleteUserSettings"),
  ResetUserSettings: Symbol.for("ResetUserSettings"),
  CreateUserSettings: Symbol.for("CreateUserSettings"),
  GetUserSettingsById: Symbol.for("GetUserSettingsById"),
  CreateTeamSettings: Symbol.for("CreateTeamSettings"),
  GetTeamSettingsById: Symbol.for("GetTeamSettingsById"),
  ProcessIncomingEmails: Symbol.for("ProcessIncomingEmails"),
  ProcessOutgoingEmails: Symbol.for("ProcessOutgoingEmails"),
  GetTeamPerformance: Symbol.for("GetTeamPerformance"),
  GetAllTeamPerformance: Symbol.for("GetAllTeamPerformance"),

  // Team Use Cases
  UpdateTeamMembers: Symbol.for("UpdateTeamMembers"),
  GetEnrichedTeams: Symbol.for("GetEnrichedTeams"),
  GetTeamMembers: Symbol.for("GetTeamMembers"),
  AddTeamMember: Symbol.for("AddTeamMember"),
  RemoveTeamMember: Symbol.for("RemoveTeamMember"),
  UpdateTeamMemberRole: Symbol.for("UpdateTeamMemberRole"),

  // Ticket Use Cases
  GetTicketsByUser: Symbol.for("GetTicketsByUser"),
  GetTicketsByTeam: Symbol.for("GetTicketsByTeam"),

  // User Use Cases
  CreateUser: Symbol.for("CreateUser"),
  UpdateUser: Symbol.for("UpdateUser"),
  DeleteUser: Symbol.for("DeleteUser"),
  GetUser: Symbol.for("GetUser"),
  GetUserByEmail: Symbol.for("GetUserByEmail"),
  SearchUsers: Symbol.for("SearchUsers"),
  GetUserByAuthId: Symbol.for("GetUserByAuthId"),

  // Email Use Cases
  CreateTicketFromEmail: Symbol.for("CreateTicketFromEmail"),
  AppendReplyToTicket: Symbol.for("AppendReplyToTicket"),
  UpdateTicketStatusFromEmailButton: Symbol.for("UpdateTicketStatusFromEmailButton"),
  UpdateTicketStatusFromLabel: Symbol.for("UpdateTicketStatusFromLabel"),
  SyncTicketStatusToGmail: Symbol.for("SyncTicketStatusToGmail"),

  // Repositories
  ITicketRepository: Symbol("ITicketRepository"),
  ITicketMessageRepository: Symbol("ITicketMessageRepository"),
  ITeamRepository: Symbol("ITeamRepository"),
  IUserRepository: Symbol("IUserRepository"),
  IArticleRepository: Symbol("IArticleRepository"),
  ICategoryRepository: Symbol("ICategoryRepository"),
  IUserSettingsRepository: Symbol("IUserSettingsRepository"),
  ITeamSettingsRepository: Symbol("ITeamSettingsRepository"),
  IAttachmentRepository: Symbol("IAttachmentRepository"),
  ITeamMemberRepository: Symbol.for("ITeamMemberRepository"),
  ITeamPerformanceRepository: Symbol.for("ITeamPerformanceRepository"),

  // Services
  IMetricsService: Symbol("IMetricsService"),
  INotificationService: Symbol("INotificationService"),
  IStorageService: Symbol("IStorageService"),
  IAuthService: Symbol.for("IAuthService"),
  ISettingsService: Symbol.for("ISettingsService"),
  ISLAMonitorService: Symbol.for("ISLAMonitorService"),
  IEmailService: Symbol("IEmailService"),
  IEmailParser: Symbol("IEmailParser"),
  ITicketNotificationService: Symbol("ITicketNotificationService"),
  GmailWatchService: Symbol("GmailWatchService"),
  ILogger: Symbol("ILogger"),

  // Clients
  GmailClient: Symbol("GmailClient"),

  // Infrastructure
  Database: Symbol("Database"),

  UpdateSLAStatus: Symbol("UpdateSLAStatus"),
  GetRecentTickets: Symbol("GetRecentTickets"),
  GetSLAStatistics: Symbol("GetSLAStatistics"),
  GetApproachingSLATickets: Symbol("GetApproachingSLATickets"),

  // Health
  HealthService: Symbol("HealthService"),
  SystemHealthCheck: Symbol("SystemHealthCheck"),

  // Metrics
  GetSystemMetrics: Symbol("GetSystemMetrics"),

  // Analytics
  GetSystemAnalytics: Symbol("GetSystemAnalytics"),
} as const;

export type InjectionToken = (typeof INJECTION_TOKENS)[keyof typeof INJECTION_TOKENS];
