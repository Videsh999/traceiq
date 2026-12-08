import Link from "next/link";
import { AppShell } from "@/components/app/app-shell";
import { BOTTLE_CASE_ID } from "@/lib/investigation/bottle-case";
import { DemoBanner } from "@/components/ui/demo-banner";
import { PageHeader } from "@/components/ui/page-header";
import { VerificationPanel } from "@/components/trust/verification-panel";
import { requireMembership } from "@/lib/auth/session";
import { getDemoCatalog } from "@/lib/data/repository";

export default async function VerificationCenterPage() {
  await requireMembership();
  const { verification } = getDemoCatalog();

  return (
    <AppShell
      title="Verification center"
      subtitle="Ownership questions — answers are never shown publicly"
    >
      <DemoBanner />
      <PageHeader
        title="Ownership verification"
        description="Similarity scores are not proof of ownership. Staff may request human review."
      />
      <p className="mb-4 text-sm text-muted">
        The graded bottle-case challenge, including the server check and human approval, lives in{" "}
        <Link href={`/investigate/${BOTTLE_CASE_ID}`} className="text-primary underline">
          The Missing Blue Water Bottle
        </Link>
        . The form below remains the earlier labelled preview and does not release an item.
      </p>
      <VerificationPanel
        status={verification.status}
        riskScore={verification.risk_score}
        questions={verification.questions}
        riskIndicators={verification.risk_indicators}
      />
    </AppShell>
  );
}
