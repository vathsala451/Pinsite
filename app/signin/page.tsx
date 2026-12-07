import { redirect } from "next/navigation";
import { SignInForm } from "@/components/auth/SignInForm";
import { Footer } from "@/components/layout/Footer";
import { BrandMark } from "@/components/ui/BrandMark";
import { isGoogleAuthConfigured } from "@/lib/auth/google";
import { getCurrentUser, safeNextPath } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  not_configured:
    "Google sign-in isn't configured yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env, or continue with email below.",
  cancelled: "Sign-in was cancelled. You can try again whenever you're ready.",
  state: "That sign-in link expired. Please try again.",
  failed: "We couldn't complete Google sign-in. Please try again.",
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;
  const nextPath = safeNextPath(next);
  const user = await getCurrentUser();
  if (user) redirect(nextPath);

  const configured = isGoogleAuthConfigured();
  const message = error ? (ERRORS[error] ?? ERRORS.failed ?? null) : null;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="h-16 border-b border-border bg-surface flex items-center px-4 sm:px-6 lg:px-12">
        <BrandMark href="/" size="sm" />
      </header>
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <SignInForm
          nextPath={nextPath}
          googleConfigured={configured}
          initialError={message}
        />
      </main>
      <Footer />
    </div>
  );
}
