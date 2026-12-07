"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bell,
  Building2,
  Check,
  Copy,
  CreditCard,
  ExternalLink,
  Globe,
  Layers,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
} from "lucide-react";
import type { UsageSummary } from "@/lib/auth/limits";
import type { NotificationPrefs } from "@/lib/db/schema";

export interface AccountProfileData {
  id: string;
  email: string;
  name: string | null;
  picture: string | null;
  phone: string | null;
  company: string | null;
  role: string | null;
  location: string | null;
  websiteUrl: string | null;
  bio: string | null;
  billingName: string | null;
  billingEmail: string | null;
  billingAddress: string | null;
  notificationPrefs: NotificationPrefs | null;
  plan: "free" | "starter" | "growth";
  billingCycle: "monthly" | "annual";
  createdAt: number;
  lastLoginAt: number;
  hasPassword: boolean;
  hasGoogle: boolean;
}

export interface OwnedSiteLink {
  id: string;
  slug: string;
  name: string;
  status: "draft" | "published";
}

type SettingsTab = "profile" | "notifications" | "password" | "billing" | "plans";

interface AccountSettingsClientProps {
  initialProfile: AccountProfileData;
  initialUsage: UsageSummary;
  sites: OwnedSiteLink[];
  initialTab?: string;
}

const inputClass =
  "w-full px-3.5 py-2.5 bg-surface border border-border rounded-[10px] text-sm text-text-primary placeholder:text-text-secondary/65 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary";

