import type { AppConfig } from "@/config/interface";

import { developmentConfig } from "./development.config";
import { productionConfig } from "./production.config";

const configs = {
  development: developmentConfig,
  production: productionConfig,
} as const;

type Environment = keyof typeof configs;

const env = (process.env.NODE_ENV as Environment) || "development";

export const config: AppConfig = configs[env] || configs.development;
