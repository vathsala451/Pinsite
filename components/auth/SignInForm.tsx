"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, Loader2, Lock, Mail, User } from "lucide-react";

function GoogleG() {
  return (
    <svg viewBox="0 0 48 48" className="w-5 h-5" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.5 0 6.6 1.2 9.1 3.5l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"
      />
      <path
        fill="#FBBC05"
        d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"
      />
    </svg>
  );
}

interface SignInFormProps {
  nextPath: string;
  googleConfigured: boolean;
  initialError: string | null;
}

type EmailStep = "email" | "password" | "signup" | "google_only";

export function SignInForm({
  nextPath,
  googleConfigured,
  initialError,
}: SignInFormProps) {
  const router = useRouter();
  const [step, setStep] = React.useState<EmailStep>("email");
  const [email, setEmail] = React.useState("");
  const [name, setName] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [knownName, setKnownName] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(initialError);

  async function handleEmailCheck(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const trimmed = email.trim();
    if (!trimmed) {
      setError("Enter your email address to continue.");
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/auth/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "check", email: trimmed }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        step?: "password" | "signup" | "google_only";
        name?: string | null;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setError(data.error || "Please enter a valid email address.");
        return;
      }
      if (data.step === "google_only") {
        setKnownName(data.name ?? null);
        setStep("google_only");
        return;
      }
      setKnownName(data.name ?? null);
      setPassword("");
      setStep(data.step === "password" ? "password" : "signup");
    } catch {
      setError("Network error checking email. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleEmailAuth(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const payload =
        step === "signup"
          ? { action: "signup", email: email.trim(), name: name.trim(), password }
          : { action: "signin", email: email.trim(), password };
      const res = await fetch("/api/auth/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not sign in with email.");
        return;
      }
      router.push(nextPath);
      router.refresh();
    } catch {
      setError("Network error signing in. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="w-full max-w-md bg-surface border border-border rounded-card p-8 space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="text-headline-lg text-text-primary">Sign in to Pinsite</h1>
        <p className="text-sm text-text-secondary leading-relaxed">
          Your websites are saved to your account, so only you can edit and publish them.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-[10px] bg-error-tint border border-error/20 p-3 text-sm text-text-primary"
        >
          <AlertCircle className="w-4 h-4 text-error shrink-0 mt-0.5" strokeWidth={1.5} />
          <p>{error}</p>
        </div>
      )}

      {step === "google_only" ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-border">
            <button
              type="button"
              onClick={() => {
                setStep("email");
                setError(null);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-text-primary"
            >
              <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
              Change email
            </button>
            <span className="text-xs font-medium text-text-primary truncate max-w-[200px]">
              {email.trim()}
            </span>
          </div>

          <div className="rounded-[10px] border border-primary/25 bg-teal-tint p-4 space-y-1.5">
            <h2 className="text-sm font-semibold text-primary-on-tint">
              This account uses Google Sign-In
            </h2>
            <p className="text-xs text-text-secondary leading-relaxed">
              This email doesn&apos;t have an email password yet. Continue with Google below, and you can optionally set a password anytime in{" "}
              <span className="font-medium text-text-primary">Profile &amp; Billing → Password</span>.
            </p>
          </div>

          {googleConfigured ? (
            <a
              href={`/api/auth/google?next=${encodeURIComponent(
                nextPath
              )}&login_hint=${encodeURIComponent(email.trim())}`}
              className="w-full inline-flex items-center justify-center gap-3 px-4 py-3 rounded-[10px] border border-border bg-surface text-sm font-semibold text-text-primary hover:bg-surface-subtle transition-colors"
            >
              <GoogleG />
              Continue with Google as {email.trim()}
            </a>
          ) : (
            <p className="text-xs text-error">
              Google Sign-In is not configured in .env.
            </p>
          )}
        </div>
      ) : step === "email" ? (
        <>
          {googleConfigured ? (
            <a
              href={`/api/auth/google?next=${encodeURIComponent(nextPath)}`}
              className="w-full inline-flex items-center justify-center gap-3 px-4 py-3 rounded-[10px] border border-border bg-surface text-sm font-semibold text-text-primary hover:bg-surface-subtle transition-colors"
            >
              <GoogleG />
              Continue with Google
            </a>
          ) : (
            <div className="space-y-2">
              <span className="w-full inline-flex items-center justify-center gap-3 px-4 py-3 rounded-[10px] border border-border bg-surface-subtle text-sm font-semibold text-text-secondary cursor-not-allowed">
                <GoogleG />
                Continue with Google
              </span>
              <p className="text-xs text-text-secondary text-center">
                Google sign-in isn&apos;t configured yet — you can sign in with email below.
              </p>
            </div>
          )}

          <div className="relative flex items-center py-1">
            <div className="flex-1 border-t border-border" />
            <span className="px-3 text-xs font-medium text-text-secondary">or</span>
            <div className="flex-1 border-t border-border" />
          </div>

          <form onSubmit={handleEmailCheck} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="signin-email"
                className="block text-sm font-medium text-text-primary"
              >
                Email
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 text-text-secondary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.5}
                />
                <input
                  id="signin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-surface border border-border rounded-[10px] text-sm text-text-primary placeholder:text-text-secondary/70 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-[10px] bg-primary text-white text-sm font-semibold hover:bg-primary-hover transition-colors disabled:opacity-60"
            >
              {busy && <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />}
              <span>{busy ? "Checking..." : "Continue with Email"}</span>
            </button>
          </form>
        </>
      ) : (
        <form onSubmit={handleEmailAuth} className="space-y-4">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-border">
            <button
              type="button"
              onClick={() => {
                setStep("email");
                setError(null);
                setPassword("");
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-text-primary"
            >
              <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
              Change email
            </button>
            <span className="text-xs font-medium text-text-primary truncate max-w-[200px]">
              {email.trim()}
            </span>
          </div>

          <div className="space-y-1">
            <h2 className="text-base font-semibold text-text-primary">
              {step === "signup"
                ? "Create your Pinsite account"
                : knownName
                  ? `Welcome back, ${knownName}`
                  : "Enter your password"}
            </h2>
            <p className="text-xs text-text-secondary">
              {step === "signup"
                ? "Add your name and choose a password (at least 8 characters)."
                : "Enter your account password to sign in."}
            </p>
          </div>

          {step === "signup" && (
            <div className="space-y-1.5">
              <label
                htmlFor="signup-name"
                className="block text-sm font-medium text-text-primary"
              >
                Display name
              </label>
              <div className="relative">
                <User
                  className="w-4 h-4 text-text-secondary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.5}
                />
                <input
                  id="signup-name"
                  type="text"
                  required
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name or business name"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-surface border border-border rounded-[10px] text-sm text-text-primary placeholder:text-text-secondary/70 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="signin-password"
              className="block text-sm font-medium text-text-primary"
            >
              Password
            </label>
            <div className="relative">
              <Lock
                className="w-4 h-4 text-text-secondary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.5}
              />
              <input
                id="signin-password"
                type="password"
                required
                minLength={step === "signup" ? 8 : 1}
                autoComplete={step === "signup" ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={step === "signup" ? "At least 8 characters" : "Your password"}
                className="w-full pl-10 pr-3.5 py-2.5 bg-surface border border-border rounded-[10px] text-sm text-text-primary placeholder:text-text-secondary/70 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-[10px] bg-primary text-white text-sm font-semibold hover:bg-primary-hover transition-colors disabled:opacity-60"
          >
            {busy && <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />}
            <span>
              {busy
                ? step === "signup"
                  ? "Creating account..."
                  : "Signing in..."
                : step === "signup"
                  ? "Create account & continue"
                  : "Sign in"}
            </span>
          </button>
        </form>
      )}

      <p className="text-xs text-text-secondary text-center leading-relaxed">
        With Google sign-in we only read your name, email, and profile photo. Your websites stay private to your account.
      </p>
    </div>
  );
}
