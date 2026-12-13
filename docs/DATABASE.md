# THROWBACK FITNESS
## Database Design (DATABASE.md)

**Database:** MongoDB (Replica Set recommended for multi-document ACID transactions)  
**ODM:** Mongoose

---

## 1. Entity Relationship Overview

```mermaid
erDiagram
    Users ||--o{ PasswordOtps : "requests"
    Users ||--o{ Memberships : "purchases"
    MembershipPlans ||--o{ Memberships : "defines"
    Users ||--o| Carts : "owns"
    Users ||--o{ Orders : "places"
    Users ||--o{ Payments : "submits"
    Users ||--o{ PTApplications : "submits"
    Trainers ||--o{ PTPackages : "coaches"
    PTPackages ||--o{ PTApplications : "selected_in"
    Payments ||--o| Memberships : "verifies"
    Payments ||--o| Orders : "verifies"
    Users ||--o{ AuditLogs : "triggers_or_targets"
```

---

## 2. Core & Supporting Collections

### 2.1 `Users`
| Field | Type | Constraints / Notes |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `name` | String | Required, trimmed |
| `email` | String | Required, unique, lowercase, indexed |
| `passwordHash` | String | Optional (null for pure Google OAuth accounts); `select: false` |
| `googleId` | String | Optional, sparse unique index |
| `phone` | String | Optional, validated format |
| `profileImage` | Object | `{ url: String, publicId: String }` |
| `addresses` | Array | `[{ label, fullName, phone, line1, line2, city, state, postalCode, isDefault }]` |
| `role` | Enum | `['USER', 'ADMIN']`, default `'USER'` |
| `accountStatus` | Enum | `['ACTIVE', 'SUSPENDED']`, default `'ACTIVE'` |
| `pendingEmail` | String | Optional, used during verified email change flow |
| `createdAt`, `updatedAt` | Date | Mongoose timestamps |

**Indexes:** `{ email: 1 }` (unique), `{ googleId: 1 }` (unique, sparse), `{ role: 1, accountStatus: 1 }`.

---

### 2.2 `PasswordOtps`
| Field | Type | Constraints / Notes |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `userId` | ObjectId | Ref `Users`, required, indexed |
| `purpose` | Enum | `['PASSWORD_RESET', 'EMAIL_CHANGE']`, default `'PASSWORD_RESET'` |
| `otpHash` | String | Required (hashed OTP) |
| `resetTokenHash` | String | Optional, issued upon valid OTP for single-use reset |
| `expiresAt` | Date | Required, TTL index (`expireAfterSeconds: 0`) |
| `attempts` | Number | Default `0`, max `5` |
| `lastSentAt` | Date | Used for resend cooldown |
| `verifiedAt` | Date | Nullable |
| `usedAt` | Date | Nullable (marks single-use completion) |
| `createdAt` | Date | Timestamp |

---

### 2.3 `MembershipPlans`
| Field | Type | Constraints / Notes |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `name` | String | Required (e.g., Monthly, Quarterly, Yearly) |
| `durationMonths` | Number | Enum `[1, 3, 12]`, required |
| `price` | Number | Required, `>= 0` (configurable by admin) |
| `benefits` | [String] | List of plan benefits |
| `description` | String | Plan description |
| `isActive` | Boolean | Default `true` (deactivation does not affect existing memberships) |
| `createdAt`, `updatedAt` | Date | Timestamps |

**Indexes:** `{ isActive: 1, durationMonths: 1 }`.

---

### 2.4 `Memberships`
| Field | Type | Constraints / Notes |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `userId` | ObjectId | Ref `Users`, required |
| `planId` | ObjectId | Ref `MembershipPlans`, required |
| `planSnapshot` | Object | `{ name, durationMonths, price }` captured at purchase time |
| `startDate` | Date | Nullable until `VERIFIED` payment |
| `expiryDate` | Date | Nullable; computed server-side using calendar months |
| `status` | Enum | `['PENDING_PAYMENT', 'ACTIVE', 'EXPIRED', 'CANCELLED']`, default `'PENDING_PAYMENT'` |
| `paymentId` | ObjectId | Ref `Payments` |
| `renewalOfMembershipId` | ObjectId | Optional ref `Memberships` if early/expired renewal |
| `createdAt`, `updatedAt` | Date | Timestamps |

