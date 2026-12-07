"use client";

import * as React from "react";
import { ArrowRight, Check, ChevronDown } from "lucide-react";
import type { CustomSection, SectionId } from "@/lib/ai/schema";

export interface CustomSectionTheme {
  bg: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  muted: string;
  border: string;
  accent: string;
  onAccent: string;
  headingFont?: string;
  headingClass?: string;
  cardRadiusClass?: string;
  btnRadiusClass?: string;
}

interface CustomSectionBlockProps {
  section: CustomSection;
  theme: CustomSectionTheme;
  onSelectSection?: (sectionId: SectionId) => void;
}

function isExternalHref(href: string): boolean {
  return href.startsWith("http://") || href.startsWith("https://");
}

export function CustomSectionBlock({
  section,
  theme,
  onSelectSection,
}: CustomSectionBlockProps) {
  const editable = Boolean(onSelectSection);
  const cardRadius = theme.cardRadiusClass ?? "rounded-xl";
  const btnRadius = theme.btnRadiusClass ?? "rounded-lg";
  const headingStyle = theme.headingFont
    ? { fontFamily: theme.headingFont }
    : undefined;
  const headingCls = theme.headingClass ?? "font-semibold tracking-tight";

  const wrapperProps = {
    id: section.id,
    onClick: editable ? () => onSelectSection?.(section.id) : undefined,
    className: `py-14 sm:py-20 ${
      editable
        ? "cursor-pointer hover:outline hover:outline-2 hover:-outline-offset-2 hover:outline-[color:var(--tp-accent,#0F766E)]"
        : ""
    }`,
  };

  const cta =
    section.ctaLabel?.trim() && section.ctaHref?.trim() ? (
      <a
        href={section.ctaHref.trim()}
        target={isExternalHref(section.ctaHref.trim()) ? "_blank" : undefined}
        rel={
          isExternalHref(section.ctaHref.trim())
            ? "noopener noreferrer"
            : undefined
        }
        onClick={(e) => e.stopPropagation()}
        className={`inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold transition-opacity hover:opacity-90 ${btnRadius}`}
        style={
          section.layout === "banner"
            ? { backgroundColor: theme.onAccent, color: theme.accent }
            : { backgroundColor: theme.accent, color: theme.onAccent }
        }
      >
        <span>{section.ctaLabel.trim()}</span>
        <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
      </a>
    ) : null;

  if (section.layout === "banner") {
    return (
      <section
        {...wrapperProps}
        style={{ backgroundColor: theme.accent, color: theme.onAccent }}
      >
        <div className="max-w-5xl mx-auto px-5 sm:px-8 text-center space-y-4">
          {section.eyebrow?.trim() && (
            <p className="text-xs font-semibold uppercase tracking-[0.2em] opacity-85">
              {section.eyebrow.trim()}
            </p>
          )}
          <h2
            className={`text-3xl sm:text-5xl leading-tight ${headingCls}`}
            style={headingStyle}
          >
            {section.heading}
          </h2>
          {section.body?.trim() && (
            <p className="text-base sm:text-lg opacity-90 max-w-2xl mx-auto leading-relaxed whitespace-pre-line">
              {section.body.trim()}
            </p>
          )}
          {cta && <div className="pt-2">{cta}</div>}
        </div>
      </section>
    );
  }

  if (section.layout === "cards") {
    const items = section.items ?? [];
    return (
      <section
        {...wrapperProps}
        style={{ backgroundColor: theme.surfaceAlt, color: theme.text }}
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-8">
          <div className="max-w-2xl space-y-2">
            {section.eyebrow?.trim() && (
              <p
                className="text-xs font-semibold uppercase tracking-[0.2em]"
                style={{ color: theme.accent }}
              >
                {section.eyebrow.trim()}
              </p>
            )}
            <h2
              className={`text-3xl sm:text-4xl leading-tight ${headingCls}`}
              style={headingStyle}
            >
              {section.heading}
            </h2>
            {section.body?.trim() && (
              <p className="text-sm sm:text-base leading-relaxed whitespace-pre-line" style={{ color: theme.muted }}>
                {section.body.trim()}
              </p>
            )}
          </div>

          {items.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {items.map((item, idx) => (
                <div
                  key={`${item.title}-${idx}`}
                  className={`p-5 sm:p-6 border flex gap-3 ${cardRadius}`}
                  style={{
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                  }}
                >
                  <Check
                    className="w-5 h-5 shrink-0 mt-0.5"
                    strokeWidth={1.5}
                    style={{ color: theme.accent }}
                  />
                  <div>
                    <h3 className="font-semibold text-base">{item.title}</h3>
                    {item.description?.trim() && (
                      <p
                        className="text-sm mt-1 leading-relaxed"
                        style={{ color: theme.muted }}
                      >
                        {item.description.trim()}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {cta && <div>{cta}</div>}
        </div>
      </section>
    );
  }

  if (section.layout === "faq") {
    const items = section.items ?? [];
    return (
      <section
        {...wrapperProps}
        style={{ backgroundColor: theme.bg, color: theme.text }}
      >
        <div className="max-w-4xl mx-auto px-5 sm:px-8 space-y-8">
          <div className="space-y-2">
            {section.eyebrow?.trim() && (
              <p
                className="text-xs font-semibold uppercase tracking-[0.2em]"
                style={{ color: theme.accent }}
              >
                {section.eyebrow.trim()}
              </p>
            )}
            <h2
              className={`text-3xl sm:text-4xl leading-tight ${headingCls}`}
              style={headingStyle}
            >
              {section.heading}
            </h2>
            {section.body?.trim() && (
              <p className="text-sm sm:text-base leading-relaxed whitespace-pre-line" style={{ color: theme.muted }}>
                {section.body.trim()}
              </p>
            )}
          </div>

          {items.length > 0 && (
            <div className="space-y-3">
              {items.map((item, idx) => (
                <details
                  key={`${item.title}-${idx}`}
                  onClick={(e) => e.stopPropagation()}
                  className={`border p-5 group ${cardRadius}`}
                  style={{
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                  }}
                >
                  <summary className="flex items-center justify-between gap-4 font-semibold text-base cursor-pointer list-none">
                    <span>{item.title}</span>
                    <ChevronDown
                      className="w-4 h-4 shrink-0 transition-transform group-open:rotate-180"
                      style={{ color: theme.muted }}
                      strokeWidth={1.5}
                    />
                  </summary>
                  {item.description?.trim() && (
                    <p
                      className="text-sm mt-3 leading-relaxed whitespace-pre-line"
                      style={{ color: theme.muted }}
                    >
                      {item.description.trim()}
                    </p>
                  )}
                </details>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  // Default: "text" editorial section
  return (
    <section
      {...wrapperProps}
      style={{ backgroundColor: theme.bg, color: theme.text }}
    >
      <div className="max-w-4xl mx-auto px-5 sm:px-8 space-y-4">
        {section.eyebrow?.trim() && (
          <p
            className="text-xs font-semibold uppercase tracking-[0.2em]"
            style={{ color: theme.accent }}
          >
            {section.eyebrow.trim()}
          </p>
        )}
        <h2
          className={`text-3xl sm:text-4xl leading-tight ${headingCls}`}
          style={headingStyle}
        >
          {section.heading}
        </h2>
        {section.body?.trim() && (
          <p
            className="text-base leading-relaxed whitespace-pre-line"
            style={{ color: theme.muted }}
          >
            {section.body.trim()}
          </p>
        )}
        {cta && <div className="pt-2">{cta}</div>}
      </div>
    </section>
  );
}
