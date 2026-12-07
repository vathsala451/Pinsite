import Link from "next/link";
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";
import { MarketingHeader } from "@/components/layout/MarketingHeader";
import { Footer } from "@/components/layout/Footer";
import { LandingSearchForm } from "@/components/landing/LandingSearchForm";
import { HeroBeforeAfter } from "@/components/landing/HeroBeforeAfter";
import { ComparisonPreviewCard } from "@/components/landing/ComparisonPreviewCard";
import { TemplateThumb } from "@/components/templates/TemplateThumb";
import { Chip } from "@/components/ui/Chip";
import { getCurrentUser } from "@/lib/auth/session";
import { TEMPLATE_LIST, getTemplate } from "@/lib/templates/registry";

export const dynamic = "force-dynamic";

const steps = [
  {
    n: "01",
    title: "Sign in",
    body: "Continue with Google so your websites are saved to your account.",
  },
  {
    n: "02",
    title: "Paste your Maps link",
    body: "Drop a Google Maps URL or search your business name, then confirm the match.",
  },
  {
    n: "03",
    title: "Pick a look",
    body: "Start from one of nine templates, each in five themes. Switch any time from the editor.",
  },
  {
    n: "04",
    title: "Edit & publish",
    body: "Adjust sections, colours and photos, then publish to your Pinsite URL.",
  },
];

const pricingTiers = [
  {
    name: "Free",
    price: "$0",
    description: "Sign in with Google and build up to 3 websites from your Google Maps listings.",
    features: [
      "Your own /s/{slug} site URL",
      "Automatic refresh of hours & reviews",
      "Mobile-responsive category layout",
    ],
    highlighted: false,
  },
  {
    name: "Starter",
    price: "$15",
    badge: "Most Popular",
    description: "Planned tier for hosted publishing and expanded theme controls.",
    features: [
      "Hosted public site URL",
      "Scheduled Google data refresh",
      "Additional font & color presets",
      "Multi-section editor controls",
    ],
    highlighted: true,
  },
  {
    name: "Growth",
    price: "$49",
    description: "Planned tier for multi-location businesses and agencies.",
    features: [
      "Up to 5 business locations",
      "Centralized site management",
      "Exportable structured config",
      "Priority support",
    ],
    highlighted: false,
  },
];

const faqs = [
  {
    q: "How does Pinsite get my business information?",
    a: "We connect directly with the official Google Places API (New) to fetch your real photos, reviews, business hours, address, and contact details.",
  },
  {
    q: "Why do I need to sign in?",
    a: "Signing in with Google keeps your websites tied to your account so only you can edit and publish them. We only read your name, email and profile photo.",
  },
  {
    q: "Can I change the design after it's generated?",
    a: "Yes. Open the Templates tab in the editor to preview and switch between templates at any time. Your photos, copy, hours and reviews carry over.",
  },
  {
    q: "Do I need any technical or coding skills?",
    a: "None at all. Paste your Google Maps link or search by business name and Pinsite builds a structured, editable website automatically.",
  },
  {
    q: "What happens if my hours or reviews change on Google?",
    a: "Hours, ratings, and reviews refresh automatically from Google on a regular ~24-hour cache cycle, without inventing or altering customer reviews.",
  },
  {
    q: "Can I use my own custom domain name?",
    a: "Custom domains are planned for a future release. Currently, published sites are served locally at http://localhost:3000/s/{slug} until you deploy.",
  },
  {
    q: "Can I edit the content after it's generated?",
    a: "Yes. The built-in editor lets you reorder or hide sections, adjust accent colors and fonts, choose Google photos, and add optional owner details.",
  },
];

