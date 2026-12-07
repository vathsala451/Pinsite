---
name: Pinsite
colors:
  surface: '#fbf9f4'
  surface-dim: '#dbdad5'
  surface-bright: '#fbf9f4'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f5f3ee'
  surface-container: '#f0eee9'
  surface-container-high: '#eae8e3'
  surface-container-highest: '#e4e2dd'
  on-surface: '#1b1c19'
  on-surface-variant: '#3e4947'
  inverse-surface: '#30312e'
  inverse-on-surface: '#f2f1ec'
  outline: '#6e7977'
  outline-variant: '#bdc9c6'
  surface-tint: '#006a63'
  primary: '#005c55'
  on-primary: '#ffffff'
  primary-container: '#0f766e'
  on-primary-container: '#a3faef'
  inverse-primary: '#80d5cb'
  secondary: '#54615f'
  on-secondary: '#ffffff'
  secondary-container: '#d7e5e2'
  on-secondary-container: '#5a6765'
  tertiary: '#4a525b'
  on-tertiary: '#ffffff'
  tertiary-container: '#626a74'
  on-tertiary-container: '#e3ebf6'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#9cf2e8'
  primary-fixed-dim: '#80d5cb'
  on-primary-fixed: '#00201d'
  on-primary-fixed-variant: '#00504a'
  secondary-fixed: '#d7e5e2'
  secondary-fixed-dim: '#bcc9c7'
  on-secondary-fixed: '#121e1c'
  on-secondary-fixed-variant: '#3d4947'
  tertiary-fixed: '#dbe3ef'
  tertiary-fixed-dim: '#bfc7d2'
  on-tertiary-fixed: '#141c24'
  on-tertiary-fixed-variant: '#3f4851'
  background: '#fbf9f4'
  on-background: '#1b1c19'
  surface-variant: '#e4e2dd'
typography:
  headline-xl:
    fontFamily: Plus Jakarta Sans
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 48px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
  label-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.5rem
  margin: 2rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

This design system delivers a warm, premium editorial experience tailored for content-driven products that value clarity, sophistication, and approachability. The aesthetic bridges the gap between high-end print publishing and modern digital utility. 

The emotional response is calm, thoughtful, and trustworthy. The interface invites deep reading and intentional interaction, steering clear of artificial urgency or flashy gimmicks. Visual warmth is prioritized through a carefully curated palette of stone and ivory, ensuring extended viewing comfort.

The design style relies on a sophisticated hybrid of minimalism and low-contrast structural refinement, utilizing crisp dividers, generous whitespace, and precise typographic hierarchy.

## Colors

The color palette anchors the interface in tactile warmth while maintaining sharp contrast for readability. 

- **Primary Accent:** Deep teal (`#0F766E`) drives interactive elements, focal points, and key actions.
- **Primary Tint:** Soft teal (`#E6F4F1`) provides gentle background states for active items, badges, and selected containers.
- **Neutrals & Surfaces:** The main canvas is set to warm stone (`#F6F4EF`), creating a paper-like foundation. Cards and structural panels utilize soft ivory (`#FDFCFA`) to lift content off the background.
- **Borders & Dividers:** Crisp structural lines use `#E2DDD5` to segment regions without heavy visual weight.
- **Typography Colors:** Primary text is rendered in deep obsidian-slate (`#141C24`) for maximum legibility, paired with secondary text (`#4B5563`) for supporting metadata and descriptions.

## Typography

Typography follows an editorial scale driven entirely by Plus Jakarta Sans. Letter spacing is subtly tracked in for large headlines to evoke a modern literary feel, while body sizes prioritize neutral weight and optimal line-height to maximize reading endurance. 

For viewports under 768px, scale down `headline-xl` to 32px and `headline-lg` to 26px to prevent awkward wrapping. Always pair headlines with ample vertical breathing room.

## Layout & Spacing

The layout employs a responsive fluid grid paired with generous outer canvas margins to maintain an uncluttered, magazine-like reading flow. Content containers center gracefully on wide viewports, expanding smoothly down to mobile form factors.

- **Grid:** 12-column fluid structure with consistent 24px gutters.
- **Breakpoints:** Mobile (< 640px), Tablet (640px – 1024px), Desktop (> 1024px). On mobile, outer canvas margins collapse to 1rem, and multi-column card layouts collapse into a single vertical feed.

## Elevation & Depth

Depth is handled primarily through tonal layering and low-contrast outlines rather than heavy drop shadows. 

- **Surface Separation:** Elements rely on the soft ivory (`#FDFCFA`) card surface resting against the warm stone (`#F6F4EF`) background, bounded by a crisp 1px `#E2DDD5` border.
- **Subtle Elevation:** Floating elements (such as dropdowns and sticky headers) use extremely diffuse, low-opacity shadows tinted with deep slate tones (`rgba(20, 28, 36, 0.06)`) to preserve the calm, grounded editorial mood.

## Shapes

The shape language utilizes approachable, softly rounded corners (`12px` base radius, mapping to `rounded-xl` tokens). This softens the high-contrast editorial structure, making interactive elements feel approachable and tactile without leaning into overly playful territory. Large structural containers and cards consistently apply this 12px radius, while micro-elements like input tags and inner badges use 6px to 8px radii.

## Components

- **Buttons:** Primary buttons feature a deep teal (`#0F766E`) background with white text and a 12px radius, shifting to a deeper shade on hover. Secondary actions use transparent backgrounds with a crisp 1px border and deep obsidian-slate text.
- **Cards & Panels:** Rendered in soft ivory (`#FDFCFA`) with a 1px `#E2DDD5` border and 12px corner radius. Internal padding should remain consistent at 24px (`space-lg`) to maintain editorial breathing room.
- **Input Fields:** Clean, border-lined text inputs featuring a subtle `#E2DDD5` border, shifting to deep teal on focus. Backgrounds match the soft ivory surface.
- **Checkboxes & Radio Buttons:** Styled with square and circular geometry respectively, using deep teal for checked/selected states and `#E2DDD5` for unchecked borders.
- **Chips & Tags:** Pill-shaped elements using the soft teal (`#E6F4F1`) background tint paired with deep teal label text for categorization and filtering.
- **Icons:** Use clean, stroke-based line icons (1.5px stroke width) matched to the secondary text color or primary accent, completely avoiding solid heavy glyphs to maintain the airy aesthetic.