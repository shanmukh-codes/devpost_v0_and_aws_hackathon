import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

// Connect to Aurora PostgreSQL Serverless v2 for Analytical Workloads
const connectionString = process.env.POSTGRES_URL || 'postgres://user:pass@localhost:5432/auraic';

const client = postgres(connectionString);
export const db = drizzle(client, { schema });
