# THROWBACK FITNESS
## Product Requirements Document (PRD)

**Version:** 1.0  
**Status:** Initial Product Specification  
**Product Type:** Gym Management + Membership + E-commerce Platform  
**Technology:** MERN Stack

---

# 1. PRODUCT OVERVIEW

## 1.1 Product Introduction

Throwback Fitness is a modern gym management and e-commerce web application designed to digitize gym operations and improve the member experience.

The platform will allow customers to explore gym facilities, purchase gym memberships, buy fitness supplements, and apply for personal training.

It will also provide an administrative dashboard through which gym administrators can manage members, membership plans, products, personal training applications, orders, and payment verification.

The application will support two primary roles:

1. User
2. Admin

The system will be built using the MERN stack with secure authentication, role-based access control, and an admin-managed UPI QR payment system.

## 1.2 Product Vision

To create a centralized digital platform for Throwback Fitness where customers can manage their fitness journey and the gym administration can efficiently manage business operations.

## 1.3 Product Objectives

- Establish a professional online presence for Throwback Fitness.
- Digitize gym membership purchases.
- Simplify membership management.
- Enable online supplement sales.
- Streamline personal training applications.
- Centralize customer and order management.
- Enable flexible UPI QR payment management.
- Reduce manual administrative work.

## 1.4 Target Audience

**Primary users:**
- Existing gym members.
- New gym customers.
- Fitness enthusiasts.
- Customers interested in supplements.
- Customers interested in personal training.

**Administrative users:**
- Gym owner.
- Authorized gym administrators.
- Staff responsible for membership and order management.

---

# 2. USER ROLES AND PERMISSIONS

## 2.1 User

A registered customer who can access the user dashboard and purchase gym-related services.

Permissions:
- View public website.
- Register and log in.
- Authenticate through Google.
- Manage personal profile.
- View gym facilities.
- Browse membership plans.
- Purchase memberships.
- View membership history.
- Browse supplements.
- Add products to cart.
- Place orders.
- Submit payment information.
- Apply for personal training.
- Track PT applications.
- View order and payment history.

## 2.2 Admin

An authorized administrator responsible for managing gym operations.

Permissions:
- Access admin dashboard.
- View registered members.
- Manage membership plans.
- Manage member memberships.
- Manage supplements.
- Manage product inventory.
- Manage customer orders.
- View and manage PT applications.
- Manage PT packages and trainer information.
- Upload and replace UPI QR codes.
- Review payment submissions.
- Approve or reject payments.
- View business statistics.
- Manage website information.

IMPORTANT:
Admin accounts must not be created through public registration. Admin accounts must be provisioned through a secure administrative process.

---

# 3. PUBLIC WEBSITE REQUIREMENTS

## 3.1 Home Page

The home page will introduce Throwback Fitness and encourage visitors to become members.

Required sections:

1. Navigation bar.
2. Hero section.
3. About Throwback Fitness.
4. Gym facilities overview.
5. Membership plans preview.
6. Personal training introduction.
7. Featured supplements.
8. Why Choose Throwback Fitness.
9. Testimonials.
10. Contact information.
11. Footer.

Functional requirements:

- Navigation links must work.
- Membership buttons must navigate to membership plans.
- Product buttons must navigate to the shop.
- Login and registration must be accessible.
- Contact information must be configurable.

## 3.2 About Page

Display:
- Gym introduction.
- Mission and vision.
- Gym environment.
- Training philosophy.
- Gallery.

## 3.3 Facilities Page

Display available gym facilities with:

- Facility name.
- Description.
- Images.
- Equipment information.
- Available services.

Admin should be able to manage facility information.

## 3.4 Membership Page

Display all active membership plans.

Supported durations:

- Monthly: 1 month.
- Quarterly: 3 months.
- Yearly: 12 months.

Each plan should contain:

- Plan name.
- Duration.
- Price.
- Benefits.
- Description.
- Availability status.

The membership page must allow users to select a plan and proceed to checkout.

## 3.5 Personal Training Page

Display available personal training services.

Information:
- Trainer name.
- Trainer image.
- Experience.
- Specialization.
- Training description.
- Available packages.
- Package price.
- Package duration.

Users must be able to apply for personal training.

## 3.6 Supplements Shop

Display all available supplement products.

Product information:

- Product name.
- Product images.
- Description.
- Category.
- Price.
- Discounted price, if applicable.
- Available stock.
- Availability status.

Users can search, filter, view product details, and add products to their shopping cart.

## 3.7 Contact Page

