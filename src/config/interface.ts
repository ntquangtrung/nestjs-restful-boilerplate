import { DataSourceOptions } from "typeorm";

export interface AppConfig {
  app: { name: string; port: number };
  env: "development" | "production" | "test";
  debug: boolean;
  allowOrigins: string[];
  credentials: boolean;
  database: DataSourceOptions;
}
