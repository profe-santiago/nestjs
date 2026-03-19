// DTO de salida: define la forma del objeto devuelto al cliente.
// Evita exponer campos internos (contraseñas, tokens, etc.) que no deben salir de la BD.

import { ApiProperty } from '@nestjs/swagger';

export class UserResponseDto {
  @ApiProperty() id:        number;
  @ApiProperty() name:      string;
  @ApiProperty() email:     string;
  @ApiProperty() isActive:  boolean;
  @ApiProperty() createdAt: Date;
}