import { Module } from '@nestjs/common';
import { ConfigModule } from '@/config/config.module';
import { LoggerModule } from '@/modules/logger/logger.module';
import { HealthModule } from '@/modules/health/health.module';
import { MetricsModule } from '@/modules/metrics/metrics.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { config } from '@/config';

const prodModules = config.env === 'production' ? [LoggerModule, HealthModule, MetricsModule] : [];

@Module({
  imports: [ConfigModule, ...prodModules],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
