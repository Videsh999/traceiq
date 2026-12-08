import Link from "next/link";
import { PRODUCT } from "@/lib/constants";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mesh-bg flex min-h-full flex-1 flex-col">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-12">
        <Link href="/" className="mb-8 flex items-center justify-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-sm font-bold text-white">
            T
          </span>
          <span className="font-[family-name:var(--font-manrope)] text-xl font-semibold">
            {PRODUCT.name}
          </span>
        </Link>
        {children}
      </div>
    </div>
  );
}