**Indexes:** `{ userId: 1, status: 1 }`, `{ status: 1, expiryDate: 1 }` (for expiry job).

---

### 2.5 `Products`
| Field | Type | Constraints / Notes |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `name` | String | Required |
| `slug` | String | Required, unique, lowercase |
| `description` | String | Required |
| `category` | String | Required, indexed |
| `brand` | String | Required |
| `price` | Number | Required, `>= 0` |
| `discount` | Number | Percentage or discounted price (store explicit `discountPrice` or `discountPercent`; recommended: `discountPrice` nullable + `price` to avoid ambiguity) |
| `images` | Array | `[{ url: String, publicId: String }]` |
| `stock` | Number | Integer, `>= 0`, default `0` |
| `SKU` | String | Required, unique, uppercase |
| `isActive` | Boolean | Default `true` |
| `createdAt`, `updatedAt` | Date | Timestamps |

**Indexes:** `{ slug: 1 }` (unique), `{ SKU: 1 }` (unique), `{ isActive: 1, category: 1 }`, text index on `{ name: 'text', brand: 'text', category: 'text' }`.

---

### 2.6 `Carts`
| Field | Type | Constraints / Notes |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `userId` | ObjectId | Ref `Users`, unique, required |
| `items` | Array | `[{ productId: ObjectId (Ref Products), quantity: Number (>= 1) }]` |
| `updatedAt` | Date | Timestamp |

> Note: Prices and totals are **never** persisted as authoritative in `Carts`; they are always computed live from `Products` and `SiteSettings`.

---

### 2.7 `Orders`
| Field | Type | Constraints / Notes |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `orderNumber` | String | Unique human-readable reference (e.g., `TF-ORD-YYYYMMDD-XXXX`) |
| `userId` | ObjectId | Ref `Users`, required |
| `items` | Array | `[{ productId, name, SKU, unitPrice, discountedUnitPrice, quantity, lineTotal }]` |
| `subtotal` | Number | Server-calculated |
| `shippingCharges` | Number | Server-calculated from `SiteSettings` |
| `totalAmount` | Number | `subtotal + shippingCharges` |
| `shippingAddress` | Object | `{ fullName, phone, line1, line2, city, state, postalCode }` |
| `orderStatus` | Enum | `['PENDING_PAYMENT', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']`, default `'PENDING_PAYMENT'` |
| `paymentId` | ObjectId | Ref `Payments` |
| `createdAt`, `updatedAt` | Date | Timestamps |

**Indexes:** `{ userId: 1, createdAt: -1 }`, `{ orderStatus: 1 }`, `{ orderNumber: 1 }` (unique).

---

### 2.8 `Payments`
| Field | Type | Constraints / Notes |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `userId` | ObjectId | Ref `Users`, required |
| `purchaseType` | Enum | `['MEMBERSHIP', 'ORDER', 'PT']`, required |
| `purchaseId` | ObjectId | Required (polymorphic ref to Membership, Order, or PTApplication) |
| `provider` | Enum | `['MANUAL_UPI', 'RAZORPAY']`, default `'MANUAL_UPI'` |
| `amount` | Number | Authoritative server-calculated amount |
| `utrNumber` | String | Trimmed uppercase; sparse unique index when active/verified to deter duplicate UTR reuse |
| `screenshot` | Object | `{ url: String, publicId: String }` |
| `status` | Enum | `['PENDING', 'SUBMITTED', 'UNDER_REVIEW', 'VERIFIED', 'REJECTED', 'REFUNDED']`, default `'PENDING'` |
| `statusHistory` | Array | `[{ status, changedBy, reason, changedAt }]` |
| `verifiedBy` | ObjectId | Ref `Users` (Admin) |
| `verifiedAt` | Date | Nullable |
| `rejectionReason` | String | Required when `status === 'REJECTED'` |
| `createdAt`, `updatedAt` | Date | Timestamps |

