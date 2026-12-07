# Pinsite — Project Report & Architecture Notes

**Project Name:** Pinsite (Google Maps Listing -> Multi-Page Local Business Website Generator)

## 1. Overview
Pinsite converts a Google Maps listing URL or business search into an editable, multi-page, category-tailored local business website using official Google Places API (New) data, Zod-validated AI configuration (`gemini-3.5-flash-lite` / `gpt-4o-mini`), SQLite persistence, and per-section owner photo uploads.

## 1b. Accounts & Templates (added)
- **Google sign-in:** OAuth authorization-code flow (`/api/auth/google`, `/callback`, `/signout`, `/me`), signed HTTP-only session cookie, `/signin` page, user menu in headers. Pages `/sites`, `/select`, `/generate`, `/editor/*` redirect to `/signin`; all data APIs return 401 when signed out.
- **Ownership:** `sites.user_id`; foreign or missing sites both return 404. First account adopts pre-existing sites.
- **Usage limits:** per-user site cap (`PINSITE_MAX_SITES_PER_USER`, default 3) and daily generations (`PINSITE_MAX_GENERATIONS_PER_DAY`, default 5) via `usage_events`; HTTP 429 `LIMIT_REACHED`.
- **Landing & dashboard:** redesigned `/` (Maps input -> Build my site, how-it-works, template gallery, pricing, FAQ) and an improved `/sites` with usage meter.
- **Templates:** 9 templates (`lib/templates/registry.ts`, layouts in `components/site/templates/`), public previews at `/templates/<id>`, template choice carried into generation, and an editor **Templates** tab (preview, apply, back to Classic which re-detects the category from Google place types).

- **Themes:** 5 per template (45 total) in `lib/templates/themes.ts`, resolved onto the template spec by `resolveSpec()`; stored as `config.themeVariant`. Alternate hero layouts (overlay/centered/split) in `homes/common.tsx`.
- **Section text:** `config.copy[sectionId] = { eyebrow, title, body, cta }`, merged over defaults by `lib/site/copy.ts`; editor UI in `components/editor/SectionTextFields.tsx`.

## 2. Tech Stack
- **Frontend & SSR:** Next.js 15 (`^15.2.0`, App Router), React 19, TypeScript (`^5.7.3`), Tailwind CSS (`^3.4.17`), `lucide-react`, Framer Motion
- **Data & ORM:** SQLite (`better-sqlite3 ^11.8.1`) + Drizzle ORM (`^0.40.0`)
- **Integrations:** Official Google Places API (New) (`places.googleapis.com`), OpenAI SDK (`^4.85.0`) + Gemini OpenAI-compatible API, Zod (`^3.24.2`)

## 3. Core User Flow
1. **Resolve Listing (`/`, `/select`, `POST /api/resolve`):** Accepts full Google Maps URLs, short links (`maps.app.goo.gl`, `goo.gl/maps` followed server-side), or text queries and returns top 3 disambiguated candidates.
2. **Fetch & Generate (`/generate/[jobId]`, `POST /api/generate`):** Caches Google Place Details in SQLite (~24h TTL), generates Zod-validated `WebsiteConfig`, enforces evidence-backed highlights, and seeds removable starter sample photos/offerings when Google Places returns 0 photos.
3. **Edit Live (`/editor/[siteId]` + `/editor/[siteId]/preview`):** 3-pane editor with section ordering/visibility, style/font controls, inline editing for all sections (Hero, Highlights, About, Menu/Rooms/Treatments/Services, Gallery, Reviews, Policies, Contact), independent per-section photo upload & removal (`POST/DELETE /api/sites/[id]/photos`), 30-step undo/redo, debounced autosave, and a real responsive `<iframe>` preview (`100%` Desktop, `768px` Tablet, `390px` Mobile) synced via `postMessage`.
4. **Multi-Page Sites (`/s/[slug]` & `/s/[slug]/[page]`):** Dedicated click-through pages (`Home`, `Menu`/`Rooms`/`Treatments`/`Services`, `Gallery` + lightbox, `Reviews`, `About`, `Contact`), mobile menu drawer, sticky mobile bottom `Call`/`Directions` bar, JSON-LD `LocalBusiness`, `robots.txt`, and `sitemap.xml`.

## 4. Database Schema (`lib/db/schema.ts`)
- `places`: `place_id` (PK), `raw_details` (JSON), `fetched_at`
- `sites`: `id` (PK), `user_id`, `slug` (Unique), `place_id` (FK), `category`, `config` (JSON), `status` (`draft` | `published`), `created_at`, `updated_at`, `published_at`
- `jobs`: `id` (PK), `user_id`, `template`, `place_id`, `site_id`, `status`, `step`, `error`, `created_at`
- `users`: `id` (PK), `google_sub` (Unique), `email`, `name`, `picture`, `created_at`, `last_login_at`
- `usage_events`: `id` (PK), `user_id`, `kind`, `created_at`

## 5. Verification & Deployment
- **Tests:** `npm test` (28/28 passing), `npm run typecheck` (0 errors), `npm run lint` (0 errors), `npm run build` (succeeded).
- **Deployment Files:** `Dockerfile`, `.dockerignore`, `render.yaml`, `PINSITE_DATA_DIR` persistent storage support, and `README.md` instructions.
