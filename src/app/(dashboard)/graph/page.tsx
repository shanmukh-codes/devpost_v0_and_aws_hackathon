'use client';

import React, { useState, useCallback } from 'react';
import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  MarkerType,
  Position,
  BackgroundVariant
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Activity } from 'lucide-react';

const initialNodes = [
  { id: 'supplier-a', position: { x: 50, y: 50 }, sourcePosition: Position.Right, targetPosition: Position.Left, data: { label: 'TaiwanSemi Corp (Supplier)' }, style: { background: 'hsl(var(--card))', color: 'hsl(var(--foreground))', border: '1px solid hsl(var(--border))', borderRadius: '8px', padding: '16px' } },
  { id: 'supplier-b', position: { x: 50, y: 200 }, sourcePosition: Position.Right, targetPosition: Position.Left, data: { label: 'Shenzhen PCB Co (Supplier)' }, style: { background: 'hsl(var(--card))', color: 'hsl(var(--foreground))', border: '1px solid hsl(var(--border))', borderRadius: '8px', padding: '16px' } },
  { id: 'comp-micro', position: { x: 350, y: 50 }, sourcePosition: Position.Right, targetPosition: Position.Left, data: { label: 'Microprocessor Unit' }, style: { background: 'hsl(var(--secondary))', color: 'hsl(var(--secondary-foreground))', border: '1px solid hsl(var(--border))', borderRadius: '8px', padding: '10px' } },
  { id: 'comp-pcb', position: { x: 350, y: 200 }, sourcePosition: Position.Right, targetPosition: Position.Left, data: { label: 'PCB Base' }, style: { background: 'hsl(var(--secondary))', color: 'hsl(var(--secondary-foreground))', border: '1px solid hsl(var(--border))', borderRadius: '8px', padding: '10px' } },
  { id: 'comp-logic', position: { x: 650, y: 125 }, sourcePosition: Position.Right, targetPosition: Position.Left, data: { label: 'Main Logic Board' }, style: { background: 'hsl(var(--secondary))', color: 'hsl(var(--secondary-foreground))', border: '1px solid hsl(var(--border))', borderRadius: '8px', padding: '10px' } },
  { id: 'prod-hub', position: { x: 950, y: 125 }, sourcePosition: Position.Right, targetPosition: Position.Left, data: { label: 'Smart Home Hub ($4.2M Risk)' }, style: { background: 'hsl(var(--card))', color: 'hsl(var(--foreground))', border: '2px solid hsl(var(--primary))', borderRadius: '8px', padding: '20px', fontWeight: 'bold' } },
];

const initialEdges = [
  { id: 'e1', source: 'supplier-a', target: 'comp-micro', animated: true, style: { stroke: '#64748b' }, markerEnd: { type: MarkerType.ArrowClosed, color: '#64748b' } },
  { id: 'e2', source: 'supplier-b', target: 'comp-pcb', animated: true, style: { stroke: '#64748b' }, markerEnd: { type: MarkerType.ArrowClosed, color: '#64748b' } },
  { id: 'e3', source: 'comp-micro', target: 'comp-logic', style: { stroke: '#3b82f6' }, markerEnd: { type: MarkerType.ArrowClosed, color: '#3b82f6' } },
  { id: 'e4', source: 'comp-pcb', target: 'comp-logic', style: { stroke: '#3b82f6' }, markerEnd: { type: MarkerType.ArrowClosed, color: '#3b82f6' } },
  { id: 'e5', source: 'comp-logic', target: 'prod-hub', style: { strokeWidth: 2, stroke: '#10b981' }, markerEnd: { type: MarkerType.ArrowClosed, color: '#10b981' } },
];

