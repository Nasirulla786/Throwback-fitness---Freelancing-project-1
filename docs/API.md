# THROWBACK FITNESS
## REST API Specification (API.md)

**Base Path:** `/api/v1`  
**Authentication:** JWT via `HttpOnly` cookie (`accessToken`)  
**Content-Type:** `application/json` (or `multipart/form-data` for file uploads)

---

## 1. Common Conventions

- **Auth Middlewares:**
  - `Public`: No auth required.
  - `User`: Requires valid JWT cookie and `accountStatus === 'ACTIVE'`.
  - `Admin`: Requires `User` auth + `role === 'ADMIN'`.
- **Pagination Query Params:** `?page=1&limit=12&search=...&sort=...`
- **Validation:** Every request body/query/param validated with Zod before reaching controller logic.

---

## 2. Module Endpoints

### 2.1 Auth (`/api/v1/auth`)
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/register` | Public | Register `USER` (assigns `role: 'USER'`, hashes password with bcrypt) |
| POST | `/login` | Public | Email/password login; sets `HttpOnly` JWT cookie |
| POST | `/google` | Public | Verify Google ID token; create/link `USER`; set JWT cookie |
| POST | `/logout` | User | Clear `accessToken` cookie |
| GET | `/me` | User | Return current authenticated user profile (without `passwordHash`) |
| POST | `/forgot-password` | Public | Send rate-limited hashed OTP via email (generic success response) |
| POST | `/verify-otp` | Public | Verify email OTP (max 5 attempts); return single-use reset token |
| POST | `/reset-password` | Public | Consume single-use reset token and update password |

### 2.2 Users & Profile (`/api/v1/users`)
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/profile` | User | Get full user profile & saved addresses |
| PATCH | `/profile` | User | Update name, phone, profile image (Multer/Cloudinary) |
| POST | `/addresses` | User | Add a delivery address |
| PATCH | `/addresses/:addressId` | User | Update or set default delivery address |
| DELETE | `/addresses/:addressId` | User | Delete delivery address |
| POST | `/email-change/request` | User | Send verification OTP to new email |
| POST | `/email-change/verify` | User | Verify OTP and commit new email |
| GET | `/dashboard` | User | Aggregated overview: active membership, recent orders, payments, PT status |

### 2.3 Facilities & Public Info (`/api/v1/facilities`, `/api/v1/site-settings`)
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/facilities` | Public | List active gym facilities |
| POST | `/facilities` | Admin | Create facility with Cloudinary images |
| PATCH | `/facilities/:id` | Admin | Update facility info/images/status |
| DELETE | `/facilities/:id` | Admin | Delete or deactivate facility |
| GET | `/site-settings/public` | Public | Get configurable gym info, hours, contact, shipping rules, QR payment availability |
| POST | `/site-settings/contact` | Public | Submit contact form inquiry (rate-limited, emailed to admin) |

### 2.4 Membership Plans & Memberships (`/api/v1/membership-plans`, `/api/v1/memberships`)
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/membership-plans` | Public | List active plans (admin query `?includeInactive=true` allowed for Admin) |
| POST | `/membership-plans` | Admin | Create plan (`durationMonths` in `[1, 3, 12]`) |
| PATCH | `/membership-plans/:id` | Admin | Update plan details/price/benefits |
| PATCH | `/membership-plans/:id/status` | Admin | Activate or deactivate plan |
| POST | `/memberships/purchase` | User | Create `PENDING_PAYMENT` membership + `PENDING` payment with server price |
| POST | `/memberships/renew` | User | Initiate renewal (server calculates start/expiry rule upon verification) |
| GET | `/memberships/me` | User | Get current active/pending membership and history |
| GET | `/memberships` | Admin | List/filter all memberships (`ACTIVE`, `EXPIRED`, `PENDING_PAYMENT`, `CANCELLED`) |
| PATCH | `/memberships/:id/override` | Admin | Admin override of status/dates with mandatory `reason` (logged in `AuditLogs`) |

