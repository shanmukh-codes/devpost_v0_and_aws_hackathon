import Link from "next/link";
import { LayoutDashboard, AlertTriangle, Network, Settings, Database, LogOut } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  
  if (!session) {
    redirect("/login");
  }

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      {/* Sidebar - Notion Style (Light/Dark aware) */}
      <aside className="w-64 border-r border-border bg-card flex flex-col">
        <div className="p-6">
          <h1 className="text-xl font-bold tracking-tight">Auraic Sentinel</h1>
          <p className="text-xs text-muted-foreground uppercase tracking-widest mt-1 font-semibold">Command Center</p>
        </div>
        
        <nav className="flex-1 px-3 space-y-1">
          <Link href="/" className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md hover:bg-secondary text-secondary-foreground transition-colors">
            <LayoutDashboard className="w-4 h-4 text-muted-foreground" /> Dashboard
          </Link>
          <Link href="/graph" className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md hover:bg-secondary text-secondary-foreground transition-colors">
            <Network className="w-4 h-4 text-muted-foreground" /> Graph Builder
          </Link>
          <Link href="/events/typhoon-mawar" className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md hover:bg-secondary text-secondary-foreground transition-colors">
            <AlertTriangle className="w-4 h-4 text-muted-foreground" /> Recent Events
          </Link>
          <Link href="/onboarding" className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md hover:bg-secondary text-secondary-foreground transition-colors">
            <Database className="w-4 h-4 text-muted-foreground" /> Data Import
          </Link>
        </nav>

        <div className="p-4 flex items-center justify-between border-t border-border">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
              {session?.user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <span className="text-sm font-medium text-foreground">{session?.user?.name || 'Account'}</span>
            <Link href="/api/auth/signout" className="ml-2 text-muted-foreground hover:text-red-500 transition-colors">
              <LogOut className="w-4 h-4" />
            </Link>
          </div>
          <ThemeToggle />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-background">
        {children}
      </main>
    </div>
  );
}
