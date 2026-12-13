const colorMap: Record<string, string> = {
  CONCERT: "bg-accent-primary/20 text-accent-hover",
  CONFERENCE: "bg-state-warning/20 text-state-warning",
  SPORTS: "bg-state-success/20 text-state-success",
  THEATRE: "bg-state-error/20 text-state-error",
  CONFIRMED: "bg-state-success/20 text-state-success",
  CANCELLED: "bg-state-error/20 text-state-error",
};

export function Badge({ label }: { label: string }) {
  const color = colorMap[label] ?? "bg-bg-elevated text-text-muted";
  return (
    <span
      className={`inline-block rounded-md px-2 py-0.5 text-xs font-medium uppercase tracking-wide ${color}`}
    >
      {label}
    </span>
  );
}
