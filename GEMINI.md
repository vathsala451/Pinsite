# GEMINI.md — Pinsite Engineering & Design Rules

Always read and obey this file and `DESIGN.md` before writing or modifying code.

## 1. Design System Discipline
- **Always follow `DESIGN.md`:** Use the unified cooler slate-and-teal palette (`#F7F9FB` background, `#FFFFFF` surface, `#E2E8F0` border, `#0F766E` primary, `#0F172A` / `#191C1E` / `#475569` text).
- **Never fall back to default Tailwind blue/gray** (`bg-blue-*`, `text-gray-*`, `border-gray-*`, etc.) in Pinsite UI. Always use the exact semantic design tokens defined in `DESIGN.md` and `tailwind.config.ts` / `globals.css`.
- **No generic admin-dashboard layouts:** Match the calm, editorial Stitch exports in `design/01-landing` through `design/08-sample-hotel-site` while applying all review corrections below.
- **Stop and ask before changing the design system:** Do not alter colors, font pairings, radii, or layout structure without explicit user approval.
- **Icons:** Use `lucide-react` with `strokeWidth={1.5}`. Never use Material Symbols or emoji in UI components.

## 2. Design Review Corrections (Mandatory)
Apply every correction from the approved design review:
1. **No auth in v1:** Remove `"Sign in"` links and user avatar circles from all headers.
2. **Header rules:**
   - Landing page (`/`): Marketing header (`Logo`, `How it works`, `Categories`, `Examples`, `Pricing`, `FAQ`, `Build my site`).
   - App routes (`/select`, `/generate/[jobId]`, `/sites`): App header (`Logo`, `My websites`, `New website`).
   - Editor (`/editor/[siteId]`): Full-screen with its own top bar only; never stack the marketing/app header above it.
3. **Dynamic year footer:** Compute `new Date().getFullYear()` dynamically instead of hardcoded `© 2024`.
4. **No dead anchors or buttons:** Every link and button must work cleanly or be clearly marked/disabled if coming soon (e.g., Pricing preview buttons).
5. **Landing page honesty & sample separation:**
   - Replace `"Join thousands of local businesses..."` with `"Built for local businesses"`.
   - State that hours, ratings, and reviews refresh regularly/automatically from Google (not "instantly").
   - Clinics card copy: `"Share your services, hours and a clear way to call or find you."` (no unverified credentials/reviews claims).
   - Rename `"Live examples"` to `"Example designs"`, add a `"Sample design"` tag, remove fake review counts and `"Click any preview to test live functionality"`, and link to `/examples/{category}` pages clearly labeled as design samples.
   - Replace empty hero browser placeholder with a real before/after preview built with real renderer components + sample data labeled `"Sample"`.
   - Use local photography assets in `public/examples/` — **never** hotlink `lh3.googleusercontent.com` Stitch URLs.
   - Pricing section: add a clear note `"Pricing preview: paid plans are not available yet"`, and render plan buttons as secondary/disabled (`"Coming soon"`).
6. **App & Customer site corrections:**
   - Remove `"Verified Listing"`, `"Verified Match"`, `"Verified Guest"`, `"Google Local Guide"` badges.
   - Never invent stats, prices, policies, FAQs, amenities, or distances. Only render facts evidenced in Google Places data or owner-provided input (`needsOwnerInput`).
   - No fake contact forms or fake booking engines; use real `tel:`, Google Maps directions, optional owner-enabled WhatsApp enquiry, `mailto:`, or an actual `websiteUri` booking link.
   - Keep Google attribution on reviews and photos, and treat Places details as a ~24h cache keyed by `place_id`.
   - Published URLs are local (`http://localhost:3000/s/{slug}`) until deployed; state this honestly in the publish modal.

## 3. Data & Security Hard Rules
- Never invent business facts or use silent demo/fallback data.
- Keep `GOOGLE_PLACES_API_KEY` and `OPENAI_API_KEY` strictly server-side; proxy all Places photos through `/api/photo`.
- Only use the official Google Places API (New); never scrape Google Maps.
- Ask the user before adding any new dependency or out-of-scope feature.
