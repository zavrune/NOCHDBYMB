import { defineConfig } from "drizzle-kit";

// Use for Neon / production. Two safe options:
//   DATABASE_URL=... npx drizzle-kit migrate --config drizzle.neon.config.ts   (applies drizzle/*.sql)
//   DATABASE_URL=... npx drizzle-kit push --config drizzle.neon.config.ts      (diffs schema)
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: process.env.DATABASE_URL! },
});
