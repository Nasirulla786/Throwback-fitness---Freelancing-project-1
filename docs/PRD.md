# THROWBACK FITNESS
## Product Requirements Document (PRD)

**Version:** 1.0  
**Status:** Initial Product Specification  
**Product Type:** Gym Management + Membership + E-commerce Platform  
**Technology:** MERN Stack (MongoDB, Express.js, React.js, Node.js)

> **Configuration Note:** All unconfirmed business details—including exact membership prices and benefits, gym operating hours, supplement shipping/pickup policies and charges, cancellation/refund rules, personal training pricing/scheduling, UPI account details, and customer support contact information—must remain dynamically configurable via admin `SiteSettings` and database records rather than hardcoded in application code.

---

# 1. PRODUCT OVERVIEW

## 1.1 Product Introduction

Throwback Fitness is a modern gym management and e-commerce web application designed to digitize gym operations and improve the member experience.

The platform allows customers to explore gym facilities, purchase gym memberships, buy fitness supplements, and apply for personal training. It also provides an administrative dashboard through which gym administrators manage members, membership plans, products, personal training applications, orders, and payment verification.

The application supports two primary roles:

1. **User** (`USER`)
2. **Admin** (`ADMIN`)

The system is built using the MERN stack with secure authentication, role-based access control (RBAC), and an admin-managed manual UPI QR payment system.

## 1.2 Product Vision

To create a centralized digital platform for Throwback Fitness where customers can manage their fitness journey and the gym administration can efficiently manage business operations.

## 1.3 Product Objectives

- Establish a professional online presence for Throwback Fitness.
- Digitize gym membership purchases and renewals.
- Simplify membership lifecycle management and expiry tracking.
- Enable online supplement sales with cart and order tracking.
- Streamline personal training (PT) applications and trainer/package management.
- Centralize customer, inventory, and order management.
- Enable flexible admin-managed UPI QR payment workflows.
- Reduce manual administrative overhead and errors.

## 1.4 Target Audience

**Primary Users:**
- Existing gym members.
- Prospective/new gym customers.
- Fitness enthusiasts.
- Customers purchasing fitness supplements.
- Customers seeking personal training.

**Administrative Users:**
- Gym owner.
- Authorized gym administrators.
- Staff responsible for membership, order, and payment verification operations.

---

# 2. USER ROLES AND PERMISSIONS

## 2.1 User (`USER`)

A registered customer who can access the user dashboard and purchase gym-related services and products.

Permissions:
- View public website pages.
- Register and log in with email/password.
- Authenticate via Google OAuth.
- Reset forgotten password via email OTP.
- Manage personal profile, avatar, and delivery addresses.
- View gym facilities and trainers.
- Browse and purchase membership plans; renew active or expired memberships.
- View membership status and history.
- Browse, search, and filter supplement products.
- Manage shopping cart and place supplement orders.
- Submit manual UPI payment references (UTR) and payment screenshots.
- Apply for personal training and track application status.
- View order history, fulfilment status, and payment history.

## 2.2 Admin (`ADMIN`)

An authorized administrator responsible for managing gym operations.

Permissions:
- Access the protected admin dashboard.
- View, search, filter, update permitted details, and suspend/reactivate registered users.
- Create, edit, activate, and deactivate membership plans.
- View all memberships, filter by status, review activation history, and perform logged administrative overrides.
- Manage supplements (CRUD, pricing, discounts, SKU, stock, categories, images).
- View and manage customer orders and fulfilment statuses.
- View and manage PT applications, PT packages, and trainer profiles.
- Upload, replace, activate/deactivate the UPI QR code and payment instructions.
- Review, approve, or reject payment submissions with rejection reasons.
- View business statistics (revenue metrics derived strictly from verified payments).
- Manage configurable website, facility, and contact information.

> **Security Rule:** Admin accounts must **never** be selectable or creatable through public registration. Admin accounts must be provisioned exclusively via a secure administrative/CLI seeding process.

---

# 3. PUBLIC WEBSITE REQUIREMENTS

## 3.1 Home Page
Required sections:
1. Navigation bar (links to public pages, cart indicator, login/register or dashboard).
2. Hero section (brand headline, tagline, primary CTAs).
3. About Throwback Fitness preview.
4. Gym facilities overview.
5. Membership plans preview.
6. Personal training introduction.
7. Featured supplements.
8. Why Choose Throwback Fitness.
9. Testimonials.
10. Contact information.
11. Footer.

Functional requirements:
- All navigation links must resolve accurately.
- Membership CTAs navigate to the Memberships page.
- Product CTAs navigate to the Supplements Shop.
- Login and registration flows must be accessible.
- Contact and business details must load dynamically from admin-configured settings.

