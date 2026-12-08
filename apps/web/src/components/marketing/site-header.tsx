import Link from "next/link";
import { PRODUCT } from "@/lib/constants";

const links = [
  { href: "/investigate", label: "Investigate" },
  { href: "/#preview", label: "Bottle case" },
  { href: "/#agents", label: "Workflows" },
  { href: "/architecture", label: "Architecture" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/70 glass">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span
            aria-hidden
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-white"
          >
            T
          </span>
          <span className="font-[family-name:var(--font-manrope)] text-lg font-semibold tracking-tight">
            {PRODUCT.name}
          </span>
        </Link>
        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-muted transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href="/auth/sign-in"
            className="hidden px-3 py-2 text-sm text-muted transition-colors hover:text-foreground sm:inline"
          >
            Sign in
          </Link>
          <Link
            href="/investigate"
            className="inline-flex h-9 items-center justify-center rounded-xl bg-primary px-3 text-xs font-medium text-white shadow-sm transition hover:bg-primary-soft"
          >
            Start investigation
          </Link>
        </div>
      </div>
    </header>
  );
}