Display:

- Gym address.
- Phone number.
- Email address.
- Operating hours.
- Google Maps location.
- Contact form.

All contact information should be configurable by the administrator.

---

# 4. AUTHENTICATION AND AUTHORIZATION

## 4.1 Registration

Users can create accounts using:

- Full name.
- Email address.
- Password.
- Confirm password.

Requirements:

- Validate email format.
- Enforce password strength.
- Prevent duplicate email registration.
- Hash passwords using bcrypt.
- Return meaningful validation errors.

## 4.2 Email and Password Login

Users can log in using registered email and password.

Requirements:

- Verify account credentials.
- Generate JWT after successful authentication.
- Store JWT in an HttpOnly cookie.
- Support persistent authentication according to session policy.
- Redirect users to the appropriate dashboard.

## 4.3 Google Authentication

Support Google OAuth authentication.

Requirements:

- Display Google sign-in button.
- Authenticate users through Google.
- Verify Google ID tokens on the backend.
- Create accounts for new Google users.
- Link existing accounts safely after verifying email ownership.
- Issue the application's own authentication session.

## 4.4 Forgot Password

Password recovery must use email OTP verification.

Workflow:

1. User enters registered email.
2. Backend generates a secure OTP.
3. OTP is sent to the user's email.
4. User enters OTP.
5. Backend verifies OTP.
6. User enters a new password.
7. Backend updates the password.
8. User can log in using the new password.

Security requirements:

- OTP must expire.
- OTP must be stored hashed.
- OTP attempts must be limited.
- Resend requests must be rate-limited.
- Reset tokens must be single-use.
- Password reset must not reveal whether an email exists.

## 4.5 Role-Based Authorization

The system must support:

- USER role.
- ADMIN role.

Protected routes and backend APIs must enforce authorization.

Frontend route protection alone is not sufficient.

---

# 5. USER DASHBOARD

## 5.1 Dashboard Overview

Display:

- Welcome message.
- User profile information.
- Current membership.
- Membership expiry date.
- Recent orders.
- Recent payment status.
- PT application status.

## 5.2 Profile Management

Users can:

- View profile.
- Update name.
- Update phone number.
- Update profile image.
- Manage delivery address.

Email changes must require appropriate verification.

## 5.3 Membership Management

Users can:

- View available plans.
- Purchase a membership.
- View current membership.
- View start date.
- View expiry date.
- View membership status.
- View previous memberships.
- Renew membership.

Membership statuses:

- PENDING_PAYMENT
- ACTIVE
- EXPIRED
- CANCELLED

Membership activation must happen only after payment verification.

## 5.4 Shopping Cart

Users can:

- Add products.
- Remove products.
- Change quantities.
- View subtotal.
- View applicable shipping charges.
- View final amount.
- Proceed to checkout.

The backend must independently validate product prices and stock.

## 5.5 Order Management

Users can:

- Place orders.
- View order details.
- View payment status.
- View order status.
- View order history.
- Track fulfilment status.

## 5.6 Personal Training Applications

Users can:

- View available trainers.
- View PT packages.
- Select a package.
- Select preferred training time.
- Submit an application.
- View application status.
- View admin response.

PT application statuses:

- PENDING
- APPROVED
- REJECTED
- ACTIVE
- COMPLETED
- CANCELLED

---

# 6. ADMIN DASHBOARD

## 6.1 Dashboard Overview

Display:

- Total registered users.
- Total active members.
- Total expired memberships.
- Total pending payments.
- Total pending PT applications.
- Total products.
- Total orders.
- Recent orders.
- Recent registrations.

Revenue statistics must use verified payments only.

## 6.2 Member Management

Admin can:

- View all registered users.
- Search users by name or email.
- Filter users.
- View member details.
- View membership history.
- View order history.
- View PT applications.
- Update permitted member information.
- Suspend or reactivate user accounts.

Admin must not be able to retrieve plain-text passwords.

## 6.3 Membership Plan Management

Admin can:

- Create membership plans.
- Edit membership plans.
- Update prices.
- Update durations.
- Add benefits.
- Activate plans.
- Deactivate plans.

Deactivating a plan must not invalidate already purchased memberships.

## 6.4 Membership Management

Admin can:

- View all memberships.
- Filter active memberships.
- Filter expired memberships.
- View pending membership payments.
- View membership details.
- Review membership activation history.

Any administrative override to membership dates or status must be logged.

## 6.5 Product Management

Admin can:

