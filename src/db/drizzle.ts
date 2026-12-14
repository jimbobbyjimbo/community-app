import { Pool } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { drizzle as serverless } from 'drizzle-orm/neon-serverless';

import { relations } from './relations';

export const db = drizzle(process.env.DATABASE_URL!);

export const dbr = drizzle(process.env.DATABASE_URL!, { relations });

const pool = new Pool({ connectionString: process.env.DATABASE_URL_POOLED! });
export const dbp = serverless({ client: pool });
