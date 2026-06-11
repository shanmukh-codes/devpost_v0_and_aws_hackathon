import { NextResponse } from 'next/server';
import { db } from '@/lib/db/postgres';
import { riskEvents, products } from '@/lib/db/schema';
import { desc, sql } from 'drizzle-orm';

export async function GET() {
  try {
    const events = await db.select()
      .from(riskEvents)
      .orderBy(desc(riskEvents.timestamp))
      .limit(10);
      
    // HACKATHON: Dynamic Total Risk Calculation
    // Sum the revenue at risk from products that are currently tracked
    const statsResult = await db.select({ totalRisk: sql`SUM(revenue_at_risk)` }).from(products);
    const totalRisk = parseFloat(statsResult[0]?.totalRisk as any || '0');

    return NextResponse.json({ 
      events,
      stats: {
        totalRevenueAtRisk: totalRisk,
        activeDisruptions: events.length
      }
    });
  } catch (error) {
    console.error('Failed to fetch events:', error);
    return NextResponse.json({ error: 'Failed to fetch events' }, { status: 500 });
  }
}
