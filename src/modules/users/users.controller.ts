import { Controller, Post, Body, Get, HttpException, HttpStatus, Query } from "@nestjs/common";
import { plainToInstance } from "class-transformer";

import { UserResponseDto } from "@/modules/users/dto/user-response.dto";
import { Users } from "@/modules/users/entities/user.entity";

import { CreateUserDto } from "./dto/create-user.dto";
import { UsersService } from "./users.service";

@Controller("users")
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  async create(@Body() createUserDto: CreateUserDto): Promise<Users> {
    const user = await this.usersService.create(createUserDto);
    return plainToInstance(UserResponseDto, user);
  }

  @Get()
  async findOne(@Query("userName") userName: string): Promise<Users | null> {
    const user = await this.usersService.findOneByUserName(userName);

    if (!user) {
      throw new HttpException("User not found", HttpStatus.NOT_FOUND);
    }

    return plainToInstance(UserResponseDto, user);
  }
}
