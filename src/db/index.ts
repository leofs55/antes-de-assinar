import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { env } from "../lib/env";
import * as schema from "./schema";

const global = globalThis as unknown as { pool?: mysql.Pool };

const pool =
  global.pool ?? mysql.createPool({ uri: env.DATABASE_URL, connectionLimit: 10 });

// Evita abrir um pool novo a cada recarga em desenvolvimento.
if (process.env.NODE_ENV !== "production") global.pool = pool;

export const db = drizzle(pool, { schema, mode: "default" });
