import { getDemoBannerMessage } from "@/lib/demo/seed";
import { Badge } from "@/components/ui/badge";
import { isSupabaseConfigured } from "@/lib/config";
import { isDemonstrationMode } from "@/lib/data/mode";

export function DemoBanner() {
  if (!isDemonstrationMode()) return null;
  const message = getDemoBannerMessage(isSupabaseConfigured());
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2 rounded-2xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm">
      <Badge variant="accent">Demonstration</Badge>
      <span className="text-foreground/90">{message}</span>
    </div>
  );
}
