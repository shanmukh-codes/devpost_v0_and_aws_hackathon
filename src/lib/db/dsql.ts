import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

// Connect to Aurora DSQL for Global Active-Active Asset Registry
const connectionString = process.env.DSQL_URL || 'postgres://user:pass@localhost:5432/dsql';

const client = postgres(connectionString);
export const dsqlDb = drizzle(client, { schema });
