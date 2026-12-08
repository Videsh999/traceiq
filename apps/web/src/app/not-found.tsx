import Link from "next/link";
import { PRODUCT } from "@/lib/constants";

export default function NotFound() {
  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-4 px-4 py-24 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">
        {PRODUCT.name}
      </p>
      <h1 className="font-[family-name:var(--font-manrope)] text-3xl font-semibold tracking-tight">
        Page not found
      </h1>
      <p className="max-w-md text-sm text-muted">
        This route does not exist, or the demo catalog has no record for that id.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Link
          href="/app"
          className="inline-flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-medium text-white"
        >
          Open workspace
        </Link>
        <Link
          href="/"
          className="inline-flex h-11 items-center rounded-xl border border-border px-5 text-sm font-medium"
        >
          Home
        </Link>
      </div>
    </div>
  );
}
