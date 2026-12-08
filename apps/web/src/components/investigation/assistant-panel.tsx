import type { AssistantBrief } from "@/lib/investigation/assistant";

export function AssistantPanel({ brief }: { brief: AssistantBrief }) {
  return (
    <section aria-label="Case assistant" className="rounded-2xl border border-border bg-background p-3">
      <p className="text-[11px] uppercase tracking-[0.16em] text-muted">Case assistant</p>
      <p className="mt-1 text-[11px] leading-relaxed text-muted">{brief.modeLabel}</p>
      {brief.asked.length === 0 ? (
        <p className="mt-3 text-sm">
          What, when, where, looks, and a public distinctive mark are already recorded. No follow-up is needed.
        </p>
      ) : (
        <ul className="mt-3 space-y-2">
          {brief.asked.map((question) => (
            <li key={question.slot} className="text-sm">
              <span className="text-[11px] uppercase tracking-wide text-muted">{question.slot}</span>
              <span className="mt-0.5 block">{question.prompt}</span>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-3 text-[11px] uppercase tracking-wide text-muted">Recommended next</p>
      <ul className="mt-1 space-y-2">
        {brief.nextActions.map((action) => (
          <li key={action.id} className="text-sm">
            <span className="font-medium">{action.label}</span>
            <span className="mt-0.5 block text-xs text-muted">{action.reason}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
