import { defineConfig } from "drizzle-kit";

// Use for Neon / production:  DATABASE_URL=... npx drizzle-kit push --config drizzle.neon.config.ts
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  dbCredentials: { url: process.env.DATABASE_URL! },
});
