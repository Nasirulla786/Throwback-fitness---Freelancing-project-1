---
name: "Throwback Fitness — Dark Luxury Athletic"
description: "High-contrast dark luxury fitness design system combining Gen Z streetwear energy, editorial typography, and electric lime accents."
---

## Overview

Throwback Fitness is a dark luxury athletic brand built for Gen Z students, young professionals, bodybuilders, and dedicated athletes. The visual language pairs deep obsidian surfaces (`#080808`, `#111111`, `#181818`) with oversized editorial display typography, sharp asymmetrical grids, and strategic neon lime (`#B6FF00`) accents reserved exclusively for high-intent actions, active navigation, pricing highlights, and key metrics.

The aesthetic avoids generic gym templates, excessive glassmorphism, overly soft rounded cards, and cartoon illustrations. Instead, it relies on dramatic high-contrast photography, crisp `1px` borders (`#292929`), controlled micro-interactions, and generous negative space.

## Colors

The palette is strictly dark-mode-first, anchored by deep obsidian backgrounds and electric lime (`#B6FF00`) for primary conversion actions. Neutral grays (`#FFFFFF` and `#A1A1AA`) maintain effortless readability across long-form editorial sections, e-commerce grids, and data-dense dashboards.

- **Primary (`#B6FF00`):** Electric lime accent used for primary CTAs, active navigation indicators, membership badges, and price highlights. Paired with `#080808` text for maximum contrast.
- **Secondary (`#D6FF65`):** Lighter lime highlight for hover states, secondary accents, and subtle emphasis.
- **Surfaces (`#080808` / `#111111` / `#181818`):** Tiered dark obsidian surfaces that create depth without heavy shadows.
- **Borders (`#292929`):** Crisp hairline dividers separating cards, tables, and editorial grid cells.

```yaml
colors:
  primary: "#B6FF00"
  on-primary: "#080808"
  primary-container: "#243600"
  on-primary-container: "#D6FF8B"
  secondary: "#D6FF65"
  on-secondary: "#080808"
  secondary-container: "#283500"
  on-secondary-container: "#DAFF74"
  surface: "#080808"
  surface-container-low: "#111111"
  surface-container: "#181818"
  surface-container-high: "#222222"
  surface-container-highest: "#2C2C2C"
  on-surface: "#FFFFFF"
  on-surface-variant: "#A1A1AA"
  outline: "#292929"
  outline-variant: "#1F1F1F"
  success: "#22C55E"
  on-success: "#052E16"
  success-container: "#14532D"
  on-success-container: "#DCFCE7"
  warning: "#F59E0B"
  on-warning: "#080808"
  warning-container: "#451A03"
  on-warning-container: "#FEF3C7"
  error: "#EF4444"
  on-error: "#1C1C1C"
  error-container: "#450A0A"
  on-error-container: "#FEE2E2"
  info: "#38BDF8"
  on-info: "#082F49"
  info-container: "#0C4A6E"
  on-info-container: "#E0F2FE"
```

## Typography

A three-font hierarchy balances editorial impact with UI precision:
- **Bebas Neue** drives oversized display statements, hero headlines, and brand mantras with tight leading and uppercase authority.
- **Space Grotesk** powers section headings, card titles, pricing figures, and navigation labels with geometric, streetwear-inspired character.
- **Inter** handles body copy, form inputs, product specifications, and dashboard tables for crisp legibility at small sizes.

```yaml
typography:
  display-xl:
    fontFamily: "Bebas Neue"
    fontSize: 88px
    fontWeight: 400
    lineHeight: 84px
    letterSpacing: 1px
  display-xl-mobile:
    fontFamily: "Bebas Neue"
    fontSize: 48px
    fontWeight: 400
    lineHeight: 46px
    letterSpacing: 0.5px
  display-lg:
    fontFamily: "Bebas Neue"
    fontSize: 64px
    fontWeight: 400
    lineHeight: 62px
    letterSpacing: 0.8px
  display-lg-mobile:
    fontFamily: "Bebas Neue"
    fontSize: 40px
    fontWeight: 400
    lineHeight: 40px
    letterSpacing: 0.5px
  headline-lg:
    fontFamily: "Space Grotesk"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.75px
  headline-lg-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-md:
    fontFamily: "Space Grotesk"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.4px
  headline-sm:
    fontFamily: "Space Grotesk"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.25px
  title-lg:
    fontFamily: "Space Grotesk"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.15px
  title-md:
    fontFamily: "Space Grotesk"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Space Grotesk"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0.5px
  label-md:
    fontFamily: "Space Grotesk"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.6px
  label-sm:
    fontFamily: "Inter"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.75px
```

## Layout & Spacing

The desktop experience uses a 12-column fluid grid capped at `1360px` (`max-w-[1360px]`) with `24px` (`gutter-lg`) column gaps and generous vertical section rhythm (`section: 96px` on desktop, `48px` on mobile). Mobile layouts collapse cleanly to single-column or 2-column product grids with `16px` page margins and minimum `44px` touch targets.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section-sm: 48px
  section: 80px
  section-lg: 96px
  page-margin: 24px
```

## Elevation & Depth

Depth is achieved through tonal surface stepping (`#080808` → `#111111` → `#181818` → `#222222`) paired with crisp `1px` structural borders (`#292929`). Do not use heavy drop shadows or excessive glassmorphism (`backdrop-blur` is avoided). Primary CTAs and featured membership cards may use a tightly controlled, subtle neon border or hover highlight rather than diffuse glow blobs.

## Shapes

Cards and containers use sharp-to-moderately-rounded corners (`4px` to `12px`)—structured and athletic, never bubbly or overly soft. Pills (`9999px`) are reserved for small status badges and category chips; buttons use `4px` (`sm`) or `8px` (`DEFAULT`) for a disciplined, streetwear-editorial feel.

```yaml
rounded:
  none: 0px
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are crisp, mechanical, and GPU-composited (`transform`, `opacity`, `color`, `border-color` only). Images inside facility and product cards scale smoothly (`scale-105`) on hover over `300ms`. All motion honors `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  image-zoom:
    duration: 350ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone:** Bold, direct, motivational, and confident ("BUILT DIFFERENT. TRAIN DIFFERENT.", "STOP WAITING. START BUILDING."). Zero corporate fluff or buzzwords.
- **Capitalisation:** All-caps for display mantras, primary CTAs (`JOIN NOW`, `BECOME A MEMBER`, `ADD TO CART`), and section eyebrows; sentence case for body copy and descriptions.
- **Honesty & Restraint:** Never use fake countdown timers, artificial scarcity, or fabricated testimonials. Clearly mark placeholder pricing, contact details, and sample metrics as configurable placeholder content.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
