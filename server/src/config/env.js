import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// Root .env is 3 levels up: server/src/config -> server/src -> server -> root
const rootEnvPath = path.resolve(__dirname, '../../../.env');

dotenv.config({ path: rootEnvPath });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(4000),
  APP_ORIGIN: z.string().url().default('http://localhost:5173'),

  PGHOST: z.string().default('127.0.0.1'),
  PGPORT: z.coerce.number().default(5432),
  PGDATABASE: z.string().min(1),
  PGUSER: z.string().min(1),
  PGPASSWORD: z.string().min(1),

  S3_ENDPOINT: z.string().url().default('http://127.0.0.1:9000'),
  S3_REGION: z.string().default('us-east-1'),
  S3_BUCKET: z.string().min(1).default('ipa-membership-private'),
  S3_FORCE_PATH_STYLE: z.string().transform(v => v === 'true').default('true'),
  S3_ACCESS_KEY: z.string().min(1),
  S3_SECRET_KEY: z.string().min(1),

  SESSION_SECRET: z.string().min(16),
  PAN_ENCRYPTION_KEY: z.string().min(16),
  PAN_HASH_KEY: z.string().min(16),

  FEE_AMOUNT_PAISE: z.coerce.number().int().positive().default(50000),
  FOREIGN_MEMBERSHIP_ENABLED: z.string().transform(v => v === 'true').default('false'),
  TERMS_VERSION: z.string().default('draft-1'),
  PRIVACY_VERSION: z.string().default('draft-1')
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues.map(i => `${i.path.join('.')}: ${i.message}`).join(', ');
  console.error(`[FATAL] Environment validation failed: ${issues}`);
  if (process.env.NODE_ENV !== 'test') {
    process.exit(1);
  }
}

export const env = parsed.success ? parsed.data : {};
