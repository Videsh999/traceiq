import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { JoinInstitutionForm } from "@/components/auth/join-institution-form";
import { getDemoCatalog } from "@/lib/data/repository";

export default async function OnboardingPage() {
  const { supabase, mode } = await requireUser();

  if (mode === "demonstration") {
    redirect("/app");
  }

  if (!supabase) {
    redirect("/setup");
  }

  const { data: institutions } = await supabase
    .from("institutions")
    .select("id, name, slug")
    .eq("is_active", true)
    .order("name");

  const fallback = getDemoCatalog().institution;

  return (
    <div className="mesh-bg flex min-h-full flex-1 items-center justify-center px-4 py-16">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>Join your institution</CardTitle>
          <CardDescription>
            TRACEIQ isolates data per institution via Row Level Security. Pick your campus org to continue.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <JoinInstitutionForm
            institutions={
              institutions && institutions.length > 0
                ? institutions
                : [{ id: fallback.id, name: fallback.name, slug: fallback.slug }]
            }
          />
        </CardContent>
      </Card>
    </div>
  );
}
