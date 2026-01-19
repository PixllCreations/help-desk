import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { sql } from "drizzle-orm";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL environment variable is not set");
}

const client = neon(connectionString);
const db = drizzle(client);

export async function reset() {
  try {
    // Drop all tables
    const tables = [
      "articles",
      "categories",
      "messages",
      "team_members",
      "team_settings",
      "teams",
      "tickets",
      "user_settings",
      "users",
    ];

    for (const table of tables) {
      await db.execute(sql`DROP TABLE IF EXISTS ${sql.identifier(table)} CASCADE`);
    }

    // Drop all enum types
    const enums = [
      "role",
      "status",
      "priority",
      "category",
      "sla_status",
      "article_status",
      "source",
    ];

    for (const enumType of enums) {
      await db.execute(sql`DROP TYPE IF EXISTS ${sql.identifier(enumType)} CASCADE`);
    }

    console.log("Database reset completed successfully");
  } catch (error) {
    console.error("Reset failed:", error);
    throw error;
  }
}
