import { Module } from "@nestjs/common";
import { ConfigModule } from "@/config/config.module";
import { LoggerModule } from "@/logging/logger/logger.module";
import { HealthModule } from "@/logging/health/health.module";
import { MetricsModule } from "@/logging/metrics/metrics.module";
import { config } from "@/config";
import { DatabaseModule } from "@/database/database.module";
import { UsersModule } from "@/modules/users/users.module";

const modules = (() => {
  if (config.env === "production") {
    return [LoggerModule, HealthModule, MetricsModule];
  }
  return [];
})();

const appModules = [UsersModule];

@Module({
  imports: [ConfigModule, DatabaseModule, ...modules, ...appModules],
  controllers: [],
  providers: [],
})
export class AppModule {}
