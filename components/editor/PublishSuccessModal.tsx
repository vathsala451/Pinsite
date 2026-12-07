"use client";

import * as React from "react";
import Link from "next/link";
import { Check, Copy, Eye, Link2, Share2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

interface PublishSuccessModalProps {
  open: boolean;
  onClose: () => void;
  slug: string;
  appUrl: string;
}

export function PublishSuccessModal({
  open,
  onClose,
  slug,
  appUrl,
}: PublishSuccessModalProps) {
  const [copied, setCopied] = React.useState(false);
  const cleanBase = appUrl.replace(/\/+$/, "");
  const fullUrl = `${cleanBase}/s/${slug}`;
  const isLocal =
    cleanBase.includes("localhost") || cleanBase.includes("127.0.0.1");

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback ignored
    }
  }

  return (
    <Modal open={open} onClose={onClose} maxWidthClass="max-w-lg">
      <div className="flex flex-col items-center text-center">
        <div className="w-14 h-14 rounded-full bg-primary text-white flex items-center justify-center mb-5">
          <Check className="w-7 h-7" strokeWidth={1.75} />
        </div>

        <h2 className="text-headline-lg text-text-primary mb-2">
          Your website is published
        </h2>
        <p className="text-sm text-text-secondary mb-6 max-w-sm leading-relaxed">
          {isLocal
            ? "This link works on this computer until you deploy Pinsite."
            : "Anyone with this link can view your live website."}
        </p>

        {/* URL bar */}
        <div className="w-full bg-surface-subtle border border-border rounded-[10px] p-2.5 flex items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5 min-w-0 px-1.5">
            <Link2 className="w-4 h-4 text-primary shrink-0" strokeWidth={1.5} />
            <span className="text-sm font-medium text-text-primary truncate font-mono">
              {fullUrl}
            </span>
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={handleCopy}
            className="shrink-0"
          >
            <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>{copied ? "Copied!" : "Copy link"}</span>
          </Button>
        </div>

        <div
          className={`grid gap-3 w-full mb-6 ${
            isLocal ? "grid-cols-1" : "grid-cols-2"
          }`}
        >
          <Link
            href={`/s/${slug}`}
            target="_blank"
            className="w-full bg-primary text-white py-3 px-4 rounded-[10px] text-sm font-semibold flex items-center justify-center gap-2 hover:bg-primary-hover transition-colors"
          >
            <Eye className="w-4 h-4" strokeWidth={1.5} />
            <span>View site</span>
          </Link>

          {!isLocal && (
            <a
              href={`https://wa.me/?text=${encodeURIComponent(
                `Check out our website: ${fullUrl}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-surface border border-border text-text-primary py-3 px-4 rounded-[10px] text-sm font-medium flex items-center justify-center gap-2 hover:bg-surface-subtle transition-colors"
            >
              <Share2 className="w-4 h-4 text-primary" strokeWidth={1.5} />
              <span>Share on WhatsApp</span>
            </a>
          )}
        </div>

        <div className="pt-4 border-t border-border w-full">
          <span className="text-[11px] font-medium uppercase tracking-wider text-text-secondary">
            Built with Pinsite
          </span>
        </div>
      </div>
    </Modal>
  );
}
