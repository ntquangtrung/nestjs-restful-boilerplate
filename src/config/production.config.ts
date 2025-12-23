import { AppConfig } from "@/config/interface";

import { commonConfig } from "./common.config";

export const productionConfig = {
  ...commonConfig,
  env: "production",
  debug: false,
  allowOrigins: process.env.ALLOWED_ORIGINS?.split(",") || [],
  credentials: true,
  database: {
    ...commonConfig.databases,
    type: "mysql",
    host: process.env.DATABASE_HOST || "localhost",
    port: parseInt(process.env.DATABASE_PORT || "3306", 10),
    database: process.env.DATABASE_NAME || "app",
    username: process.env.DATABASE_USERNAME || "root",
    password: process.env.DATABASE_PASSWORD || "",
    synchronize: false,
    migrationsRun: false,
    migrations: ["dist/database/migrations/*.js"],
    logging: ["error", "warn", "query"],
    maxQueryExecutionTime: 1000, // logs queries taking > 1 second
  },
} satisfies AppConfig;
