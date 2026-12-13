# THROWBACK FITNESS
## Software Requirements Specification (REQUIREMENTS.md)

**Version:** 1.0  
**Purpose:** Detailed functional, non-functional, and configuration requirements traceable to [PRD.md](./PRD.md).

---

## 1. Functional Requirements

### 1.1 Public Website (`FR-PUB`)
| ID | Requirement | Notes / Rules |
|---|---|---|
| FR-PUB-01 | Home page displays all 11 required sections (navbar, hero, about, facilities, plans preview, PT intro, featured supplements, why choose us, testimonials, contact, footer). | Navigation and CTAs must route cleanly. |
| FR-PUB-02 | About page displays gym story, mission/vision, environment, training philosophy, and gallery. | Gallery images served via Cloudinary URLs. |
| FR-PUB-03 | Facilities page displays active facilities with name, description, images, equipment list, and services. | Admin-managed via CRUD endpoints. |
| FR-PUB-04 | Memberships page displays active plans (1, 3, 12 calendar months) with price, benefits, and checkout CTA. | Deactivated plans hidden from public purchase. |
| FR-PUB-05 | Personal Training page displays trainer profiles and active PT packages with application CTA. | Includes experience, specialization, price, duration. |
| FR-PUB-06 | Supplements Shop displays active products with search, category/price filters, stock visibility, and product details page. | Out-of-stock items clearly marked and blocked from checkout. |
| FR-PUB-07 | Contact page displays configurable address, phone, email, hours, Google Maps location, and submits contact inquiries. | All business details pulled from `SiteSettings`. |

### 1.2 Authentication & Authorization (`FR-AUTH`)
| ID | Requirement | Notes / Rules |
|---|---|---|
| FR-AUTH-01 | Email/password registration with name, email, password, confirm password. | Validate email format, strong password policy, unique email, bcrypt hash. |
| FR-AUTH-02 | Public registration always assigns `USER` role. | `ADMIN` cannot be requested or selected publicly. |
| FR-AUTH-03 | Email/password login issues JWT stored in an `HttpOnly` cookie. | Reject suspended accounts (`accountStatus !== 'ACTIVE'`). |
| FR-AUTH-04 | Google OAuth verifies Google ID token on the backend and issues app JWT cookie. | Safely links existing user by verified email or creates new `USER`. |
| FR-AUTH-05 | Forgot password triggers hashed, expiring, attempt-limited email OTP via Nodemailer. | Rate-limited resend; generic response to prevent email enumeration. |
| FR-AUTH-06 | OTP verification issues a single-use password reset token to update password. | Reset token invalidated immediately after use. |
| FR-AUTH-07 | All protected APIs enforce server-side JWT verification and role checks (`USER`, `ADMIN`). | Frontend route protection is supplementary only. |

### 1.3 User Dashboard & Profile (`FR-USER`)
| ID | Requirement | Notes / Rules |
|---|---|---|
| FR-USER-01 | User dashboard shows profile summary, active/pending membership, expiry date, recent orders, payments, and PT applications. | Single aggregated or modular dashboard fetch. |
| FR-USER-02 | Users can update name, phone number, profile image (Cloudinary), and saved delivery addresses. | Email changes require verification flow before commit. |

### 1.4 Membership Business Logic (`FR-MEM`)
| ID | Requirement | Notes / Rules |
|---|---|---|
| FR-MEM-01 | Supported plan durations: Monthly (`1`), Quarterly (`3`), Yearly (`12`) calendar months. | Server computes exact calendar-month expiry dates. |
| FR-MEM-02 | Selecting a plan creates a `PENDING_PAYMENT` membership record with server-calculated price. | Never activates on creation or screenshot upload. |
| FR-MEM-03 | Membership transitions to `ACTIVE` only upon admin payment verification. | Sets `startDate` and `expiryDate` atomically. |
| FR-MEM-04 | Early renewal while an `ACTIVE` membership exists sets new `startDate` to existing `expiryDate`. | If expired/none, `startDate` is verification timestamp. |
| FR-MEM-05 | Scheduled backend job expires `ACTIVE` memberships once `expiryDate < now`. | Updates status to `EXPIRED`. |
| FR-MEM-06 | Admin overrides to membership dates/status require a reason and create an `AuditLog`. | Preserves accountability. |

### 1.5 Supplements, Cart & Orders (`FR-SHOP`)
| ID | Requirement | Notes / Rules |
|---|---|---|
| FR-SHOP-01 | Authenticated users can maintain a persistent shopping cart (add, update quantity, remove). | Validates requested quantity against `Product.stock`. |
| FR-SHOP-02 | Checkout recalculates item prices, discounts, shipping charges, and `totalAmount` on the server. | Client-sent prices/totals are strictly discarded. |
| FR-SHOP-03 | Placing an order validates stock, creates an `Order` (`PENDING_PAYMENT`) and linked `Payment` (`PENDING`). | Prevents checkout of inactive or out-of-stock products. |
| FR-SHOP-04 | `paymentStatus` and `orderStatus` are stored and managed independently. | E.g., payment `VERIFIED` moves order from `PENDING_PAYMENT` to `CONFIRMED`. |

