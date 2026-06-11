import Link from "next/link";
import { CalculationTrace } from "@/components/dashboard/CalculationTrace";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BrainCircuit, Network, ArrowRight } from "lucide-react";

export default async function EventAnalysisPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const eventName = id.replace(/-/g, ' ').toUpperCase();

  return (
    <div className="p-8 max-w-[1600px] mx-auto space-y-8 bg-background text-foreground">
      <header className="mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-100 dark:bg-red-500/10 text-red-600 dark:text-red-500 text-sm font-bold mb-4 border border-red-200 dark:border-red-500/20 shadow-sm dark:shadow-[0_0_15px_rgba(239,68,68,0.2)]">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
          CRITICAL SEVERITY
        </div>
        <h2 className="text-4xl font-bold tracking-tight">{eventName}</h2>
        <p className="text-muted-foreground mt-2 font-mono text-sm">EVENT TRACE ID: {id}-99XA</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column - Math Engine */}
        <div className="col-span-2 space-y-6">
          <Card className="bg-card border-border shadow-sm">
            <CardHeader className="border-b border-border bg-secondary/30 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-xl font-bold flex items-center gap-2">
                  <Network className="w-5 h-5 text-blue-500" />
                  Aurora PostgreSQL Engine
                </CardTitle>
                <p className="text-sm text-muted-foreground mt-1">Recursive CTE Bill of Materials Traversal</p>
              </div>
              <Badge variant="outline" className="border-blue-500/30 text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-500/10 px-3 py-1 font-medium">Math Verified</Badge>
            </CardHeader>
            <CardContent className="p-6">
              <CalculationTrace />
            </CardContent>
          </Card>
        </div>

        {/* Right Column - AI & Actions */}
        <div className="col-span-1 space-y-6">
          <Card className="bg-card border-border shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl -mr-10 -mt-10" />
            <CardHeader className="border-b border-border bg-secondary/30">
              <CardTitle className="text-xl font-bold flex items-center gap-2">
                <BrainCircuit className="w-5 h-5 text-purple-500" />
                Amazon Bedrock Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="prose dark:prose-invert prose-sm">
                <p className="text-muted-foreground leading-relaxed text-base">
                  Based on the deterministic recursive traversal, <strong className="text-foreground">{eventName}</strong> has intersected with a Tier-1 supplier facility in the Taiwan Strait. 
                </p>
                <p className="text-muted-foreground leading-relaxed text-base mt-4">
                  The disruption cascades through 4 levels of the Bill of Materials, ultimately halting production of the <strong className="text-foreground">Enterprise Server Unit</strong>.
                </p>
                <div className="mt-8 p-5 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50">
                  <p className="text-red-600 dark:text-red-400 font-bold mb-1 uppercase tracking-wider text-xs">Bottom Line Impact</p>
                  <p className="text-3xl font-mono text-red-600 dark:text-red-500 font-bold">$4,200,000</p>
                </div>
              </div>
              
              <Link href={`/sandbox/${id}`} className="mt-8 w-full flex items-center justify-center gap-2 py-4 bg-primary hover:bg-primary/90 text-primary-foreground rounded-md font-bold transition-all shadow-md">
                Launch Mitigation Sandbox <ArrowRight className="w-5 h-5" />
              </Link>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
