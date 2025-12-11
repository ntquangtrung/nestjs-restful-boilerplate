import { commonConfig } from "./common.config";
import { AppConfig } from "@/config/interface";

export const developmentConfig = {
  ...commonConfig,
  env: "development",
  debug: true,
  allowOrigins: ["*"],
  credentials: true,
  database: {
    type: "mysql",
    host: process.env.DATABASE_HOST || "localhost",
    port: parseInt(process.env.DATABASE_PORT || "3306", 10),
    database: process.env.DATABASE_NAME || "app",
    username: process.env.DATABASE_USERNAME || "root",
    password: process.env.DATABASE_PASSWORD || "",
    synchronize: false,
    migrationsRun: false,
    migrations: ["src/database/migrations/*.js"],
    entities: ["src/database/entities/*.ts"],
    logging: true,
  },
} satisfies AppConfig;
