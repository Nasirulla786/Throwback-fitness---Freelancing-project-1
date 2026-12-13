# THROWBACK FITNESS
## Phase 1 — Google Stitch UI/UX Inspection & Design Audit (`STITCH_DESIGN_AUDIT.md`)

**Audit Date:** 2026-12-14  
**Inspected Directory:** `design/stitch_throwback_fitness_web_app/`  
**Source Material:** [throwback_fitness_design_system.md](../design/stitch_throwback_fitness_web_app/throwback_fitness_design_system.md)

---

## Executive Summary

The folder copied into `design/stitch_throwback_fitness_web_app/` is a **Google Stitch Design System Markdown export** containing **one file**: `throwback_fitness_design_system.md` (8,552 bytes).

- **What IS present:** A complete, high-precision visual design system specification (*"Throwback Fitness — Dark Luxury Athletic"*) defining exact color tokens, a 3-font typographic scale (`Bebas Neue`, `Space Grotesk`, `Inter`), layout grid & spacing tokens, elevation/surface rules, border radii, motion timings, and content/voice guidelines.
- **What is MISSING:** No screen HTML/CSS/React files, no referenced component sticker sheets (`components/badge.html`, `components/button.html`, `components/card.html`, `components/input-field.html`, `components/table.html`), and no static image/font/icon assets were included in the folder.

> **Action Needed Before UI Implementation:** Either export/extract the full Stitch screen HTML + `components/*.html` + image assets into `design/stitch_throwback_fitness_web_app/`, **or** approve implementing the React + Tailwind + `shadcn/ui` screens directly from the extracted `throwback_fitness_design_system.md` specification and PRD.

---

## 1. Complete Screen Inventory

### 1.1 Exported Screens Found in `design/`
- **Total exported screen files found:** `0`
- **Export format identified:** Design System Specification (`.md` with embedded YAML token blocks).

### 1.2 PRD Screen Inventory & Current Design Coverage (0 / 38 Exported)

Because no screen HTML/React files were present in `design/`, every PRD-required screen below is currently **Missing from Export**. Their expected purpose, layout sections, reusable components, interactions, and responsive requirements are mapped from [PRD.md](./PRD.md) and the `throwback_fitness_design_system.md` tokens:

#### Public Screens (13)
| Screen Name | Export File | Purpose | Main UI Sections | Reusable Components | Key Interactions | Responsive Notes |
|---|---|---|---|---|---|---|
| Home | *Missing* | Brand intro & conversion hub | Navbar, Hero, About, Facilities preview, Plans preview, PT intro, Featured supplements, Why Choose Us, Testimonials, Contact, Footer | `Navbar`, `Footer`, `HeroSection`, `MembershipCard`, `ProductCard`, `FacilityCard`, `Button` | Nav links, plan CTA -> `/memberships`, shop CTA -> `/shop`, auth links | 12-col desktop (`1360px` max), collapses to 1-col / 2-col product grid on mobile (`16px` margin) |
| About | *Missing* | Gym story & philosophy | Intro, Mission & Vision, Environment, Training Philosophy, Gallery | `Navbar`, `Footer`, `SectionHeader`, `MediaGallery` | Gallery image preview/lightbox | Stacked editorial blocks on mobile |
| Facilities | *Missing* | Showcase gym zones & gear | Facility cards/grid with images, equipment lists, services | `Navbar`, `Footer`, `FacilityCard`, `Badge` | Filter/view facility details | `300ms`/`350ms` image hover zoom (`scale-105`) on desktop |
| Memberships | *Missing* | Browse & pick active plans | Plan comparison grid (1, 3, 12 months), benefits, prices, availability | `Navbar`, `Footer`, `MembershipCard`, `Badge`, `Button` | Select plan -> `/checkout` (or prompt login) | Highlighted active/featured plan with `#B6FF00` accent |
| Supplements Shop | *Missing* | Browse, search & filter store | Search bar, category/price filters, product grid, pagination | `Navbar`, `Footer`, `ProductCard`, `InputField`, `Badge` | Search, filter, add to cart, open details | 2-col mobile product grid, 3-4 col desktop |
| Product Details | *Missing* | Detailed product view | Image gallery, brand, SKU, stock status, price/discount, qty picker, description | `Navbar`, `Footer`, `Button`, `Badge`, `InputField` | Select quantity, add to cart | Stacked image + buy box on mobile |
| Personal Training | *Missing* | Showcase trainers & PT packages | Trainer profiles, experience/specialization, PT packages, application CTA | `Navbar`, `Footer`, `TrainerCard`, `PackageCard`, `Button` | Open/navigate to PT application flow | Single-column cards on mobile |
| Contact | *Missing* | Configurable gym contact & inquiry | Address, phone, email, hours, Google Maps embed, contact form | `Navbar`, `Footer`, `InputField`, `Button` | Submit inquiry form (validated via Zod) | Split map + form on desktop, stacked on mobile |
| Login | *Missing* | Email/password & Google auth | Credentials form, Google OAuth button, forgot password & register links | `AuthCard`, `InputField`, `Button` | Submit login, Google sign-in | Centered auth card on `#080808` surface |
| Registration | *Missing* | Create `USER` account | Name, email, password, confirm password, Google sign-up | `AuthCard`, `InputField`, `Button` | Client/server validation, submit | Minimum `44px` touch targets on inputs/buttons |
| Forgot Password | *Missing* | Request email OTP | Email input, submit button, back-to-login | `AuthCard`, `InputField`, `Button` | Submit email -> generic confirmation | Single-column centered form |
| OTP Verification | *Missing* | Verify emailed OTP | OTP input, attempt notice, resend timer/button | `AuthCard`, `InputField`, `Button` | Verify OTP, rate-limited resend | Clear keyboard/mobile numeric input support |
| Reset Password | *Missing* | Set new password via single-use token | New password, confirm password, submit | `AuthCard`, `InputField`, `Button` | Submit password update -> redirect `/login` | Centered auth card |