export default async function LandingPage({
  searchParams,
}: {
  searchParams: Promise<{ template?: string }>;
}) {
  const { template } = await searchParams;
  const user = await getCurrentUser();
  const chosen = getTemplate(template);

  return (
    <div className="min-h-screen flex flex-col bg-background text-text-body">
      <MarketingHeader user={user} />

      <main className="flex-1 pt-20">
        {/* Hero */}
        <section className="px-4 sm:px-6 lg:px-12 pt-12 pb-20 lg:pt-16 lg:pb-24 border-b border-border">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 flex flex-col items-start space-y-6">
              <Chip variant="teal" pill className="px-3.5 py-1.5 tracking-wide uppercase">
                <span className="w-2 h-2 rounded-full bg-primary" />
                Google Maps to website
              </Chip>

              <h1 className="text-headline-xl lg:text-[48px] lg:leading-[56px] font-bold text-text-primary tracking-tight">
                Your Google Maps listing, turned into a real website.
              </h1>

              <p className="text-base sm:text-lg text-text-secondary max-w-xl leading-relaxed">
                Pick a template, paste your Maps link, and Pinsite builds an editable website from your real photos, hours and reviews. Hours, ratings and reviews refresh automatically from Google.
              </p>

              <LandingSearchForm
                id="build"
                variant="hero"
                signedIn={Boolean(user)}
                template={chosen?.id ?? null}
              />

              <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs font-medium text-text-secondary pt-1">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary" strokeWidth={1.5} />
                  <span>Real Google data only</span>
                </div>
                <span className="text-border">•</span>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-primary" strokeWidth={1.5} />
                  <span>No fake reviews</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <HeroBeforeAfter />
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="py-16 bg-surface border-b border-border px-4 sm:px-6 lg:px-12">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-headline-lg text-text-primary text-center mb-10">
              From listing to live site in four steps
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {steps.map((step) => (
                <div key={step.n} className="flex items-start gap-4 p-4">
                  <div className="w-10 h-10 rounded-[10px] bg-teal-tint-alt text-primary-on-tint flex items-center justify-center shrink-0 font-headline font-bold text-sm">
                    {step.n}
                  </div>
                  <div>
                    <h3 className="font-headline font-semibold text-base text-text-primary mb-1">
                      {step.title}
                    </h3>
                    <p className="text-sm text-text-secondary leading-relaxed">{step.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Side-by-Side Comparison */}
        <section className="py-20 px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto w-full border-b border-border">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-headline-lg text-text-primary mb-3">
              From cluttered card to clean conversion
            </h2>
            <p className="text-base text-text-secondary">
              See how Pinsite turns a standard map listing into a structured destination.
            </p>
          </div>
          <ComparisonPreviewCard />
        </section>

        {/* Templates */}
        <section id="templates" className="py-20 bg-surface border-b border-border px-4 sm:px-6 lg:px-12 scroll-mt-20">
          <div className="max-w-7xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-headline-lg text-text-primary mb-3">
                Nine templates, five themes each — a look for every kind of local business
              </h2>
              <p className="text-base text-text-secondary">
                Each one is built around your real Google data. Preview a sample design, then use it as your starting point. You can switch later in the editor.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {TEMPLATE_LIST.map((t) => {
                const selected = chosen?.id === t.id;
                return (
                  <article
                    key={t.id}
                    className={`bg-surface rounded-card overflow-hidden flex flex-col border transition-colors ${
                      selected ? "border-primary ring-2 ring-primary/20" : "border-border hover:border-primary/40"
                    }`}
                  >
                    <Link href={`/templates/${t.id}`} aria-label={`Preview the ${t.name} template`} className="block border-b border-border">
                      <TemplateThumb spec={t} className="border-0" />
                    </Link>
                    <div className="p-5 flex flex-col gap-3 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-headline-sm text-text-primary">{t.name}</h3>
                          <p className="text-xs text-text-secondary mt-0.5">{t.bestFor}</p>
                        </div>
                        <Chip variant="subtle">Sample design</Chip>
                      </div>
                      <p className="text-sm text-text-secondary leading-relaxed flex-1">{t.description}</p>
                      <div className="flex items-center gap-2 pt-1">
                        <Link
                          href={`/?template=${t.id}#build`}
                          scroll
                          className="flex-1 text-center bg-primary text-white px-4 py-2.5 rounded-[10px] text-sm font-semibold hover:bg-primary-hover transition-colors"
                        >
                          {selected ? "Selected" : "Use this template"}
                        </Link>
                        <Link
                          href={`/templates/${t.id}`}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[10px] border border-border text-sm font-medium text-text-primary hover:bg-surface-subtle transition-colors"
                        >
                          Preview
                          <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <p className="text-center text-xs text-text-secondary mt-8">
              Previews use placeholder businesses. Your site uses your own Google Maps data.
            </p>
          </div>
        </section>

        {/* Pricing Preview */}
        <section
          id="pricing"
          className="py-20 bg-surface border-b border-border px-4 sm:px-6 lg:px-12"
        >
          <div className="max-w-7xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2 className="text-headline-lg text-text-primary mb-3">
                Simple, transparent pricing
              </h2>
              <p className="text-base text-text-secondary mb-5">
                Planned tiers as Pinsite expands beyond local generation.
              </p>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-[10px] bg-teal-tint border border-primary/20 text-xs font-medium text-primary-on-tint">
                Pricing preview: paid plans are not available yet.
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {pricingTiers.map((tier) => (
                <div
                  key={tier.name}
                  className={`bg-surface p-8 rounded-card flex flex-col justify-between relative ${
                    tier.highlighted
                      ? "border-2 border-primary"
                      : "border border-border"
                  }`}
                >
                  {tier.badge && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-white px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider whitespace-nowrap">
                      {tier.badge}
                    </div>
                  )}
                  <div>
                    <h3 className="text-headline-sm text-text-primary mb-2">
                      {tier.name}
                    </h3>
                    <p className="text-sm text-text-secondary mb-6 leading-relaxed">
                      {tier.description}
                    </p>
                    <div className="font-headline font-bold text-4xl text-text-primary mb-6">
                      {tier.price}{" "}
                      <span className="text-sm font-normal text-text-secondary">
                        / month
                      </span>
                    </div>
                    <ul className="space-y-3 text-sm text-text-secondary mb-8">
                      {tier.features.map((feat) => (
                        <li key={feat} className="flex items-center gap-2.5">
                          <Check
                            className="w-4 h-4 text-primary shrink-0"
                            strokeWidth={1.5}
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    className="w-full bg-surface-subtle border border-border text-text-secondary py-3 rounded-[10px] text-sm font-medium cursor-not-allowed opacity-80"
                  >
                    Coming soon
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section
          id="faq"
          className="py-20 px-4 sm:px-6 lg:px-12 max-w-4xl mx-auto w-full"
        >
          <div className="text-center mb-12">
            <h2 className="text-headline-lg text-text-primary mb-3">
              Frequently asked questions
            </h2>
            <p className="text-base text-text-secondary">
              Everything you need to know about how Pinsite works.
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((item) => (
              <details
                key={item.q}
                className="bg-surface border border-border p-6 rounded-card group"
              >
                <summary className="flex justify-between items-center gap-4 font-headline font-semibold text-base text-text-primary cursor-pointer list-none">
                  <span>{item.q}</span>
                  <ChevronDown
                    className="w-5 h-5 text-text-secondary shrink-0 transition-transform group-open:rotate-180"
                    strokeWidth={1.5}
                  />
                </summary>
                <p className="text-sm text-text-secondary mt-4 leading-relaxed">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="py-20 bg-primary text-white px-4 sm:px-6 lg:px-12 text-center">
          <div className="max-w-3xl mx-auto flex flex-col items-center space-y-6">
            <h2 className="font-headline font-bold text-3xl sm:text-4xl text-white tracking-tight">
              Ready to turn your map listing into a real website?
            </h2>
            <p className="text-base text-white/85 max-w-xl leading-relaxed">
              Built for local businesses — turn your Google Maps profile into a structured website in seconds.
            </p>
            <LandingSearchForm variant="cta" signedIn={Boolean(user)} template={chosen?.id ?? null} />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
