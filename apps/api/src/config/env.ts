import { z } from 'zod';

export const envSchema = z.object({
  DATABASE_URL: z.url().default('postgres://bonds:bonds@localhost:5440/bonds'),
  PORT: z.coerce.number().int().positive().default(3001),
  WEB_ORIGIN: z.url().default('http://localhost:3000'),
});

export type Env = z.infer<typeof envSchema>;