### 1.6 Personal Training (`FR-PT`)
| ID | Requirement | Notes / Rules |
|---|---|---|
| FR-PT-01 | Users select a PT package, preferred time slot, and optional message to submit an application. | Initial status is `PENDING`. |
| FR-PT-02 | Submitting a PT application does not auto-allocate a trainer or mark payment complete. | Admin reviews and transitions status (`APPROVED` / `REJECTED` / `ACTIVE` / `COMPLETED` / `CANCELLED`). |
| FR-PT-03 | Admin can create/edit/toggle PT packages and trainer profiles. | Admin notes visible to the applicant. |

### 1.7 Manual UPI QR Payment & Verification (`FR-PAY`)
| ID | Requirement | Notes / Rules |
|---|---|---|
| FR-PAY-01 | Admin manages UPI QR image, UPI ID, payment instructions, and payment enablement in `SiteSettings`. | Strictly one active QR configuration at a time. |
| FR-PAY-02 | Users submit UTR/reference number and upload payment screenshot for a pending order or membership. | Validated file type/size uploaded to Cloudinary; status moves to `SUBMITTED`. |
| FR-PAY-03 | Admin views pending payments with screenshot, UTR, server amount, user, and linked purchase. | Supports status `UNDER_REVIEW`, `VERIFIED`, `REJECTED`. |
| FR-PAY-04 | Approving payment atomically verifies payment and activates membership or confirms order (and deducts stock). | Prevents duplicate approvals via atomic state guard (`status in ['SUBMITTED', 'UNDER_REVIEW']`). |
| FR-PAY-05 | Rejecting payment requires a rejection reason and records verifier + timestamp. | User can view reason and re-submit or retry. |

### 1.8 Admin Operations (`FR-ADMIN`)
| ID | Requirement | Notes / Rules |
|---|---|---|
| FR-ADMIN-01 | Admin dashboard statistics compute revenue strictly from `VERIFIED` payments. | Excludes `PENDING`, `SUBMITTED`, `REJECTED`, `REFUNDED`. |
| FR-ADMIN-02 | Admin can view/search members, view histories, suspend/reactivate accounts, never retrieve password hashes/plaintext. | `passwordHash` excluded from all API projections. |
| FR-ADMIN-03 | Admin can manage products, categories, plans, orders, facilities, PT, QR, and site settings. | Critical admin mutations write to `AuditLog`. |

---

## 2. Non-Functional Requirements

### 2.1 Security (`NFR-SEC`)
- Passwords hashed with `bcrypt` (cost factor >= 10).
- JWT signed with strong secret, stored in `HttpOnly`, `SameSite=Lax` (or `Strict`), `Secure` (production) cookies.
- Input validation on every endpoint using schema validation (e.g., `Zod`) before controller execution.
- Rate limiting on auth, OTP generation/verification, contact form, and upload endpoints.
- Helmet security headers, strict CORS origin allowlist, MongoDB query sanitization against NoSQL injection.
- Multer file filtering (MIME + extension + max size limit, e.g., 5 MB) before Cloudinary upload.
- Sensitive credentials stored strictly in server `.env` files, never exposed to Vite `VITE_*` client bundle.

### 2.2 Performance (`NFR-PERF`)
- Server-side pagination (`page`, `limit`) on products, orders, memberships, payments, and users.
- Appropriate MongoDB indexes on query/filter/sort fields.
- Lazy-loaded images and Cloudinary transformation optimization (`f_auto,q_auto`).
- Route-level code splitting in React/Vite.

### 2.3 Reliability (`NFR-REL`)
- MongoDB transactions (`ClientSession`) or atomic conditional updates for payment approval and stock deduction.
- Graceful handling of email (Nodemailer) and image upload (Cloudinary) failures without leaving orphaned corrupt records.
- Centralized Express error middleware returning consistent structured errors.

### 2.4 Maintainability (`NFR-MAINT`)
- Modular feature-oriented backend (`routes -> validators -> controllers -> services -> models`).
- Reusable UI components aligned with Google Stitch tokens and `shadcn/ui`.
- Complete environment variable templates (`.env.example`) for both frontend and backend.

---

## 3. Configurable Business Settings (Non-Hardcoded)

Until finalized by business stakeholders, the following must be stored in `SiteSettings` (or respective DB collections) and editable via Admin Dashboard:
- Gym name, tagline, address, phone, email, operating hours, Google Maps URL/coordinates.
- Membership plan pricing, durations, and benefit bullets (`MembershipPlans`).
- Supplement shipping flat rate / free-shipping threshold / pickup availability (`SiteSettings`).
- Cancellation and refund policy text (`SiteSettings`).
- PT package prices, durations, and scheduling notes (`PTPackages`, `SiteSettings`).
- Active UPI QR image, UPI ID, payment instructions, `isPaymentEnabled` (`SiteSettings`).
