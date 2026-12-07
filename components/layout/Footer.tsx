import { BrandMark } from "@/components/ui/BrandMark";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-surface border-t border-border py-12 px-4 sm:px-6 lg:px-12">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
        <BrandMark href="/" size="sm" />
        <div className="text-sm text-text-secondary font-medium">
          Built with Pinsite
        </div>
        <div className="text-sm text-text-secondary">
          © {year} Pinsite. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
