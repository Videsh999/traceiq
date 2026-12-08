import type { Metadata } from "next";
import { InvestigationWorkspace } from "@/components/investigation/workspace";

export const instant = false;

export const metadata: Metadata = {
  title: "Investigation workspace",
};

export default async function InvestigationCasePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <InvestigationWorkspace investigationId={id} />;
}
