"use client";

import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Clock } from "lucide-react";
import Link from "next/link";

const EVENTS = [
  { id: "evt-001", title: "Typhoon Mawar (Category 4)", time: "2 mins ago", severity: "critical", location: "Taiwan Strait" },
  { id: "evt-002", title: "Port Workers Strike", time: "1 hour ago", severity: "high", location: "Los Angeles, CA" },
  { id: "evt-003", title: "Customs Clearance Delay", time: "3 hours ago", severity: "medium", location: "Berlin, DE" },
];

export function LiveEventFeed() {
  return (
    <div className="space-y-4">
      {EVENTS.map((event) => (
        <Link href={`/events/${event.id}`} key={event.id} className="block group">
          <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/50 hover:bg-slate-800 transition-colors flex items-start gap-4 shadow-sm">
            <div className={`p-2 rounded-full mt-1 ${event.severity === 'critical' ? 'bg-red-500/20 text-red-500' : event.severity === 'high' ? 'bg-amber-500/20 text-amber-500' : 'bg-blue-500/20 text-blue-500'}`}>
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-start mb-1">
                <h4 className="font-semibold text-slate-200 group-hover:text-blue-400 transition-colors">{event.title}</h4>
                <span className="text-xs text-slate-500 flex items-center gap-1"><Clock className="w-3 h-3"/> {event.time}</span>
              </div>
              <p className="text-sm text-slate-400 mb-3">{event.location}</p>
              <Badge variant="outline" className={event.severity === 'critical' ? 'border-red-500/50 text-red-400 bg-red-500/10' : event.severity === 'high' ? 'border-amber-500/50 text-amber-400 bg-amber-500/10' : 'border-blue-500/50 text-blue-400 bg-blue-500/10'}>
                {event.severity.toUpperCase()}
              </Badge>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
