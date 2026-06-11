import { NextResponse } from 'next/server';
import { db } from '@/lib/db/postgres';
import { products, suppliers, bomEdges } from '@/lib/db/schema';
// No reactflow imports allowed in API route

export async function GET() {
  try {
    // 1. Fetch all graph data
    const allProducts = await db.select().from(products);
    const allSuppliers = await db.select().from(suppliers);
    const allEdges = await db.select().from(bomEdges);

    const nodes: any[] = [];
    const edges: any[] = [];

    // Calculate node depths for layout
    const depthMap = new Map<string, number>();
    
    // Suppliers are depth 0
    allSuppliers.forEach(s => depthMap.set(`sup_${s.id}`, 0));

    // Find root products (no parent)
    const childIds = new Set(allEdges.filter(e => e.parentId).map(e => e.childId));
    allProducts.forEach(p => {
      if (!childIds.has(p.id)) {
        depthMap.set(`prod_${p.id}`, 3); // Roots are far right
      }
    });

    // Simple depth calculation for products
    // For a hackathon, a basic left-to-right approximation
    allProducts.forEach(p => {
      if (!depthMap.has(`prod_${p.id}`)) {
        // If it's connected to a supplier, depth 1
        const hasSupplier = allEdges.some(e => e.childId === p.id && e.supplierId);
        if (hasSupplier) depthMap.set(`prod_${p.id}`, 1);
        else depthMap.set(`prod_${p.id}`, 2);
      }
    });

    const levelCounts = new Map<number, number>();

    // 2. Generate Supplier Nodes
    allSuppliers.forEach(supplier => {
      const depth = 0;
      const count = levelCounts.get(depth) || 0;
      levelCounts.set(depth, count + 1);

      nodes.push({
        id: `sup_${supplier.id}`,
        position: { x: 50, y: 50 + count * 150 },
        sourcePosition: 'right',
        targetPosition: 'left',
        data: { label: `${supplier.name} (${supplier.location})` },
        className: 'shadow-md w-[220px]',
        style: { background: 'hsl(var(--card))', color: 'hsl(var(--foreground))', border: '1px solid hsl(var(--border))', borderRadius: '8px', padding: '16px' }
      });
    });

    // 3. Generate Product Nodes
    allProducts.forEach(product => {
      const depth = depthMap.get(`prod_${product.id}`) || 1;
      const count = levelCounts.get(depth) || 0;
      levelCounts.set(depth, count + 1);

      const isRoot = depth === 3;
      const risk = parseFloat(product.revenueAtRisk || '0');
      const riskLabel = risk > 0 ? `\n($${(risk / 1000000).toFixed(1)}M Risk)` : '';

      nodes.push({
        id: `prod_${product.id}`,
        position: { x: 50 + depth * 300, y: 50 + count * 150 },
        sourcePosition: 'right',
        targetPosition: 'left',
        data: { label: `${product.name} ${isRoot ? riskLabel : ''}` },
        className: isRoot ? 'shadow-lg w-[250px]' : 'shadow-md w-[180px]',
        style: isRoot 
          ? { background: 'hsl(var(--card))', color: 'hsl(var(--foreground))', border: '2px solid hsl(var(--primary))', borderRadius: '8px', padding: '20px', fontWeight: 'bold' }
          : { background: 'hsl(var(--secondary))', color: 'hsl(var(--secondary-foreground))', border: '1px solid hsl(var(--border))', borderRadius: '8px', padding: '10px' }
      });
    });

    // 4. Generate Edges
    allEdges.forEach(edge => {
      // Edge from supplier to product
      if (edge.supplierId) {
        edges.push({
          id: `e_sup_${edge.id}`,
          source: `sup_${edge.supplierId}`,
          target: `prod_${edge.childId}`,
          animated: true,
          style: { stroke: '#64748b' },
          markerEnd: { type: 'arrowclosed', color: '#64748b' }
        });
      }

      // Edge from child product to parent product
      if (edge.parentId) {
        edges.push({
          id: `e_prod_${edge.id}`,
          source: `prod_${edge.childId}`,
          target: `prod_${edge.parentId}`,
          style: { stroke: '#3b82f6' },
          markerEnd: { type: 'arrowclosed', color: '#3b82f6' }
        });
      }
    });

    return NextResponse.json({ nodes, edges });
  } catch (error: any) {
    console.error("API Graph Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
