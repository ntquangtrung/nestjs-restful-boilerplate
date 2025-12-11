import { Module } from "@nestjs/common";
import { ConfigModule } from "@/config/config.module";
import { LoggerModule } from "@/logging/logger/logger.module";
import { HealthModule } from "@/logging/health/health.module";
import { MetricsModule } from "@/logging/metrics/metrics.module";
import { config } from "@/config";
import { DatabaseModule } from "@/database/database.module";

const prodModules = config.env === "production" ? [LoggerModule, HealthModule, MetricsModule] : [];

@Module({
  imports: [ConfigModule, DatabaseModule, ...prodModules],
  controllers: [],
  providers: [],
})
export class AppModule {}
