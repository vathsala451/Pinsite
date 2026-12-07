"use client";

import * as React from "react";

export interface TabItem {
  id: string;
  label: string;
  count?: number;
}

interface TabsProps {
  items: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  variant?: "underline" | "panel";
}

export function Tabs({
  items,
  activeId,
  onChange,
  variant = "underline",
}: TabsProps) {
  if (variant === "panel") {
    return (
      <div className="flex border-b border-border bg-surface">
        {items.map((item) => {
          const active = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              className={`flex-1 py-3 text-center text-sm font-medium transition-colors border-b-2 ${
                active
                  ? "text-primary border-primary font-semibold"
                  : "text-text-secondary border-transparent hover:text-text-primary"
              }`}
            >
              {item.label}
              {typeof item.count === "number" ? ` (${item.count})` : ""}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-6 border-b border-border">
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            className={`pb-3 text-sm font-medium transition-colors border-b-2 -mb-px ${
              active
                ? "text-primary border-primary font-semibold"
                : "text-text-secondary border-transparent hover:text-text-primary"
            }`}
          >
            {item.label}
            {typeof item.count === "number" ? ` (${item.count})` : ""}
          </button>
        );
      })}
    </div>
  );
}
