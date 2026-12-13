import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // The CLI migrates over Neon's direct connection: PgBouncer's transaction pooling
  // breaks the session advisory lock Prisma Migrate takes. The app uses DATABASE_URL.
  datasource: { url: process.env.DIRECT_URL },
});
