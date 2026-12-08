"use client";

import { motion } from "motion/react";
import { AGENTS } from "@/lib/constants";

const positions = [
  { top: "8%", left: "50%", transform: "translateX(-50%)" },
  { top: "32%", left: "6%" },
  { top: "32%", right: "6%" },
  { bottom: "28%", left: "14%" },
  { bottom: "28%", right: "14%" },
  { bottom: "6%", left: "50%", transform: "translateX(-50%)" },
];

export function AgentOrbit() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-lg">
      <div className="absolute inset-[18%] rounded-full border border-border/80" />
      <div className="absolute inset-[32%] rounded-full border border-dashed border-primary/30" />
      <motion.div
        className="absolute left-1/2 top-1/2 z-10 flex h-28 w-28 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full bg-primary text-center text-white shadow-[0_0_40px_rgba(6,59,45,0.35)]"
        animate={{ scale: [1, 1.04, 1] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
      >
        <span className="text-[10px] uppercase tracking-[0.18em] text-white/70">
          Orchestrator
        </span>
        <span className="mt-1 px-2 text-xs font-semibold leading-tight">
          Coordinating evidence
        </span>
      </motion.div>
      {AGENTS.map((agent, index) => (
        <motion.div
          key={agent.id}
          className="absolute z-20 max-w-[120px] rounded-xl border border-border bg-surface/95 px-2.5 py-2 shadow-sm backdrop-blur"
          style={positions[index]}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 * index, duration: 0.45 }}
        >
          <p className="text-[10px] font-medium text-primary">Agent 0{index + 1}</p>
          <p className="text-xs font-semibold leading-snug text-foreground">
            {agent.name}
          </p>
        </motion.div>
      ))}
    </div>
  );
}
