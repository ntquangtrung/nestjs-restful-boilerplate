import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import {
  IsEmail,
  IsNotEmpty,
  IsNumber,
  IsString,
  IsStrongPassword,
  Matches,
  MaxLength,
  MinLength,
} from "class-validator";

export class CreateUserDto {
  @ApiProperty({ example: "john_doe", minLength: 3, maxLength: 50 })
  @Transform(({ value }: { value: string }) => value.trim())
  @IsNotEmpty()
  @IsString()
  @MinLength(3)
  @MaxLength(50)
  @Matches(/^[a-zA-Z0-9_]+$/, {
    message: "Username can only contain letters, numbers, and underscores",
  })
  userName: string;

  @ApiProperty({ example: "John" })
  @Transform(({ value }: { value: string }) => value.trim())
  @IsNotEmpty()
  @IsString()
  firstName: string;

  @ApiProperty({ example: "Doe" })
  @Transform(({ value }: { value: string }) => value.trim())
  @IsNotEmpty()
  @IsString()
  lastName: string;

  @ApiProperty({ example: "john@example.com" })
  @IsNotEmpty()
  @Transform(({ value }: { value: string }) => value.trim().toLocaleLowerCase())
  @IsEmail()
  email: string;

  @ApiProperty({ example: "StrongP@ssw0rd123!" })
  @Transform(({ value }: { value: string }) => value.trim())
  @IsNotEmpty()
  @IsString()
  @IsStrongPassword({
    minLength: 16,
    minLowercase: 1,
    minUppercase: 1,
    minNumbers: 1,
    minSymbols: 1,
  })
  password: string;

  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  @IsNumber()
  role: number;
}
