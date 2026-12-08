import fs from "node:fs";
import path from "node:path";
import postgres from "postgres";

function loadDotEnv() {
  const envPath = path.join(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  for (const rawLine of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    const val = line.slice(eqIdx + 1).trim();
    if (key && !(key in process.env)) {
      process.env[key] = val;
    }
  }
}

async function main() {
  loadDotEnv();
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    console.error("Missing DATABASE_URL in .env");
    process.exit(1);
  }

  const sql = postgres(url, { prepare: false, max: 1 });
  try {
    const schemaPath = path.join(process.cwd(), "supabase", "schema.sql");
    const ddl = fs.readFileSync(schemaPath, "utf8");
    await sql.unsafe(ddl);

    const tables = await sql<Array<{ table_name: string }>>`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
      ORDER BY table_name
    `;
    console.log(
      "Supabase Postgres schema initialized. Tables:",
      tables.map((t) => t.table_name).join(", ")
    );
  } finally {
    await sql.end();
  }
}

main().catch((err) => {
  console.error("Failed to initialize Supabase Postgres:", err);
  process.exit(1);
});
