# Scaffolding: NestJS + TypeORM + JWT + PostgreSQL
### Arquitectura Multicapa · DSD-2303

> **¿Cuándo usar este enfoque?**  
> Proyectos Node.js donde se necesita una arquitectura sólida desde el inicio. NestJS impone estructura por diseño: módulos, inyección de dependencias y decoradores. Es el framework más cercano a Spring Boot en el ecosistema JavaScript/TypeScript.

---

## Diferencia clave vs. Express y FastAPI

| | NestJS + TypeORM | Express + Prisma | FastAPI |
|---|---|---|---|
| Lenguaje | TypeScript | TypeScript / Node.js | Python |
| Estructura | Impuesta por el framework | Manual | Manual |
| ORM | TypeORM (decoradores) | Prisma (schema declarativo) | SQLAlchemy |
| Migraciones | `typeorm migration:generate` | `prisma migrate dev` | `alembic upgrade head` |
| Validación | `class-validator` + DTOs | Zod | Pydantic |
| Documentación | `@nestjs/swagger` (decoradores) | swagger-jsdoc (comentarios JSDoc) | Swagger integrado |
| DI Container | Nativo (`@Injectable`) | Manual | Depends() |
| Servidor dev | `nest start --watch` | `tsx watch` | `uvicorn --reload` |

---

## Stack

**Dependencias de producción:**

| Librería | Versión | Propósito |
|---|---|---|
| `@nestjs/common` | 11.x | Decoradores, pipes, guards, interceptors |
| `@nestjs/core` | 11.x | Motor del framework, DI container |
| `@nestjs/platform-express` | 11.x | Adaptador HTTP (Express bajo el capó) |
| `@nestjs/config` | 3.x | Variables de entorno tipadas vía `ConfigService` |
| `@nestjs/typeorm` | 11.x | Integración TypeORM ↔ NestJS |
| `typeorm` | 0.3.x | ORM: entidades, migraciones, DataSource |
| `pg` | 8.x | Driver PostgreSQL para Node |
| `@nestjs/jwt` | 10.x | Generación y validación de JWT |
| `@nestjs/passport` | 10.x | Integración Passport.js con NestJS |
| `passport` | 0.7.x | Framework de autenticación (base) |
| `passport-jwt` | 4.x | Estrategia JWT para Passport |
| `bcryptjs` | 2.x | Hash de contraseñas |
| `class-validator` | 0.14.x | Validación de DTOs con decoradores |
| `class-transformer` | 0.5.x | Transformación objetos planos ↔ clases |
| `reflect-metadata` | 0.2.x | Requerido por decoradores TypeScript / TypeORM |
| `rxjs` | 7.x | Reactividad — requerido internamente por NestJS |
| `@nestjs/swagger` | 11.x | Swagger UI + OpenAPI automático desde decoradores |

**Dependencias de desarrollo:**

| Librería | Propósito |
|---|---|
| `@nestjs/cli` | CLI para generar módulos, controladores, servicios |
| `@types/passport-jwt` | Tipos TypeScript para passport-jwt |
| `@types/bcryptjs` | Tipos TypeScript para bcryptjs |
| `@types/node` | Tipos TypeScript para Node.js |
| `ts-node` | Ejecución TypeScript sin compilar (migraciones CLI) |
| `typescript` | 5.x — compilador TypeScript |

---

## Estructura de Carpetas

