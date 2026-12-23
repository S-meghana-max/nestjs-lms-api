import { join } from 'node:path';
import { DataSource } from 'typeorm';

import { Category } from '../categories/categories-entity.js';
import { Course } from '../courses/course.entity.js';
import { User } from '../user/user.entity.js';

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error('DATABASE_URL is not set');
}

export default new DataSource({
  type: 'postgres',
  url: databaseUrl,
  entities: [User, Course, Category],
  migrations: [join(import.meta.dirname, 'migrations', '*.js')],
  synchronize: false,
  ssl: {
    rejectUnauthorized: false,
  },
});