- Add supplements.
- Edit product details.
- Upload product images.
- Delete or deactivate products.
- Update prices.
- Update discounts.
- Update inventory.
- Manage product categories.

Product information:

- Product name.
- Slug.
- Description.
- Category.
- Brand.
- Price.
- Discount.
- Images.
- Stock quantity.
- SKU.
- Active status.

## 6.6 Order Management

Admin can:

- View all orders.
- Search orders.
- View customer details.
- View ordered products.
- View order amount.
- View payment information.
- Update fulfilment status.
- View order history.

Order statuses:

- PENDING_PAYMENT
- CONFIRMED
- PROCESSING
- SHIPPED
- DELIVERED
- CANCELLED

Payment status and order status must be maintained separately.

## 6.7 Personal Training Management

Admin can:

- View all PT applications.
- View member information.
- View selected packages.
- View preferred time.
- Approve applications.
- Reject applications.
- Cancel applications where appropriate.
- Update application status.

Admin can also:

- Create PT packages.
- Edit PT packages.
- Update PT pricing.
- Change package duration.
- Manage trainer profiles.
- Activate or deactivate PT packages.

## 6.8 QR Code Management

Admin can:

- Upload UPI QR image.
- Replace existing QR image.
- Activate or deactivate QR payment.
- Add payment instructions.
- View current QR image.

Only one QR configuration should be active at a time.

## 6.9 Payment Verification

Admin can:

- View pending payment submissions.
- View payment screenshot.
- View UTR/reference number.
- View payment amount.
- View associated user.
- View associated order or membership.
- Approve payment.
- Reject payment.
- Add rejection reason.

Every payment status change must be recorded.

---

# 7. PAYMENT SYSTEM

## 7.1 Payment Method

Initial implementation will use manually verified UPI QR payments.

The QR code will be managed dynamically by the administrator.

## 7.2 Payment Workflow

1. User selects a membership or product.
2. Backend creates a pending order or membership purchase.
3. Backend calculates the payable amount.
4. Frontend displays the active admin QR code.
5. User completes payment through a UPI application.
6. User submits UTR/reference number.
7. User uploads payment screenshot.
8. Backend stores payment submission.
9. Admin reviews the submission.
10. Admin verifies the actual transaction.
11. Admin approves or rejects payment.
12. Backend updates the associated purchase.

## 7.3 Payment Statuses

- PENDING
- SUBMITTED
- UNDER_REVIEW
- VERIFIED
- REJECTED
- REFUNDED

## 7.4 Payment Security

- Never trust payment amount submitted by the frontend.
- Never trust screenshots as proof of successful payment.
- Prevent duplicate payment approvals.
- Prevent unauthorized payment status changes.
- Store payment audit history.
- Validate uploaded files.
- Use atomic database operations or transactions for critical updates.

## 7.5 Future Payment Gateway

The architecture should allow future integration with Razorpay or another payment provider.

Automatic payment verification is outside the initial manual QR payment scope.

---

# 8. MEMBERSHIP BUSINESS LOGIC

## 8.1 Membership Duration

Supported plans:

- Monthly: 1 calendar month.
- Quarterly: 3 calendar months.
- Yearly: 12 calendar months.

## 8.2 Membership Activation

Membership must remain pending until payment is verified.

After approval:

- Record the payment verification.
- Set membership start date.
- Calculate expiry date.
- Activate membership.

## 8.3 Membership Renewal

Recommended rule:

If a user renews an active membership early, the new membership should start after the current membership expires.

If the current membership has expired, the new membership starts from the new activation date.

## 8.4 Membership Expiry

The backend must identify expired memberships.

A scheduled background process should update membership statuses.

Expiry dates must be calculated on the server, not supplied by the client.

---

# 9. PERSONAL TRAINING BUSINESS LOGIC

1. User browses available PT packages.
2. User selects a package.
3. User submits an application.
4. Application status becomes PENDING.
5. Admin reviews the application.
6. Admin approves or rejects it.
7. Approved applications proceed through scheduling and payment as configured.
8. Active PT services can be marked COMPLETED.

The initial application process must not automatically imply that payment or trainer allocation is complete.

---

# 10. DATABASE REQUIREMENTS

MongoDB will store the application's primary business data.

Recommended collections:

## 10.1 Users
- _id
- name
- email
- passwordHash
- googleId
- phone
- profileImage
- role
- accountStatus
- createdAt
- updatedAt

## 10.2 PasswordOtps
- _id
- userId
- otpHash
- expiresAt
- attempts
- verifiedAt
- createdAt