function formatDate(ms: number): string {
  return new Date(ms).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function AccountSettingsClient({
  initialProfile,
  initialUsage,
  sites,
  initialTab,
}: AccountSettingsClientProps) {
  const router = useRouter();
  const validTab: SettingsTab =
    initialTab === "notifications" ||
    initialTab === "password" ||
    initialTab === "billing" ||
    initialTab === "plans"
      ? initialTab
      : "profile";

  const [tab, setTab] = React.useState<SettingsTab>(validTab);
  const [profile, setProfile] = React.useState<AccountProfileData>(initialProfile);

  // Profile form state
  const [name, setName] = React.useState(initialProfile.name ?? "");
  const [phone, setPhone] = React.useState(initialProfile.phone ?? "");
  const [company, setCompany] = React.useState(initialProfile.company ?? "");
  const [role, setRole] = React.useState(initialProfile.role ?? "");
  const [location, setLocation] = React.useState(initialProfile.location ?? "");
  const [websiteUrl, setWebsiteUrl] = React.useState(initialProfile.websiteUrl ?? "");
  const [bio, setBio] = React.useState(initialProfile.bio ?? "");

  // Notifications state
  const [weeklySummary, setWeeklySummary] = React.useState(
    initialProfile.notificationPrefs?.weeklySummary ?? true
  );
  const [placesRefreshAlerts, setPlacesRefreshAlerts] = React.useState(
    initialProfile.notificationPrefs?.placesRefreshAlerts ?? true
  );
  const [productUpdates, setProductUpdates] = React.useState(
    initialProfile.notificationPrefs?.productUpdates ?? false
  );

  // Billing form state
  const [billingName, setBillingName] = React.useState(
    initialProfile.billingName ?? initialProfile.name ?? ""
  );
  const [billingEmail, setBillingEmail] = React.useState(
    initialProfile.billingEmail ?? initialProfile.email
  );
  const [billingAddress, setBillingAddress] = React.useState(
    initialProfile.billingAddress ?? ""
  );
  const [billingCycle, setBillingCycle] = React.useState<"monthly" | "annual">(
    initialProfile.billingCycle ?? "monthly"
  );

  // Password form state
  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");

  // Feedback state
  const [saving, setSaving] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [copiedId, setCopiedId] = React.useState(false);

  function switchTab(next: SettingsTab) {
    setTab(next);
    setFeedback(null);
  }

  async function savePatch(payload: Record<string, unknown>, successMsg: string) {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        ok: boolean;
        profile?: AccountProfileData;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.profile) {
        setFeedback({
          type: "error",
          text: data.error || "Failed to save changes.",
        });
        return;
      }
      setProfile(data.profile);
      setFeedback({ type: "success", text: successMsg });
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "Network error saving settings.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    await savePatch(
      {
        name,
        phone,
        company,
        role,
        location,
        websiteUrl,
        bio,
      },
      "Profile details saved."
    );
  }

  async function handleSaveNotifications(e: React.FormEvent) {
    e.preventDefault();
    await savePatch(
      {
        notificationPrefs: {
          weeklySummary,
          placesRefreshAlerts,
          productUpdates,
        },
      },
      "Notification preferences saved."
    );
  }

  async function handleSaveBilling(e: React.FormEvent) {
    e.preventDefault();
    await savePatch(
      {
        billingName,
        billingEmail,
        billingAddress,
        billingCycle,
      },
      "Billing details saved."
    );
  }

  async function handleSavePassword(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    if (newPassword !== confirmPassword) {
      setFeedback({ type: "error", text: "New passwords do not match." });
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/account/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: profile.hasPassword ? currentPassword : undefined,
          newPassword,
        }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setFeedback({
          type: "error",
          text: data.error || "Could not update password.",
        });
        return;
      }
      setProfile((prev) => ({ ...prev, hasPassword: true }));
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setFeedback({
        type: "success",
        text: profile.hasPassword
          ? "Password updated."
          : "Password set. You can now sign in with Email or Google.",
      });
    } catch {
      setFeedback({ type: "error", text: "Network error updating password." });
    } finally {
      setSaving(false);
    }
  }

  async function copyUserId() {
    try {
      await navigator.clipboard.writeText(profile.id);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  }

  const initial = (profile.name || profile.email || "?")
    .trim()
    .charAt(0)
    .toUpperCase();

  const navBtnClass = (active: boolean) =>
    `w-full flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-sm font-medium transition-colors text-left ${
      active
        ? "bg-teal-tint text-primary-on-tint font-semibold"
        : "text-text-secondary hover:text-text-primary hover:bg-surface-subtle"
    }`;

  const plans = [
    {
      id: "free" as const,
      name: "Free",
      monthly: "$0",
      annual: "$0",
      cadence: "forever",
      current: profile.plan === "free",
      features: [
        `Up to ${initialUsage.sites.limit} websites`,
        `${initialUsage.generationsToday.limit} AI site generations / day`,
        "Your own /s/{slug} site URL",
        "Automatic Google hours & review sync",
        "All 9 templates & 45 theme variants",
      ],
    },
    {
      id: "starter" as const,
      name: "Starter",
      monthly: "$15",
      annual: "$12",
      cadence: "per month",
      current: profile.plan === "starter",
      features: [
        "Everything in Free",
        "Custom domain connection (planned)",
        "Remove Pinsite footer badge (planned)",
        "Expanded photo uploads & SEO tools",
      ],
    },
    {
      id: "growth" as const,
      name: "Growth",
      monthly: "$49",
      annual: "$39",
      cadence: "per month",
      current: profile.plan === "growth",
      features: [
        "Everything in Starter",
        "Up to 5 business locations",
        "Centralized multi-site management",
        "Exportable structured config",
      ],
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Navigation Sidebar */}
        <aside className="lg:col-span-3 bg-surface border border-border rounded-card p-4 space-y-6">
          <Link
            href="/sites"
            className="inline-flex items-center gap-2 text-xs font-semibold text-text-secondary hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
            Back to My websites
          </Link>

          <div className="flex items-center gap-3 pb-4 border-b border-border">
            <div className="w-10 h-10 rounded-full overflow-hidden border border-border bg-teal-tint-alt text-primary-on-tint text-sm font-semibold flex items-center justify-center shrink-0">
              {profile.picture ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.picture}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                initial
              )}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-text-primary truncate">
                {profile.name || "Pinsite Account"}
              </p>
              <p className="text-xs text-text-secondary truncate">{profile.email}</p>
            </div>
          </div>

          <div className="space-y-1">
            <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-text-secondary mb-1.5">
              Account
            </p>
            <button
              type="button"
              onClick={() => switchTab("profile")}
              className={navBtnClass(tab === "profile")}
            >
              <User className="w-4 h-4 shrink-0" strokeWidth={1.5} />
              Profile
            </button>
            <button
              type="button"
              onClick={() => switchTab("notifications")}
              className={navBtnClass(tab === "notifications")}
            >
              <Bell className="w-4 h-4 shrink-0" strokeWidth={1.5} />
              Notifications
            </button>
          </div>

          <div className="space-y-1">
            <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-text-secondary mb-1.5">
              Security
            </p>
            <button
              type="button"
              onClick={() => switchTab("password")}
              className={navBtnClass(tab === "password")}
            >
              <Lock className="w-4 h-4 shrink-0" strokeWidth={1.5} />
              Password
            </button>
          </div>

          {sites.length > 0 && (
            <div className="space-y-1">
              <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-text-secondary mb-1.5">
                Websites ({sites.length})
              </p>
              {sites.map((site) => (
                <Link
                  key={site.id}
                  href={`/editor/${site.id}`}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-[10px] text-sm text-text-secondary hover:text-text-primary hover:bg-surface-subtle transition-colors"
                >
                  <span className="truncate">{site.name}</span>
                  <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-surface-subtle border border-border text-text-secondary shrink-0">
                    {site.status === "published" ? "Live" : "Draft"}
                  </span>
                </Link>
              ))}
            </div>
          )}

          <div className="space-y-1">
            <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-text-secondary mb-1.5">
              Billing
            </p>
            <button
              type="button"
              onClick={() => switchTab("billing")}
              className={navBtnClass(tab === "billing")}
            >
              <CreditCard className="w-4 h-4 shrink-0" strokeWidth={1.5} />
              Manage Billing
            </button>
            <button
              type="button"
              onClick={() => switchTab("plans")}
              className={navBtnClass(tab === "plans")}
            >
              <Layers className="w-4 h-4 shrink-0" strokeWidth={1.5} />
              Plans
            </button>
          </div>
        </aside>

        {/* Main Settings Panel */}
        <section className="lg:col-span-9 space-y-6">
          {feedback && (
            <div
              role="status"
              className={`rounded-[10px] border px-4 py-3 text-sm font-medium ${
                feedback.type === "success"
                  ? "bg-teal-tint border-primary/25 text-primary-on-tint"
                  : "bg-error-tint border-error/25 text-error"
              }`}
            >
              {feedback.text}
            </div>
          )}

          {tab === "profile" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-headline-lg text-text-primary">Profile</h1>
                <p className="text-sm text-text-secondary mt-1">
                  Your personal and business account details across all of your Pinsite websites.
                </p>
              </div>

              <form
                onSubmit={handleSaveProfile}
                className="bg-surface border border-border rounded-card p-6 sm:p-8 space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-border">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full overflow-hidden border border-border bg-teal-tint-alt text-primary-on-tint text-lg font-semibold flex items-center justify-center shrink-0">
                      {profile.picture ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={profile.picture}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        initial
                      )}
                    </div>
                    <div>
                      <p className="text-base font-semibold text-text-primary">
                        {profile.name || "Your account"}
                      </p>
                      <p className="text-xs text-text-secondary">
                        Member since {formatDate(profile.createdAt)} · Last sign-in{" "}
                        {formatDate(profile.lastLoginAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {profile.hasGoogle && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-teal-tint text-primary-on-tint border border-primary/20">
                        <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.5} />
                        Google linked
                      </span>
                    )}
                    {profile.hasPassword && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-surface-subtle text-text-secondary border border-border">
                        <Mail className="w-3.5 h-3.5" strokeWidth={1.5} />
                        Email password active
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="profile-email"
                      className="block text-sm font-medium text-text-primary"
                    >
                      Email
                    </label>
                    <input
                      id="profile-email"
                      type="email"
                      value={profile.email}
                      disabled
                      className={`${inputClass} bg-surface-subtle text-text-secondary cursor-not-allowed`}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="profile-name"
                      className="block text-sm font-medium text-text-primary"
                    >
                      Display name
                    </label>
                    <input
                      id="profile-name"
                      type="text"
                      required
                      maxLength={80}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className={inputClass}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="profile-phone"
                      className="block text-sm font-medium text-text-primary"
                    >
                      Phone number
                    </label>
                    <div className="relative">
                      <Phone
                        className="w-4 h-4 text-text-secondary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        strokeWidth={1.5}
                      />
                      <input
                        id="profile-phone"
                        type="tel"
                        maxLength={40}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className={`${inputClass} pl-10`}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="profile-company"
                      className="block text-sm font-medium text-text-primary"
                    >
                      Business / Company name
                    </label>
                    <div className="relative">
                      <Building2
                        className="w-4 h-4 text-text-secondary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        strokeWidth={1.5}
                      />
                      <input
                        id="profile-company"
                        type="text"
                        maxLength={120}
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="e.g. Sri Meenakshi Bhavan"
                        className={`${inputClass} pl-10`}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="profile-role"
                      className="block text-sm font-medium text-text-primary"
                    >
                      Role / Title
                    </label>
                    <input
                      id="profile-role"
                      type="text"
                      maxLength={80}
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      placeholder="Owner, Manager, Agency"
                      className={inputClass}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="profile-location"
                      className="block text-sm font-medium text-text-primary"
                    >
                      City / Location
                    </label>
                    <div className="relative">
                      <MapPin
                        className="w-4 h-4 text-text-secondary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        strokeWidth={1.5}
                      />
                      <input
                        id="profile-location"
                        type="text"
                        maxLength={120}
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="Bengaluru, India"
                        className={`${inputClass} pl-10`}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <label
                      htmlFor="profile-website"
                      className="block text-sm font-medium text-text-primary"
                    >
                      Primary website or portfolio URL
                    </label>
                    <div className="relative">
                      <Globe
                        className="w-4 h-4 text-text-secondary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        strokeWidth={1.5}
                      />
                      <input
                        id="profile-website"
                        type="url"
                        maxLength={200}
                        value={websiteUrl}
                        onChange={(e) => setWebsiteUrl(e.target.value)}
                        placeholder="https://yourbusiness.com"
                        className={`${inputClass} pl-10`}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <label
                      htmlFor="profile-bio"
                      className="block text-sm font-medium text-text-primary"
                    >
                      Bio / Notes
                    </label>
                    <textarea
                      id="profile-bio"
                      rows={3}
                      maxLength={500}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Short background about you or the businesses you manage."
                      className={`${inputClass} resize-y`}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-border">
                  <div className="flex items-center gap-2 text-xs text-text-secondary font-mono">
                    <span>User ID: {profile.id}</span>
                    <button
                      type="button"
                      onClick={() => void copyUserId()}
                      aria-label="Copy user ID"
                      className="p-1 rounded hover:bg-surface-subtle text-text-secondary hover:text-text-primary"
                    >
                      {copiedId ? (
                        <Check className="w-3.5 h-3.5 text-primary" strokeWidth={1.5} />
                      ) : (
                        <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                      )}
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-[10px] text-sm font-semibold hover:bg-primary-hover transition-colors disabled:opacity-60"
                  >
                    {saving && <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />}
                    <span>{saving ? "Saving..." : "Save changes"}</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {tab === "notifications" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-headline-lg text-text-primary">Notifications</h1>
                <p className="text-sm text-text-secondary mt-1">
                  Choose which email preferences are saved for your account.
                </p>
              </div>

              <form
                onSubmit={handleSaveNotifications}
                className="bg-surface border border-border rounded-card p-6 sm:p-8 space-y-5"
              >
                {[
                  {
                    id: "weekly",
                    label: "Weekly website summary",
                    desc: "Digest of published websites, hours sync status, and review highlights.",
                    checked: weeklySummary,
                    onChange: setWeeklySummary,
                  },
                  {
                    id: "places",
                    label: "Google Places refresh alerts",
                    desc: "Notify when Google Maps opening hours or contact details change.",
                    checked: placesRefreshAlerts,
                    onChange: setPlacesRefreshAlerts,
                  },
                  {
                    id: "updates",
                    label: "New templates & product updates",
                    desc: "Occasional notes when new industry templates or theme variants launch.",
                    checked: productUpdates,
                    onChange: setProductUpdates,
                  },
                ].map((item) => (
                  <label
                    key={item.id}
                    className="flex items-start justify-between gap-4 p-4 rounded-[10px] border border-border bg-background/60 cursor-pointer"
                  >
                    <div>
                      <p className="text-sm font-semibold text-text-primary">{item.label}</p>
                      <p className="text-xs text-text-secondary mt-0.5">{item.desc}</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={(e) => item.onChange(e.target.checked)}
                      className="mt-1 h-4 w-4 rounded border-border text-primary focus:ring-primary"
                    />
                  </label>
                ))}

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-[10px] text-sm font-semibold hover:bg-primary-hover transition-colors disabled:opacity-60"
                  >
                    {saving && <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />}
                    <span>{saving ? "Saving..." : "Save preferences"}</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {tab === "password" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-headline-lg text-text-primary">Password</h1>
                <p className="text-sm text-text-secondary mt-1">
                  {profile.hasPassword
                    ? "Update the password used to sign in with your email address."
                    : "Set a password so you can sign in with Email in addition to Google."}
                </p>
              </div>

              <form
                onSubmit={handleSavePassword}
                className="bg-surface border border-border rounded-card p-6 sm:p-8 space-y-5 max-w-xl"
              >
                {profile.hasPassword && (
                  <div className="space-y-1.5">
                    <label
                      htmlFor="pw-current"
                      className="block text-sm font-medium text-text-primary"
                    >
                      Current password
                    </label>
                    <input
                      id="pw-current"
                      type="password"
                      required
                      autoComplete="current-password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                )}

                <div className="space-y-1.5">
                  <label
                    htmlFor="pw-new"
                    className="block text-sm font-medium text-text-primary"
                  >
                    New password
                  </label>
                  <input
                    id="pw-new"
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className={inputClass}
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="pw-confirm"
                    className="block text-sm font-medium text-text-primary"
                  >
                    Confirm new password
                  </label>
                  <input
                    id="pw-confirm"
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
                    className={inputClass}
                  />
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-[10px] text-sm font-semibold hover:bg-primary-hover transition-colors disabled:opacity-60"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />}
                  <span>
                    {saving
                      ? "Updating..."
                      : profile.hasPassword
                        ? "Update password"
                        : "Set password"}
                  </span>
                </button>
              </form>
            </div>
          )}

          {tab === "billing" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-headline-lg text-text-primary">Manage Billing</h1>
                <p className="text-sm text-text-secondary mt-1">
                  Review your current plan, live workspace usage, and billing contact details.
                </p>
              </div>

              <div className="bg-surface border border-border rounded-card p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-border">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                      Current plan
                    </span>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-2xl font-headline font-bold text-text-primary capitalize">
                        {profile.plan} Plan
                      </span>
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-teal-tint text-primary-on-tint border border-primary/20">
                        Active · $0/mo
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => switchTab("plans")}
                    className="px-4 py-2 rounded-[10px] border border-border bg-surface text-sm font-semibold text-text-primary hover:bg-surface-subtle transition-colors"
                  >
                    Compare plans
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-[10px] border border-border bg-background">
                    <div className="flex items-center justify-between text-xs text-text-secondary mb-2">
                      <span>Websites used</span>
                      <span className="font-semibold text-text-primary">
                        {initialUsage.sites.used} / {initialUsage.sites.limit}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-surface-subtle overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.round(
                              (initialUsage.sites.used / Math.max(1, initialUsage.sites.limit)) *
                                100
                            )
                          )}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="p-4 rounded-[10px] border border-border bg-background">
                    <div className="flex items-center justify-between text-xs text-text-secondary mb-2">
                      <span>AI generations today (24h)</span>
                      <span className="font-semibold text-text-primary">
                        {initialUsage.generationsToday.used} /{" "}
                        {initialUsage.generationsToday.limit}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-surface-subtle overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.round(
                              (initialUsage.generationsToday.used /
                                Math.max(1, initialUsage.generationsToday.limit)) *
                                100
                            )
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div className="rounded-[10px] bg-teal-tint border border-primary/20 px-4 py-3 text-xs text-primary-on-tint">
                  Billing preview: paid checkout and invoices are not active yet. You are on the Free plan with no charges.
                </div>
              </div>

              <form
                onSubmit={handleSaveBilling}
                className="bg-surface border border-border rounded-card p-6 sm:p-8 space-y-5"
              >
                <div>
                  <h2 className="text-headline-sm text-text-primary">Billing contact &amp; invoice details</h2>
                  <p className="text-xs text-text-secondary mt-0.5">
                    Saved to your profile for future plan upgrades and receipts.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="billing-name"
                      className="block text-sm font-medium text-text-primary"
                    >
                      Billing name / Business entity
                    </label>
                    <input
                      id="billing-name"
                      type="text"
                      maxLength={120}
                      value={billingName}
                      onChange={(e) => setBillingName(e.target.value)}
                      placeholder="Legal name or business"
                      className={inputClass}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="billing-email"
                      className="block text-sm font-medium text-text-primary"
                    >
                      Billing email
                    </label>
                    <input
                      id="billing-email"
                      type="email"
                      maxLength={180}
                      value={billingEmail}
                      onChange={(e) => setBillingEmail(e.target.value)}
                      placeholder="billing@business.com"
                      className={inputClass}
                    />
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <label
                      htmlFor="billing-address"
                      className="block text-sm font-medium text-text-primary"
                    >
                      Billing address / Tax ID (optional)
                    </label>
                    <textarea
                      id="billing-address"
                      rows={3}
                      maxLength={300}
                      value={billingAddress}
                      onChange={(e) => setBillingAddress(e.target.value)}
                      placeholder="Street address, city, postal code, and optional GST/VAT ID"
                      className={`${inputClass} resize-y`}
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-[10px] text-sm font-semibold hover:bg-primary-hover transition-colors disabled:opacity-60"
                  >
                    {saving && <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />}
                    <span>{saving ? "Saving..." : "Save billing details"}</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {tab === "plans" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-headline-lg text-text-primary">Plans &amp; pricing</h1>
                <p className="text-sm text-text-secondary mt-1">
                  Compare Pinsite workspace plans. Paid upgrades are currently in preview.
                </p>
              </div>

              <div className="bg-surface border border-border rounded-card p-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                    Current plan
                  </p>
                  <p className="text-2xl font-headline font-bold text-text-primary capitalize mt-1">
                    {profile.plan}
                  </p>
                </div>

                <div className="inline-flex items-center rounded-[10px] bg-surface-subtle border border-border p-1">
                  {(["monthly", "annual"] as const).map((cycle) => (
                    <button
                      key={cycle}
                      type="button"
                      onClick={() => setBillingCycle(cycle)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1.5 ${
                        billingCycle === cycle
                          ? "bg-surface text-text-primary border border-border shadow-sm"
                          : "text-text-secondary hover:text-text-primary"
                      }`}
                    >
                      <span className="capitalize">{cycle}</span>
                      {cycle === "annual" && (
                        <span className="px-1.5 py-0.5 rounded bg-teal-tint text-primary-on-tint text-[10px] font-semibold">
                          2 months off
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
                {plans.map((p) => (
                  <div
                    key={p.id}
                    className={`bg-surface rounded-card p-6 flex flex-col justify-between ${
                      p.id === "starter"
                        ? "border-2 border-primary"
                        : "border border-border"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <h2 className="text-headline-sm text-text-primary">{p.name}</h2>
                        {p.current && (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-teal-tint text-primary-on-tint">
                            Current
                          </span>
                        )}
                      </div>
                      <div className="mb-5">
                        <span className="font-headline font-bold text-3xl text-text-primary">
                          {billingCycle === "annual" ? p.annual : p.monthly}
                        </span>{" "}
                        <span className="text-xs text-text-secondary">{p.cadence}</span>
                      </div>
                      <ul className="space-y-2.5 text-sm text-text-secondary mb-6">
                        {p.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2">
                            <Check
                              className="w-4 h-4 text-primary shrink-0 mt-0.5"
                              strokeWidth={1.5}
                            />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {p.current ? (
                      <div className="w-full text-center py-2.5 rounded-[10px] bg-surface-subtle border border-border text-xs font-semibold text-text-secondary">
                        Current plan
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled
                        aria-disabled="true"
                        className="w-full py-2.5 rounded-[10px] bg-surface-subtle border border-border text-xs font-semibold text-text-secondary cursor-not-allowed opacity-80"
                      >
                        Coming soon
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {sites.length > 0 && (
                <div className="bg-surface border border-border rounded-card p-5 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-sm text-text-secondary">
                    Manage your {sites.length} website{sites.length === 1 ? "" : "s"} in the workspace dashboard.
                  </div>
                  <Link
                    href="/sites"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                  >
                    Go to My websites
                    <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </Link>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