```
mi_proyecto/
├── src/
│   ├── main.ts                       ← Punto de entrada: levanta la app, configura Swagger y pipes
│   ├── app.module.ts                 ← Módulo raíz: registra ConfigModule, TypeOrmModule y módulos de dominio
│   │
│   ├── config/
│   │   └── database.config.ts        ← Configuración de TypeORM leída desde ConfigService   ⚠️ crear manualmente
│   │
│   └── users/
│       ├── users.module.ts           ← Módulo del dominio: registra controlador, servicio, repositorio
│       ├── users.controller.ts       ← Endpoints HTTP, recibe y responde requests            ⚠️ crear manualmente
│       ├── users.service.ts          ← Lógica de negocio                                     ⚠️ crear manualmente
│       ├── users.repository.ts       ← Acceso a datos, abstrae TypeORM                       ⚠️ crear manualmente
│       ├── user.entity.ts            ← Esquema de BD con decoradores TypeORM                 ⚠️ crear manualmente
│       └── dto/
│           ├── create-user.dto.ts    ← Validación de entradas con class-validator            ⚠️ crear manualmente
│           └── user-response.dto.ts  ← Forma de la respuesta expuesta al cliente             ⚠️ crear manualmente
│
├── data-source.ts                    ← DataSource para el CLI de migraciones TypeORM         ⚠️ crear manualmente
├── .env
├── .env.example
├── .gitignore
├── tsconfig.json                     ← Generado por NestJS CLI (con emitDecoratorMetadata)
├── package.json
└── README.md
```

---

## Arquitectura Multicapa

| Capa | Archivo | Responsabilidad |
|------|---------|-----------------|
| Controller | `users.controller.ts` | Endpoints HTTP, recibe y responde requests |
| DTO | `dto/create-user.dto.ts`, `dto/user-response.dto.ts` | Valida entradas y define forma de salidas |
| Servicio | `users.service.ts` | Lógica de negocio |
| Repositorio | `users.repository.ts` | Acceso a datos, abstrae TypeORM |
| Entidad | `user.entity.ts` | Esquema de BD (TypeORM) |

> **¿Por qué `users.repository.ts` si TypeORM ya tiene repositorios?**  
> NestJS con TypeORM expone `Repository<Entity>` directamente en el servicio. Agregar una capa de repositorio propia mantiene la coherencia con Django, FastAPI y Express: el servicio nunca toca el ORM directamente.

---

## Paso a Paso

### 1. Instalar el CLI y crear el proyecto

```bash
npm install -g @nestjs/cli

nest new mi_proyecto
# Seleccionar: npm

cd mi_proyecto
```

> El CLI genera `tsconfig.json` con `emitDecoratorMetadata: true` y `experimentalDecorators: true` — ambos requeridos por TypeORM y NestJS. No modificar estos valores.

### 2. Instalar dependencias

```bash
# Producción
npm install @nestjs/config \
            @nestjs/typeorm typeorm pg \
            @nestjs/jwt @nestjs/passport passport passport-jwt \
            bcryptjs \
            class-validator class-transformer \
            @nestjs/swagger

# Desarrollo
npm install -D @types/passport-jwt @types/bcryptjs @types/node ts-node
```

### 3. Scaffolding de carpetas y archivos

```bash
# Módulo users (genera users.module.ts, users.controller.ts, users.service.ts)
nest generate module users
nest generate controller users --no-spec
nest generate service users --no-spec

# Archivos adicionales
mkdir src/users/dto
mkdir src/config

touch src/users/users.repository.ts
touch src/users/user.entity.ts
touch src/users/dto/create-user.dto.ts
touch src/users/dto/user-response.dto.ts
touch src/config/database.config.ts
touch data-source.ts

touch .env .env.example .gitignore
```

> `nest generate` registra automáticamente el módulo, controlador y servicio en los archivos correspondientes. `--no-spec` omite los archivos de prueba.

---

## Archivos de Configuración

### `.env`
```ini
SECRET_KEY=MySecretKeyForNestJSApp
JWT_EXPIRES_IN=30m
DB_NAME=nestjs_db
DB_USER=testuser
DB_PASSWORD=testuser
DB_HOST=localhost
DB_PORT=5432
APP_NAME=My NestJS App
APP_DESCRIPTION=A simple NestJS app
APP_VERSION=1.0.0
PORT=3000
```

> ⚠️ La contraseña **no debe contener caracteres especiales** (acentos, ñ, símbolos). Usa solo letras, números, guiones y guiones bajos. PostgreSQL y el driver `pg` pueden fallar al conectarse si la contraseña contiene caracteres fuera del rango ASCII.

### `.env.example`
```ini
SECRET_KEY=
JWT_EXPIRES_IN=
DB_NAME=
DB_USER=
DB_PASSWORD=
DB_HOST=
DB_PORT=
APP_NAME=
APP_DESCRIPTION=
APP_VERSION=
PORT=
```

