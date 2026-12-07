import * as React from "react";

export type ChipVariant = "teal" | "subtle" | "success" | "warning" | "error";

interface ChipProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: ChipVariant;
  pill?: boolean;
}

const variantMap: Record<ChipVariant, string> = {
  teal: "bg-teal-tint text-primary-on-tint border border-primary/15",
  subtle: "bg-surface-subtle text-text-secondary border border-border",
  success: "bg-teal-tint text-success border border-success/20",
  warning: "bg-amber-50 text-warning border border-warning/20",
  error: "bg-error-tint text-error border border-error/20",
};

export function Chip({
  variant = "teal",
  pill = false,
  className = "",
  children,
  ...props
}: ChipProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium ${
        pill ? "rounded-full" : "rounded-chip"
      } ${variantMap[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
