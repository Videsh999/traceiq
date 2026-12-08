import Link from "next/link";
import {
  Activity,
  Bell,
  ClipboardCheck,
  LayoutDashboard,
  Map,
  PackageSearch,
  Search,
  Settings,
  Shield,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { PRODUCT } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { isDemonstrationMode } from "@/lib/data/mode";
import { Badge } from "@/components/ui/badge";
import { MobileNav } from "@/components/app/mobile-nav";

const nav = [
  { href: "/investigate", label: "Investigation", icon: Search },
  { href: "/app", label: "Dashboard", icon: LayoutDashboard },
  { href: "/app/report-lost", label: "Report lost", icon: PackageSearch },
  { href: "/app/report-found", label: "Report found", icon: PackageSearch },
  { href: "/app/lost", label: "My lost reports", icon: PackageSearch },
  { href: "/app/found", label: "My found reports", icon: PackageSearch },
  { href: "/app/matches", label: "Matches", icon: Search },
  { href: "/app/activity", label: "My activity", icon: ClipboardCheck },
  { href: "/app/notifications", label: "Notifications", icon: Bell },
  { href: "/app/verification", label: "Verification", icon: Shield },
  { href: "/app/recovery", label: "Recovery", icon: ClipboardCheck },
  { href: "/intel/visual-search", label: "Visual search", icon: Sparkles },
  { href: "/intel/agents", label: "Agent command", icon: Activity },
  { href: "/app/map", label: "Campus map", icon: Map },
  { href: "/admin", label: "Institution", icon: Shield },
  { href: "/admin/fraud", label: "Fraud Shield", icon: ShieldAlert },
  { href: "/app/settings", label: "Settings", icon: Settings },
];

export function AppShell({
  children,
  title,
  subtitle,
}: {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
}) {
  const demo = isDemonstrationMode();

  return (
    <div className="relative flex min-h-full bg-background">
      <aside className="hidden w-64 shrink-0 border-r border-border bg-surface lg:flex lg:flex-col">
        <div className="flex h-16 items-center gap-2 border-b border-border px-5">
          <span
            aria-hidden
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-white"
          >
            T
          </span>
          <div>
            <p className="font-[family-name:var(--font-manrope)] text-sm font-semibold">
              {PRODUCT.name}
            </p>
            <p className="text-[10px] uppercase tracking-wider text-muted">
              {demo ? "Demo workspace" : "Intelligence"}
            </p>
          </div>
        </div>
        <nav className="flex-1 space-y-0.5 overflow-y-auto p-3" aria-label="App">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-muted transition-colors hover:bg-background hover:text-foreground"
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          ))}
        </nav>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="relative flex h-16 items-center justify-between border-b border-border bg-surface/80 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <MobileNav />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate font-[family-name:var(--font-manrope)] text-lg font-semibold tracking-tight">
                  {title}
                </h1>
                {demo ? <Badge variant="accent">Demo</Badge> : null}
              </div>
              {subtitle ? (
                <p className="truncate text-xs text-muted">{subtitle}</p>
              ) : null}
            </div>
          </div>
          <Link
            href="/app/notifications"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border text-muted hover:text-foreground"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
          </Link>
        </header>
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