## 3.2 About Page
Display:
- Gym introduction.
- Mission and vision.
- Gym environment.
- Training philosophy.
- Media gallery.

## 3.3 Facilities Page
Display available gym facilities with:
- Facility name.
- Description.
- Images.
- Equipment information.
- Available services.

Admin can create, update, and manage facility entries.

## 3.4 Membership Page
Display all active membership plans.

Supported durations:
- Monthly: 1 calendar month.
- Quarterly: 3 calendar months.
- Yearly: 12 calendar months.

Each plan displays:
- Plan name, duration, price, benefits list, description, and availability status.
- Selection CTA allowing authenticated users (or prompting login) to proceed to checkout.

## 3.5 Personal Training Page
Display available personal training services:
- Trainer name, profile image, experience, specialization, and training description.
- Available PT packages, pricing, and duration.
- Application flow allowing users to apply for personal training.

## 3.6 Supplements Shop
Display all active supplement products:
- Product name, images, description, category, brand, price, discounted price (if applicable), available stock, and availability status.
- Search, category/price filtering, product detail view, and add-to-cart actions.

## 3.7 Contact Page
Display:
- Gym address, phone number, email address, operating hours, Google Maps location/embed, and a contact inquiry form.
- All displayed contact information is configurable by the administrator.

---

# 4. AUTHENTICATION AND AUTHORIZATION

## 4.1 Registration
- Fields: Full name, email address, password, confirm password.
- Requirements: Email format validation, password strength enforcement, duplicate email prevention, bcrypt password hashing, clear validation errors.
- Always assigns `role: "USER"` server-side regardless of request payload.

## 4.2 Email and Password Login
- Verify credentials against bcrypt hash and ensure account is not suspended.
- Generate JWT upon success and store it in an `HttpOnly`, `Secure` (in production), `SameSite` cookie.
- Support persistent session policy and redirect users to their role-appropriate dashboard.

## 4.3 Google Authentication
- Provide Google sign-in button on Login/Register pages.
- Verify Google ID token securely on the backend.
- Create a new `USER` account for first-time Google users.
- Safely link existing accounts only after verified email ownership.
- Issue the application's own `HttpOnly` JWT session cookie.

## 4.4 Forgot Password (Email OTP)
Workflow:
1. User submits registered email.
2. Backend generates a cryptographically random OTP, hashes it, and emails it via Nodemailer.
3. User submits OTP.
4. Backend verifies OTP (checking expiry and attempt limit) and issues a single-use reset token.
5. User submits new password; backend hashes and updates it, invalidating the reset token.

Security requirements:
- OTP expires within a short window (e.g., 10 minutes).
- OTP is stored hashed, never plaintext.
- Failed OTP attempts are strictly limited.
- Resend requests are rate-limited.
- Reset tokens are single-use.
- Responses must not enumerate/reveal whether an email exists.

## 4.5 Role-Based Authorization
- Roles: `USER`, `ADMIN`.
- Every protected route and backend API endpoint must enforce authentication and role authorization on the server. Frontend guards are purely UX.

---

# 5. USER DASHBOARD

## 5.1 Dashboard Overview
Displays welcome message, profile summary, current membership and expiry date, recent orders, recent payment statuses, and PT application status.

## 5.2 Profile Management
Users can view and update name, phone number, profile image, and delivery addresses. Email modifications require re-verification.

## 5.3 Membership Management
Users can view active plans, purchase a membership, view current membership (`startDate`, `expiryDate`, `status`), inspect historical memberships, and renew memberships.
- Statuses: `PENDING_PAYMENT`, `ACTIVE`, `EXPIRED`, `CANCELLED`.
- Activation occurs **only** after admin payment verification.

## 5.4 Shopping Cart & Checkout
Users can add/remove products, adjust quantities, view subtotal, shipping charges (configurable), and final total, and proceed to checkout.
- Backend independently fetches prices, discounts, shipping rules, and stock from the database—client-submitted prices or totals are ignored.

## 5.5 Order Management
Users can place orders, view itemized details, track `paymentStatus` and `orderStatus` independently, and review order history.

## 5.6 Personal Training Applications
Users can browse trainers and PT packages, select preferred training time, submit an application with notes, view status (`PENDING`, `APPROVED`, `REJECTED`, `ACTIVE`, `COMPLETED`, `CANCELLED`), and read admin responses.

---

# 6. ADMIN DASHBOARD

## 6.1 Dashboard Overview
Displays KPIs: total registered users, active members, expired memberships, pending payments, pending PT applications, total products, total orders, recent orders, recent registrations, and verified-only revenue statistics.

## 6.2 Member Management
Search/filter users, inspect full member profiles (membership history, orders, PT applications), update permitted info, and suspend/reactivate accounts. Plain-text passwords are never stored or retrievable.