#### User Dashboard Screens (10)
| Screen Name | Export File | Purpose | Main UI Sections | Reusable Components | Key Interactions | Responsive Notes |
|---|---|---|---|---|---|---|
| User Dashboard | *Missing* | Member overview | Welcome header, profile summary, current membership & expiry, recent orders, payment & PT status | `DashboardSidebar`, `DashboardHeader`, `Card`, `StatusBadge` | Quick links to renew, pay, view orders | Collapsible drawer sidebar on mobile |
| Profile | *Missing* | Manage personal info & addresses | Avatar uploader, name/phone form, email change request, saved addresses | `DashboardSidebar`, `InputField`, `Button`, `Card` | Update profile, trigger verified email change | Form stacks cleanly on `<768px` |
| Membership Details | *Missing* | Current plan & renewal | Active/pending plan details, start/expiry dates, renew CTA | `MembershipCard`, `StatusBadge`, `Button` | Initiate renewal or pay pending | Clear status pill (`ACTIVE`, `PENDING_PAYMENT`, `EXPIRED`) |
| Membership History | *Missing* | Past memberships log | Historical membership table/cards | `DataTable`, `StatusBadge` | Sort/paginate past memberships | Card fallback on mobile |
| Cart | *Missing* | Manage shopping cart | Line items, quantity controls, subtotal, configurable shipping, final total | `Card`, `Button`, `InputField` | Increment/decrement/remove, proceed to checkout | Sticky summary bar/card |
| Checkout | *Missing* | Confirm address & create pending order/membership | Shipping address selector/form, order/plan summary, place order CTA | `Card`, `InputField`, `Button` | Create pending purchase -> `/dashboard/payment/:paymentId` | Server totals previewed clearly |
| Payment (UPI QR) | *Missing* | Pay via QR & submit proof | Active admin UPI QR, UPI ID, instructions, server payable amount, UTR input, screenshot uploader | `QrPaymentPanel`, `InputField`, `FileUploader`, `Button` | Copy UPI ID, upload screenshot, submit UTR | QR image sized cleanly on mobile viewports |
| Orders | *Missing* | Order history & fulfilment tracking | Orders table/cards showing independent `orderStatus` & `paymentStatus` | `DataTable`, `StatusBadge`, `OrderDetailModal` | View itemized breakdown & payment link | Mobile card list alternative for tables |
| PT Applications | *Missing* | Apply & track PT requests | Apply form (package, preferred time, message) + applications list with admin notes | `DataTable`, `StatusBadge`, `InputField`, `Button` | Submit application, cancel `PENDING` application | Responsive form + status list |
| Settings | *Missing* | Account & notification prefs | Security/password update, preferences | `Card`, `InputField`, `Button` | Save settings | Single-column settings cards |