### `.gitignore`
```
node_modules/
dist/
.env
.DS_Store
```

### `src/app.module.ts`

```typescript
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
```

### `src/config/database.config.ts`

```typescript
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
```

> **`getOrThrow`** lanza un error claro si la variable no existe en el `.env`, equivalente al comportamiento de `pydantic-settings` en FastAPI y Zod en Express.

### `src/main.ts`

```typescript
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
```

> **¿Por qué `setGlobalPrefix('api/v1')` y Swagger en `/api/docs`?**  
> Igual que en Express y Django: la documentación describe *toda* la API, no solo una versión. Mantenerla en `/api/docs` evita duplicar rutas de documentación cuando se agregue `v2`.

### `data-source.ts`

```typescript
// DataSource para el CLI de migraciones de TypeORM.
// Este archivo es usado SOLO por la herramienta de línea de comandos,
// no por la app en runtime (que usa TypeOrmModule.forRootAsync en app.module.ts).

import 'dotenv/config';
import { DataSource } from 'typeorm';
import { User } from './src/users/user.entity';

export default new DataSource({
  type: 'postgres',
  host:     process.env.DB_HOST,
  port:     parseInt(process.env.DB_PORT ?? '5432', 10),
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  entities: [User],
  migrations: ['src/migrations/*.ts'],
});
```

### `package.json` — agregar scripts de migración

```json
{
  "scripts": {
    "typeorm": "ts-node -r tsconfig-paths/register ./node_modules/typeorm/cli.js --dataSource data-source.ts",
    "migration:generate": "npm run typeorm -- migration:generate src/migrations/$npm_config_name",
    "migration:run":      "npm run typeorm -- migration:run",
    "migration:revert":   "npm run typeorm -- migration:revert"
  }
}
```

> Uso: `npm run migration:generate --name=create_users_table`

---

## Esqueleto de Capas — Arquitectura Multicapa

### `src/users/user.entity.ts`
```typescript
// Entidad TypeORM: define el esquema de la tabla 'users' en PostgreSQL.
// Los decoradores son leídos en runtime gracias a reflect-metadata.

import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
} from 'typeorm';

@Entity({ name: 'users' })
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  name: string;

  @Column({ length: 255, unique: true })
  email: string;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;
}
```

### `src/users/dto/create-user.dto.ts`
```typescript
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
```

### `src/users/dto/user-response.dto.ts`
```typescript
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
```

### `src/users/users.repository.ts`
```typescript
// Repositorio: única capa que accede a TypeORM directamente.
// El servicio nunca importa Repository<User> — solo llama métodos de esta clase.

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UsersRepository {
  constructor(
    @InjectRepository(User)
    private readonly repo: Repository<User>,
  ) {}

  findAll(): Promise<User[]> {
    return this.repo.find({ order: { createdAt: 'DESC' } });
  }

  findById(id: number): Promise<User | null> {
    return this.repo.findOneBy({ id });
  }

  findByEmail(email: string): Promise<User | null> {
    return this.repo.findOneBy({ email });
  }

  create(dto: CreateUserDto): Promise<User> {
    const user = this.repo.create(dto);
    return this.repo.save(user);
  }

  async deactivate(id: number): Promise<User> {
    await this.repo.update(id, { isActive: false });
    return this.repo.findOneByOrFail({ id });
  }
}
```

### `src/users/users.service.ts`
```typescript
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
```

