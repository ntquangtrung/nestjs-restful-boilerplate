import type { AppConfig } from "@/config/interface";
import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService<AppConfig>) => {
        const dbConfig = configService.get("database", { infer: true });
        return { ...dbConfig, autoLoadEntities: true };
      },
    }),
  ],
})
export class DatabaseModule {}
