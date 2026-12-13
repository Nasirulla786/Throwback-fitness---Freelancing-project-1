# THROWBACK FITNESS
## Payment Flow & Security Specification (PAYMENT_FLOW.md)

**Initial Payment Method:** Admin-Managed Manual UPI QR Verification  
**Future Extensibility:** Razorpay / Automated Payment Gateway Adapter

---

## 1. Payment Status State Machine

```mermaid
stateDiagram-v2
    [*] --> PENDING : Purchase created (Order or Membership)
    PENDING --> SUBMITTED : User submits UTR + Screenshot
    SUBMITTED --> UNDER_REVIEW : Admin opens/claims review (optional)
    SUBMITTED --> VERIFIED : Admin confirms real transaction
    UNDER_REVIEW --> VERIFIED : Admin confirms real transaction
    SUBMITTED --> REJECTED : Admin rejects (invalid UTR/amount/unreceived)
    UNDER_REVIEW --> REJECTED : Admin rejects with reason
    REJECTED --> SUBMITTED : User re-submits corrected UTR + Screenshot
    VERIFIED --> REFUNDED : Admin records refund per policy
```

> **Critical Rule:** Uploading a screenshot or submitting a UTR **only** transitions `Payment.status` to `SUBMITTED`. It **never** activates a membership or confirms an order.

---

## 2. End-to-End Flows

### 2.1 Membership Purchase & Renewal Flow

```mermaid
sequenceDiagram
    actor User
    participant FE as React Frontend
    participant API as Express Backend
    participant DB as MongoDB (Txn)
    actor Admin

    User->>FE: Select Membership Plan (1, 3, or 12 months)
    FE->>API: POST /api/v1/memberships/purchase { planId }
    API->>DB: Verify plan.isActive, read authoritative plan.price
    API->>DB: Create Membership (PENDING_PAYMENT) + Payment (PENDING, amount=plan.price)
    API-->>FE: Return membershipId, paymentId, server amount + active QR config
    FE-->>User: Display QR Code, UPI ID, Instructions, Payable Amount

    User->>User: Pay via UPI App
    User->>FE: Submit UTR number + Upload screenshot
    FE->>API: POST /api/v1/payments/:paymentId/submit (multipart/form-data)
    API->>API: Validate file MIME/size + UTR format, upload screenshot to Cloudinary
    API->>DB: Update Payment (status=SUBMITTED, utrNumber, screenshot, statusHistory+)

    Admin->>FE: Open Payment Verification Queue
    Admin->>Admin: Cross-check UTR & amount in bank/UPI statement
    Admin->>FE: Click Approve
    FE->>API: POST /api/v1/payments/:paymentId/verify
    API->>DB: Start ACID Transaction
    API->>DB: Conditional update Payment (status in [SUBMITTED, UNDER_REVIEW] -> VERIFIED)
    API->>DB: Calculate calendar-month startDate & expiryDate
    API->>DB: Update Membership (status=ACTIVE, startDate, expiryDate)
    API->>DB: Insert AuditLog (PAYMENT_VERIFIED)
    API->>DB: Commit Transaction
    API-->>FE: Confirmation response
```

### 2.2 Calendar-Month Calculation Rules
- **New Purchase or Expired Renewal:**
  - `startDate = verificationTimestamp`
  - `expiryDate = addCalendarMonths(startDate, durationMonths)` (clamped cleanly at month-end, e.g. Jan 31 + 1 month -> Feb 28/29).
- **Early Renewal (User already has an `ACTIVE` membership with `expiryDate > verificationTimestamp`):**
  - `startDate = existingActiveMembership.expiryDate`
  - `expiryDate = addCalendarMonths(startDate, durationMonths)`
- All date math runs strictly on the server; client timestamps are ignored.

### 2.3 Supplement Order Flow
1. User initiates checkout from `/cart` with `shippingAddress`.
2. Backend fetches all `Cart` items, loads authoritative `Products` from MongoDB, verifies `isActive === true` and `stock >= quantity`, computes `subtotal`, `shippingCharges` (from `SiteSettings`), and `totalAmount`.
3. Backend creates `Order` (`orderStatus: 'PENDING_PAYMENT'`) and `Payment` (`status: 'PENDING'`, `amount: totalAmount`), and clears user's cart (or retains until submission per UX choice—recommended: clear cart on order creation and allow order cancellation/retry).
4. User submits UTR + payment screenshot -> `Payment.status = 'SUBMITTED'`.
5. On Admin approval (`POST /api/v1/payments/:paymentId/verify`) inside a MongoDB transaction:
   - Atomically verify `Payment` hasn't already been verified.
   - Atomically decrement `Product.stock` for each line item using condition `stock >= item.quantity`. If insufficient stock exists at approval time, abort transaction and alert admin (avoiding overselling).
   - Transition `Order.orderStatus` from `PENDING_PAYMENT` to `CONFIRMED`.
   - Write `AuditLog`.
6. **Separation of Statuses:** `Order.orderStatus` (`CONFIRMED -> PROCESSING -> SHIPPED -> DELIVERED`) is updated by Admin independently of `Payment.status` (`VERIFIED`).

### 2.4 Rejection & Re-submission Flow
- If Admin rejects (`POST /api/v1/payments/:paymentId/reject` with mandatory `rejectionReason`):
  - `Payment.status -> 'REJECTED'`, `rejectionReason` saved, `statusHistory` and `AuditLog` appended.
  - Associated `Membership` or `Order` remains `PENDING_PAYMENT`.
  - User sees the rejection reason in Dashboard -> Payments and can re-submit a corrected UTR/screenshot (`REJECTED -> SUBMITTED`).

---

## 3. Security & Integrity Controls

1. **Zero Client Trust on Amounts:** `Payment.amount` is always read from `MembershipPlans.price` or server-calculated `Orders.totalAmount`.
2. **Idempotency & Race-Condition Protection:**
   - Approval queries enforce `status: { $in: ['SUBMITTED', 'UNDER_REVIEW'] }`. Concurrent double-clicks on "Approve" fail cleanly with `409 Conflict`.
3. **UTR Abuse Prevention:**
   - Normalize UTR (trim, uppercase, alphanumeric check).
   - Reject submission if the same `utrNumber` already exists on another `VERIFIED` or `SUBMITTED` payment.
4. **Upload Validation:**
   - Restrict screenshot uploads to `jpg/jpeg/png/webp` under max size (`5MB`), verify magic bytes/MIME, upload to isolated Cloudinary folder.
5. **Single Active QR Configuration:**
   - Stored in singleton `SiteSettings.paymentConfig`; uploading a new QR replaces the active QR reference (and optionally cleans up the old Cloudinary asset).
6. **Verified Revenue Only:**
   - Admin revenue analytics aggregate strictly `Payments` where `status === 'VERIFIED'`.

---

## 4. Future Payment Gateway Integration (Razorpay Ready)

`PaymentService` separates purchase settlement (`settleVerifiedPayment(paymentId, session)`) from payment verification method:
- **MVP:** `ManualUpiProvider` (admin triggers settlement after offline verification).
- **Phase 2+:** `RazorpayProvider` creates a Razorpay order, verifies `X-Razorpay-Signature` HMAC-SHA256 webhook/callback on the server, and invokes the exact same transactional `settleVerifiedPayment(...)` service.
