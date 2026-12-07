---
name: Warm Culinary Experience
colors:
  surface: '#fef8f7'
  surface-dim: '#ded9d7'
  surface-bright: '#fef8f7'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f8f2f1'
  surface-container: '#f2edeb'
  surface-container-high: '#ede7e5'
  surface-container-highest: '#e7e1e0'
  on-surface: '#1d1b1b'
  on-surface-variant: '#4e4541'
  inverse-surface: '#32302f'
  inverse-on-surface: '#f5efee'
  outline: '#807571'
  outline-variant: '#d2c4bf'
  surface-tint: '#6a5b56'
  primary: '#000000'
  on-primary: '#ffffff'
  primary-container: '#241915'
  on-primary-container: '#91807a'
  inverse-primary: '#d6c2bc'
  secondary: '#914d00'
  on-secondary: '#ffffff'
  secondary-container: '#fc9430'
  on-secondary-container: '#663500'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#1e1b15'
  on-tertiary-container: '#88837b'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#f3ded7'
  primary-fixed-dim: '#d6c2bc'
  on-primary-fixed: '#241915'
  on-primary-fixed-variant: '#51443f'
  secondary-fixed: '#ffdcc3'
  secondary-fixed-dim: '#ffb77d'
  on-secondary-fixed: '#2f1500'
  on-secondary-fixed-variant: '#6e3900'
  tertiary-fixed: '#e8e2d8'
  tertiary-fixed-dim: '#ccc6bc'
  on-tertiary-fixed: '#1e1b15'
  on-tertiary-fixed-variant: '#4a463f'
  background: '#fef8f7'
  on-background: '#1d1b1b'
  surface-variant: '#e7e1e0'
typography:
  display-lg:
    fontFamily: Playfair Display
    fontSize: 48px
    fontWeight: '600'
    lineHeight: 56px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Playfair Display
    fontSize: 36px
    fontWeight: '600'
    lineHeight: 42px
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: Playfair Display
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
  headline-lg-mobile:
    fontFamily: Playfair Display
    fontSize: 26px
    fontWeight: '600'
    lineHeight: 32px
  headline-md:
    fontFamily: Playfair Display
    fontSize: 24px
    fontWeight: '500'
    lineHeight: 32px
  headline-sm:
    fontFamily: Playfair Display
    fontSize: 20px
    fontWeight: '500'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.05em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.05em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  gutter: 24px
  margin: 32px
  space-xs: 4px
  space-sm: 8px
  space-md: 16px
  space-lg: 32px
  space-xl: 64px
---

## Brand & Style

This design system establishes an intimate, upscale culinary atmosphere that blends rustic warmth with refined modernism. The design targets discerning diners, food enthusiasts, and hospitality seekers who value craftsmanship, atmosphere, and culinary pedigree. 

The emotional response is one of relaxed indulgence, sophistication, and comfort. The visual style leans toward an organic minimalism, characterized by generous whitespace, tactile contrast, and deliberate pacing of content to mirror an unhurried dining experience.

## Colors

The palette is rooted in rich, tactile ingredients. 

- **Primary (Espresso):** `#1E1410` is used for deep structural elements, primary headers, and high-contrast text, conveying depth and gravity.
- **Secondary (Saffron Orange):** `#F28C28` serves as the vibrant accent color, drawing the eye to key interactive elements, CTAs, and signature highlights.
- **Tertiary/Neutral (Cream):** `#F8F1E7` forms the luminous background canvas, softening the interface and providing a warm, paper-like tactile feel.
- **Supporting Neutrals:** Deep charcoal (`#2C221E`) for secondary body copy and soft taupe (`#E8DDD0`) for subtle container borders and dividers.

## Typography

The typography pairs the literary elegance of Playfair Display for headings with the pristine neutrality of Inter for body copy. 

Ensure generous line heights to enhance readability and mimic the airy layout of a fine-dining menu. Labels utilize a slight letter-spacing (tracking) to evoke timeless luxury and clarity.

## Layout & Spacing

The layout relies on a fluid grid system with generous outer margins to frame content like high-end print collateral. 

- **Breakpoints:** Mobile (< 768px), Tablet (768px - 1024px), Desktop (> 1024px).
- **Rhythm:** Utilize wide gutters (`24px` to `32px`) and substantial vertical spacing (`space-xl`) between major section blocks to create an unhurried, breathable reading experience. Content should never feel cramped; let negative space elevate the visual hierarchy.

## Elevation & Depth

Depth is conveyed through subtle tonal layering and ambient, low-opacity shadows tinted with warm espresso undertones rather than harsh blacks. 

- **Surface Layers:** Stack cream-toned surfaces over the background canvas to create natural separation.
- **Shadows:** Use ultra-diffused, warm shadows (`0 12px 32px rgba(30, 20, 16, 0.08)`) to lift floating elements like menus, reservation modals, and image cards gently off the page.

## Shapes

The shape language is refined and understated. A soft roundedness level (`0.25rem` base, up to `0.75rem` for large containers) softens structural elements without losing architectural precision. 

Buttons and interactive components should feature gentle curves that feel approachable and comfortable to touch, avoiding aggressive pill shapes or harsh 90-degree corners.

## Components

- **Buttons:** Primary buttons feature the Saffron Orange fill with Espresso text or white contrast, subtle hover states that deepen the hue, and soft rounded corners. Secondary buttons use ghost styling with fine Espresso outlines.
- **Chips & Tags:** Pill-shaped dietary markers and category tags use soft taupe backgrounds with dark espresso labels.
- **Lists:** Menu item lists feature generous vertical padding, with leader dots or clean alignment separating dish titles from prices.
- **Checkboxes & Radio Buttons:** Custom styled with thin Espresso borders, filling with Saffron Orange upon selection.
- **Input Fields:** Clean bordered inputs featuring soft cream backgrounds, subtle focus rings in Saffron Orange, and floating labels in Inter.
- **Cards:** Elevated surface containers with generous internal padding, utilized for showcasing seasonal dishes, chef profiles, and reservation tiers.
- **Additional Elements:** Include custom image aspect ratio containers for hero food photography and minimalist reservation date-pickers.