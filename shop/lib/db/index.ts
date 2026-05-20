import "server-only";

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL;

export const isDatabaseConfigured = Boolean(connectionString);

export const db = connectionString
  ? drizzle(neon(connectionString), { schema })
  : null;

export function getDb() {
  if (!db) {
    throw new Error("DATABASE_URL is not configured.");
  }

  return db;
}

export { schema };
