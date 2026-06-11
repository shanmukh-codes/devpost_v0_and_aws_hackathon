'use client';

import React, { useState, useRef } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity, DollarSign, Globe, ArrowUpRight, AlertTriangle, Zap, Map as MapIcon, FileText } from 'lucide-react';
import { useTheme } from 'next-themes';
import { GlobalRiskMap } from '@/components/dashboard/GlobalRiskMap';
import { jsPDF } from 'jspdf';
import { toPng } from 'html-to-image';

export default function DashboardPage() {
  const { theme } = useTheme();
  const [revenueAtRisk, setRevenueAtRisk] = useState('$0.0M');
  const [affectedSuppliers, setAffectedSuppliers] = useState('0');
  const [isSimulating, setIsSimulating] = useState(false);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const dashboardRef = useRef<HTMLDivElement>(null);
  
  const [trendData, setTrendData] = useState([
    { name: 'Jun 10', risk: 0 },
    { name: 'Jun 12', risk: 0 },
    { name: 'Jun 15', risk: 0 },
    { name: 'Jun 18', risk: 0 },
    { name: 'Jun 20', risk: 0 },
    { name: 'Today', risk: 0 },
  ]);

  const [feedItems, setFeedItems] = useState<any[]>([]);

  React.useEffect(() => {
    fetch('/api/events')
      .then(res => res.json())
      .then(data => {
        if (data.events) {
          const formatted = data.events.map((e: any) => ({
            title: e.title,
            time: new Date(e.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            location: e.location || 'Global',
            severity: e.severity
          }));
          setFeedItems(formatted.length > 0 ? formatted : [{ title: "All Systems Normal", time: "Just now", location: "Global", severity: "Low" }]);
        }
        if (data.stats) {
          const totalM = (data.stats.totalRevenueAtRisk / 1000000).toFixed(1);
          setRevenueAtRisk(`$${totalM}M`);
        }
      })
      .catch(console.error);
  }, []);

  const handleSimulateDisruption = async () => {
    setIsSimulating(true);
    setFeedItems([
      { title: "Magnitude 7.2 Earthquake", time: "Just now", location: "Hualien, Taiwan", severity: "Critical" },
      ...feedItems
    ]);

    try {
      const response = await fetch('/api/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventId: 'EVT-EQ-TAIWAN', supplierName: 'TaiwanSemi Corp' }),
      });
      const data = await response.json();
      
      const formattedTotal = `$${(data.calculatedImpactTotal / 1000000).toFixed(1)}M`;
      setRevenueAtRisk(formattedTotal);
      setAffectedSuppliers('3');
      
      setTrendData([
        { name: 'Jun 10', risk: 0 },
        { name: 'Jun 12', risk: 0 },
        { name: 'Jun 15', risk: 0 },
        { name: 'Jun 18', risk: 0 },
        { name: 'Jun 20', risk: data.calculatedImpactTotal * 0.4 },
        { name: 'Today', risk: data.calculatedImpactTotal },
      ]);
    } catch (error) {
      console.error('Failed to calculate impact', error);
    } finally {
      setIsSimulating(false);
    }
  };

  const handleGenerateReport = async () => {
    setIsGeneratingReport(true);
    try {
      // 1. Fetch AI Summary from Bedrock
      const bedrockRes = await fetch('/api/bedrock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          eventTitle: 'Magnitude 7.2 Earthquake', 
          financialImpact: revenueAtRisk.replace('$', '').replace('M', ''), 
          supplierName: 'TaiwanSemi Corp' 
        })
      });
      const aiData = await bedrockRes.json();
      const narrative = aiData.summary || 'Summary unavailable.';

      // 2. Capture Dashboard
      if (!dashboardRef.current) return;
      
      const width = dashboardRef.current.offsetWidth;
      const height = dashboardRef.current.offsetHeight;
      const imgData = await toPng(dashboardRef.current, { cacheBust: true, backgroundColor: theme === 'dark' ? '#020617' : '#ffffff' });

      // 3. Generate PDF
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (height * pdfWidth) / width;

      pdf.setFontSize(22);
      pdf.text('Auraic Sentinel - Executive Board Report', 15, 20);
      
      pdf.setFontSize(12);
      const splitText = pdf.splitTextToSize(narrative, pdfWidth - 30);
      pdf.text(splitText, 15, 35);

      const imageY = 40 + (splitText.length * 6);
      pdf.addImage(imgData, 'PNG', 15, imageY, pdfWidth - 30, (pdfHeight * (pdfWidth - 30)) / pdfWidth);

      pdf.save('Auraic_Sentinel_Board_Report.pdf');
    } catch (error) {
      console.error('Failed to generate report', error);
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const chartColor = theme === 'dark' ? '#f87171' : '#ef4444';
  const gridColor = theme === 'dark' ? '#1e293b' : '#e2e8f0';
  const tooltipBg = theme === 'dark' ? '#0f172a' : '#ffffff';

  return (
    <div className="min-h-screen bg-background text-foreground p-8 font-sans" ref={dashboardRef}>
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex justify-between items-center border-b border-border pb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Executive Dashboard</h1>
            <p className="text-muted-foreground mt-1">Real-time global supply chain financial risk intelligence.</p>
          </div>
          
          <div className="flex items-center space-x-4">
            <button 
              onClick={handleGenerateReport}
              disabled={isGeneratingReport}
              className="flex items-center space-x-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 px-4 py-2 rounded-md border border-blue-500/30 transition-all font-semibold"
            >
              <FileText className="h-4 w-4" />
              <span>{isGeneratingReport ? 'Generating...' : 'Board Report'}</span>
            </button>
            <button 
              onClick={handleSimulateDisruption}
              disabled={isSimulating}
              className="flex items-center space-x-2 bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 px-4 py-2 rounded-md border border-red-500/30 transition-all font-semibold"
            >
              <Zap className="h-4 w-4" />
              <span>{isSimulating ? 'Calculating...' : 'Simulate Typhoon'}</span>
            </button>

            <div className="flex items-center space-x-3 bg-card px-4 py-2 rounded-full border border-border">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
              <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">System Active</span>
            </div>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card title="Total Revenue at Risk" value={revenueAtRisk} icon={<DollarSign className="h-5 w-5 text-red-500" />} trend="Live Calculation" trendColor="text-red-500" />
          <Card title="Active Disruptions" value={feedItems.length > 1 ? "1" : "0"} icon={<Activity className="h-5 w-5 text-amber-500" />} trend="Require attention" trendColor="text-amber-500" />
          <Card title="Affected Suppliers" value={affectedSuppliers} icon={<Globe className="h-5 w-5 text-blue-500" />} trend="Across supply graph" trendColor="text-muted-foreground" />
          <Card title="Mitigation Savings" value="$0.0M" icon={<ArrowUpRight className="h-5 w-5 text-emerald-500" />} trend="Pending action" trendColor="text-emerald-500" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Map Section */}
          <div className="lg:col-span-2 bg-card border border-border rounded-xl p-6 shadow-sm h-[500px] flex flex-col">
            <div className="mb-2 shrink-0">
              <h2 className="text-lg font-semibold text-foreground flex items-center gap-2"><MapIcon className="w-5 h-5" /> Global Supply Chain Risk Map</h2>
              <p className="text-sm text-muted-foreground">Real-time geospatial plotting of active disruptions and affected suppliers.</p>
            </div>
            <div className="flex-grow w-full relative">
              <GlobalRiskMap />
            </div>
          </div>

          {/* Live Risk Feed */}
          <div className="bg-card border border-border rounded-xl p-6 shadow-sm flex flex-col h-[500px]">
            <div className="mb-6 flex justify-between items-center shrink-0">
              <h2 className="text-lg font-semibold text-foreground">Live Risk Feed</h2>
              <Activity className="h-4 w-4 text-muted-foreground animate-pulse" />
            </div>
            <div className="flex-1 overflow-y-auto space-y-4 pr-2">
              {feedItems.map((item, idx) => (
                <FeedItem key={idx} {...item} />
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Chart Section */}
          <div className="lg:col-span-2 bg-card border border-border rounded-xl p-6 shadow-sm transition-all">
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-foreground">Cash at Risk Trend (Q3)</h2>
              <p className="text-sm text-muted-foreground">Dynamic projection based on recursive PostgreSQL CTEs.</p>
            </div>
            <div className="w-full">
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={chartColor} stopOpacity={0.3}/>
                      <stop offset="95%" stopColor={chartColor} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value: any) => `$${Number(value) / 1000000}M`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: tooltipBg, borderColor: gridColor, borderRadius: '8px' }}
                    itemStyle={{ color: chartColor }}
                    formatter={(value: any) => [`$${(Number(value) / 1000000).toFixed(1)}M`, 'Risk']}
                  />
                  <Area type="monotone" dataKey="risk" stroke={chartColor} strokeWidth={3} fillOpacity={1} fill="url(#colorRisk)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Card({ title, value, icon, trend, trendColor }: any) {
  return (
    <div className="bg-card border border-border rounded-xl p-6 shadow-sm flex flex-col justify-between hover:border-muted-foreground/30 transition-colors">
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
        <div className="p-2 bg-secondary rounded-lg">{icon}</div>
      </div>
      <div>
        <div className="text-3xl font-bold tracking-tight">{value}</div>
        <div className={`text-xs mt-2 font-medium ${trendColor}`}>{trend}</div>
      </div>
    </div>
  );
}

function FeedItem({ title, time, location, severity }: any) {
  const getSeverityColor = (s: string) => {
    switch(s) {
      case 'Critical': return 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-400/10 border-red-200 dark:border-red-400/20';
      case 'High': return 'text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-400/10 border-orange-200 dark:border-orange-400/20';
      case 'Medium': return 'text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-400/10 border-amber-200 dark:border-amber-400/20';
      default: return 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-400/10 border-blue-200 dark:border-blue-400/20';
    }
  };

  return (
    <div className="p-4 rounded-lg bg-secondary/50 border border-border hover:bg-secondary transition-colors cursor-pointer group">
      <div className="flex justify-between items-start mb-2">
        <h4 className="text-sm font-semibold text-foreground transition-colors">{title}</h4>
        <span className="text-xs text-muted-foreground">{time}</span>
      </div>
      <div className="flex justify-between items-center mt-3">
        <div className="flex items-center text-xs text-muted-foreground">
          <Globe className="h-3 w-3 mr-1" /> {location}
        </div>
        <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded-md border ${getSeverityColor(severity)}`}>
          {severity}
        </span>
      </div>
    </div>
  );
}
