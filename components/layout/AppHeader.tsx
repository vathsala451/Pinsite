import Link from "next/link";
import { Plus } from "lucide-react";
import { UserMenu } from "@/components/auth/UserMenu";
import { getCurrentUser } from "@/lib/auth/session";
import { BrandMark } from "@/components/ui/BrandMark";

interface AppHeaderProps {
  activePath?: "sites" | "new";
}

export async function AppHeader({ activePath }: AppHeaderProps) {
  const user = await getCurrentUser();
  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-surface/95 border-b border-border shadow-soft">
      <div className="h-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 flex items-center justify-between gap-4">
        <BrandMark href="/" size="sm" />

        <nav
          aria-label="Application navigation"
          className="flex items-center gap-3 sm:gap-6 min-w-0"
        >
          <Link
            href="/sites"
            className={`hidden sm:inline text-sm font-medium whitespace-nowrap transition-colors ${
              activePath === "sites"
                ? "text-primary font-semibold"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            My websites
          </Link>
          <Link
            href="/#build"
            className="inline-flex items-center gap-1.5 bg-primary text-white px-3 sm:px-4 py-2 rounded-[10px] text-sm font-medium hover:bg-primary-hover transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" strokeWidth={1.5} />
            <span className="sm:hidden">New</span>
            <span className="hidden sm:inline">New website</span>
          </Link>
          {user ? (
            <div className="shrink-0">
              <UserMenu user={user} />
            </div>
          ) : (
            <Link
              href="/signin"
              className="text-sm font-medium text-text-secondary hover:text-text-primary transition-colors"
            >
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
