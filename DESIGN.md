# Pinsite Design System (Single Source of Truth)

This document defines the unified design tokens, typography, layout rules, component styles, and brand identity for **Pinsite**. Both the marketing landing page and all application screens (`/select`, `/generate/[jobId]`, `/editor/[siteId]`, `/sites`, publish modal) follow this cooler slate-and-teal system so the product feels like one cohesive system.

*(Note: Generated customer websites under `/s/{slug}` and `/examples/{category}` use their own category-specific editorial palettes and serif display typography as specified in the customer site renderer guidelines.)*

---

## 1. Brand Mark & Visual Style

- **Brand Mark:** Rounded square (`rounded-xl`, `10px–12px`) filled with `#0F766E` containing a white `MapPin` icon (`lucide-react`, 1.5px stroke), paired with the **Pinsite** wordmark in `Plus Jakarta Sans` bold (`#0F172A`). Do not use the dark rectangle image logo from exports 02–08.
- **Visual Direction:** Calm, minimal, crisp 1px borders (`#E2E8F0`), subtle tonal layering (`#FFFFFF` surfaces over `#F7F9FB` canvas), no gradients (except subtle dark scrim overlays on photo heroes for contrast), and no glassmorphism.
- **Icons:** `lucide-react` exclusively with `strokeWidth={1.5}`. No Material Symbols and no emoji in UI chrome.

---

## 2. Color Tokens

| Token | Hex / Value | Usage |
| :--- | :--- | :--- |
| `background` | `#F7F9FB` | App and landing page canvas |
| `surface` | `#FFFFFF` | Cards, inputs, modals, primary elevated containers |
| `surface-subtle` | `#F2F4F6` | Secondary containers, table headers, subtle chips, browser chrome |
| `teal-tint` | `#F0FDFA` | Active chip/badge background, subtle selection tint |
| `teal-tint-alt` | `#E6F4F1` | Icon container tint, step badge background |
| `border` | `#E2E8F0` | Crisp 1px structural borders and dividers |
| `primary` | `#0F766E` | Primary buttons, active links, focus rings, brand mark |
| `primary-hover` | `#0B5F59` | Hover state for primary interactive elements |
| `primary-on-tint` | `#005C55` | Dark teal text rendered on `#F0FDFA` / `#E6F4F1` tints |
| `text-primary` | `#0F172A` | Headings, strong labels, primary titles |
| `text-body` | `#191C1E` | Body paragraphs and primary readable copy |
| `text-secondary` | `#475569` | Supporting descriptions, metadata, muted nav links |
| `success` | `#16A34A` | Completed steps, published indicators, positive status |
| `warning` | `#D97706` | Star ratings, owner-input alerts |
| `error` | `#BA1A1A` | Error states, destructive actions, validation failures |
| `error-tint` | `#FFDAD6` | Error banner background tint |

---

## 3. Typography

Loaded via `next/font/google`:
- **Headings (`--font-heading`):** `Plus Jakarta Sans` (weights 500, 600, 700, 800)
- **Body & UI (`--font-body`):** `Inter` (weights 400, 500, 600)

| Scale | Font | Desktop Size / Line Height | Mobile (<768px) | Weight & Tracking |
| :--- | :--- | :--- | :--- | :--- |
| `headline-xl` | Plus Jakarta Sans | `40px / 48px` | `32px / 38px` | `700`, `-0.02em` |
| `headline-lg` | Plus Jakarta Sans | `32px / 40px` | `26px / 34px` | `700`, `-0.01em` |
| `headline-md` | Plus Jakarta Sans | `24px / 32px` | `22px / 30px` | `600` |
| `headline-sm` | Plus Jakarta Sans | `20px / 28px` | `18px / 26px` | `600` |
| `body-lg` | Inter | `16px / 24px` | `16px / 24px` | `400` |
| `body-md` | Inter | `14px / 20px` | `14px / 20px` | `400` |
| `body-sm` | Inter | `12px / 16px` | `12px / 16px` | `400` |
| `label-md` | Inter | `14px / 20px` | `14px / 20px` | `500` |
| `label-sm` | Inter | `12px / 16px` | `12px / 16px` | `500` |

---

## 4. Layout, Spacing, Radius & Elevation

- **Max Container Width:** `1280px` (`max-w-7xl`)
- **Grid:** 12-column responsive grid with `24px` (`gap-6`) gutters
- **Card Padding:** `24px` (`p-6`) standard, `32px` (`p-8`) for pricing/hero containers
- **Mobile Outer Margin:** `16px` (`px-4`), scaling to `24px` (`px-6`) on tablet and `48px` (`lg:px-12`) on wide desktop
- **Corner Radius:**
  - Containers, cards, inputs, buttons: `10px–12px` (`rounded-[10px]` / `rounded-xl`)
  - Chips, tags, small inner badges: `6px–8px` (`rounded-md` / `rounded-lg`)
  - Pills and avatars: `9999px` (`rounded-full`)
- **Shadows:** Keep flat with `1px solid #E2E8F0` borders. Reserve very soft shadow (`0 4px 16px rgba(15, 23, 42, 0.06)`) strictly for modals, dropdowns, and sticky headers.

---

## 5. Components & Shells

- **Primary Button:** `#0F766E` fill, `#FFFFFF` text, `10px–12px` radius, hover `#0B5F59`.
- **Secondary Button:** `#FFFFFF` or transparent fill, `1px solid #E2E8F0` border, `#0F172A` text, hover `#F2F4F6`.
- **Input Field:** `#FFFFFF` fill, `1px solid #E2E8F0` border, `10px` radius, `#0F172A` text, `#475569` placeholder, focus ring `ring-2 ring-[#0F766E]/20 border-[#0F766E]`.
- **Chips & Status Badges:** `#F0FDFA` / `#E6F4F1` background with `#005C55` text (`6px–8px` or pill radius).
- **Marketing Header (Landing Only):** Pinsite brand mark, nav links (`How it works`, `Categories`, `Examples`, `Pricing`, `FAQ`), and `"Build my site"` CTA. No `"Sign in"` or user avatar.
- **App Header (`/select`, `/generate/[jobId]`, `/sites`, `/examples/[category]`):** Pinsite brand mark, `"My websites"`, `"New website"` CTA. No `"Sign in"` or user avatar.
- **Editor Shell (`/editor/[siteId]`):** Full-screen workspace with its own top bar (back arrow, site name, Draft/Published chip, Desktop/Tablet/Mobile switcher, Undo/Redo, Saved indicator, Preview, Publish). Does NOT stack the marketing/app header.
- **Footer:** Dynamic current year copyright (`© {year} Pinsite. All rights reserved.`).
