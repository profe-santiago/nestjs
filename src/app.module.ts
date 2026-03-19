// Módulo raíz de la aplicación.
// Registra ConfigModule (variables de entorno), TypeOrmModule (conexión BD)
// y todos los módulos de dominio.

import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { databaseConfig } from './config/database.config';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    // ConfigModule.forRoot() carga el .env y hace disponible ConfigService en toda la app
    ConfigModule.forRoot({ isGlobal: true }),

    // TypeOrmModule.forRootAsync() espera a que ConfigService esté listo antes de conectar.
    // inject: [ConfigService] le indica al DI container qué instancia pasar a la factory.
    TypeOrmModule.forRootAsync({
      useFactory: databaseConfig,
      inject: [ConfigService],
    }),

    UsersModule,
  ],
})
export class AppModule {}