import { Module } from "@nestjs/common";

import { config } from "@/config";
import { ConfigModule } from "@/config/config.module";
import { DatabaseModule } from "@/database/database.module";
import { HealthModule } from "@/logging/health/health.module";
import { LoggerModule } from "@/logging/logger/logger.module";
import { MetricsModule } from "@/logging/metrics/metrics.module";
import { AuthModule } from "@/modules/auth/auth.module";
import { UsersModule } from "@/modules/users/users.module";

const modules = (() => {
  if (config.env === "production") {
    return [LoggerModule, HealthModule, MetricsModule];
  }
  return [];
})();

const appModules = [UsersModule, AuthModule];

@Module({
  imports: [ConfigModule, DatabaseModule, ...modules, ...appModules],
  controllers: [],
  providers: [],
})
export class AppModule {}