#### Admin Dashboard Screens (15)
| Screen Name | Export File | Purpose | Main UI Sections | Reusable Components | Key Interactions | Responsive Notes |
|---|---|---|---|---|---|---|
| Admin Dashboard | *Missing* | Business KPIs & activity | 8+ KPI cards (users, active/expired memberships, pending payments/PT, products, orders, verified revenue), recent orders & registrations | `DashboardSidebar`, `DashboardHeader`, `StatCard`, `DataTable` | Drill down into pending queues | 2-col tablet, 4-col desktop KPI grid |
| Members | *Missing* | Manage registered users | Search/filter bar, members table, member detail drawer (histories, suspend/reactivate) | `DataTable`, `StatusBadge`, `InputField`, `Button` | Search, view history, toggle `ACTIVE`/`SUSPENDED` | Responsive table -> mobile summary cards |
| Membership Plans | *Missing* | Manage plan catalog | Plans list + create/edit modal/form (1/3/12 months, price, benefits, active toggle) | `DataTable`, `MembershipCard`, `Modal`, `Button` | Create, edit, activate/deactivate plans | Preserves existing purchases |
| Membership Records | *Missing* | Track all user memberships | Filter (`ACTIVE`, `EXPIRED`, `PENDING_PAYMENT`, `CANCELLED`), activation history, override modal | `DataTable`, `StatusBadge`, `Modal` | Filter, audited date/status override | Requires reason input on override |
| Products | *Missing* | Supplement inventory list | Search/filter, SKU, stock, price/discount, active toggle, actions | `DataTable`, `StatusBadge`, `Button` | Navigate to add/edit, toggle active | Mobile-friendly action menu |
| Add Product | *Missing* | Create supplement | Multi-image Cloudinary uploader, SKU, category, brand, price, discount, stock | `InputField`, `FileUploader`, `Button` | Zod-validated creation | Single/two-column form |
| Edit Product | *Missing* | Update supplement | Pre-filled product form + image management | `InputField`, `FileUploader`, `Button` | Save changes or deactivate | Single/two-column form |
| Orders | *Missing* | Order fulfilment management | Search/filter orders, customer/item details, separate `paymentStatus` & `orderStatus` selector | `DataTable`, `StatusBadge`, `Modal` | Update fulfilment status | Mobile card view for order rows |
| Payments | *Missing* | Ledger of all payments | Filterable table (`PENDING`, `SUBMITTED`, `UNDER_REVIEW`, `VERIFIED`, `REJECTED`, `REFUNDED`) | `DataTable`, `StatusBadge` | Open verification review view | Highlight `SUBMITTED` queue |
| Payment Verification | *Missing* | Inspect & verify/reject proof | Payment screenshot viewer, UTR, server amount, user & linked purchase, approve/reject controls | `Card`, `StatusBadge`, `Modal`, `Button` | Mark under review, atomic Approve, Reject with reason | Zoomable screenshot modal on all viewports |
| PT Applications | *Missing* | Review PT requests | Filterable applications, preferred time, user message, admin notes & status actions | `DataTable`, `StatusBadge`, `Modal` | Approve, reject, activate, complete, cancel | Responsive drawer/modal |
| PT Packages | *Missing* | Manage PT packages | Package list + create/edit form (trainer, duration, price, active) | `DataTable`, `Modal`, `InputField` | CRUD & toggle active | Responsive table |
| Trainers | *Missing* | Manage trainer profiles | Trainer cards/table + create/edit form (photo, experience, specialization, bio) | `DataTable`, `TrainerCard`, `Modal` | CRUD & toggle active | Responsive grid/table |
| QR Management | *Missing* | Manage single active UPI QR | Current QR preview, QR uploader, UPI ID, instructions, payment toggle | `Card`, `FileUploader`, `InputField`, `Button` | Replace active QR, toggle enabled state | Single-active-QR indicator |
| Site Settings | *Missing* | Configurable gym & store rules | Business info, hours, maps link, shipping fee/threshold, policies, gallery/facilities | `Card`, `InputField`, `Button` | Save dynamic config | Tabbed sections for clarity |

