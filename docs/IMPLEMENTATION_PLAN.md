# THROWBACK FITNESS
## Implementation Plan & Roadmap (IMPLEMENTATION_PLAN.md)

**Version:** 1.0  
**Status:** Preparation Complete — Awaiting User Approval & Google Stitch Exports

---

## 1. Phase-by-Phase Roadmap

### Phase 0: Repository Scaffolding & Tooling Setup
- Initialize `server/` (Node.js, Express, Mongoose, Zod, Multer, Cloudinary, Nodemailer, Helmet, CORS, ESLint/Prettier, `.env.example`).
- Initialize `client/` (React + Vite, Tailwind CSS, shadcn/ui, React Router, Redux Toolkit, Axios, React Hook Form, Zod, `.env.example`).
- Add `server/src/scripts/seedAdmin.js` and `seedSettings.js` for secure admin provisioning and default configurable `SiteSettings`.
- **Exit Criteria:** Both apps boot locally, `/api/v1/health` responds `200 OK`, MongoDB connection verified.

### Phase 1: Google Stitch UI/UX Inspection & Design System Integration
*(Triggered once Google Stitch exports are provided)*
- Audit every exported screen and asset in `stitch-exports/`.
- Extract color tokens (Black, Charcoal, Neon Lime Green, White/Muted Grey), typography, spacing, radii, and responsive rules into Tailwind & CSS variables.
- Configure `shadcn/ui` base components to strictly match Stitch styling.
- Map each Stitch screen to its application route (Public, Auth, User Dashboard, Admin Dashboard).
- Document and resolve any missing screens or incomplete states with the user before coding custom screens.
- **Exit Criteria:** Complete screen-to-route mapping and verified design token theme.

### Phase 2: Database Models & Core Backend Infrastructure
- Implement all Mongoose schemas & indexes (`Users`, `PasswordOtps`, `MembershipPlans`, `Memberships`, `Products`, `Carts`, `Orders`, `Payments`, `Trainers`, `PTPackages`, `PTApplications`, `Facilities`, `SiteSettings`, `AuditLogs`).
- Implement `ApiError`, `ApiResponse`, `asyncHandler`, global error handler, Zod validation middleware, Multer + Cloudinary upload helper, and rate limiters.
- **Exit Criteria:** Schemas, indexes, and upload/error pipelines unit-tested.

### Phase 3: Authentication, Authorization & User Profile
- Backend: Register (`role: 'USER'` forced), Login (`HttpOnly` JWT cookie), Google OAuth (`google-auth-library`), Logout, `/me`, Forgot Password / Verify OTP / Reset Password (Nodemailer + hashed single-use OTP/token), Profile & Address CRUD, verified email change flow.
- Frontend: Auth layout, Login, Register, Forgot/OTP/Reset pages, `ProtectedRoute` & `AdminRoute` guards, Redux `authSlice` bootstrap, User Profile & Settings pages.
- **Exit Criteria:** All auth flows and RBAC denial checks pass integration tests.

### Phase 4: Public Website & Site Settings
- Backend: Public `SiteSettings`, `Facilities`, Contact form submission (rate-limited email), public plans/products/trainers read APIs.
- Frontend: Public layout (Navbar, Footer) and pages (Home with all 11 sections, About, Facilities, Contact) driven by Stitch designs and dynamic `SiteSettings`.
- **Exit Criteria:** Responsive verification across mobile, tablet, and desktop; zero hardcoded business info.

### Phase 5: Membership Module & Expiry Automation
- Backend: Membership Plan CRUD (Admin), Membership purchase & calendar-month renewal initiation (User), server-side `expiryDate` math, scheduled expiry background job, Admin membership listing & audited override.
- Frontend: Public Memberships page, User Membership checkout, User Current Membership & History pages, Admin Membership Plans & Membership Records pages.
- **Exit Criteria:** Early/expired renewal date math and expiry job verified by automated tests.

### Phase 6: Supplement Store, Cart & Order Management
- Backend: Product CRUD + Cloudinary multi-image upload + SKU/stock management, Cart CRUD (live server totals & shipping rules), Order creation (`PENDING_PAYMENT`), Order fulfilment status updates (`CONFIRMED -> PROCESSING -> SHIPPED -> DELIVERED -> CANCELLED`).
- Frontend: Supplements Shop (search, category/price filter, pagination), Product Details, Cart, Checkout, User Orders & Order Details, Admin Products (list/add/edit) & Admin Orders.
- **Exit Criteria:** Server ignores client-tampered prices; stock validation prevents overselling.

### Phase 7: Personal Training (PT) Module
- Backend: Trainers CRUD, PT Packages CRUD, User PT Application submission (`PENDING`) & cancellation, Admin PT Application review (`APPROVED`, `REJECTED`, `ACTIVE`, `COMPLETED`, `CANCELLED`) with `adminNotes`.
- Frontend: Public Personal Training page, User PT Applications page, Admin Trainers, PT Packages, and PT Applications management pages.
- **Exit Criteria:** Application submission does not imply payment/allocation; full admin status transitions verified.

### Phase 8: Manual UPI QR Management & Payment Verification
- Backend: Admin single active QR config (`PUT /site-settings/qr`), User UTR + screenshot submission (`SUBMITTED`), Admin Verification Queue (`UNDER_REVIEW`, `VERIFIED`, `REJECTED` with reason), ACID transaction settling memberships or confirming orders + deducting stock, duplicate approval & UTR guards, payment audit history.
- Frontend: User Payment QR & Proof Submission screen, User Payment History, Admin QR Management, Admin Payments & Payment Verification detail screen.
- **Exit Criteria:** Concurrent double-approval returns `409`; rejected payments support re-submission; membership/order updates occur atomically only on `VERIFIED`.

### Phase 9: Admin Dashboard Analytics & Audit Logs
- Backend: `GET /admin/stats` (strictly counting `VERIFIED` payments for revenue), Member Management (search, filter, view history, suspend/reactivate), Audit Logs endpoint.
- Frontend: Admin Dashboard Overview KPIs, Recent Orders/Registrations, Member Management views, Audit Log viewer.
- **Exit Criteria:** Suspended users blocked from login/API; revenue matches verified payments only.

### Phase 10: Testing, Security Audit & Pre-Launch Readiness
- Automated integration/API test suite covering all 21 MVP Acceptance Criteria (PRD Section 15).
- Security review: RBAC bypass checks, NoSQL injection, rate limiting, file upload fuzzing, CORS/cookie flags, no secrets in client bundle.
- Responsive & cross-browser QA (mobile, tablet, desktop).
- Deployment guide & production environment checklist.

---

## 2. Google Stitch Handoff Checklist

When Stitch exports are added to the repository, perform these steps before writing feature UI:
1. Inventory all exported screen files and image assets.
2. Cross-check against the PRD Section 12.4 screen list (13 Public, 10 User, 15 Admin screens).
3. Extract shared design tokens and component variants without altering approved visuals.
4. Confirm with the user how any missing Stitch screens (especially Admin CRUD forms or edge-state modals) should be designed using the extracted Stitch tokens.
