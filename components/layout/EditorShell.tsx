"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Monitor,
  Tablet,
  Smartphone,
  Undo2,
  Redo2,
  Eye,
  UploadCloud,
} from "lucide-react";
import { Chip } from "@/components/ui/Chip";
import { Button } from "@/components/ui/Button";

export type ViewportMode = "desktop" | "tablet" | "mobile";

interface EditorShellProps {
  siteName: string;
  status: "draft" | "published";
  viewport: ViewportMode;
  onViewportChange: (mode: ViewportMode) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  saveState: "saved" | "saving" | "error";
  onPreview: () => void;
  onPublish: () => void;
  isPublishing?: boolean;
  leftSidebar: React.ReactNode;
  rightInspector: React.ReactNode;
  children: React.ReactNode;
}

export function EditorShell({
  siteName,
  status,
  viewport,
  onViewportChange,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  saveState,
  onPreview,
  onPublish,
  isPublishing = false,
  leftSidebar,
  rightInspector,
  children,
}: EditorShellProps) {
  return (
    <div className="h-screen w-full flex flex-col overflow-hidden bg-background">
      {/* Full-screen Editor Top Bar */}
      <header className="h-14 bg-surface border-b border-border px-4 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/sites"
            aria-label="Back to My websites"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-surface-subtle transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          </Link>
          <span className="font-headline font-semibold text-base text-text-primary truncate">
            {siteName}
          </span>
          <Chip variant={status === "published" ? "teal" : "subtle"} pill>
            {status === "published" ? "Published" : "Draft"}
          </Chip>
        </div>

        {/* Viewport Toggle */}
        <div className="hidden md:flex items-center bg-surface-subtle border border-border rounded-[10px] p-1 gap-1">
          {(
            [
              { id: "desktop", label: "Desktop", Icon: Monitor },
              { id: "tablet", label: "Tablet", Icon: Tablet },
              { id: "mobile", label: "Mobile", Icon: Smartphone },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = viewport === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onViewportChange(id)}
                className={`px-3 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors ${
                  active
                    ? "bg-surface text-text-primary shadow-sm border border-border"
                    : "text-text-secondary hover:text-text-primary border border-transparent"
                }`}
              >
                <Icon className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:flex items-center gap-1 text-text-secondary">
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              aria-label="Undo"
              className="p-1.5 rounded-lg hover:bg-surface-subtle disabled:opacity-40 transition-colors"
            >
              <Undo2 className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              aria-label="Redo"
              className="p-1.5 rounded-lg hover:bg-surface-subtle disabled:opacity-40 transition-colors"
            >
              <Redo2 className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <span className="mx-1.5 text-border">|</span>
            <span className="text-xs text-text-secondary">
              {saveState === "saving"
                ? "Saving..."
                : saveState === "error"
                  ? "Save failed"
                  : "Saved"}
            </span>
          </div>

          <Button variant="secondary" size="sm" onClick={onPreview}>
            <Eye className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Preview</span>
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={onPublish}
            disabled={isPublishing}
          >
            <UploadCloud className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>{isPublishing ? "Publishing..." : "Publish"}</span>
          </Button>
        </div>
      </header>

      {/* Workspace 3-pane */}
      <div className="flex-1 flex overflow-hidden">
        <aside className="w-[280px] bg-surface border-r border-border flex flex-col shrink-0 overflow-hidden">
          {leftSidebar}
        </aside>
        <main className="flex-1 bg-surface-subtle p-4 md:p-6 overflow-auto flex items-start justify-center">
          {children}
        </main>
        <aside className="w-[300px] bg-surface border-l border-border flex flex-col shrink-0 overflow-y-auto">
          {rightInspector}
        </aside>
      </div>
    </div>
  );
}
