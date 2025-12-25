import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";

import type { AppConfig } from "@/config/interface";

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService<AppConfig, true>) => {
        const dbConfig = configService.get("database", { infer: true });
        return {
          ...dbConfig,
          entities: [], // Add empty entities array so it wont throw error when run
          autoLoadEntities: true,
        };
      },
    }),
  ],
})
export class DatabaseModule {}
