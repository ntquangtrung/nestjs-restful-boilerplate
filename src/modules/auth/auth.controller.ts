import { Controller, Post, Req, UseGuards, Res } from "@nestjs/common";

import { config } from "@/config";
import { AuthService } from "@/modules/auth/auth.service";
import { LocalAuthGuard } from "@/modules/auth/guards/local-auth.guard";
import { UserResponseDto } from "@/modules/users/dto/user-response.dto";

import type { FastifyReply } from "fastify";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @UseGuards(LocalAuthGuard)
  @Post("login")
  login(
    @Req() req: FastifyRequestWithContext<{ user: UserResponseDto }>,
    @Res({ passthrough: true }) res: FastifyReply,
  ) {
    const token = this.authService.login(req.user);
    res.cookie("access_token", token.access_token, {
      sameSite: "strict",
      httpOnly: true,
      secure: config.env === "production",
      maxAge: config.jwt.expirationTime + 10000,
    });
    return req.user;
  }
}
