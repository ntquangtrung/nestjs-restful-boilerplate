import { Controller, Post, Req, UseGuards, Res, HttpCode } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";

import { config } from "@/config";
import { AuthService } from "@/modules/auth/auth.service";
import { SwaggerLogin } from "@/modules/auth/decorators/swagger-login.decorator";
import { LocalAuthGuard } from "@/modules/auth/guards/local-auth.guard";
import { UserResponseDto } from "@/modules/users/dto/user-response.dto";

import type { FastifyReply } from "fastify";

@ApiTags("Auth")
@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @SwaggerLogin()
  @UseGuards(LocalAuthGuard)
  @Post("login")
  @HttpCode(200)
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
