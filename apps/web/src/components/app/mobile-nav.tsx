"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const links = [
  { href: "/investigate", label: "Investigation" },
  { href: "/app", label: "Dashboard" },
  { href: "/app/report-lost", label: "Report lost" },
  { href: "/app/report-found", label: "Report found" },
  { href: "/app/lost", label: "My lost" },
  { href: "/app/found", label: "My found" },
  { href: "/app/matches", label: "Matches" },
  { href: "/app/activity", label: "My activity" },
  { href: "/app/notifications", label: "Notifications" },
  { href: "/app/verification", label: "Verification" },
  { href: "/app/recovery", label: "Recovery" },
  { href: "/intel/visual-search", label: "Visual search" },
  { href: "/intel/agents", label: "Agents" },
  { href: "/app/map", label: "Campus map" },
  { href: "/admin", label: "Institution" },
  { href: "/admin/fraud", label: "Fraud Shield" },
  { href: "/app/settings", label: "Settings" },
];

export function MobileNav() {
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:hidden">
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-expanded={open}
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
      </Button>
      {open ? (
        <div className="absolute left-0 right-0 top-16 z-40 border-b border-border bg-surface p-3 shadow-sm">
          <nav className="grid max-h-[70vh] gap-1 overflow-y-auto" aria-label="Mobile">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-xl px-3 py-2.5 text-sm text-muted hover:bg-background hover:text-foreground"
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      ) : null}
    </div>
  );
}
