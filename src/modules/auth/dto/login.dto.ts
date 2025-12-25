import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class LoginDto {
  @ApiProperty({ example: "john_doe" })
  @IsNotEmpty()
  @IsString()
  userName: string;

  @ApiProperty({ example: "StrongP@ssw0rd123!" })
  @IsNotEmpty()
  @IsString()
  password: string;
}
