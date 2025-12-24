import { Controller, Post, Req, UseGuards } from "@nestjs/common";

import { LocalAuthGuard } from "@/modules/auth/guards/local-auth.guard";

import type { FastifyRequest } from "fastify";

@Controller("auth")
export class AuthController {
  constructor() {}

  @Post("login")
  @UseGuards(LocalAuthGuard)
  async login(@Req() req: FastifyRequest) {
    // Implement login logic here
  }
}
