// Configuración de TypeORM leída desde las variables de entorno.
// forRootAsync() garantiza que ConfigService esté disponible antes de conectar.

import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { User } from '../users/user.entity';

export const databaseConfig = (configService: ConfigService): TypeOrmModuleOptions => ({
  type: 'postgres',
  host:     configService.getOrThrow<string>('DB_HOST'),
  port:     parseInt(configService.getOrThrow<string>('DB_PORT'), 10),
  username: configService.getOrThrow<string>('DB_USER'),
  password: configService.getOrThrow<string>('DB_PASSWORD'),
  database: configService.getOrThrow<string>('DB_NAME'),
  entities: [User],
  synchronize: false,   // ← NUNCA true en producción; usamos migraciones explícitas
  migrations: ['dist/migrations/*.js'],
});