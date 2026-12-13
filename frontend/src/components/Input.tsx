import type { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: string;
}

export function Input({ error, className = "", id, ...props }: InputProps) {
  return (
    <input
      id={id}
      className={`w-full rounded-md border bg-bg-surface px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-bg-base ${
        error ? "border-state-error" : "border-border-default"
      } ${className}`}
      aria-describedby={error && id ? `${id}-error` : undefined}
      {...props}
    />
  );
}
