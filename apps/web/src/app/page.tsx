import Link from "next/link";
import { ShieldCheck, Waypoints, MapPinned } from "lucide-react";
import { AGENTS, PRODUCT } from "@/lib/constants";
import { SiteHeader } from "@/components/marketing/site-header";
import { InvestigationPreview } from "@/components/investigation/preview";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BOTTLE_CASE_ID } from "@/lib/investigation/bottle-case";

const pillars = [
  {
    title: "One case, followed through",
    description:
      "A lost report becomes an investigation: photographs, wording, place, and time stay attached to the evidence instead of disappearing into a form.",
    icon: Waypoints,
  },
  {
    title: "Scores you can recompute",
    description:
      "The baseline engine ranks found items from category, colour, description, attributes, location, and time. It says when it is not a vision model.",
    icon: MapPinned,
  },
  {
    title: "A person releases the item",
    description:
      "Ownership answers are graded without showing the key. A pass still waits for human approval before handover.",
    icon: ShieldCheck,
  },
];

export default function HomePage() {
  return (
    <div className="mesh-bg flex min-h-full flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 grid-fade opacity-40" />
          <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-16 sm:px-6 lg:pt-24">
            <Badge variant="accent" className="mb-5">
              {PRODUCT.name}
            </Badge>
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-primary">
              {PRODUCT.tagline}
            </p>
            <h1 className="mt-4 max-w-4xl font-[family-name:var(--font-manrope)] text-4xl font-semibold tracking-tight text-foreground sm:text-6xl sm:leading-[1.05]">
              Your Lost Belongings Have a Detective Now.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
              TRACEIQ opens a case on what disappeared — the photograph, the description, the
              place, and the time — then compares it with what has been found. Six workflows
              record the evidence, a private ownership check blocks guesswork, and a coordinator
              approves handover before anything is released.
            </p>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
              Vision embeddings and live language-model agents are not running in this build.
              Panels that would call them are labelled demonstration. The ranking you can click
              through is computed.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/investigate"
                className="inline-flex h-12 items-center justify-center rounded-xl bg-primary px-7 text-sm font-medium tracking-wide text-white shadow-sm transition hover:bg-primary-soft"
              >
                START AN INVESTIGATION
              </Link>
              <Link
                href={`/investigate/${BOTTLE_CASE_ID}`}
                className="inline-flex h-12 items-center justify-center rounded-xl border border-border bg-surface px-7 text-sm font-medium tracking-wide transition hover:bg-background"
              >
                OPEN THE DEMO CASE
              </Link>
            </div>
          </div>
        </section>

        <InvestigationPreview />

        <section id="intelligence" className="py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <p className="text-sm font-medium uppercase tracking-[0.16em] text-primary">
                How a recovery actually moves
              </p>
              <h2 className="mt-2 font-[family-name:var(--font-manrope)] text-3xl font-semibold tracking-tight">
                Report, rank, verify, then hand it back
              </h2>
            </div>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {pillars.map((pillar) => (
                <Card key={pillar.title} className="bg-background/40">
                  <CardHeader>
                    <pillar.icon className="mb-3 h-5 w-5 text-primary" />
                    <CardTitle className="text-base">{pillar.title}</CardTitle>
                    <CardDescription className="text-sm leading-relaxed">
                      {pillar.description}
                    </CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section id="agents" className="border-t border-border bg-surface/60 py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <p className="text-sm font-medium uppercase tracking-[0.16em] text-primary">
                Six workflows
              </p>
              <h2 className="mt-2 font-[family-name:var(--font-manrope)] text-3xl font-semibold tracking-tight">
                Each one shows its inputs, and whether a model ran
              </h2>
            </div>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {AGENTS.map((agent, index) => (
                <Card key={agent.id}>
                  <CardHeader>
                    <Badge variant="muted" className="mb-2 w-fit">
                      0{index + 1}
                    </Badge>
                    <CardTitle className="text-base">{agent.name}</CardTitle>
                    <CardDescription>{agent.mission}</CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section id="features" className="py-16">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
            <div>
              <h2 className="font-[family-name:var(--font-manrope)] text-2xl font-semibold">
                The blue bottle is the full path.
              </h2>
              <p className="mt-2 max-w-xl text-sm text-muted">
                Rank it, answer the private challenge, approve handover, and close the recovery.
                The command center counts whatever this browser has actually stored.
              </p>
            </div>
            <Link
              href="/demo"
              className="inline-flex h-11 items-center rounded-xl border border-border px-5 text-sm font-medium"
            >
              See every module
            </Link>
          </div>
        </section>
      </main>
      <footer className="border-t border-border py-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© 2026 {PRODUCT.name}. Similarity is evidence, not ownership.</p>
          <p className="text-xs">Demonstration data in the browser stays off the production database.</p>
        </div>
      </footer>
    </div>
  );
}
