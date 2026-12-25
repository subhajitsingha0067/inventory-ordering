import pg from "pg";
import dotenv from "dotenv";
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "../models/schema.js";
import { sql } from "drizzle-orm";

dotenv.config();

const { Pool } = pg;
export const pool = new Pool({ connectionString: process.env.DATABASE_URL });
export const db = drizzle(pool, { schema });

try {
  await db.execute(sql`SELECT NOW()`);
  console.log("DB connected ✅");
} catch (error) {
  console.error("DB connection error ❌:", error.message);
  process.exit(1);
}