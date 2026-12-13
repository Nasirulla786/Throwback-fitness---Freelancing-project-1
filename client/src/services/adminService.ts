import { apiClient } from "@/services/api";
import type { ApiResponse } from "@/types/api";
import type {
  AdminMember,
  AdminMembershipPlan,
  AdminOrder,
  AdminPayment,
  AdminProduct,
  AdminSiteSettings,
  OrderStatus,
} from "@/types/admin";

/**
 * Typed API service layer prepared for upcoming backend integration.
 * During Phase 2 Admin UI preview, mutations operate purely on Redux mock state.
 */
export const adminService = {
  getStats: () => apiClient.get<ApiResponse<Record<string, number>>>("/admin/stats"),
  getMembers: () => apiClient.get<ApiResponse<AdminMember[]>>("/admin/users"),
  getPlans: () => apiClient.get<ApiResponse<AdminMembershipPlan[]>>("/membership-plans"),
  getProducts: () => apiClient.get<ApiResponse<AdminProduct[]>>("/products"),
  getOrders: () => apiClient.get<ApiResponse<AdminOrder[]>>("/orders"),
  updateOrderStatus: (orderId: string, orderStatus: OrderStatus) =>
    apiClient.patch<ApiResponse<AdminOrder>>(`/orders/${orderId}/status`, { orderStatus }),
  getPayments: () => apiClient.get<ApiResponse<AdminPayment[]>>("/payments"),
  verifyPayment: (paymentId: string) =>
    apiClient.post<ApiResponse<AdminPayment>>(`/payments/${paymentId}/verify`),
  rejectPayment: (paymentId: string, rejectionReason: string) =>
    apiClient.post<ApiResponse<AdminPayment>>(`/payments/${paymentId}/reject`, {
      rejectionReason,
    }),
  updateSettings: (payload: Partial<AdminSiteSettings>) =>
    apiClient.patch<ApiResponse<AdminSiteSettings>>("/site-settings", payload),
};
