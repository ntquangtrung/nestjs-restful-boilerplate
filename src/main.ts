import compress from "@fastify/compress";
import fastifyCookie from "@fastify/cookie";
import helmet from "@fastify/helmet";
import rateLimit from "@fastify/rate-limit";
import { ClassSerializerInterceptor, ValidationPipe, VersioningType } from "@nestjs/common";
import { NestFactory, Reflector } from "@nestjs/core";
import { FastifyAdapter, NestFastifyApplication } from "@nestjs/platform-fastify";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";

import { config } from "@/config";
import { AppModule } from "@/modules/app/app.module";

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({ logger: config.debug ? true : false }),
  );

  app.setGlobalPrefix("api", {
    exclude: ["health", "health/ready", "metrics"],
  });

  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: "1",
  });

  // Swagger setup
  const swaggerConfig = new DocumentBuilder()
    .setTitle("API Documentation")
    .setDescription("API documentation for the application")
    .setVersion("1.0")
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup("docs", app, document);

  await app.register(fastifyCookie, {
    secret: config.cookie_secret, // for cookies signature
  });

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true, // enable class-transformer
      whitelist: true, // strip unknown fields
      forbidNonWhitelisted: true, // reject extra fields
    }),
  );

  app.useGlobalInterceptors(
    new ClassSerializerInterceptor(app.get(Reflector), {
      excludeExtraneousValues: true,
    }),
  );

  // Production-only middleware
  if (config.env === "production") {
    // Security headers
    await app.register(helmet);

    // Compression
    await app.register(compress);

    // Rate limiting (exclude health and metrics endpoints)
    await app.register(rateLimit, {
      max: 100,
      timeWindow: "1 minute",
      allowList: (req) => {
        const path = req.url?.split("?")[0];
        return path === "/health" || path === "/health/ready" || path === "/metrics";
      },
    });
  }

  // CORS
  app.enableCors({
    origin: config.allowOrigins,
    credentials: config.credentials,
  });

  await app.listen(config.app.port ?? 3000, "0.0.0.0");
}

bootstrap().catch((error) => {
  console.error("Error starting application:", error);
  process.exit(1);
});
