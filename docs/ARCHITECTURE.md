# THROWBACK FITNESS
## System Architecture (ARCHITECTURE.md)

**Version:** 1.0  
**Stack:** MERN (MongoDB, Express.js, React + Vite, Node.js)

---

## 1. Current Repository State & Proposed Structure

### 1.1 Current Workspace State
As of project preparation, the repository contains only root documentation (`AUTHORS.md`, `prd.md`) and `docs/`. **No `client/` or `server/` application directories or package manifests exist yet.**

### 1.2 Proposed Project Folder Structure

```text
Throwback_fitness/
├── AUTHORS.md
├── prd.md
├── docs/
│   ├── PRD.md
│   ├── REQUIREMENTS.md
│   ├── ARCHITECTURE.md
│   ├── DATABASE.md
│   ├── API.md
│   ├── PAYMENT_FLOW.md
│   └── IMPLEMENTATION_PLAN.md
├── stitch-exports/                 # Staging area for Google Stitch HTML/CSS/asset exports (optional)
├── client/                         # React + Vite + Tailwind + shadcn/ui Frontend
│   ├── public/
│   ├── src/
│   │   ├── app/                    # Redux store, root router, providers
│   │   ├── assets/                 # Local brand assets & Stitch-exported static assets
│   │   ├── components/
│   │   │   ├── ui/                 # shadcn/ui primitives styled with Stitch design tokens
│   │   │   ├── layout/             # Navbar, Footer, UserSidebar, AdminSidebar, PageShell
│   │   │   ├── guards/             # ProtectedRoute, AdminRoute, GuestOnlyRoute
│   │   │   └── shared/             # Cards, StatusBadges, DataTable, ImageUploader, QrModal
│   │   ├── features/               # Domain modules (auth, home, facilities, memberships, shop, cart, orders, pt, payments, admin, settings)
│   │   ├── hooks/                  # Custom hooks (useAuth, useDebounce, usePagination)
│   │   ├── lib/                    # Axios instance, Zod schemas, formatters, constants
│   │   ├── pages/                  # Route-level views mapped 1:1 with Stitch screens
│   │   │   ├── public/
│   │   │   ├── auth/
│   │   │   ├── user/
│   │   │   └── admin/
│   │   ├── styles/                 # Tailwind config, CSS variables / Stitch tokens
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── server/                         # Node.js + Express + Mongoose Backend
    ├── src/
    │   ├── config/                 # db.js, env.js, cloudinary.js, mailer.js, cors.js
    │   ├── constants/              # enums.js (roles, statuses, durations)
    │   ├── controllers/            # Thin HTTP request/response handlers
    │   ├── jobs/                   # Scheduled tasks (membershipExpiry.job.js, otpCleanup.job.js)
    │   ├── middlewares/            # auth.middleware.js, role.middleware.js, validate.middleware.js, upload.middleware.js, rateLimit.middleware.js, error.middleware.js
    │   ├── models/                 # Mongoose schemas
    │   ├── routes/                 # Modular Express routers mounted under /api/v1
    │   ├── scripts/                # seedAdmin.js (secure CLI admin provisioning), seedSettings.js
    │   ├── services/               # Core business logic & transactions (payment, membership, order, pt, auth, storage, email)
    │   │   └── paymentProviders/   # ManualUpiProvider + future RazorpayProvider adapter interface
    │   ├── utils/                  # ApiError, ApiResponse, asyncHandler, dateMath, otpUtils
    │   ├── validators/             # Zod request schemas per module
    │   ├── app.js
    │   └── server.js
    ├── .env.example
    └── package.json
```

---

## 2. High-Level System Context

```mermaid
flowchart LR
    User["Customer / Admin Browser (React + Vite)"]
    Google["Google Identity Services (OAuth ID Token)"]
    API["Express REST API (/api/v1)"]
    DB["MongoDB (Mongoose + Transactions)"]
    Cloud["Cloudinary (Media & QR / Screenshot Storage)"]
    SMTP["Email Service (Nodemailer SMTP)"]

    User -- "HTTPS + HttpOnly JWT Cookie (Axios)" --> API
    User -- "Google Sign-In" --> Google
    Google -- "ID Token" --> User
    API -- "Verify ID Token" --> Google
    API -- "CRUD & Atomic Transactions" --> DB
    API -- "Validated Uploads" --> Cloud
    API -- "OTP & Transactional Emails" --> SMTP
```

---

## 3. Frontend Architecture (`client/`)

### 3.1 Core Libraries
- **React + Vite:** Fast HMR and production bundling with route-level `React.lazy` code splitting.
- **Tailwind CSS + shadcn/ui:** Utility-first styling customized via CSS variables (`--background`, `--card`, `--primary` neon lime green, `--foreground`, typography scale) to match Google Stitch exports.
- **React Router:** Declarative routing split into 4 layout groups:
  - `PublicLayout` (Home, About, Facilities, Memberships, Supplements, Product Detail, PT, Contact)
  - `AuthLayout` (Login, Register, Forgot Password, OTP Verification, Reset Password)
  - `UserDashboardLayout` (Protected for `USER` / authenticated users)
  - `AdminDashboardLayout` (Protected for `ADMIN` only)
