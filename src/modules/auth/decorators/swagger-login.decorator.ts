import { applyDecorators } from "@nestjs/common";
import { ApiBody, ApiOperation, ApiResponse } from "@nestjs/swagger";

import { LoginDto } from "@/modules/auth/dto/login.dto";
import { UserResponseDto } from "@/modules/users/dto/user-response.dto";

export const SwaggerLogin = () =>
  applyDecorators(
    ApiOperation({ summary: "Login with username and password" }),
    ApiBody({ type: LoginDto }),
    ApiResponse({
      status: 200,
      description: "Login successful. Sets access_token cookie.",
      type: UserResponseDto,
      headers: {
        "Set-Cookie": {
          description: "access_token cookie with JWT",
          schema: {
            type: "string",
            example: "access_token=eyJhbGc...; HttpOnly; Secure; SameSite=Strict",
          },
        },
      },
    }),
    ApiResponse({ status: 401, description: "Invalid credentials" }),
  );