---

## 2. Extracted Design System (`throwback_fitness_design_system.md`)

### 2.1 Color Palette (Dark-Mode-First)
| Token | Hex | Usage |
|---|---|---|
| `primary` | `#B6FF00` | Electric lime — primary CTAs, active nav indicators, pricing highlights, key badges |
| `on-primary` | `#080808` | Text/icons on `#B6FF00` backgrounds |
| `primary-container` / `on-primary-container` | `#243600` / `#D6FF8B` | Subtle lime highlight containers |
| `secondary` / `on-secondary` | `#D6FF65` / `#080808` | Hover states, secondary lime emphasis |
| `secondary-container` / `on-secondary-container` | `#283500` / `#DAFF74` | Secondary tinted containers |
| `surface` | `#080808` | Primary page background (Deep Obsidian) |
| `surface-container-low` | `#111111` | Secondary sections / sidebars / alternating bands |
| `surface-container` | `#181818` | Standard cards & panels |
| `surface-container-high` | `#222222` | Elevated panels / table headers / hover surfaces |
| `surface-container-highest` | `#2C2C2C` | Interactive controls / active states |
| `on-surface` | `#FFFFFF` | Primary text |
| `on-surface-variant` | `#A1A1AA` | Muted body/secondary labels |
| `outline` / `outline-variant` | `#292929` / `#1F1F1F` | Crisp `1px` structural borders & dividers |
| `success` / container | `#22C55E` (`#052E16` on) / `#14532D` (`#DCFCE7` on) | Verified payment, active membership, delivered |
| `warning` / container | `#F59E0B` (`#080808` on) / `#451A03` (`#FEF3C7` on) | Pending payment, under review, low stock |
| `error` / container | `#EF4444` (`#1C1C1C` on) / `#450A0A` (`#FEE2E2` on) | Rejected payment, expired, suspended |
| `info` / container | `#38BDF8` (`#082F49` on) / `#0C4A6E` (`#E0F2FE` on) | Informational statuses (`SHIPPED`, `PROCESSING`) |

### 2.2 Typography Hierarchy
- **Display Font:** `Bebas Neue` — oversized display statements, hero headlines, brand mantras (uppercase, tight leading).
- **Heading / UI Label Font:** `Space Grotesk` — section headings, card titles, pricing figures, nav & button labels.
- **Body / Data Font:** `Inter` — body copy, inputs, product specs, data tables.

| Scale Token | Font | Size (Desktop / Mobile) | Weight | Line Height | Letter Spacing |
|---|---|---|---|---|---|
| `display-xl` | Bebas Neue | `88px` / `48px` | 400 | `84px` / `46px` | `1px` / `0.5px` |
| `display-lg` | Bebas Neue | `64px` / `40px` | 400 | `62px` / `40px` | `0.8px` / `0.5px` |
| `headline-lg` | Space Grotesk | `36px` / `28px` | 700 | `42px` / `34px` | `-0.75px` / `-0.5px` |
| `headline-md` | Space Grotesk | `24px` | 700 | `30px` | `-0.4px` |
| `headline-sm` | Space Grotesk | `20px` | 600 | `26px` | `-0.25px` |
| `title-lg` / `title-md` | Space Grotesk | `18px` / `16px` | 600 | `24px` / `22px` | `-0.15px` / `0px` |
| `body-lg` / `body-md` / `body-sm` | Inter | `16px` / `14px` / `12px` | 400 | `24px` / `20px` / `16px` | `0px` / `0px` / `0.1px` |
| `label-lg` / `label-md` | Space Grotesk | `14px` / `12px` | 700 / 600 | `20px` / `16px` | `0.5px` / `0.6px` |
| `label-sm` | Inter | `11px` | 600 | `14px` | `0.75px` |

