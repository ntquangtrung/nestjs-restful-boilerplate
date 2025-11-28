import { commonConfig } from './common.config';

export const developmentConfig = {
  ...commonConfig,
  env: 'development' as const,
  debug: true,
  allowOrigins: process.env.ALLOWED_ORIGINS?.split(',') || [],
  credentials: false,
  // database: {
  //   ...commonConfig.database,
  // },
};