## 6.3 Membership Plan Management
Create, edit, price, configure durations/benefits, and activate/deactivate plans. Deactivating a plan does not affect previously purchased memberships.

## 6.4 Membership Management
View/filter all memberships (`ACTIVE`, `EXPIRED`, `PENDING_PAYMENT`, `CANCELLED`), inspect activation history, and apply admin overrides with mandatory audit logging.

## 6.5 Product Management
Full CRUD for supplements: name, slug, description, category, brand, price, discount, Cloudinary images, stock quantity, SKU, and active status.

## 6.6 Order Management
View/search orders, inspect customer/items/payment details, and update fulfilment status (`PENDING_PAYMENT`, `CONFIRMED`, `PROCESSING`, `SHIPPED`, `DELIVERED`, `CANCELLED`) independently from payment status.

## 6.7 Personal Training Management
Review PT applications (approve, reject, cancel, mark active/completed, add admin notes), plus full management of PT packages and trainer profiles.

## 6.8 QR Code Management
Upload/replace UPI QR image, set UPI ID and payment instructions, and enable/disable QR payments. Only one QR configuration may be active at a time.

## 6.9 Payment Verification
Review pending submissions (screenshot, UTR/reference number, server-calculated amount, associated user, and purchase), approve or reject (with reason). Every status transition is recorded in audit history.

---

# 7. PAYMENT SYSTEM & BUSINESS RULES

## 7.1 Manual UPI QR Workflow
1. User initiates membership purchase or supplement checkout.
2. Backend creates a pending `Membership` or `Order` and calculates the authoritative payable amount.
3. Frontend displays the single active admin QR code, UPI ID, and instructions.
4. User pays via UPI app and submits UTR/reference number + payment screenshot.
5. Backend validates the upload and creates/updates the `Payment` record (`SUBMITTED`).
6. Admin verifies the actual bank/UPI transaction externally and clicks Approve or Reject.
7. Backend atomically updates `Payment` (`VERIFIED` or `REJECTED`) and triggers purchase activation/confirmation.

## 7.2 Payment Statuses
`PENDING`, `SUBMITTED`, `UNDER_REVIEW`, `VERIFIED`, `REJECTED`, `REFUNDED`.

## 7.3 Core Business & Security Rules
- Backend calculates all amounts (membership prices, product discounts, shipping, totals).
- Payment screenshots never trigger automatic approval.
- Atomic transactions/conditional updates prevent duplicate payment approvals and double order processing.
- Membership activation happens strictly after `VERIFIED` payment.
- Early renewal extends from the current active `expiryDate`; expired renewal starts from the new activation timestamp. Calendar-month math is computed on the server.
- Scheduled server job transitions past-due `ACTIVE` memberships to `EXPIRED`.
- Architecture keeps a clean service boundary to support future automated gateways (e.g., Razorpay).

---

# 8. UI/UX & TECHNICAL STACK

## 8.1 Brand Identity
- **Brand:** Throwback Fitness
- **Tagline:** *Train Hard. Transform Strong.*
- **Palette:** Primary Black (`#000000` / deep black), Secondary Charcoal, Neon Lime Green accent, White & muted grey text.
- **Workflow:** Designed in Google Stitch; implemented in React using exported design assets/tokens.
- **Responsiveness:** Desktop, laptop, tablet, and mobile layouts across public, user, and admin interfaces.

## 8.2 Technology Stack
- **Frontend:** React.js, Vite, Tailwind CSS, shadcn/ui, React Router, Redux Toolkit, Axios, React Hook Form, Zod.
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT (`HttpOnly` cookies), bcrypt, Nodemailer, Multer, Cloudinary.

---

# 9. MVP SCOPE & ACCEPTANCE CRITERIA

## 9.1 In Scope (MVP)
Public website, email/password + Google OAuth + OTP password reset, user & admin dashboards, facility/plan/product/PT/trainer management, supplement cart & checkout, admin-managed UPI QR, manual payment verification, order tracking, and membership lifecycle/expiry automation.

## 9.2 Out of Scope (Post-MVP)
Automated payment gateway webhooks, biometric/QR gym entry, workout/diet planners, AI coach, live trainer calendar booking, automated WhatsApp notifications, native mobile apps, loyalty/referral systems.

## 9.3 Open Configurable Decisions
1. Exact membership prices and benefits.
2. Gym operating hours and contact details.
3. Supplement shipping, pickup, and shipping fee rules.
4. Order/membership cancellation and refund policies.
5. PT pricing, durations, scheduling, and payment flow.
6. UPI account ID, QR image, and instructions.
7. Admin notification preferences.
