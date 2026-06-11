import { db } from './src/lib/db/postgres';
import { riskEvents, suppliers } from './src/lib/db/schema';
import { eq } from 'drizzle-orm';

async function seedEvents() {
  console.log('Fetching suppliers...');
  const allSuppliers = await db.select().from(suppliers);
  
  if (allSuppliers.length === 0) {
    console.log('No suppliers found. Please run seed.ts first.');
    process.exit(0);
  }

  const taiwanSupplier = allSuppliers.find(s => s.name === 'TaiwanSemi Corp');
  const shenzhenSupplier = allSuppliers.find(s => s.name === 'Shenzhen PCB Co');

  console.log('Inserting mock events...');
  
  await db.insert(riskEvents).values([
    {
      title: 'Typhoon Mawar Warning',
      location: 'Taiwan Strait',
      severity: 'Critical',
      supplierId: taiwanSupplier?.id || allSuppliers[0].id,
      timestamp: new Date()
    },
    {
      title: 'Port Congestion Delay',
      location: 'Shenzhen, China',
      severity: 'Medium',
      supplierId: shenzhenSupplier?.id || allSuppliers[1].id,
      timestamp: new Date(Date.now() - 1000 * 60 * 30) // 30 mins ago
    },
    {
      title: 'Component Shortage Alert',
      location: 'Global',
      severity: 'High',
      timestamp: new Date(Date.now() - 1000 * 60 * 120) // 2 hours ago
    }
  ]);

  console.log('Events seeded successfully!');
  process.exit(0);
}

seedEvents().catch(console.error);
