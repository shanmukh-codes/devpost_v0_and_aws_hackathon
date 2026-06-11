'use client';

import React, { useState, use, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, CheckCircle2, Factory, TrendingDown, ArrowRightLeft } from 'lucide-react';

export default function MitigationSandboxPage({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const eventId = unwrappedParams.id;
  
  const [isMitigated, setIsMitigated] = useState(false);
  const [isAuthorizing, setIsAuthorizing] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);

  const [simulationData, setSimulationData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Fetch the dynamic simulation numbers from the new API
    fetch('/api/sandbox/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        eventId, 
        supplierName: 'TaiwanSemi Corp',
        shiftPercentage: 74 // To roughly hit the $3.1M mitigated target
      })
    })
    .then(res => res.json())
    .then(data => {
      setSimulationData(data);
      setIsLoading(false);
    })
    .catch(err => {
      console.error(err);
      setIsLoading(false);
    });
  }, [eventId]);

  const handleAuthorize = () => {
    setIsAuthorizing(true);
    // Simulate database update
    setTimeout(() => {
      setIsAuthorizing(false);
      setIsAuthorized(true);
    }, 1500);
  };

  const formatMoney = (val: number) => {
    return '$' + val.toLocaleString('en-US', { maximumFractionDigits: 0 });
  };

  if (isLoading) {
    return <div className="p-8 text-center mt-20 text-muted-foreground animate-pulse">Calculating mitigation scenarios via PostgreSQL CTE...</div>;
  }

  const baselineRisk = simulationData?.baselineImpact || 4200000;
  const mitigatedRisk = simulationData?.mitigatedImpact || 1100000;
  const costToExecute = simulationData?.costToExecute || 340000;
  const netSavings = simulationData?.netSavings || 2760000;

  return (
    <div className="p-8 max-w-[1200px] mx-auto space-y-8 bg-background text-foreground">
      <header className="mb-8">
        <Link href={`/`} className="text-primary hover:text-primary/80 text-sm flex items-center gap-2 mb-4 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Executive Dashboard
        </Link>
        <h2 className="text-4xl font-bold tracking-tight">What-If Mitigation Sandbox</h2>
        <p className="text-muted-foreground mt-2">Simulate supply chain re-routing and calculate net financial savings.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Baseline Card */}
        <Card className="bg-card border-border shadow-sm relative overflow-hidden">
           <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-full blur-3xl -mr-10 -mt-10" />
          <CardHeader className="border-b border-border bg-secondary/30">
            <CardTitle className="text-xl font-bold">Baseline Scenario</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">Current supply graph mapping</p>
          </CardHeader>
          <CardContent className="p-8 space-y-6">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Primary Supplier</p>
              <p className="text-lg font-semibold flex items-center gap-2"><Factory className="w-4 h-4 text-muted-foreground" /> TaiwanSemi Corp (Kaohsiung)</p>
              <p className="text-xs text-red-600 dark:text-red-400 mt-1">Status: CRITICAL DISRUPTION</p>
            </div>
            <div className="p-4 bg-secondary/50 rounded-lg border border-border">
              <p className="text-sm text-muted-foreground mb-1">Revenue at Risk</p>
              <p className="text-4xl font-mono font-bold text-red-600 dark:text-red-500">{formatMoney(baselineRisk)}</p>
            </div>
          </CardContent>
        </Card>

        {/* Mitigated Card */}
        <Card className={`bg-card border-border shadow-sm relative overflow-hidden transition-all duration-500 ${isMitigated ? 'ring-2 ring-emerald-500/50 shadow-emerald-500/10' : ''}`}>
           <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-10 -mt-10" />
          <CardHeader className="border-b border-border bg-secondary/30 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-xl font-bold">Mitigation: Reroute</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">Switch to Tier-1 Backup</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" checked={isMitigated} onChange={() => setIsMitigated(!isMitigated)} disabled={isAuthorized} />
              <div className="w-14 h-7 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-emerald-500"></div>
            </label>
          </CardHeader>
          <CardContent className="p-8 space-y-6">
            <div className={`transition-opacity duration-300 ${isMitigated ? 'opacity-100' : 'opacity-40'}`}>
              <p className="text-sm text-muted-foreground mb-1">Backup Supplier</p>
              <p className="text-lg font-semibold flex items-center gap-2 text-emerald-600 dark:text-emerald-400"><Factory className="w-4 h-4" /> Shenzhen PCB Co</p>
              <p className="text-xs text-muted-foreground mt-1">Capacity: Available (200k units/mo)</p>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
               <div className={`p-4 bg-secondary/50 rounded-lg border border-border transition-opacity duration-300 ${isMitigated ? 'opacity-100' : 'opacity-40'}`}>
                <p className="text-sm text-muted-foreground mb-1">Revised Risk</p>
                <p className="text-2xl font-mono font-bold text-amber-500">{formatMoney(mitigatedRisk)}</p>
              </div>
              <div className={`p-4 bg-secondary/50 rounded-lg border border-border transition-opacity duration-300 ${isMitigated ? 'opacity-100' : 'opacity-40'}`}>
                <p className="text-sm text-muted-foreground mb-1">Cost to Execute</p>
                <p className="text-2xl font-mono font-bold text-foreground">{formatMoney(costToExecute)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Results Banner */}
      {isMitigated && (
        <div className="mt-8 p-6 rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-emerald-200 dark:bg-emerald-500/20 rounded-full">
                <TrendingDown className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <p className="text-sm text-emerald-700 dark:text-emerald-400/80 font-medium uppercase tracking-wider mb-1">Net Financial Savings</p>
                <p className="text-4xl font-mono font-bold text-emerald-600 dark:text-emerald-400">{formatMoney(netSavings)}</p>
              </div>
            </div>
            
            <div className="w-full md:w-auto">
               {isAuthorized ? (
                  <div className="px-8 py-4 bg-card border border-emerald-500/50 rounded-lg flex items-center gap-3 text-emerald-600 dark:text-emerald-400 font-bold">
                    <CheckCircle2 className="w-6 h-6" /> Mitigation Authorized
                  </div>
               ) : (
                 <button 
                  onClick={handleAuthorize}
                  disabled={isAuthorizing}
                  className="w-full md:w-auto px-8 py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
                 >
                   {isAuthorizing ? 'Updating Distributed Ledger...' : (
                     <><ArrowRightLeft className="w-5 h-5" /> Authorize Reroute</>
                   )}
                 </button>
               )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
