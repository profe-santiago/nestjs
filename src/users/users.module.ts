// Módulo del dominio User.
// TypeOrmModule.forFeature([User]) registra el repositorio de TypeORM para inyección.
// UsersRepository se declara como provider para que NestJS lo inyecte en UsersService.

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.entity';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { UsersRepository } from './users.repository';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  controllers: [UsersController],
  providers: [UsersService, UsersRepository],
})
export class UsersModule {}