- **Redux Toolkit:**
  - `authSlice`: Current user profile, auth initialization status (`isAuthenticated`, `role`), logout handling. Note: JWT itself is **never** stored in `localStorage` or Redux; it lives exclusively in an `HttpOnly` cookie.
  - `cartSlice`: Synced cart state for authenticated users (backed by MongoDB `/api/v1/cart`).
  - `siteSettingsSlice`: Public gym contact details, operating hours, shipping config, payment availability.
- **Axios:** Pre-configured client (`baseURL: import.meta.env.VITE_API_URL`, `withCredentials: true`) with response interceptors handling `401 Unauthorized` session expiration cleanly.
- **React Hook Form + Zod:** Shared validation rules matching backend constraints (strong password, email, UTR format, checkout shipping address, admin CRUD forms).

### 3.2 Google Stitch Integration Strategy
When Google Stitch UI files and assets are provided:
1. **Audit:** Inspect every exported HTML/CSS/React/image asset without altering approved designs.
2. **Token Extraction:** Map Stitch color tokens (Black, Charcoal, Neon Lime Green, White, Muted Grey), font families, radii, spacing, and shadows into `tailwind.config.js` and `src/styles/tokens.css`.
3. **Component Decomposition:** Extract shared primitives (buttons, inputs, badges, modals, navbars, product/plan cards, responsive admin tables) into `src/components/`.
4. **Route Mapping:** Map each Stitch screen 1:1 to a route page and verify all states (loading, empty, error, mobile/tablet/desktop).
5. **Gap Reporting:** Flag any PRD-required screens or modals missing from Stitch exports before implementing fallbacks.

---

## 4. Backend Architecture (`server/`)

### 4.1 Layered Request Lifecycle
```text
Request
  -> Security Middlewares (helmet, cors, cookieParser, express.json, mongoSanitize)
  -> Rate Limiter (auth / OTP / contact / upload routes)
  -> Route Matching (/api/v1/*)
  -> Auth & Role Guards (verifyJwtCookie -> checkAccountActive -> requireRole)
  -> Zod Request Validator (body, params, query)
  -> Controller (extracts validated input, calls Service, sends ApiResponse)
  -> Service Layer (authoritative price math, DB queries, Mongoose transactions, Cloudinary/Nodemailer)
  -> Global Error Handler (maps Zod/Mongoose/Multer/ApiError to uniform JSON)
```

### 4.2 Standard API Response Envelope
All endpoints return consistent JSON:
```json
{
  "success": true,
  "message": "Human-readable status message",
  "data": {},
  "meta": {
    "page": 1,
    "limit": 12,
    "total": 48,
    "totalPages": 4
  }
}
```
Errors return:
```json
{
  "success": false,
  "message": "Error summary",
  "errorCode": "VALIDATION_ERROR",
  "errors": [{ "field": "email", "message": "Invalid email format" }]
}
```

### 4.3 Authentication & Security Design
- **JWT in HttpOnly Cookie:** Access token signed with `JWT_SECRET`, set via `res.cookie('accessToken', token, { httpOnly: true, secure: isProd, sameSite: isProd ? 'none' : 'lax', maxAge })`.
- **Admin Provisioning:** `server/src/scripts/seedAdmin.js` creates/promotes initial admin accounts via CLI using environment variables (`ADMIN_EMAIL`, `ADMIN_PASSWORD`). Public `/auth/register` hardcodes `role = 'USER'`.
- **Google OAuth:** Frontend obtains Google ID token (credential) and posts it to `POST /api/v1/auth/google`. Backend verifies signature, audience (`GOOGLE_CLIENT_ID`), and `email_verified === true` via `google-auth-library`.
- **OTP Password Recovery:** 6-digit CSPRNG OTP (`crypto.randomInt`), hashed with HMAC/bcrypt before storage in `PasswordOtps`, max 5 verification attempts, 10-minute TTL, rate-limited resend, single-use reset token.

### 4.4 Media Management (Multer + Cloudinary)
- Multer uses memory storage with strict file filters:
  - Allowed MIME types: `image/jpeg`, `image/png`, `image/webp`.
  - Max file size configurable (default `5MB`).
- Uploaded buffers stream to Cloudinary folders:
  - `throwback-fitness/avatars`
  - `throwback-fitness/facilities`
  - `throwback-fitness/products`
  - `throwback-fitness/trainers`
  - `throwback-fitness/qr`
  - `throwback-fitness/payment-proofs` (authenticated access / signed URLs recommended for admin review).

### 4.5 Background Jobs
- **Membership Expiry Job:** Runs periodically (e.g., hourly via `node-cron` or interval scheduler) to transition `ACTIVE` memberships where `expiryDate <= now` to `EXPIRED`.
- **Expired OTP Cleanup:** MongoDB TTL index on `PasswordOtps.expiresAt` automatically purges stale OTP documents.

### 4.6 Future Payment Gateway Readiness
`PaymentService` delegates initiation/verification behind a provider abstraction (`ManualUpiProvider` for MVP). Adding Razorpay later involves implementing `RazorpayProvider` (order creation + HMAC webhook signature verification) while reusing `Order`, `Membership`, `Payment`, and `AuditLog` models without rewriting business activation logic.
