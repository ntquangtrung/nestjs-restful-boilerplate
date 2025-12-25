import { AppConfig } from "@/config/interface";

import { commonConfig } from "./common.config";

export const developmentConfig = {
  ...commonConfig,
  env: "development",
  debug: true,
  allowOrigins: ["*"],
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
    migrations: ["src/database/migrations/*.js"],
    logging: ["error", "warn"], // Add "query" to log all queries
    entities: ["src/**/*.entity.ts"],
  },
  jwt: {
    secret: process.env.JWT_SECRET || "default_dev_secret",
    expirationTime: parseInt(process.env.JWT_ACCESS_TOKEN_EXPIRATION_TIME || "36000", 10),
  },
  cookie_secret: process.env.COOKIE_SECRET || "default_dev_cookie_secret",
} satisfies AppConfig;
