import type { ReactNode } from "react";

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl border border-border-default bg-bg-surface p-5 transition-colors duration-150 hover:bg-bg-elevated ${className}`}
    >
      {children}
    </div>
  );
}