## 10.3 MembershipPlans
- _id
- name
- durationMonths
- price
- benefits
- description
- isActive
- createdAt
- updatedAt

## 10.4 Memberships
- _id
- userId
- planId
- startDate
- expiryDate
- status
- paymentId
- createdAt

## 10.5 Products
- _id
- name
- slug
- description
- category
- brand
- price
- discount
- images
- stock
- SKU
- isActive
- createdAt
- updatedAt

## 10.6 Carts
- _id
- userId
- items
- updatedAt

## 10.7 Orders
- _id
- userId
- items
- subtotal
- shippingCharges
- totalAmount
- shippingAddress
- orderStatus
- paymentId
- createdAt
- updatedAt

## 10.8 Payments
- _id
- userId
- purchaseType
- purchaseId
- amount
- utrNumber
- screenshot
- status
- verifiedBy
- verifiedAt
- rejectionReason
- createdAt

## 10.9 PT Packages
- _id
- name
- description
- duration
- price
- trainerId
- isActive

## 10.10 PT Applications
- _id
- userId
- packageId
- preferredTime
- message
- status
- adminNotes
- createdAt
- updatedAt

## 10.11 SiteSettings
- _id
- activeQrImage
- upiId
- paymentInstructions
- isPaymentEnabled
- updatedAt

Additional collections can be introduced for trainer profiles, facility management, reviews, notifications and audit logs.

---

# 11. TECHNICAL REQUIREMENTS

## 11.1 Frontend

- React.js
- Vite
- Tailwind CSS
- shadcn/ui
- React Router
- Redux Toolkit
- Axios
- React Hook Form
- Zod

## 11.2 Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcrypt
- Nodemailer
- Multer
- Cloudinary

## 11.3 Authentication

- JWT authentication.
- HttpOnly cookies.
- Google OAuth verification.
- Role-based authorization.
- Protected APIs.

## 11.4 Image Management

Cloudinary will be used for:

- Gym gallery.
- Facility images.
- Product images.
- Trainer images.
- Payment screenshots.
- Admin QR image.

Uploads must be validated and access-controlled.

## 11.5 API Architecture

Use RESTful APIs with separate modules for:

- Authentication.
- Users.
- Memberships.
- Products.
- Cart.
- Orders.
- Payments.
- Personal Training.
- Facilities.
- Admin.
- Site Settings.

All API responses should follow a consistent response structure.

---

# 12. UI/UX REQUIREMENTS

## 12.1 Brand Identity

Brand: Throwback Fitness

Tagline: Train Hard. Transform Strong.

Preferred design direction:

- Primary background: Black.
- Secondary background: Charcoal.
- Accent: Neon Lime Green.
- Text: White and muted grey.
- Typography: Bold and modern.
- Visual style: Premium athletic and fitness-focused.

## 12.2 Design Tools

Google Stitch will be used to design the application screens.

Google Antigravity will be used as the AI coding agent to implement the designs.

The generated design must maintain consistent:

- Color system.
- Typography.
- Spacing.
- Buttons.
- Forms.
- Cards.
- Navigation.
- Dashboard layouts.

## 12.3 Responsive Requirements

The website must support:

- Desktop.
- Laptop.
- Tablet.
- Mobile.

Admin tables should use responsive layouts and appropriate mobile alternatives.

## 12.4 Required Screens

### Public
- Home
- About
- Facilities
- Memberships
- Supplements
- Product Details
- Personal Training
- Contact
- Login
- Registration
- Forgot Password
- OTP Verification
- Reset Password

### User
- Dashboard
- Profile
- Membership Details
- Membership History
- Cart
- Checkout
- Payment
- Orders
- PT Applications
- Settings

### Admin
- Dashboard
- Members
- Membership Plans
- Membership Records
- Products
- Add Product
- Edit Product
- Orders
- Payments
- Payment Verification
- PT Applications
- PT Packages
- Trainers
- QR Management
- Site Settings

---

# 13. NON-FUNCTIONAL REQUIREMENTS

## 13.1 Security

- Password hashing.
- Secure session handling.
- Server-side role validation.
- Input validation.
- Rate limiting.
- Secure file uploads.
- Environment variable protection.
- No sensitive credentials in frontend code.
- Protection against common web vulnerabilities.
- Audit logs for critical admin actions.

## 13.2 Performance

- Paginate product and member listings.
- Optimize and compress images.
- Use database indexes.
- Avoid unnecessary API requests.
- Lazy-load images.
- Optimize frontend bundles.

