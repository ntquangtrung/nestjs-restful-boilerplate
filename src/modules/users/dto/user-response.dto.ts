import { ApiHideProperty, ApiProperty } from "@nestjs/swagger";
import { Exclude, Expose } from "class-transformer";

export class UserResponseDto {
  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  @Expose()
  id: string;

  @ApiProperty({ example: "john_doe" })
  @Expose()
  userName: string;

  @ApiProperty({ example: "John" })
  @Expose()
  firstName: string;

  @ApiProperty({ example: "Doe" })
  @Expose()
  lastName: string;

  @ApiProperty({ example: "john@example.com" })
  @Expose()
  email: string;

  @ApiHideProperty()
  @Exclude()
  password: string;

  @ApiHideProperty()
  @Exclude()
  createdAt: Date;

  @ApiHideProperty()
  @Exclude()
  updatedAt: Date;

  @ApiHideProperty()
  @Exclude()
  isSuperAdmin: boolean;

  @ApiProperty({ example: 1 })
  @Expose()
  role: number;
}
