import type { Config } from "drizzle-kit";
import { loadEnvConfig } from "@next/env";

// drizzle-kit 在独立 CLI 运行时不会自动读取 Next.js 的 .env.local，
// 使用 Next 的 loadEnvConfig 保证环境变量一致（尤其是 DATABASE_URL）。
const projectDir = process.cwd()
loadEnvConfig(projectDir)

export default {
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:5432/ai_pricing",
  },
} satisfies Config;
