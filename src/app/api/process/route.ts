import { NextResponse } from 'next/server';
import { db } from '@/lib/db/postgres';
import { sql, eq } from 'drizzle-orm';
import * as schema from '@/lib/db/schema';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const eventId = body.eventId || 'EVT-TYPHOON-MAWAR';
    let supplierId = body.supplierId;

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
    // HACKATHON ARCHITECTURE: THE RECURSIVE CTE
    // ---------------------------------------------------------
    // This traverses the Bill of Materials upward from the disrupted 
    // component to find every affected parent assembly and product.
    const query = sql`
      WITH RECURSIVE supply_chain AS (
        -- Anchor: Find the direct assemblies provided by the disrupted supplier
        SELECT 
          parent_id, 
          child_id, 
          quantity,
          1 as level
        FROM bom_edges
        WHERE supplier_id = ${supplierId}

        UNION ALL

        -- Recursive step: Find all parent assemblies that depend on the affected components
        SELECT 
          e.parent_id, 
          e.child_id, 
          e.quantity,
          sc.level + 1
        FROM bom_edges e
        INNER JOIN supply_chain sc ON e.child_id = sc.parent_id
      )
      -- Join with the products table to sum the revenue of the affected top-level products
      SELECT 
        p.id as product_id,
        p.name as product_name,
        p.revenue_at_risk
      FROM supply_chain sc
      JOIN products p ON sc.parent_id = p.id
      WHERE p.revenue_at_risk > 0
      GROUP BY p.id, p.name, p.revenue_at_risk;
    `;

    const result = await db.execute(query);

    // Calculate total revenue at risk by summing the unique affected top-level products
    const calculatedImpactTotal = result.reduce((sum: number, row: any) => sum + parseFloat(row.revenue_at_risk), 0);

    // ---------------------------------------------------------
    // HACKATHON FEATURE: SYNCHRONIZE GRAPH WITH DASHBOARD
    // ---------------------------------------------------------
    let eventTitle = 'Disruption Simulated';
    if (eventId === 'EVT-TYPHOON-MAWAR') eventTitle = 'Typhoon Mawar Warning';
    if (eventId === 'EVT-EQ-TAIWAN') eventTitle = 'Magnitude 7.2 Earthquake';

    await db.insert(schema.riskEvents).values({
      title: eventTitle,
      location: body.supplierName || 'Global',
      severity: calculatedImpactTotal > 5000000 ? 'Critical' : 'High',
      supplierId: supplierId,
    });

    return NextResponse.json({
      message: 'Recursive CTE calculation complete.',
      engine: 'Aurora PostgreSQL (via Local Simulation)',
      eventId,
      supplierId,
      calculatedImpactTotal,
      affectedProducts: result
    }, { status: 200 });

  } catch (error: any) {
    console.error('PostgreSQL Processing Error:', error);
    return NextResponse.json({ error: 'Internal Server Error', details: error.message }, { status: 500 });
  }
}
