import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { getPool } from "./config/db.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function resolveSqlDir() {
  const candidates = [
    path.resolve(__dirname, "..", "sql"),
    path.resolve(process.cwd(), "sql"),
    path.resolve(__dirname, "..", "..", "submission", "database"),
    path.resolve(process.cwd(), "..", "submission", "database"),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, "V1__soccer_booker_demo_schema.sql"))) {
      return dir;
    }
  }
  throw new Error(`Could not locate SQL migration directory. Checked: ${candidates.join(", ")}`);
}

async function runSqlIfExists(pool, dir, filename) {
  const fullPath = path.join(dir, filename);
  if (!fs.existsSync(fullPath)) return false;
  console.log(`Running ${filename}...`);
  const sql = fs.readFileSync(fullPath, "utf8");
  await pool.query(sql);
  console.log(`${filename} applied!`);
  return true;
}

async function main() {
  const pool = getPool();
  const dbDir = resolveSqlDir();
  console.log("SQL directory:", dbDir);

  console.log("Connecting to PostgreSQL...");
  await pool.query("SELECT 1");
  console.log("Connected!");

  // Check if base schema already initialized (idempotent for Render auto-start)
  const { rows: checkRows } = await pool.query(
    `SELECT to_regclass('public.users') AS users_table`
  );
  const alreadyInitialized = Boolean(checkRows[0]?.users_table);

  if (!alreadyInitialized) {
    await runSqlIfExists(pool, dbDir, "V1__soccer_booker_demo_schema.sql");
    await runSqlIfExists(pool, dbDir, "V2__seed_demo_data.sql");
    await runSqlIfExists(pool, dbDir, "V3__seed_hanoi_pitches_crawled.sql");
  } else {
    console.log("Base schema (V1-V3) already initialized; skipping destructive re-seed.");
  }

  // Always run idempotent performance indexes & V5 match_posts
  await runSqlIfExists(pool, dbDir, "V4__perf_indexes.sql");
  await runSqlIfExists(pool, dbDir, "V5__match_posts.sql");

  const tables = [
    "users",
    "roles",
    "pitch_complexes",
    "pitches",
    "time_slots",
    "bookings",
    "match_posts",
    "reviews",
  ];
  console.log("\n=== DATABASE TABLE COUNTS ===");
  for (const t of tables) {
    const { rows } = await pool.query(`SELECT COUNT(*)::int AS cnt FROM ${t}`);
    console.log(`  ${t.padEnd(22)}: ${rows[0].cnt}`);
  }

  await pool.end();
}

main().catch((err) => {
  console.error("Setup failed:", err);
  process.exit(1);
});
