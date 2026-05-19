import { motion } from "motion/react";

interface StatBarProps {
  label: string;
  value: number;
  max?: number;
  color: "hunger" | "happiness" | "energy";
  animate?: boolean;
}

const colorConfig = {
  hunger: {
    bar: "#ff4466",
    glow: "#ff446655",
    track: "#ff44660f",
    text: "#ff4466",
    label: "text-red-400",
  },
  happiness: {
    bar: "#ffcc00",
    glow: "#ffcc0055",
    track: "#ffcc000f",
    text: "#ffcc00",
    label: "text-yellow-400",
  },
  energy: {
    bar: "#00ffff",
    glow: "#00ffff55",
    track: "#00ffff0f",
    text: "#00ffff",
    label: "text-cyan-400",
  },
};

function getStatusLabel(value: number, color: StatBarProps["color"]): string {
  if (color === "hunger") {
    if (value > 80) return "STARVING";
    if (value > 50) return "HUNGRY";
    if (value > 25) return "PECKISH";
    return "FULL";
  }
  if (color === "happiness") {
    if (value > 75) return "JOYFUL";
    if (value > 50) return "HAPPY";
    if (value > 25) return "MEH";
    return "SAD";
  }
  // energy
  if (value > 75) return "CHARGED";
  if (value > 50) return "GOOD";
  if (value > 25) return "TIRED";
  return "DRAINED";
}

export function StatBar({
  label,
  value,
  max = 100,
  color,
  animate = true,
}: StatBarProps) {
  const cfg = colorConfig[color];
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  const statusLabel = getStatusLabel(value, color);

  return (
    <div className="flex flex-col gap-1.5" data-ocid={`pet.stat.${color}`}>
      {/* Header row */}
      <div className="flex items-center justify-between">
        <span
          className={`font-mono text-xs font-bold uppercase tracking-widest ${cfg.label}`}
        >
          {label}
        </span>
        <div className="flex items-center gap-2">
          <span
            className="font-mono text-[10px] px-1.5 py-0.5 rounded-sm"
            style={{
              color: cfg.text,
              background: cfg.track,
              border: `1px solid ${cfg.glow}`,
            }}
          >
            {statusLabel}
          </span>
          <span
            className="font-mono text-xs font-bold tabular-nums"
            style={{ color: cfg.text }}
          >
            {Math.round(value)}/{max}
          </span>
        </div>
      </div>

      {/* Track */}
      <div
        className="relative h-4 rounded-sm overflow-hidden"
        style={{ background: cfg.track, border: `1px solid ${cfg.glow}` }}
        role="progressbar"
        tabIndex={0}
        aria-valuenow={Math.round(value)}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={`${label}: ${Math.round(value)} out of ${max}`}
      >
        {/* Pixel segments overlay */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: `repeating-linear-gradient(90deg, transparent, transparent 8px, ${cfg.track} 8px, ${cfg.track} 9px)`,
            zIndex: 2,
          }}
        />

        {/* Fill bar */}
        <motion.div
          className="h-full rounded-sm"
          style={{
            background: cfg.bar,
            boxShadow: `0 0 8px ${cfg.bar}, inset 0 1px 0 rgba(255,255,255,0.3)`,
          }}
          initial={animate ? { width: 0 } : { width: `${pct}%` }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}
