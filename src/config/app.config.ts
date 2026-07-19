import { registerAs } from '@nestjs/config';
import { z } from 'zod';

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
});

export function validate<T extends Record<string, unknown>>(config: T) {
  const result = envSchema.safeParse(config);
  if (!result.success) {
    throw new Error(`Invalid environment:\n${z.prettifyError(result.error)}`);
  }
  return { ...config, ...result.data };
}

export default registerAs('app', () => ({
  port: Number(process.env['PORT'] ?? 3000),
}));
