import { PrismaClient } from '@prisma/client';
import { getEnv } from './env.js';

const env = getEnv();
if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = env.DATABASE_URL;
}

export const prisma = new PrismaClient();