### 2.5 Supplements Shop (`/api/v1/products`)
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/products` | Public | Paginated catalog with search, category, brand, price range filters |
| GET | `/products/:slugOrId` | Public | Single product detail |
| POST | `/products` | Admin | Create supplement with Cloudinary images & SKU |
| PATCH | `/products/:id` | Admin | Update product details, price, discount, stock, category, active flag |
| DELETE | `/products/:id` | Admin | Soft-deactivate or delete product |

### 2.6 Cart (`/api/v1/cart`)
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/cart` | User | Get cart with live server-computed subtotal, shipping charges, totalAmount |
| POST | `/cart/items` | User | Add product `{ productId, quantity }` (validated against stock) |
| PATCH | `/cart/items/:productId` | User | Update item quantity |
| DELETE | `/cart/items/:productId` | User | Remove item from cart |
| DELETE | `/cart` | User | Clear cart |

### 2.7 Orders (`/api/v1/orders`)
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/orders` | User | Checkout cart with `shippingAddress`; server validates stock/prices, creates `Order` (`PENDING_PAYMENT`) + `Payment` (`PENDING`) |
| GET | `/orders/me` | User | Paginated user order history with payment & fulfilment status |
| GET | `/orders/:id` | User/Admin | Order detail (owner or Admin only) |
| GET | `/orders` | Admin | List/search/filter all orders |
| PATCH | `/orders/:id/status` | Admin | Update fulfilment `orderStatus` (validates state transitions; separate from payment status) |

### 2.8 Personal Training (`/api/v1/pt`)
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/pt/trainers` | Public | List active trainers |
| POST | `/pt/trainers` | Admin | Create trainer profile + image |
| PATCH | `/pt/trainers/:id` | Admin | Update/deactivate trainer |
| GET | `/pt/packages` | Public | List active PT packages |
| POST | `/pt/packages` | Admin | Create PT package |
| PATCH | `/pt/packages/:id` | Admin | Update/toggle PT package |
| POST | `/pt/applications` | User | Apply for PT (`packageId`, `preferredTime`, `message`) -> `PENDING` |
| GET | `/pt/applications/me` | User | List user's PT applications |
| PATCH | `/pt/applications/:id/cancel` | User | Cancel own `PENDING` application |
| GET | `/pt/applications` | Admin | List/filter all PT applications |
| PATCH | `/pt/applications/:id` | Admin | Approve/reject/activate/complete/cancel with `adminNotes` |

### 2.9 Payments & QR Verification (`/api/v1/payments`)
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/payments/qr-config` | User | Get active UPI QR image URL, UPI ID, instructions, `isPaymentEnabled` |
| POST | `/payments/:paymentId/submit` | User | Submit `utrNumber` + payment `screenshot` (Multer/Cloudinary) -> `SUBMITTED` |
| GET | `/payments/me` | User | User's payment history |
| GET | `/payments` | Admin | Filterable list of payments (`PENDING`, `SUBMITTED`, `UNDER_REVIEW`, `VERIFIED`, `REJECTED`) |
| GET | `/payments/:paymentId` | User/Admin | Detailed payment record & statusHistory (owner or Admin) |
| PATCH | `/payments/:paymentId/review` | Admin | Mark payment `UNDER_REVIEW` |
| POST | `/payments/:paymentId/verify` | Admin | Atomically approve (`VERIFIED`), record `verifiedBy/verifiedAt`, activate membership or confirm order |
| POST | `/payments/:paymentId/reject` | Admin | Reject (`REJECTED`) with mandatory `rejectionReason`; record audit history |

### 2.10 Admin Operations & Settings (`/api/v1/admin`, `/api/v1/site-settings`)
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/admin/stats` | Admin | Dashboard KPIs (users, active/expired memberships, pending payments/PT, orders, verified-only revenue) |
| GET | `/admin/users` | Admin | Search/filter registered users |
| GET | `/admin/users/:id` | Admin | Member detail (profile, memberships, orders, PT applications; no passwordHash) |
| PATCH | `/admin/users/:id` | Admin | Update permitted member info |
| PATCH | `/admin/users/:id/status` | Admin | Suspend or reactivate user account (`ACTIVE` / `SUSPENDED`) |
| GET | `/admin/audit-logs` | Admin | View audit trail of admin actions |
| PATCH | `/site-settings` | Admin | Update business info, hours, contact, shipping config, policies |
| PUT | `/site-settings/qr` | Admin | Upload/replace single active UPI QR image, UPI ID, instructions, `isPaymentEnabled` |
