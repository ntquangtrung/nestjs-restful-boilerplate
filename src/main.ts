import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { AppModule } from '@/modules/app/app.module';
import { config } from '@/config';
import helmet from '@fastify/helmet';
import compress from '@fastify/compress';
import rateLimit from '@fastify/rate-limit';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(AppModule, new FastifyAdapter());

  // Production-only middleware
  if (config.env === 'production') {
    // Security headers
    await app.register(helmet);

    // Compression
    await app.register(compress);

    // Rate limiting (exclude health and metrics endpoints)
    await app.register(rateLimit, {
      max: 100,
      timeWindow: '1 minute',
      allowList: (req) => {
        const path = req.url?.split('?')[0];
        return path === '/health' || path === '/health/ready' || path === '/metrics';
      },
    });
  }

  // CORS (both environments)
  app.enableCors({
    origin: config.allowOrigins,
    credentials: config.credentials,
  });

  await app.listen(process.env.PORT ?? 3000, '0.0.0.0');
}
bootstrap().catch((error) => {
  console.error('Error starting application:', error);
  process.exit(1);
});
