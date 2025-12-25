import { AppConfig } from "@/config/interface";

import { commonConfig } from "./common.config";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const productionConfig = {
  ...commonConfig,
  env: "production",
  debug: false,
  allowOrigins: requireEnv("ALLOWED_ORIGINS").split(","),
  credentials: true,
  database: {
    ...commonConfig.databases,
    type: "mysql",
    host: requireEnv("DATABASE_HOST"),
    port: parseInt(requireEnv("DATABASE_PORT"), 10),
    database: requireEnv("DATABASE_NAME") || "app",
    username: requireEnv("DATABASE_USERNAME"),
    password: requireEnv("DATABASE_PASSWORD"),
    synchronize: false,
    migrationsRun: false,
    migrations: ["dist/database/migrations/*.js"],
    logging: ["error", "warn", "query"],
    maxQueryExecutionTime: 1000, // logs queries taking > 1 second
  },
  jwt: {
    secret: requireEnv("JWT_SECRET"),
    expirationTime: parseInt(requireEnv("JWT_ACCESS_TOKEN_EXPIRATION_TIME") || "3600", 10),
  },
  cookie_secret: requireEnv("COOKIE_SECRET"),
} satisfies AppConfig;