**Indexes:** `{ status: 1, createdAt: -1 }`, `{ userId: 1, createdAt: -1 }`, `{ purchaseType: 1, purchaseId: 1 }`, `{ utrNumber: 1 }` (sparse).

---

### 2.9 `Trainers` & `PTPackages` & `PTApplications`
**`Trainers`:**
- `_id`, `name`, `image { url, publicId }`, `experienceYears`, `specialization`, `bio`, `isActive`, timestamps.

**`PTPackages`:**
- `_id`, `name`, `description`, `duration`, `price`, `trainerId` (Ref `Trainers`), `isActive`, timestamps.

**`PTApplications`:**
- `_id`, `userId` (Ref `Users`), `packageId` (Ref `PTPackages`), `trainerId` (Ref `Trainers`), `preferredTime`, `message`, `status` (`['PENDING', 'APPROVED', 'REJECTED', 'ACTIVE', 'COMPLETED', 'CANCELLED']`), `adminNotes`, `paymentId` (optional future/configured PT payment link), timestamps.

**Indexes:** `PTApplications`: `{ userId: 1, createdAt: -1 }`, `{ status: 1 }`.

---

### 2.10 `Facilities`
- `_id`, `name`, `description`, `images [{ url, publicId }]`, `equipment [String]`, `services [String]`, `displayOrder`, `isActive`, timestamps.

---

### 2.11 `SiteSettings` (Singleton Config Document)
Stores all configurable business and payment settings (single active configuration document):
- `businessInfo`: `{ gymName, tagline, aboutText, mission, vision, address, phone, email, operatingHours, googleMapsUrl }`
- `shippingConfig`: `{ flatShippingFee, freeShippingThreshold, pickupAvailable, shippingPolicyText }`
- `policies`: `{ cancellationPolicy, refundPolicy, membershipRenewalPolicy }`
- `paymentConfig`: `{ activeQrImage: { url, publicId }, upiId, paymentInstructions, isPaymentEnabled }`
- `testimonials`: `[{ name, role, quote, rating, isActive }]` (or separate collection)
- `gallery`: `[{ url, publicId, caption }]`
- `updatedBy`, `updatedAt`.

---

### 2.12 `AuditLogs`
Tracks critical administrative and security-sensitive actions:
- `_id`, `actorId` (Ref `Users`), `action` (e.g., `PAYMENT_VERIFIED`, `PAYMENT_REJECTED`, `MEMBERSHIP_OVERRIDE`, `USER_SUSPENDED`, `QR_UPDATED`, `ORDER_STATUS_UPDATED`), `targetType`, `targetId`, `before`, `after`, `reason`, `ipAddress`, `createdAt`.

---

## 3. Data Integrity & Concurrency Rules

1. **Atomic Payment Verification:** Payment approval uses a MongoDB transaction (`session.withTransaction`) combined with an atomic conditional update on `Payments` (`_id` and `status: { $in: ['SUBMITTED', 'UNDER_REVIEW'] }`). If 0 documents match, the transaction aborts and prevents double approval.
2. **Stock Safety:** On order approval (or order placement reservation—see [PAYMENT_FLOW.md](./PAYMENT_FLOW.md)), stock updates use atomic `$gte` preconditions (`stock: { $gte: item.quantity }`, `$inc: { stock: -item.quantity }`) so inventory never goes negative.
3. **Immutable Snapshots:** `Memberships.planSnapshot` and `Orders.items` preserve prices and names at purchase time so later admin edits to plans or products never corrupt historical records.