export default function GraphBuilderPage() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [isSimulating, setIsSimulating] = useState(false);
  const [fetchedNodes, setFetchedNodes] = useState<any[]>(initialNodes);
  const [fetchedEdges, setFetchedEdges] = useState<any[]>(initialEdges);
  
  // Interactive Sandbox State
  const [simulationData, setSimulationData] = useState<{
    supplierName?: string;
    revenueAtRisk?: string;
    aiSummary?: string;
    isCalculating?: boolean;
    isGeneratingAI?: boolean;
  } | null>(null);

  React.useEffect(() => {
    fetch('/api/graph')
      .then(res => res.json())
      .then(data => {
        if (data.nodes && data.nodes.length > 0) {
          setNodes(data.nodes);
          setEdges(data.edges);
          setFetchedNodes(data.nodes);
          setFetchedEdges(data.edges);
        }
      })
      .catch(console.error);
  }, [setNodes, setEdges]);

  const handleNodeClick = async (_: React.MouseEvent, node: any) => {
    if (!node.id.startsWith('sup_')) return;

    setIsSimulating(true);
    setSimulationData({
      supplierName: node.data.label.split(' (')[0],
      isCalculating: true,
      isGeneratingAI: true
    });
    
    // 1. DYNAMIC BLAST RADIUS (Frontend Trace)
    const blastNodes = new Set<string>();
    const blastEdges = new Set<string>();
    
    blastNodes.add(node.id);

    let currentNodes = [node.id];
    while(currentNodes.length > 0) {
      const nextNodes: string[] = [];
      fetchedEdges.forEach(e => {
        if (currentNodes.includes(e.source)) {
          blastEdges.add(e.id);
          blastNodes.add(e.target);
          nextNodes.push(e.target);
        }
      });
      currentNodes = nextNodes;
    }

    setNodes((nds) =>
      fetchedNodes.map((n) => {
        if (blastNodes.has(n.id)) {
          return { ...n, className: `${n.className || ''} bg-destructive/10 border-destructive text-destructive` };
        }
        return { ...n, style: { ...n.style, opacity: 0.3 } };
      })
    );

    setEdges((eds) =>
      fetchedEdges.map((edge) => {
        if (blastEdges.has(edge.id)) {
          return {
            ...edge,
            animated: true,
            style: { strokeWidth: 3, stroke: '#ef4444' },
            markerEnd: { type: MarkerType.ArrowClosed, color: '#ef4444' }
          };
        }
        return { ...edge, style: { ...edge.style, opacity: 0.1 } };
      })
    );

    // 2. BACKEND INTEGRATION (Aurora DSQL / Postgres CTE)
    try {
      const supplierId = node.id.replace('sup_', '');
      const processRes = await fetch('/api/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventId: 'EVT-TYPHOON-MAWAR', supplierId })
      });
      const processData = await processRes.json();
      
      const revAtRiskFormatted = (processData.calculatedImpactTotal / 1000000).toFixed(1);
      
      setSimulationData(prev => prev ? { ...prev, revenueAtRisk: revAtRiskFormatted, isCalculating: false } : null);

      // 3. AMAZON BEDROCK AI GENERATION
      const bedrockRes = await fetch('/api/bedrock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          eventTitle: 'Typhoon Mawar', 
          financialImpact: revAtRiskFormatted,
          supplierName: node.data.label.split(' (')[0]
        })
      });
      const bedrockData = await bedrockRes.json();

      setSimulationData(prev => prev ? { ...prev, aiSummary: bedrockData.summary, isGeneratingAI: false } : null);

    } catch (err) {
      console.error(err);
      setSimulationData(prev => prev ? { ...prev, isCalculating: false, isGeneratingAI: false } : null);
    }
  };

  const resetGraph = () => {
    setIsSimulating(false);
    setSimulationData(null);
    setNodes(fetchedNodes);
    setEdges(fetchedEdges);
  };

  return (
    <div className="h-[calc(100vh-4rem)] bg-background text-foreground flex flex-col font-sans relative overflow-hidden">
      <div className="p-8 border-b border-border flex justify-between items-center bg-card z-10">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Interactive Supply Chain Sandbox</h1>
          <p className="text-muted-foreground mt-1">Click on any Supplier node to simulate a localized disaster and trace the blast radius.</p>
        </div>
        <div className="flex space-x-4">
          <button 
            onClick={resetGraph}
            className="px-4 py-2 rounded-md border border-border text-foreground hover:bg-secondary transition-colors"
          >
            Reset Simulation
          </button>
        </div>
      </div>
      
      <div className="bg-background relative flex-grow">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={handleNodeClick}
          fitView
        >
          <Controls className="bg-card border-border fill-foreground" />
          <MiniMap 
            nodeColor={(node) => {
              if (isSimulating && node.className?.includes('text-destructive')) {
                return '#ef4444'; // Red for affected
              }
              if (node.id.startsWith('sup_')) return '#3b82f6'; // Blue for suppliers
              if (node.id.startsWith('prod_')) return '#10b981'; // Green for products
              return '#64748b'; // Gray for intermediate
            }}
            className="border border-border rounded-lg shadow-sm"
          />
          <Background variant={BackgroundVariant.Dots} gap={24} size={1} color="hsl(var(--muted-foreground))" />
        </ReactFlow>

        {/* Floating Simulation Panel */}
        {simulationData && (
          <div className="absolute bottom-8 right-8 z-50 bg-card/90 backdrop-blur-md border border-border rounded-xl shadow-2xl p-6 w-[400px] animate-in slide-in-from-bottom-8">
            <div className="flex items-center space-x-2 mb-4">
              <Activity className="h-5 w-5 text-destructive animate-pulse" />
              <h3 className="font-bold text-lg">Simulation Active</h3>
            </div>
            
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Affected Supplier</p>
                <p className="font-semibold text-foreground">{simulationData.supplierName}</p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">CTE Calculated Revenue at Risk</p>
                {simulationData.isCalculating ? (
                  <p className="text-primary font-mono animate-pulse">Querying Database...</p>
                ) : (
                  <p className="font-bold text-destructive text-2xl">${simulationData.revenueAtRisk}M</p>
                )}
              </div>

              <div className="pt-4 border-t border-border">
                <p className="text-sm text-muted-foreground mb-2 flex items-center justify-between">
                  <span>AI Incident Report</span>
                  <span className="text-[10px] bg-primary/10 text-primary px-2 py-1 rounded">Amazon Bedrock</span>
                </p>
                {simulationData.isGeneratingAI ? (
                  <div className="space-y-2">
                    <div className="h-4 bg-muted animate-pulse rounded w-full"></div>
                    <div className="h-4 bg-muted animate-pulse rounded w-5/6"></div>
                    <div className="h-4 bg-muted animate-pulse rounded w-4/6"></div>
                  </div>
                ) : (
                  <p className="text-sm text-foreground leading-relaxed">{simulationData.aiSummary}</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