### 2.3 Layout, Spacing, Shapes & Elevation
- **Grid:** 12-column fluid grid capped at `1360px` (`max-w-[1360px]`), `24px` column gaps on desktop, `16px` page margins on mobile, minimum `44px` touch targets.
- **Spacing Scale:** `gutter-xs: 4px`, `gutter-sm: 8px`, `gutter-md: 16px`, `gutter-lg: 24px`, `gutter-xl: 32px`, `section-sm: 48px`, `section: 80px`, `section-lg: 96px`, `page-margin: 24px`.
- **Border Radii:** `none: 0px`, `sm: 4px` (compact buttons/inputs), `DEFAULT: 8px` (standard buttons/containers), `md: 12px` (cards), `lg: 16px`, `full: 9999px` (status badges & chips only).
- **Elevation:** Tonal surface stepping (`#080808` -> `#111111` -> `#181818` -> `#222222`) + `1px` `#292929` borders. Avoid heavy drop shadows, diffuse glow blobs, and `backdrop-blur` glassmorphism.
- **Motion:** GPU-composited transitions only (`cubic-bezier(0.2, 0, 0, 1)`): `state-change: 150ms`, `surface-enter: 250ms`, `image-zoom: 350ms` (`scale-105` over `300ms`–`350ms` inside cards), honoring `prefers-reduced-motion`.

---

## 3. Asset Inventory

### 3.1 Present in `design/`
| Path | Type | Size | Notes |
|---|---|---|---|
| `design/.gitkeep` | Placeholder | 0 B | Phase 0 folder marker |
| `design/stitch_throwback_fitness_web_app/throwback_fitness_design_system.md` | Design System Spec | 8,552 B | Complete color, type, spacing, shape, motion, and voice tokens |

### 3.2 Missing Assets & Referenced Stitch Files
| Expected Asset / File | Status | Notes |
|---|---|---|
| `components/badge.html` | **Missing** | Referenced in `throwback_fitness_design_system.md` (`badge-numeric`, `badge-dot`) |
| `components/button.html` | **Missing** | Referenced (`button-primary`, `button-icon`, `button-with-icon`) |
| `components/card.html` | **Missing** | Referenced (`card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`) |
| `components/input-field.html` | **Missing** | Referenced (`input-field-text`, `input-field-icon`) |
| `components/table.html` | **Missing** | Referenced (`table-standard`, `table-interactive`, `table-selectable`) |
| Screen HTML/CSS/React exports | **Missing** | 0 of 38 screens present |
| Font files (`Bebas Neue`, `Space Grotesk`, `Inter`) | **Missing** | Must be loaded via `@fontsource` or Google Fonts in `client/` |
| Brand logo, hero photography, facility/product/trainer placeholders | **Missing** | Dynamic media will live in Cloudinary; brand logo/hero defaults needed |

---

## 4. Route Mapping

