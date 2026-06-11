'use server';

import Papa from 'papaparse';
import { db } from '@/lib/db/postgres';
import { suppliers, products, bomEdges } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function processBomCSV(formData: FormData) {
  try {
    const file = formData.get('file') as File | null;
    if (!file) {
      return { success: false, error: 'No file provided' };
    }

    const fileContent = await file.text();
    
    // Parse the CSV
    const { data, errors } = Papa.parse(fileContent, {
      header: true,
      skipEmptyLines: true,
    });

    if (errors.length > 0) {
      console.error("CSV Parse Errors:", errors);
      return { success: false, error: 'Failed to parse CSV. Make sure it has valid headers.' };
    }

    // Expected headers: SupplierName, SupplierLocation, ComponentSKU, ComponentName, RevenueAtRisk, ParentSKU, Quantity
    // Clean tables before importing to avoid duplicates during hackathon testing
    await db.delete(bomEdges);
    await db.delete(products);
    await db.delete(suppliers);

    // 1. Identify all unique products and insert them
    const productMap = new Map<string, { name: string, risk: number }>();
    const supplierMap = new Map<string, { name: string, location: string }>();

    data.forEach((row: any) => {
      // Collect Products
      if (row.ComponentSKU) {
        productMap.set(row.ComponentSKU, {
          name: row.ComponentName || row.ComponentSKU,
          risk: row.RevenueAtRisk ? parseFloat(row.RevenueAtRisk) : 0
        });
      }
      if (row.ParentSKU && row.ParentSKU.trim() !== '') {
        // Parent is also a product. If not explicitly defined elsewhere, define it minimally.
        if (!productMap.has(row.ParentSKU)) {
          productMap.set(row.ParentSKU, { name: row.ParentSKU, risk: 0 });
        }
      }

      // Collect Suppliers
      if (row.SupplierName) {
        supplierMap.set(row.SupplierName, {
          name: row.SupplierName,
          location: row.SupplierLocation || 'Unknown'
        });
      }
    });

    // Insert Products and map SKU to DB ID
    const productDbIds = new Map<string, string>();
    for (const [sku, info] of Array.from(productMap.entries())) {
      const [inserted] = await db.insert(products).values({
        sku,
        name: info.name,
        revenueAtRisk: info.risk.toString()
      }).returning({ id: products.id });
      productDbIds.set(sku, inserted.id);
    }

    // Insert Suppliers and map Name to DB ID
    const supplierDbIds = new Map<string, string>();
    for (const [name, info] of Array.from(supplierMap.entries())) {
      const [inserted] = await db.insert(suppliers).values({
        name: info.name,
        location: info.location
      }).returning({ id: suppliers.id });
      supplierDbIds.set(name, inserted.id);
    }

    // 2. Insert Edges (Relationships)
    const edgesToInsert = [];
    for (const row of data as any[]) {
      if (!row.ComponentSKU) continue;

      const childId = productDbIds.get(row.ComponentSKU);
      const parentId = row.ParentSKU ? productDbIds.get(row.ParentSKU) : null;
      const supplierId = row.SupplierName ? supplierDbIds.get(row.SupplierName) : null;
      const qty = parseInt(row.Quantity) || 1;

      if (childId && supplierId) {
        edgesToInsert.push({
          childId,
          parentId,
          supplierId,
          quantity: qty
        });
      }
    }

    if (edgesToInsert.length > 0) {
      await db.insert(bomEdges).values(edgesToInsert);
    }

    revalidatePath('/graph');
    return { success: true };

  } catch (err: any) {
    console.error("Ingestion error:", err);
    return { success: false, error: err.message || 'Internal Server Error' };
  }
}
