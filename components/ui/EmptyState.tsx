import * as React from "react";
import { Globe } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export function EmptyState({
  title,
  description,
  icon,
  action,
}: EmptyStateProps) {
  return (
    <div className="bg-surface border border-border rounded-card p-10 md:p-12 text-center max-w-xl mx-auto flex flex-col items-center">
      <div className="w-16 h-16 rounded-full bg-teal-tint text-primary flex items-center justify-center mb-6">
        {icon ?? <Globe className="w-7 h-7" strokeWidth={1.5} />}
      </div>
      <h3 className="text-headline-md text-text-primary mb-2">{title}</h3>
      <p className="text-sm text-text-secondary mb-8 max-w-md leading-relaxed">
        {description}
      </p>
      {action}
    </div>
  );
}
