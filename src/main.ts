// Punto de entrada de la aplicación.
// Configura ValidationPipe global, prefijo de versión y Swagger.

import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // CORS (solo desarrollo)
  app.enableCors();

  // ValidationPipe global: activa class-validator en todos los DTOs automáticamente
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,      // elimina propiedades no declaradas en el DTO
      forbidNonWhitelisted: true,
      transform: true,      // convierte tipos primitivos (string → number en @Param)
    }),
  );

  // Prefijo global de versión
  app.setGlobalPrefix('api/v1');

  // Swagger — fuera del prefijo versionado, en /api/docs
  const configService = app.get(ConfigService);
  const swaggerConfig = new DocumentBuilder()
    .setTitle(configService.getOrThrow('APP_NAME'))
    .setDescription(configService.getOrThrow('APP_DESCRIPTION'))
    .setVersion(configService.getOrThrow('APP_VERSION'))
    .addBearerAuth()   // activa el campo de token JWT en Swagger UI
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  const port = configService.get<number>('PORT') ?? 3000;
  await app.listen(port);

  console.log(`🚀 Servidor corriendo en http://localhost:${port}`);
  console.log(`📄 Swagger UI en http://localhost:${port}/api/docs`);
}

bootstrap();