### `src/users/users.controller.ts`
```typescript
// Controller: endpoints HTTP del dominio User.
// Solo recibe requests y delega al servicio — sin lógica de negocio aquí.
// Los decoradores @ApiTags, @ApiBearerAuth y @ApiResponse alimentan Swagger automáticamente.

import {
  Controller, Get, Post, Body, Param, ParseIntPipe, HttpCode, HttpStatus,
} from '@nestjs/common';
import {
  ApiTags, ApiBearerAuth, ApiOperation, ApiResponse,
} from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UserResponseDto } from './dto/user-response.dto';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ApiOperation({ summary: 'Listar todos los usuarios' })
  @ApiResponse({ status: 200, type: [UserResponseDto] })
  getAll(): Promise<UserResponseDto[]> {
    return this.usersService.getAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener usuario por ID' })
  @ApiResponse({ status: 200, type: UserResponseDto })
  @ApiResponse({ status: 404, description: 'Usuario no encontrado' })
  getById(@Param('id', ParseIntPipe) id: number): Promise<UserResponseDto> {
    return this.usersService.getById(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Crear un nuevo usuario' })
  @ApiResponse({ status: 201, type: UserResponseDto })
  @ApiResponse({ status: 400, description: 'Email ya registrado o datos inválidos' })
  create(@Body() dto: CreateUserDto): Promise<UserResponseDto> {
    return this.usersService.create(dto);
  }

  @Post(':id/deactivate')
  @ApiOperation({ summary: 'Desactivar un usuario' })
  @ApiResponse({ status: 200, type: UserResponseDto })
  @ApiResponse({ status: 404, description: 'Usuario no encontrado' })
  deactivate(@Param('id', ParseIntPipe) id: number): Promise<UserResponseDto> {
    return this.usersService.deactivate(id);
  }
}
```

### `src/users/users.module.ts`
```typescript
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
```

---

## Configurar y ejecutar migraciones

```bash
# Asegurarse de que la BD exista antes de migrar
# En psql:
# CREATE DATABASE nestjs_db;

# Generar la primera migración (lee las entidades y genera el SQL)
npm run migration:generate --name=create_users_table

# Aplicar la migración
npm run migration:run
```

> ⚠️ Las migraciones se generan en `src/migrations/` como TypeScript. El CLI las compila a `dist/migrations/` antes de ejecutarlas — asegúrate de tener `ts-node` instalado como devDependency.

---

## Verificación Final

```bash
npm run start:dev
```

- `http://localhost:3000/api/v1/users` → `401 Unauthorized` ✅
- `http://localhost:3000/api/docs` → Swagger UI carga correctamente ✅

---

## Endpoints disponibles tras el scaffolding

| Método | URL | Acción | Auth |
|--------|-----|--------|------|
| GET | `/api/v1/users` | Listar usuarios | JWT |
| POST | `/api/v1/users` | Crear usuario | JWT |
| GET | `/api/v1/users/:id` | Ver usuario | JWT |
| POST | `/api/v1/users/:id/deactivate` | Desactivar usuario | JWT |
| GET | `/api/docs` | Swagger UI interactivo | No |

> Cuando el proyecto crezca y necesite una `v2`, basta con cambiar `app.setGlobalPrefix('api/v2')` en un nuevo punto de entrada, o usar el sistema de versionado nativo de NestJS con `app.enableVersioning()`.

---

## Errores frecuentes y soluciones

| Error | Causa | Solución |
|-------|-------|----------|
| `ConfigService: "DB_HOST" not found` al arrancar | Variable faltante en `.env` | Verificar que todas las variables del `.env.example` estén en `.env` |
| `connect ECONNREFUSED` | BD no creada o PostgreSQL no corre | Crear la BD con `CREATE DATABASE nestjs_db;` e iniciar PostgreSQL |
| `Cannot find module 'reflect-metadata'` | `reflect-metadata` no importado | Verificar que `main.ts` importa `reflect-metadata` (el CLI lo hace automáticamente) |
| `Entity metadata for User#... was not found` | Entidad no registrada en `TypeOrmModule.forFeature` | Agregar `User` al array en `users.module.ts` |
| `ValidationPipe` no valida | `class-transformer` no instalado | Ejecutar `npm install class-transformer` |
| `No migrations to execute` | Migración no generada o no compilada | Ejecutar `npm run migration:generate` y luego `migration:run` |
| `ERROR: permiso denegado al esquema public` | Usuario de BD sin permisos | Ejecutar `GRANT ALL ON SCHEMA public TO <usuario>;` como superusuario |
| `Nest can't resolve dependencies of UsersService` | `UsersRepository` no declarado como provider | Agregarlo al array `providers` de `users.module.ts` |

---

*DSD-2303 · Desarrollo de Servicios Web · Instituto Tecnológico de Oaxaca*
