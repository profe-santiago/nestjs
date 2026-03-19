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