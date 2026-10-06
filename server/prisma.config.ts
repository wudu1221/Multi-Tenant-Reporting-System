// server/prisma.config.ts
import { defineConfig } from '@prisma/config';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables explicitly from .env file
dotenv.config({ path: path.resolve(__dirname, '.env') });

export default defineConfig({
  migrations: {
    seed: 'node ./prisma/seed.js',
  },
  datasource: {
    url: process.env.DATABASE_URL || '',
  },
});