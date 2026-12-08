import { cn } from "@/lib/utils";

type EvidencePhotoProps = {
  src: string;
  alt: string;
  variant?: "hero" | "thumb";
  className?: string;
};

const frame =
  "overflow-hidden bg-[linear-gradient(165deg,#f4f7f4_0%,#e8efe9_55%,#dfe8e2_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.65)]";

export function EvidencePhoto({ src, alt, variant = "hero", className }: EvidencePhotoProps) {
  return (
    <div
      className={cn(
        frame,
        "border border-border/70",
        variant === "hero" ? "aspect-[4/5] rounded-2xl p-4" : "aspect-square rounded-xl p-2",
        className
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- static illustrated SVG evidence */}
      <img src={src} alt={alt} className="h-full w-full object-contain" decoding="async" />
    </div>
  );
}