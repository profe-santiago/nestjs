// Servicio: lógica de negocio del dominio User.
// Solo conoce el repositorio — nunca toca TypeORM directamente.

import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { UsersRepository } from './users.repository';
import { CreateUserDto } from './dto/create-user.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { User } from './user.entity';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  private toDto(user: User): UserResponseDto {
    const dto = new UserResponseDto();
    dto.id        = user.id;
    dto.name      = user.name;
    dto.email     = user.email;
    dto.isActive  = user.isActive;
    dto.createdAt = user.createdAt;
    return dto;
  }

  async getAll(): Promise<UserResponseDto[]> {
    const users = await this.usersRepository.findAll();
    return users.map(u => this.toDto(u));
  }

  async getById(id: number): Promise<UserResponseDto> {
    const user = await this.usersRepository.findById(id);
    if (!user) throw new NotFoundException('Usuario no encontrado');
    return this.toDto(user);
  }

  async create(dto: CreateUserDto): Promise<UserResponseDto> {
    const existing = await this.usersRepository.findByEmail(dto.email);
    if (existing) throw new BadRequestException('El email ya está registrado');
    const user = await this.usersRepository.create(dto);
    return this.toDto(user);
  }

  async deactivate(id: number): Promise<UserResponseDto> {
    const user = await this.usersRepository.findById(id);
    if (!user) throw new NotFoundException('Usuario no encontrado');
    const updated = await this.usersRepository.deactivate(id);
    return this.toDto(updated);
  }
}