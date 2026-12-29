// Cincin progres melingkar bergaya Promptly dengan angka tabular untuk status kesiapan dan budget.
interface ProgressRingProps {
  value: number;
  max: number;
  size?: number;
  strokeWidth?: number;
  tone?: "earth" | "safe" | "warn" | "danger";
  label: string;
  sublabel?: string;
}

const STROKE_COLORS: Record<NonNullable<ProgressRingProps["tone"]>, string> = {
  earth: "var(--earth)",
  safe: "var(--safe-ink)",
  warn: "var(--warn-ink)",
  danger: "var(--danger-ink)",
};

export function ProgressRing({
  value,
  max,
  size = 56,
  strokeWidth = 4.5,
  tone = "earth",
  label,
  sublabel,
}: ProgressRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  const dashOffset = circumference * (1 - ratio);

  return (
    <div className="inline-flex items-center gap-3">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={STROKE_COLORS[tone]}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-[stroke-dashoffset] duration-300 ease-[var(--ease-out)]"
          />
        </svg>
        <span className="tabular absolute inset-0 flex items-center justify-center font-mono text-[11px] font-semibold text-[var(--ink-1)]">
          {Math.round(ratio * 100)}%
        </span>
      </div>
      <div className="min-w-0 leading-tight">
        <p className="tabular text-[13px] font-semibold text-[var(--ink-1)]">{label}</p>
        {sublabel ? <p className="mt-0.5 text-[11px] text-[var(--ink-3)]">{sublabel}</p> : null}
      </div>
    </div>
  );
}
