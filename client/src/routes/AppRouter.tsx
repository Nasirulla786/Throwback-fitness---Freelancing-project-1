import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AdminGuard } from "@/components/admin/AdminGuard";
import { ProtectedRoute } from "@/components/guards/ProtectedRoute";
import { Container } from "@/components/shared/Container";
import { LoadingState } from "@/components/shared/StateViews";
import { AdminLayout } from "@/layouts/AdminLayout";
import { AuthLayout } from "@/layouts/AuthLayout";
import { PublicLayout } from "@/layouts/PublicLayout";
import { UserDashboardLayout } from "@/layouts/UserDashboardLayout";

const HomePage = lazy(() =>
  import("@/pages/public/HomePage").then((m) => ({ default: m.HomePage })),
);
const AboutPage = lazy(() =>
  import("@/pages/public/AboutPage").then((m) => ({ default: m.AboutPage })),
);
const FacilitiesPage = lazy(() =>
  import("@/pages/public/FacilitiesPage").then((m) => ({ default: m.FacilitiesPage })),
);
const MembershipsPage = lazy(() =>
  import("@/pages/public/MembershipsPage").then((m) => ({ default: m.MembershipsPage })),
);
const PersonalTrainingPage = lazy(() =>
  import("@/pages/public/PersonalTrainingPage").then((m) => ({
    default: m.PersonalTrainingPage,
  })),
);
const SupplementsPage = lazy(() =>
  import("@/pages/public/SupplementsPage").then((m) => ({ default: m.SupplementsPage })),
);
const ProductDetailPage = lazy(() =>
  import("@/pages/public/ProductDetailPage").then((m) => ({ default: m.ProductDetailPage })),
);
const ContactPage = lazy(() =>
  import("@/pages/public/ContactPage").then((m) => ({ default: m.ContactPage })),
);
const HealthCheckPage = lazy(() =>
  import("@/pages/HealthCheckPage").then((m) => ({ default: m.HealthCheckPage })),
);

const LoginPage = lazy(() =>
  import("@/pages/auth/LoginPage").then((m) => ({ default: m.LoginPage })),
);
const RegisterPage = lazy(() =>
  import("@/pages/auth/RegisterPage").then((m) => ({ default: m.RegisterPage })),
);
const ForgotPasswordPage = lazy(() =>
  import("@/pages/auth/ForgotPasswordPage").then((m) => ({ default: m.ForgotPasswordPage })),
);
const VerifyOtpPage = lazy(() =>
  import("@/pages/auth/VerifyOtpPage").then((m) => ({ default: m.VerifyOtpPage })),
);
const ResetPasswordPage = lazy(() =>
  import("@/pages/auth/ResetPasswordPage").then((m) => ({ default: m.ResetPasswordPage })),
);

const AdminPreviewEntryPage = lazy(() =>
  import("@/pages/admin/AdminPreviewEntryPage").then((m) => ({
    default: m.AdminPreviewEntryPage,
  })),
);
const AdminDashboardPage = lazy(() =>
  import("@/pages/admin/AdminDashboardPage").then((m) => ({ default: m.AdminDashboardPage })),
);
const AdminMembersPage = lazy(() =>
  import("@/pages/admin/AdminMembersPage").then((m) => ({ default: m.AdminMembersPage })),
);
const AdminMemberDetailPage = lazy(() =>
  import("@/pages/admin/AdminMemberDetailPage").then((m) => ({
    default: m.AdminMemberDetailPage,
  })),
);
const AdminMembershipPlansPage = lazy(() =>
  import("@/pages/admin/AdminMembershipPlansPage").then((m) => ({
    default: m.AdminMembershipPlansPage,
  })),
);
const AdminMembershipsPage = lazy(() =>
  import("@/pages/admin/AdminMembershipsPage").then((m) => ({
    default: m.AdminMembershipsPage,
  })),
);
const AdminProductsPage = lazy(() =>
  import("@/pages/admin/AdminProductsPage").then((m) => ({ default: m.AdminProductsPage })),
);
const AdminOrdersPage = lazy(() =>
  import("@/pages/admin/AdminOrdersPage").then((m) => ({ default: m.AdminOrdersPage })),
);
const AdminOrderDetailPage = lazy(() =>
  import("@/pages/admin/AdminOrderDetailPage").then((m) => ({
    default: m.AdminOrderDetailPage,
  })),
);
const AdminPaymentsPage = lazy(() =>
  import("@/pages/admin/AdminPaymentsPage").then((m) => ({ default: m.AdminPaymentsPage })),
);
const AdminPTPage = lazy(() =>
  import("@/pages/admin/AdminPTPage").then((m) => ({ default: m.AdminPTPage })),
);
const AdminTrainersPage = lazy(() =>
  import("@/pages/admin/AdminTrainersPage").then((m) => ({ default: m.AdminTrainersPage })),
);
const AdminFacilitiesPage = lazy(() =>
  import("@/pages/admin/AdminFacilitiesPage").then((m) => ({
    default: m.AdminFacilitiesPage,
  })),
);
const AdminSettingsPage = lazy(() =>
  import("@/pages/admin/AdminSettingsPage").then((m) => ({ default: m.AdminSettingsPage })),
);

