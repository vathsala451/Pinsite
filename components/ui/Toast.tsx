"use client";

import * as React from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export type ToastType = "success" | "error" | "info";

export interface ToastProps {
  open: boolean;
  message: string;
  type?: ToastType;
  onClose: () => void;
}

export function Toast({
  open,
  message,
  type = "info",
  onClose,
}: ToastProps) {
  React.useEffect(() => {
    if (!open) return;
    const timer = setTimeout(onClose, 3500);
    return () => clearTimeout(timer);
  }, [open, onClose]);

  if (!open) return null;

  const styles: Record<ToastType, string> = {
    success: "bg-surface border-success/30 text-text-primary",
    error: "bg-error-tint border-error/30 text-error",
    info: "bg-surface border-border text-text-primary",
  };

  const Icon =
    type === "success"
      ? CheckCircle2
      : type === "error"
        ? AlertCircle
        : Info;

  const iconColor =
    type === "success"
      ? "text-success"
      : type === "error"
        ? "text-error"
        : "text-primary";

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm">
      <div
        className={`flex items-center gap-3 px-4 py-3 rounded-[10px] border shadow-soft ${styles[type]}`}
        role="status"
      >
        <Icon className={`w-4 h-4 shrink-0 ${iconColor}`} strokeWidth={1.5} />
        <span className="text-sm font-medium flex-1">{message}</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss notification"
          className="text-text-secondary hover:text-text-primary p-0.5"
        >
          <X className="w-4 h-4" strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}
