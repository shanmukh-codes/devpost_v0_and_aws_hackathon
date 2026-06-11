import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';
import { eq } from 'drizzle-orm';
import * as dotenv from 'dotenv';

// Load environment variables from .env.local
dotenv.config({ path: '.env.local' });

const connectionString = process.env.POSTGRES_URL || 'postgresql://postgres:password@localhost:5432/auraic_sentinel';
const client = postgres(connectionString);
const db = drizzle(client, { schema });

async function seed() {
  console.log('🌱 Seeding Northstar Electronics dataset...');

  try {
    // 1. Create the Tenant (Northstar Electronics)
    const [tenant] = await db.insert(schema.corporateTenants).values({
      companyName: 'Northstar Electronics',
      industry: 'Electronics Manufacturing',
      annualRevenue: '380000000.00',
    }).returning();
    console.log(`✓ Created Tenant: ${tenant.companyName}`);

    // 2. Create Suppliers
    const [supplierA, supplierB, supplierC, supplierD, supplierE] = await db.insert(schema.suppliers).values([
      { name: 'TaiwanSemi Corp', location: 'Kaohsiung, Taiwan', riskScore: 80 },
      { name: 'Shenzhen PCB Co', location: 'Shenzhen, China', riskScore: 60 },
      { name: 'Vietnam Circuit Ltd', location: 'Ho Chi Minh City, Vietnam', riskScore: 30 },
      { name: 'Malaysia Sensors', location: 'Penang, Malaysia', riskScore: 40 },
      { name: 'Japan Battery Materials', location: 'Osaka, Japan', riskScore: 20 },
    ]).returning();
    console.log('✓ Created Suppliers');

    // 3. Create Products (and components)
    // We treat components as 'products' in this adjacency list schema, but they will be children
    const [
      finalProduct,
      logicBoard,
      microprocessor,
      pcbAssembly,
      sensors,
      batteryCell
    ] = await db.insert(schema.products).values([
      { sku: 'PRD-SHH-01', name: 'Smart Home Hub', revenueAtRisk: '4200000.00' },
      { sku: 'COMP-LB-01', name: 'Main Logic Board', revenueAtRisk: '0.00' },
      { sku: 'RAW-MP-01', name: 'Microprocessor Unit', revenueAtRisk: '0.00' },
      { sku: 'RAW-PCB-01', name: 'PCB Base', revenueAtRisk: '0.00' },
      { sku: 'RAW-SEN-01', name: 'MEMS Sensor Array', revenueAtRisk: '0.00' },
      { sku: 'RAW-BAT-01', name: 'Lithium Cell', revenueAtRisk: '0.00' },
    ]).returning();
    console.log('✓ Created Products & Components');

    // 4. Create the Bill of Materials (BOM) Edges
    await db.insert(schema.bomEdges).values([
      // Smart Home Hub depends on Logic Board, Sensors, and Battery
      { parentId: finalProduct.id, childId: logicBoard.id, supplierId: null, quantity: 1 },
      { parentId: finalProduct.id, childId: sensors.id, supplierId: supplierD.id, quantity: 4 },
      { parentId: finalProduct.id, childId: batteryCell.id, supplierId: supplierE.id, quantity: 2 },
      
      // Logic Board depends on Microprocessor and PCB Base
      { parentId: logicBoard.id, childId: microprocessor.id, supplierId: supplierA.id, quantity: 1 },
      { parentId: logicBoard.id, childId: pcbAssembly.id, supplierId: supplierB.id, quantity: 1 },
      // Backup supplier for PCB
      { parentId: logicBoard.id, childId: pcbAssembly.id, supplierId: supplierC.id, quantity: 1 },
    ]);
    console.log('✓ Created BOM Dependency Graph');

    console.log('✨ Seeding complete!');
  } catch (error) {
    console.error('❌ Seeding failed:', error);
  } finally {
    await client.end();
  }
}

seed();