const UserDashboardPage = lazy(() =>
  import("@/pages/user/UserDashboardPage").then((m) => ({ default: m.UserDashboardPage })),
);
const UserMembershipsPage = lazy(() =>
  import("@/pages/user/UserMembershipsPage").then((m) => ({
    default: m.UserMembershipsPage,
  })),
);
const UserOrdersPage = lazy(() =>
  import("@/pages/user/UserOrdersPage").then((m) => ({ default: m.UserOrdersPage })),
);
const UserPaymentPage = lazy(() =>
  import("@/pages/user/UserPaymentPage").then((m) => ({ default: m.UserPaymentPage })),
);
const UserPTPage = lazy(() =>
  import("@/pages/user/UserPTPage").then((m) => ({ default: m.UserPTPage })),
);
const UserProfilePage = lazy(() =>
  import("@/pages/user/UserProfilePage").then((m) => ({ default: m.UserProfilePage })),
);
const CheckoutPage = lazy(() =>
  import("@/pages/user/CheckoutPage").then((m) => ({ default: m.CheckoutPage })),
);

function RouteFallback() {
  return (
    <Container className="py-16">
      <LoadingState label="Loading page..." />
    </Container>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/facilities" element={<FacilitiesPage />} />
            <Route path="/memberships" element={<MembershipsPage />} />
            <Route path="/personal-training" element={<PersonalTrainingPage />} />
            <Route path="/supplements" element={<SupplementsPage />} />
            <Route path="/supplements/:slug" element={<ProductDetailPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/health" element={<HealthCheckPage />} />
            <Route
              path="/checkout"
              element={
                <ProtectedRoute>
                  <CheckoutPage />
                </ProtectedRoute>
              }
            />
          </Route>

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <UserDashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<UserDashboardPage />} />
            <Route path="membership" element={<UserMembershipsPage />} />
            <Route path="orders" element={<UserOrdersPage />} />
            <Route path="payment/:paymentId" element={<UserPaymentPage />} />
            <Route path="personal-training" element={<UserPTPage />} />
            <Route path="profile" element={<UserProfilePage />} />
          </Route>

          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/verify-otp" element={<VerifyOtpPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
          </Route>

          <Route path="/admin/preview" element={<AdminPreviewEntryPage />} />

          <Route
            path="/admin"
            element={
              <AdminGuard>
                <AdminLayout />
              </AdminGuard>
            }
          >
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="members" element={<AdminMembersPage />} />
            <Route path="members/:id" element={<AdminMemberDetailPage />} />
            <Route path="membership-plans" element={<AdminMembershipPlansPage />} />
            <Route path="memberships" element={<AdminMembershipsPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="orders/:id" element={<AdminOrderDetailPage />} />
            <Route path="payments" element={<AdminPaymentsPage />} />
            <Route path="personal-training" element={<AdminPTPage />} />
            <Route path="trainers" element={<AdminTrainersPage />} />
            <Route path="facilities" element={<AdminFacilitiesPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
