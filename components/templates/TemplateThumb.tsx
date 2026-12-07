/* eslint-disable @next/next/no-img-element */
import type { TemplateSpec } from "@/lib/templates/registry";
import { getContrastText } from "@/components/site/restaurant/types";

type Layout = "split" | "full" | "arch" | "grid" | "firm" | "center";
const LAYOUTS: Record<string, Layout> = {
  "modern-cafe": "split",
  "heritage-stay": "full",
  "atelier-beauty": "arch",
  "clearcare-clinic": "split",
  "iron-pulse": "full",
  "fixit-pro": "split",
  "curate-store": "grid",
  "meridian-firm": "firm",
  "local-pro": "full",
};

const R = { none: "0px", sm: "4px", lg: "12px", pill: "999px" } as const;

/** Small static mock of a template's look, built from its design tokens. */
export function TemplateThumb({
  spec,
  className = "",
}: {
  spec: TemplateSpec;
  className?: string;
}) {
  const p = spec.palette;
  const hs = spec.heroStyle;
  const layout: Layout =
    hs === "overlay" ? "full" : hs === "split" ? "split" : hs === "centered" ? "center" : (LAYOUTS[spec.id] ?? "split");
  const dark = spec.mode === "dark";
  const radius = R[spec.radius];
  const btnText = getContrastText(spec.accent);
  const Bar = ({ w, o = 0.25 }: { w: string; o?: number }) => (
    <div style={{ width: w, height: 4, borderRadius: 2, backgroundColor: p.text, opacity: o }} />
  );
  const Button = () => (
    <div
      style={{
        backgroundColor: spec.accent,
        color: btnText,
        borderRadius: spec.radius === "pill" ? 999 : radius,
        fontSize: 7,
        fontWeight: 700,
        padding: "4px 9px",
        width: "fit-content",
        letterSpacing: 0.3,
      }}
    >
      {spec.offerings.action}
    </div>
  );
  const img = (cls: string, style?: React.CSSProperties) => (
    <img src={spec.previewImage} alt="" loading="lazy" className={`object-cover ${cls}`} style={style} />
  );

  return (
    <div
      aria-hidden
      className={`relative overflow-hidden aspect-[16/11] border ${className}`}
      style={{ backgroundColor: p.bg, borderColor: p.border, color: p.text }}
    >
      <div
        className="flex items-center justify-between px-3"
        style={{ height: 22, backgroundColor: dark ? p.surface : p.bg, borderBottom: `1px solid ${p.border}` }}
      >
        <span style={{ fontFamily: spec.fontHeading, fontSize: 9, fontWeight: 600 }}>{spec.themeName ?? spec.name}</span>
        <span className="flex gap-1.5"><Bar w="12px" /><Bar w="12px" /><Bar w="12px" /></span>
      </div>

      {layout === "split" && (
        <div className="grid grid-cols-2 gap-3 p-3 h-[calc(100%-22px)]">
          <div className="flex flex-col justify-center gap-2">
            <span style={{ fontFamily: spec.fontHeading, fontSize: 17, lineHeight: 1.05 }} className={spec.headingClass}>{spec.tagline.split(",")[0]}</span>
            <Bar w="90%" /><Bar w="70%" />
            <Button />
          </div>
          {img("w-full h-full", { borderRadius: spec.radius === "none" ? 0 : spec.radius === "sm" ? 4 : 14 })}
        </div>
      )}

      {layout === "center" && (
        <div className="p-3 flex flex-col items-center gap-1.5 h-[calc(100%-22px)]">
          <span style={{ fontFamily: spec.fontHeading, fontSize: 15, lineHeight: 1.05, textAlign: "center" }} className={spec.headingClass}>{spec.tagline.split(",")[0]}</span>
          <Bar w="55%" />
          <Button />
          {img("w-full flex-1 min-h-0 mt-1", { borderRadius: spec.radius === "none" ? 0 : spec.radius === "sm" ? 4 : 12 })}
        </div>
      )}

      {layout === "full" && (
        <div className="relative h-[calc(100%-22px)]">
          {img("absolute inset-0 w-full h-full")}
          <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.7), rgba(0,0,0,0.15))" }} />
          <div className="relative h-full flex flex-col justify-end gap-2 p-3 text-white">
            <span style={{ fontFamily: spec.fontHeading, fontSize: 19, lineHeight: 1.02 }} className={spec.headingClass}>{spec.tagline.split(",")[0]}</span>
            <Button />
          </div>
        </div>
      )}

      {layout === "arch" && (
        <div className="grid grid-cols-5 gap-3 p-3 h-[calc(100%-22px)]">
          <div className="col-span-3 flex flex-col justify-center gap-2">
            <span style={{ fontFamily: spec.fontHeading, fontSize: 18, lineHeight: 1.05 }} className={spec.headingClass}>{spec.tagline.split(",")[0]}</span>
            <Bar w="85%" /><Bar w="60%" />
            <Button />
          </div>
          {img("col-span-2 w-full h-full", { borderRadius: "999px 999px 0 0" })}
        </div>
      )}

      {layout === "grid" && (
        <div className="p-3 flex flex-col gap-2 h-[calc(100%-22px)]">
          <span style={{ fontFamily: spec.fontHeading, fontSize: 20, lineHeight: 1 }} className={spec.headingClass}>{spec.tagline.split(",")[0]}</span>
          <div className="grid grid-cols-3 gap-1.5 flex-1 min-h-0">
            {img("col-span-2 w-full h-full")}
            <div className="flex flex-col gap-1.5">
              {img("w-full flex-1 min-h-0")}
              <div className="flex-1" style={{ backgroundColor: spec.accent }} />
            </div>
          </div>
        </div>
      )}

      {layout === "firm" && (
        <div className="h-[calc(100%-22px)] flex flex-col">
          <div className="grid grid-cols-3 flex-1">
            <div className="col-span-2 p-3 flex flex-col justify-center gap-2">
              <span style={{ fontFamily: spec.fontHeading, fontSize: 15, lineHeight: 1.1 }}>{spec.tagline.split(",")[0]}</span>
              <Bar w="80%" /><Bar w="55%" />
            </div>
            <div className="p-3 flex flex-col justify-center gap-1.5" style={{ backgroundColor: spec.accent }}>
              <div style={{ height: 4, borderRadius: 2, backgroundColor: btnText, opacity: 0.8, width: "80%" }} />
              <div style={{ height: 4, borderRadius: 2, backgroundColor: btnText, opacity: 0.5, width: "60%" }} />
            </div>
          </div>
          {img("w-full h-[34%]")}
        </div>
      )}
    </div>
  );
}
