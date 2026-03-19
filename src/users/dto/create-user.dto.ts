// DTO de entrada: valida el body del request al crear un usuario.
// class-validator actúa en runtime; TypeScript infiere los tipos en compilación.
// @ApiProperty() expone los campos en Swagger UI automáticamente.

import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({ example: 'Ana García' })
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name: string;

  @ApiProperty({ example: 'ana@example.com' })
  @IsEmail()
  email: string;
}