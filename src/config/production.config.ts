import { commonConfig } from './common.config';

export const productionConfig = {
  ...commonConfig,
  env: 'production' as const,
  debug: false,
  allowOrigins: process.env.ALLOWED_ORIGINS?.split(',') || [],
  credentials: true,
  // database: {
  //   ...commonConfig.database,
  // },
};
