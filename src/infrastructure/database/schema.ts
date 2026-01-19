import { drizzleEnumFromTsEnum } from "@/lib/utils/drizzle";
import {
  ArticleStatus,
  SLAStatus,
  TeamRole,
  TicketCategory,
  TicketPriority,
  TicketStatus,
  Role,
  TeamPermission,
} from "@/src/entities/enums";
import { FileUpload, ImageUpload } from "@/src/entities/schemas";
import {
  pgTable,
  text,
  timestamp,
  boolean,
  integer,
  json,
  uuid,
  varchar,
  jsonb,
  pgEnum,
} from "drizzle-orm/pg-core";

// Defaults
const DEFAULT_NOTIFICATION_SETTINGS = {
  emailEnabled: true,
  escalationEnabled: true,
};

// Enum declarations
export const teamRoleEnum = drizzleEnumFromTsEnum("role", TeamRole);
export const ticketStatusEnum = drizzleEnumFromTsEnum("status", TicketStatus);
export const ticketPriorityEnum = drizzleEnumFromTsEnum("priority", TicketPriority);
export const ticketCategoryEnum = drizzleEnumFromTsEnum("category", TicketCategory);
export const ticketSlaStatusEnum = drizzleEnumFromTsEnum("sla_status", SLAStatus);
export const articleStatusEnum = drizzleEnumFromTsEnum("article_status", ArticleStatus);
export const userRoleEnum = pgEnum("role", [Role.User, Role.Staff, Role.Admin, Role.System]);
export const messageAuthorTypeEnum = drizzleEnumFromTsEnum("author_type", Role);

// Tables

export const teams = pgTable("teams", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text().notNull(),
  description: text(),
  color: text(),
  isActive: boolean().default(true),
  managerId: uuid("manager_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const teamCategories = pgTable("team_categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  teamId: uuid("team_id")
    .references(() => teams.id)
    .notNull(),
  categoryId: uuid("category_id")
    .references(() => categories.id)
    .notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const teamMembers = pgTable("team_members", {
  id: uuid("id").primaryKey().defaultRandom(),
  teamId: uuid("team_id").references(() => teams.id),
  userId: uuid("user_id").notNull(),
  role: varchar("role", { enum: [TeamRole.Member, TeamRole.Manager] }).default(TeamRole.Member),
  isActive: boolean("is_active").default(true),
  permissions: json("permissions").$type<TeamPermission[]>().default([]),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const teamSettings = pgTable("team_settings", {
  id: uuid("id").primaryKey().defaultRandom(),
  teamId: uuid("team_id")
    .references(() => teams.id)
    .notNull(),
  supportEmail: text("support_email").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const tickets = pgTable("tickets", {
  id: uuid("id").primaryKey().defaultRandom(),
  emailThreadId: text("email_thread_id"),
  subject: text("subject").notNull(),
  description: text("description").notNull(),
  status: ticketStatusEnum().default(TicketStatus.Open).notNull(),
  priority: ticketPriorityEnum().default(TicketPriority.Medium).notNull(),
  categoryId: uuid("category_id").references(() => categories.id),
  createdById: uuid("created_by_id").references(() => users.id),
  createdByEmail: text("created_by_email").notNull(),
  assignedToId: uuid("assigned_to_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  closedAt: timestamp("closed_at"),
  slaExpiry: timestamp("sla_expiry"),
  responseTimeMs: integer("response_time_ms"),
  resolutionTimeMs: integer("resolution_time_ms"),
  teamId: uuid("team_id").references(() => teams.id),
  closeReason: text("close_reason"),
});

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  authId: text("auth_id").notNull().unique(),
  email: text("email").notNull().unique(),
  phone: text("phone"),
  firstName: text("first_name"),
  lastName: text("last_name"),
  avatarUrl: text("avatar_url"),
  role: userRoleEnum().notNull().default(Role.User),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const userSettings = pgTable("user_settings", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .references(() => users.id)
    .notNull(),
  theme: text("theme").default("system"),
  notifications: jsonb("notifications")
    .$type<{
      email: boolean;
      escalation: boolean;
    }>()
    .default({
      email: true,
      escalation: true,
    }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const messages = pgTable("messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  ticketId: uuid("ticket_id")
    .references(() => tickets.id)
    .notNull(),
  content: text("content").notNull(),
  authorEmail: text("author_email").notNull(),
  authorId: uuid("author_id").references(() => users.id),
  authorType: messageAuthorTypeEnum("author_type").default(Role.User).notNull(),
  internalOnly: boolean("internal_only").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  deletedAt: timestamp("deleted_at"),
});

export const categories = pgTable("categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  icon: text("icon").notNull(),
  color: text("color"),
  parentId: uuid("parent_id"),
  articleCount: integer("article_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const articles = pgTable("articles", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  categoryId: uuid("category_id")
    .references(() => categories.id)
    .notNull()
    .defaultRandom(),
  tags: json("tags").$type<string[]>().default([]),
  status: articleStatusEnum().default(ArticleStatus.Draft).notNull(),
  views: integer("views").default(0),
  authorId: uuid("author_id")
    .references(() => users.id)
    .notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  attachments: jsonb("attachments").$type<Array<FileUpload | ImageUpload>>().default([]),
});

export const attachments = pgTable("attachments", {
  id: uuid("id").primaryKey().defaultRandom(),
  ticketId: uuid("ticket_id")
    .references(() => tickets.id)
    .notNull(),
  name: text("name").notNull(),
  mimeType: text("mime_type"),
  size: integer("size").notNull(),
  url: text("url").notNull(),
  uploadedById: uuid("uploaded_by_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  deletedAt: timestamp("deleted_at"),
});
