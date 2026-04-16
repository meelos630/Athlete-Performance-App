"use client";

import type { ComponentType, ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { Activity, BarChart3, CalendarDays, LayoutDashboard, LogOut, Shield, Sparkles, Target } from "lucide-react";

import { Badge, Button, Card } from "@/components/ui";
import { cn, initials } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
};

const athleteNav: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/onboarding", label: "Onboarding", icon: Sparkles },
  { href: "/tracking", label: "Tracking", icon: Activity },
  { href: "/planner", label: "Planner", icon: CalendarDays },
  { href: "/analytics", label: "Analytics", icon: BarChart3 }
];

const adminNav: NavItem[] = [{ href: "/admin", label: "Admin", icon: Shield }];

export function PlatformShell({
  name,
  role,
  children
}: {
  name: string;
  role: "ATHLETE" | "ADMIN";
  children: ReactNode;
}) {
  const pathname = usePathname();
  const nav = role === "ADMIN" ? [...athleteNav, ...adminNav] : athleteNav;

  return (
    <div className="app-shell">
      <div className="container flex min-h-screen gap-6 py-6">
        <aside className="hidden w-[280px] shrink-0 lg:block">
          <Card className="sticky top-6 overflow-hidden p-5">
            <div className="glass-line rounded-[24px] bg-gradient-to-br from-brand-400/15 to-white/5 p-5">
              <Badge>Premium athlete workspace</Badge>
              <div className="mt-5 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-400/20 font-display text-lg font-semibold text-brand-100">
                  {initials(name)}
                </div>
                <div>
                  <p className="font-semibold text-white">{name}</p>
                  <p className="text-sm text-slate-300">{role === "ADMIN" ? "Admin control panel" : "Athlete account"}</p>
                </div>
              </div>
            </div>

            <nav className="mt-6 space-y-2">
              {nav.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center justify-between rounded-2xl px-4 py-3 text-sm transition",
                      active ? "bg-brand-400/15 text-white" : "text-slate-300 hover:bg-white/6 hover:text-white"
                    )}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </span>
                    {active ? <Target className="h-4 w-4 text-brand-200" /> : null}
                  </Link>
                );
              })}
            </nav>

            <Button variant="ghost" className="mt-6 w-full justify-start" onClick={() => signOut({ callbackUrl: "/" })}>
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </Card>
        </aside>

        <main className="min-w-0 flex-1">
          <div className="mb-6 flex items-center justify-between gap-4 lg:hidden">
            <div>
              <p className="font-display text-2xl font-semibold text-white">Athlete Performance App</p>
              <p className="text-sm text-slate-300">Move with structure, not guesswork.</p>
            </div>
            <Button variant="secondary" size="sm" onClick={() => signOut({ callbackUrl: "/" })}>
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
          <div className="mb-4 flex gap-2 overflow-x-auto pb-2 lg:hidden">
            {nav.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm whitespace-nowrap",
                    active ? "border-brand-300/30 bg-brand-400/15 text-white" : "border-white/10 bg-white/6 text-slate-300"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
