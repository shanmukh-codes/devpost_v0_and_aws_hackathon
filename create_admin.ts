import { db } from './src/lib/db/postgres';
import { users } from './src/lib/db/schema';
import bcrypt from 'bcryptjs';

async function createAdmin() {
  const email = 'admin@auraic.com';
  const password = 'password';
  const name = 'Admin User';

  const passwordHash = await bcrypt.hash(password, 10);

  await db.insert(users).values({
    email,
    name,
    passwordHash
  });

  console.log('Admin user created successfully! email:', email, 'password:', password);
  process.exit(0);
}

createAdmin().catch(console.error);
