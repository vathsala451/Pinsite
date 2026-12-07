import { MapPin } from "lucide-react";
import Link from "next/link";

interface BrandMarkProps {
  href?: string;
  size?: "sm" | "md";
}

export function BrandMark({ href = "/", size = "md" }: BrandMarkProps) {
  const boxSize = size === "sm" ? "w-8 h-8 rounded-[10px]" : "w-10 h-10 rounded-xl";
  const iconSize = size === "sm" ? "w-4 h-4" : "w-5 h-5";
  const textSize = size === "sm" ? "text-lg" : "text-xl";

  const content = (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={`${boxSize} bg-primary text-white flex items-center justify-center shrink-0`}
      >
        <MapPin className={iconSize} strokeWidth={1.5} />
      </span>
      <span
        className={`font-headline font-bold tracking-tight text-text-primary ${textSize}`}
      >
        Pinsite
      </span>
    </span>
  );

  if (!href) return content;

  return (
    <Link
      href={href}
      className="inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 rounded-lg"
    >
      {content}
    </Link>
  );
}
