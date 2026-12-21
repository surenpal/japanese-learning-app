import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    seed: "npx tsx prisma/seed.ts",
  },
  datasource: {
    // Prisma CLI commands (migrate, db push) need a direct connection.
    // Neon's Vercel integration sets DATABASE_URL (pooled) and
    // DATABASE_URL_UNPOOLED (direct); locally DATABASE_URL alone is enough.
    url: (process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL)!,
  },
});
