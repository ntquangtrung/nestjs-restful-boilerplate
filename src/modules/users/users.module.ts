import { Module } from "@nestjs/common";
import { UsersService } from "@/modules/users/users.service";
import { UsersController } from "@/modules/users/users.controller";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Users } from "@/modules/users/entities/user.entity";

@Module({
  imports: [TypeOrmModule.forFeature([Users])],
  controllers: [UsersController],
  providers: [UsersService],
})
export class UsersModule {}