## 13.3 Reliability

- Handle database errors.
- Handle failed email delivery.
- Prevent duplicate payment approval.
- Maintain order and membership consistency.
- Implement meaningful error messages.
- Maintain transaction records.

## 13.4 Maintainability

- Modular backend architecture.
- Reusable frontend components.
- Consistent naming conventions.
- Centralized error handling.
- API documentation.
- Environment-specific configurations.

---

# 14. MVP SCOPE

The first release will include:

1. Public gym website.
2. Email/password authentication.
3. Google authentication.
4. Forgot password with OTP.
5. User dashboard.
6. Admin dashboard.
7. Facility management.
8. Membership plan management.
9. Membership purchase.
10. Supplement shop.
11. Cart and checkout.
12. PT applications.
13. PT management.
14. Admin-managed UPI QR.
15. Manual payment verification.
16. Order management.
17. Membership history and expiry.

## Out of Scope for MVP

The following features may be considered in future releases:

- Automatic payment gateway integration.
- Biometric gym entry.
- QR-based gym check-in.
- Workout tracking.
- Diet planner.
- AI fitness coach.
- Trainer live scheduling.
- Automated WhatsApp notifications.
- Native mobile applications.
- Loyalty and referral system.

---

# 15. ACCEPTANCE CRITERIA

The MVP will be considered ready when:

1. A new user can register successfully.
2. A user can log in with email/password.
3. A user can authenticate using Google.
4. A user can reset their password using email OTP.
5. Users cannot access admin APIs.
6. Admin can manage membership plans.
7. Users can purchase membership plans.
8. Membership activates only after verified payment.
9. Membership expiry is calculated correctly.
10. Admin can upload and replace the UPI QR.
11. Users can submit payment references and screenshots.
12. Admin can verify or reject payments.
13. Users can browse and purchase supplements.
14. Admin can manage products and stock.
15. Users can place and view orders.
16. Admin can manage orders.
17. Users can apply for personal training.
18. Admin can manage PT applications and packages.
19. All dashboards display relevant information.
20. All major screens work on mobile, tablet and desktop.
21. Critical workflows pass integration and end-to-end testing.

---

# 16. DEVELOPMENT METHODOLOGY

The project will be developed incrementally.

Recommended implementation phases:

**Phase 1:** Requirements, architecture and database design.

**Phase 2:** Stitch UI/UX design.

**Phase 3:** Frontend implementation.

**Phase 4:** Backend architecture and database integration.

**Phase 5:** Authentication and authorization.

**Phase 6:** Membership module.

**Phase 7:** Supplement e-commerce module.

**Phase 8:** Personal training module.

**Phase 9:** QR payment and verification.

**Phase 10:** Admin dashboard integration.

**Phase 11:** Testing and security audit.

**Phase 12:** Deployment and production launch.

Each phase must be reviewed and tested before proceeding to the next phase.

---

# 17. SUCCESS METRICS

The following metrics will help evaluate the platform:

- Number of registered users.
- Number of active memberships.
- Membership conversion rate.
- Number of supplement orders.
- Total verified sales.
- Number of PT applications.
- PT application approval rate.
- Payment verification turnaround time.
- Membership renewal rate.
- Website performance and error rate.

---

# 18. OPEN BUSINESS DECISIONS

The following decisions must be finalized before production launch:

1. Exact membership prices.
2. Exact membership benefits.
3. Gym operating hours.
4. Supplement shipping and pickup policy.
5. Shipping charges.
6. Order cancellation and refund policy.
7. PT pricing and duration.
8. PT scheduling and payment process.
9. UPI payment account details.
10. Admin notification preferences.
11. Membership renewal and cancellation policy.
12. Customer support contact details.

Until these are finalized, the application must use configurable values rather than hardcoded business assumptions.

---

# 19. FINAL PRODUCT DEFINITION

Throwback Fitness will be a full-stack gym management and e-commerce platform.

It will combine gym information, membership sales, supplement shopping, personal training applications, payment management and administrative operations in one unified application.

The system must prioritize security, maintainability, usability and accurate business logic.

**Core Technology:** MERN Stack  
**Primary Interface:** Responsive Web Application  
**Authentication:** JWT + Google OAuth + Email OTP  
**Payment:** Admin-managed UPI QR with manual verification  
**Design Workflow:** Google Stitch  
**Development Agent:** Google Antigravity

**Product Tagline:**

TRAIN HARD. TRANSFORM STRONG.

**END OF DOCUMENT**
