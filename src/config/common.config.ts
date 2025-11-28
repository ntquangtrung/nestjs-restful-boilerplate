export const commonConfig = {
  app: {
    name: 'nestjs-template',
    port: parseInt(process.env.PORT || '3000', 10),
  },
  // database: {
  //   host: process.env.DATABASE_HOST || 'localhost',
  //   port: parseInt(process.env.DATABASE_PORT || '5432', 10),
  //   name: process.env.DATABASE_NAME || 'app',
  //   username: process.env.DATABASE_USERNAME || 'postgres',
  //   password: process.env.DATABASE_PASSWORD || '',
  // },
};
