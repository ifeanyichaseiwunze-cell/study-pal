import { Pool } from "pg";

// One shared connection pool for the whole API
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL ?? "postgres://localhost:5432/studypal",
});
