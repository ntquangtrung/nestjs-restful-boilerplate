import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import * as bcrypt from "bcrypt";
import { Repository } from "typeorm";

import { CreateUserDto } from "@/modules/users/dto/create-user.dto";
import { Users } from "@/modules/users/entities/user.entity";

@Injectable()
export class UsersService {
  constructor(@InjectRepository(Users) private usersRepository: Repository<Users>) {}

  async create(createUserDto: CreateUserDto) {
    const alreadyExist = await this.usersRepository.findOneBy({
      email: createUserDto.email,
      userName: createUserDto.userName,
    });

    if (alreadyExist !== null) {
      throw new Error("User already exists");
    }

    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);
    const user = this.usersRepository.create({
      ...createUserDto,
      password: hashedPassword,
    });

    return this.usersRepository.save(user);
  }

  findOneByUserName(userName: string) {
    return this.usersRepository.findOneBy({
      userName: userName,
    });
  }
}
