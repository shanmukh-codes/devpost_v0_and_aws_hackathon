import { NextResponse } from 'next/server';
import { db } from '@/lib/db/postgres';
import { sql, eq } from 'drizzle-orm';
import * as schema from '@/lib/db/schema';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const eventId = body.eventId || 'EVT-TYPHOON-MAWAR';
    let supplierId = body.supplierId;
    const backupSupplierId = body.backupSupplierId || 'Vietnam Circuit Ltd';
    const shiftPercentage = parseFloat(body.shiftPercentage || '30'); // e.g., 30%

    // ---------------------------------------------------------
    // HACKATHON HELPER: Lookup by name if ID isn't provided
    // ---------------------------------------------------------
    if (!supplierId && body.supplierName) {
      const result = await db.select().from(schema.suppliers).where(eq(schema.suppliers.name, body.supplierName)).limit(1);
      if (result.length > 0) {
        supplierId = result[0].id;
      }
    }

    if (!supplierId) {
      return NextResponse.json({ error: 'Missing supplierId or supplierName' }, { status: 400 });
    }

    // ---------------------------------------------------------
    // RECURSIVE CTE: Baseline calculation
    // ---------------------------------------------------------
    const query = sql`
      WITH RECURSIVE supply_chain AS (
        SELECT parent_id, child_id, quantity, 1 as level
        FROM bom_edges
        WHERE supplier_id = ${supplierId}
        UNION ALL
        SELECT e.parent_id, e.child_id, e.quantity, sc.level + 1
        FROM bom_edges e
        INNER JOIN supply_chain sc ON e.child_id = sc.parent_id
      )
      SELECT p.id as product_id, p.name as product_name, p.revenue_at_risk
      FROM supply_chain sc
      JOIN products p ON sc.parent_id = p.id
      WHERE p.revenue_at_risk > 0
      GROUP BY p.id, p.name, p.revenue_at_risk;
    `;

    const result = await db.execute(query);

    // Baseline revenue at risk
    const baselineImpact = result.reduce((sum: number, row: any) => sum + parseFloat(row.revenue_at_risk), 0);

    // ---------------------------------------------------------
    // MITIGATION CALCULATION (Sandbox Logic)
    // ---------------------------------------------------------
    // For the MVP, if we shift X% to a backup supplier, X% of the revenue is saved.
    // However, there is a switching cost and a higher unit cost for the backup.
    
    // Calculate new risk (remaining unshifted portion)
    const mitigatedImpact = baselineImpact * (1 - (shiftPercentage / 100));
    
    // Simulate cost to execute the switch (logistics, expediting, higher unit cost)
    // Formula for demo: base cost of 100k + 8k per percentage point shifted
    const costToExecute = 100000 + (shiftPercentage * 8000);
    
    const netSavings = (baselineImpact - mitigatedImpact) - costToExecute;

    // Log the scenario to the DB (if we had the scenario table, for now we just return it)
    
    return NextResponse.json({
      message: 'Mitigation scenario calculated.',
      engine: 'Aurora PostgreSQL',
      eventId,
      supplierId,
      backupSupplierId,
      shiftPercentage,
      baselineImpact,
      mitigatedImpact,
      costToExecute,
      netSavings,
      affectedProducts: result
    }, { status: 200 });

  } catch (error: any) {
    console.error('Sandbox Simulation Error:', error);
    return NextResponse.json({ error: 'Internal Server Error', details: error.message }, { status: 500 });
  }
}
