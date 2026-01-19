import "reflect-metadata";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { sql } from "drizzle-orm";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL environment variable is not set");
}

const client = neon(connectionString);
export const db = drizzle(client, { schema });

// Optional: Health check function if needed
export async function checkDatabaseHealth() {
  try {
    await db.execute(sql`SELECT 1`);
    return { healthy: true };
  } catch (error) {
    return {
      healthy: false,
      error: error instanceof Error ? error.message : "Unknown database error",
    };
  }
}
