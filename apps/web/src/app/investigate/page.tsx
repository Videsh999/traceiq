import type { Metadata } from "next";
import { InvestigationBoard } from "@/components/investigation/board";

export const metadata: Metadata = {
  title: "Investigate",
  description: "Open a TRACEIQ lost-item investigation, including the Missing Blue Water Bottle.",
};

export default function InvestigatePage() {
  return <InvestigationBoard />;
}
