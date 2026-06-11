'use client';

import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

const TRACE_DATA = [
  { level: 1, node: "TaiwanSemi Corp (Kaohsiung)", type: "Tier 1 Factory", impact: "$0", status: "Offline" },
  { level: 2, node: "Microprocessor Unit", type: "Component", impact: "$120,000", status: "Delayed (14 days)" },
  { level: 3, node: "Main Logic Board", type: "Sub-assembly", impact: "$850,000", status: "Halted" },
  { level: 4, node: "Smart Home Hub", type: "Final Product", impact: "$3,230,000", status: "Critical Shortage" },
];

export function CalculationTrace() {
  const [totalImpact, setTotalImpact] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCalculation() {
      try {
        const res = await fetch('/api/process', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ supplierName: 'TaiwanSemi Corp' })
        });
        const data = await res.json();
        setTotalImpact(data.calculatedImpactTotal);
      } catch (error) {
        console.error("Failed to fetch calculation", error);
      } finally {
        setLoading(false);
      }
    }
    fetchCalculation();
  }, []);

  return (
    <div className="rounded-md border border-border bg-card overflow-hidden relative min-h-[300px]">
      {loading ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 z-10 backdrop-blur-sm">
          <Loader2 className="w-8 h-8 text-primary animate-spin mb-4" />
          <p className="text-primary font-mono text-sm animate-pulse">Executing PostgreSQL Recursive CTE...</p>
        </div>
      ) : null}
      
      <Table>
        <TableHeader className="bg-secondary/50 border-b border-border">
          <TableRow className="border-none hover:bg-transparent">
            <TableHead className="text-muted-foreground">BOM Level</TableHead>
            <TableHead className="text-muted-foreground">Node / Entity</TableHead>
            <TableHead className="text-muted-foreground">Type</TableHead>
            <TableHead className="text-muted-foreground text-right">Calculated Impact</TableHead>
            <TableHead className="text-muted-foreground text-right">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {TRACE_DATA.map((row) => (
            <TableRow key={row.level} className="border-b border-border hover:bg-secondary/50">
              <TableCell className="font-medium text-foreground">Level {row.level}</TableCell>
              <TableCell className="text-foreground">{row.node}</TableCell>
              <TableCell className="text-muted-foreground">{row.type}</TableCell>
              <TableCell className="text-right font-mono text-red-600 dark:text-red-400 font-medium">{row.impact}</TableCell>
              <TableCell className="text-right">
                <Badge variant="outline" className="border-border text-foreground bg-secondary/50">
                  {row.status}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
          <TableRow className="bg-red-50 dark:bg-red-500/10 hover:bg-red-100 dark:hover:bg-red-500/20 border-none transition-colors">
            <TableCell colSpan={3} className="text-right font-bold text-foreground">Live Database Total Impact:</TableCell>
            <TableCell className="text-right font-bold font-mono text-red-600 dark:text-red-500 text-lg">
              {totalImpact !== null ? `$${totalImpact.toLocaleString()}` : '---'}
            </TableCell>
            <TableCell></TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  );
}
