import { Injectable } from "@nestjs/common";
import { CreateUserDto } from "@/modules/users/dto/create-user.dto";
import { Users } from "@/modules/users/entities/user.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import * as bcrypt from "bcrypt";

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
}
