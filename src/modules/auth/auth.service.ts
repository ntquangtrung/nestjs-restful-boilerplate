import { Injectable } from "@nestjs/common";
import * as bcrypt from "bcrypt";

import { Users } from "@/modules/users/entities/user.entity";
import { UsersService } from "@/modules/users/users.service";

@Injectable()
export class AuthService {
  constructor(private usersService: UsersService) {}

  async validateUser(username: string, password: string): Promise<Users | null> {
    const user = await this.usersService.findOneByUserName(username);

    if (user === null) {
      return null;
    }

    const matchedPassword = await bcrypt.compare(password, user.password);

    if (matchedPassword === false) {
      return null;
    }

    return user;
  }
}