| Category | Route Path | Target Screen | Auth / Role Guard | Stitch Status |
|---|---|---|---|---|
| **Public** | `/` | Home | Public | Missing export |
| **Public** | `/about` | About | Public | Missing export |
| **Public** | `/facilities` | Facilities | Public | Missing export |
| **Public** | `/memberships` | Memberships | Public | Missing export |
| **Public** | `/shop` | Supplements Shop | Public | Missing export |
| **Public** | `/shop/:slug` | Product Details | Public | Missing export |
| **Public** | `/personal-training` | Personal Training | Public | Missing export |
| **Public** | `/contact` | Contact | Public | Missing export |
| **Auth** | `/login` | Login | `GuestOnlyRoute` | Missing export |
| **Auth** | `/register` | Registration | `GuestOnlyRoute` | Missing export |
| **Auth** | `/forgot-password` | Forgot Password | `GuestOnlyRoute` | Missing export |
| **Auth** | `/verify-otp` | OTP Verification | `GuestOnlyRoute` | Missing export |
| **Auth** | `/reset-password` | Reset Password | `GuestOnlyRoute` | Missing export |
| **User** | `/dashboard` | User Dashboard Overview | `ProtectedRoute` (`USER`/`ADMIN`) | Missing export |
| **User** | `/dashboard/profile` | Profile & Addresses | `ProtectedRoute` | Missing export |
| **User** | `/dashboard/membership` | Current Membership Details | `ProtectedRoute` | Missing export |
| **User** | `/dashboard/membership/history` | Membership History | `ProtectedRoute` | Missing export |
| **User** | `/cart` | Shopping Cart | `ProtectedRoute` | Missing export |
| **User** | `/checkout` | Checkout (Order / Membership) | `ProtectedRoute` | Missing export |
| **User** | `/dashboard/payment/:paymentId` | UPI QR Payment & Proof Submit | `ProtectedRoute` | Missing export |
| **User** | `/dashboard/orders` | Orders & Tracking | `ProtectedRoute` | Missing export |
| **User** | `/dashboard/personal-training` | PT Applications | `ProtectedRoute` | Missing export |
| **User** | `/dashboard/settings` | Account Settings | `ProtectedRoute` | Missing export |
| **Admin** | `/admin` | Admin Dashboard Overview | `AdminRoute` (`ADMIN`) | Missing export |
| **Admin** | `/admin/members` | Members Management | `AdminRoute` | Missing export |
| **Admin** | `/admin/membership-plans` | Membership Plans CRUD | `AdminRoute` | Missing export |
| **Admin** | `/admin/memberships` | Membership Records & Overrides | `AdminRoute` | Missing export |
| **Admin** | `/admin/products` | Products Inventory | `AdminRoute` | Missing export |
| **Admin** | `/admin/products/new` | Add Product | `AdminRoute` | Missing export |
| **Admin** | `/admin/products/:id/edit` | Edit Product | `AdminRoute` | Missing export |
| **Admin** | `/admin/orders` | Orders Management | `AdminRoute` | Missing export |
| **Admin** | `/admin/payments` | Payments Ledger | `AdminRoute` | Missing export |
| **Admin** | `/admin/payments/:paymentId` | Payment Verification Detail | `AdminRoute` | Missing export |
| **Admin** | `/admin/pt-applications` | PT Applications Review | `AdminRoute` | Missing export |
| **Admin** | `/admin/pt-packages` | PT Packages CRUD | `AdminRoute` | Missing export |
| **Admin** | `/admin/trainers` | Trainers CRUD | `AdminRoute` | Missing export |
| **Admin** | `/admin/qr-management` | UPI QR Configuration | `AdminRoute` | Missing export |
| **Admin** | `/admin/settings` | Site Settings & Facilities/CMS | `AdminRoute` | Missing export |

---

## 5. Component Architecture Plan

```text
client/src/components/
├── ui/                          # shadcn/ui primitives themed with Stitch tokens
│   ├── badge.tsx                # Maps badge-numeric, badge-dot, status pills
│   ├── button.tsx               # Maps button-primary (#B6FF00 / #D6FF65 hover), icon, with-icon
│   ├── card.tsx                 # Maps card-elevated, card-action, card-interactive
│   ├── input.tsx                # Maps input-field-text, input-field-icon
│   ├── table.tsx                # Maps table-standard, table-interactive, table-selectable
│   ├── dialog.tsx               # Modals (confirmations, payment screenshot zoom, overrides)
│   └── skeleton.tsx             # Loading states
├── layout/
│   ├── PublicLayout.tsx         # Navbar + Outlet + Footer
│   ├── AuthLayout.tsx           # Minimal dark obsidian auth shell
│   ├── DashboardLayout.tsx      # Shared shell parameterized for User vs Admin nav items
│   ├── Navbar.tsx               # Responsive nav + mobile drawer + cart badge + auth state
│   ├── Footer.tsx               # Dynamic SiteSettings contact/hours/links
│   ├── DashboardSidebar.tsx     # Collapsible desktop/mobile sidebar
│   └── DashboardHeader.tsx      # Breadcrumbs, user badge, quick actions
├── guards/
│   ├── ProtectedRoute.tsx       # Checks authenticated session
│   ├── AdminRoute.tsx           # Checks role === 'ADMIN'
│   └── GuestOnlyRoute.tsx       # Redirects logged-in users away from auth pages
└── shared/
    ├── HeroSection.tsx          # Bebas Neue display hero + primary CTAs
    ├── MembershipCard.tsx       # Plan duration (1/3/12m), price, benefits, CTA
    ├── ProductCard.tsx          # Image zoom (scale-105), discount badge, stock, add-to-cart
    ├── TrainerCard.tsx          # Trainer photo, experience, specialization
    ├── FacilityCard.tsx         # Facility image, equipment, services
    ├── DataTable.tsx            # Generic paginated/sortable table + mobile card fallback
    ├── StatusBadge.tsx          # Unified status pill (Payment, Order, Membership, PT, Account)
    ├── FormFields.tsx           # React Hook Form + Zod field wrappers
    ├── QrPaymentPanel.tsx       # Active QR display, copy UPI ID, UTR + screenshot upload
    ├── FileUploader.tsx         # Image preview + client MIME/size validation
    └── StateFeedback.tsx        # EmptyState, ErrorBanner, SuccessAlert, LoadingSpinner
```

