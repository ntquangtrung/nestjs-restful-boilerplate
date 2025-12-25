import { Injectable } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcrypt";
import { plainToInstance } from "class-transformer";

import { AccessTokenPayload } from "@/modules/auth/interface";
import { UserResponseDto } from "@/modules/users/dto/user-response.dto";
import { Users } from "@/modules/users/entities/user.entity";
import { UsersService } from "@/modules/users/users.service";

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async validateUser(username: string, password: string): Promise<Users | null> {
    const user = await this.usersService.findOneByUserName(username);

    if (user === null) {
      return null;
    }

    const matchedPassword = await bcrypt.compare(password, user.password);

    if (matchedPassword === false) {
      return null;
    }
    return plainToInstance(UserResponseDto, user);
  }

  login(user: UserResponseDto) {
    const payload = { username: user.userName, email: user.email, sub: user.id };
    return {
      access_token: this.jwtService.sign<AccessTokenPayload>(payload),
    };
  }
}
