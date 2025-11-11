import { z } from 'zod';

const schema = z.object({
  DATABASE_URL: z
    .string()
    .url()
    .default('postgresql://postgres:postgres@localhost:5432/rogue_tier'),
  JWT_SECRET: z.string().min(16).default('development-secret-key-1234'),
  COOKIE_DOMAIN: z.string().optional(),
});

type Env = z.infer<typeof schema>;

let cached: Env | null = null;

export const getEnv = (): Env => {
  if (!cached) {
    cached = schema.parse({
      DATABASE_URL: process.env.DATABASE_URL,
      JWT_SECRET: process.env.JWT_SECRET,
      COOKIE_DOMAIN: process.env.COOKIE_DOMAIN,
    });
  }
  return cached;
};
