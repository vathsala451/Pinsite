---
name: Pinsite
colors:
  surface: '#f7f9fb'
  surface-dim: '#d8dadc'
  surface-bright: '#f7f9fb'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f4f6'
  surface-container: '#eceef0'
  surface-container-high: '#e6e8ea'
  surface-container-highest: '#e0e3e5'
  on-surface: '#191c1e'
  on-surface-variant: '#3e4947'
  inverse-surface: '#2d3133'
  inverse-on-surface: '#eff1f3'
  outline: '#6e7977'
  outline-variant: '#bdc9c6'
  surface-tint: '#006a63'
  primary: '#005c55'
  on-primary: '#ffffff'
  primary-container: '#0f766e'
  on-primary-container: '#a3faef'
  inverse-primary: '#80d5cb'
  secondary: '#565e74'
  on-secondary: '#ffffff'
  secondary-container: '#dae2fd'
  on-secondary-container: '#5c647a'
  tertiary: '#485452'
  on-tertiary: '#ffffff'
  tertiary-container: '#606c6a'
  on-tertiary-container: '#e0edea'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#9cf2e8'
  primary-fixed-dim: '#80d5cb'
  on-primary-fixed: '#00201d'
  on-primary-fixed-variant: '#00504a'
  secondary-fixed: '#dae2fd'
  secondary-fixed-dim: '#bec6e0'
  on-secondary-fixed: '#131b2e'
  on-secondary-fixed-variant: '#3f465c'
  tertiary-fixed: '#d8e5e2'
  tertiary-fixed-dim: '#bcc9c6'
  on-tertiary-fixed: '#121e1c'
  on-tertiary-fixed-variant: '#3d4947'
  background: '#f7f9fb'
  on-background: '#191c1e'
  surface-variant: '#e0e3e5'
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
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  label-sm:
    fontFamily: Inter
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

This design system is built for a product that transforms location data into professional web presence instantly. The brand personality is efficient, trustworthy, and precise. The visual tone is anchored in a clean, minimalist aesthetic with crisp details and high-contrast legibility, evoking a sense of immediate reliability and modern professionalism.

## Colors

The palette relies on a pristine light theme architecture. The primary canvas is set to pure white (`#FFFFFF`) with subtle surfaces tiered at `#F8FAFC`. Text hierarchy uses deep slate (`#0F172A`) for primary content and secondary slate (`#475569`) for supportive copy. Hairline borders are structurally defined using `#E2E8F0`. 

The primary brand accent is deep teal (`#0F766E`), supported by a soft teal tint (`#F0FDFA`) for interactive states and highlight containers.

## Typography

Typography establishes a clean, modern hierarchy utilizing Plus Jakarta Sans for geometric, welcoming headlines and Inter for functional, highly readable body copy. Scale transitions are tightly managed to maintain visual rhythm across dense dashboards and spacious marketing views.

## Layout & Spacing

The layout is governed by a 12-column fluid grid system paired with generous whitespace to ensure breathing room. Margins scale dynamically based on viewport size, while structural containers maintain consistent inner padding using the defined token scale. Content reflows gracefully across desktop, tablet, and mobile breakpoints without compromising structural integrity.

## Elevation & Depth

Visual hierarchy relies on low-contrast outlines and crisp 1px borders (`#E2E8F0`) rather than heavy shadows or glassmorphism. Subtle, highly diffused shadows are reserved exclusively for floating elements, modals, and active dropdown states to preserve the flat, utilitarian clarity of the interface.

## Shapes

The shape language employs a consistent corner radius of 10px to 12px for primary containers, buttons, and input fields. This moderate rounding softens the precision of the grid without sacrificing the crisp, professional character of the product.

## Components

### Buttons
Primary buttons utilize the deep teal accent (`#0F766E`) with white text, a 10px corner radius, and subtle hover state darkening. Secondary buttons feature transparent backgrounds with hairline borders and primary text color.

### Input Fields
Inputs incorporate crisp 1px borders, white backgrounds, and a 10px corner radius. Focus states trigger a deep teal border outline paired with a soft tint ring.

### Checkboxes & Radio Buttons
Rendered with clean geometric lines, using deep teal for selected states and neutral slate for unselected borders.

### Cards
Containers use a plain white surface against the `#F8FAFC` background, bounded by a 1px hairline border. Avoid excessive card nesting; favor clean typographic grouping with generous internal padding.

### Chips & Tags
Utilize the soft teal tint (`#F0FDFA`) for background with deep teal text and no decorative icons.

### Lists
Structured with clean divider lines (`#E2E8F0`) and ample vertical spacing, integrating crisp line icons for contextual navigation.