---

## 6. Missing Screens & UX / PRD Audit Findings

### 6.1 Critical Gaps
1. **Missing Stitch Screen & Component Exports:** Only `throwback_fitness_design_system.md` was present in the copied folder. The 5 referenced `components/*.html` files and all 38 screen designs are missing.
2. **Missing State Definitions:** No designs exist yet for empty states (empty cart, zero orders, no pending payments), loading skeletons, form error states, payment rejection re-submission banner, or stock-unavailable checkout warnings.
3. **Missing Brand & Media Assets:** No logo SVG, hero imagery, or font files are bundled in `design/`.

### 6.2 PRD vs Design System Consistency Check
- **Color Palette (Aligned, Needs Token Sync):** Stitch defines `#080808` / `#111111` / `#181818` obsidian surfaces and `#B6FF00` electric lime, matching PRD Section 12.1 (*Black, Charcoal, Neon Lime Green*). Note: Phase 0 `client/src/index.css` used starter HSL values (`#0A0A0A` / `#A6FF00` approx.); updating `index.css` and `tailwind.config.ts` to the exact `#080808`, `#111111`, `#181818`, `#292929`, `#B6FF00`, `#D6FF65` tokens will make it 100% faithful.
- **Tagline / Copy Alignment:** PRD specifies tagline `"Train Hard. Transform Strong."` while Stitch voice examples cite `"BUILT DIFFERENT. TRAIN DIFFERENT."` and `"STOP WAITING. START BUILDING."` — keep `"Train Hard. Transform Strong."` as the primary brand tagline and use Stitch mantras as secondary display headings if approved.
- **Honesty & Configurability (Aligned):** Stitch explicitly forbids fake countdown timers, artificial scarcity, or fabricated testimonials, and calls for marking placeholder prices/contacts as configurable—100% consistent with PRD Section 18.
- **Mobile Admin Tables:** PRD Section 12.3 requires mobile alternatives for Admin tables; our `DataTable` component plan explicitly pairs desktop tables with responsive mobile summary cards.

---

## 7. Recommended Implementation Sequence

1. **Resolve Design Export Source (Decision Gate):**
   - Option A: Place the remaining Stitch HTML screens, `components/*.html`, and assets into `design/stitch_throwback_fitness_web_app/` for inspection.
   - Option B: Approve building the React UI directly from `throwback_fitness_design_system.md` + `shadcn/ui`.
2. **Apply Design System Tokens to `client/`:**
   - Load `Bebas Neue`, `Space Grotesk`, and `Inter` fonts.
   - Update `client/tailwind.config.ts` and `client/src/index.css` with exact Stitch color, typography, spacing, radius, and motion tokens.
3. **Build Core UI Primitives & Layout Shells:**
   - `Badge`, `Button`, `Card`, `Input`, `Table`, `StatusBadge`, `DataTable`, `PublicLayout`, `AuthLayout`, `DashboardLayout`.
4. **Integrate Incrementally with Backend Phases:**
   - Auth & Guards -> Public Pages & `SiteSettings` -> Memberships -> Shop/Cart/Orders -> PT -> Manual UPI QR Payment & Verification -> Admin Analytics & Audit Logs.
