export function SkeletonCard() {
  return (
    <div className="glass-surface p-5 space-y-4">
      <div className="flex justify-between">
        <div className="w-10 h-10 rounded-lg bg-secondary animate-pulse_glow" />
        <div className="w-12 h-3 rounded bg-secondary animate-pulse_glow" />
      </div>
      <div className="w-20 h-7 rounded bg-secondary animate-pulse_glow" />
      <div className="w-16 h-3 rounded bg-secondary animate-pulse_glow" />
    </div>
  );
}

export function SkeletonTable({ rows = 5 }: { rows?: number }) {
  return (
    <div className="glass-surface overflow-hidden">
      <div className="p-4 border-b border-border">
        <div className="w-32 h-4 rounded bg-secondary animate-pulse_glow" />
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-4 px-6 py-4 border-b border-border last:border-0">
          {Array.from({ length: 5 }).map((_, j) => (
            <div key={j} className="flex-1 h-4 rounded bg-secondary animate-pulse_glow" />
          ))}
        </div>
      ))}
    </div>
  );
}
