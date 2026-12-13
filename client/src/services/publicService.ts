import { apiClient } from "@/services/api";
import type { ApiResponse } from "@/types/api";
import type {
  Facility,
  MembershipPlan,
  PTPackage,
  PublicSiteSettings,
  SupplementProduct,
  TrainerProfile,
} from "@/types/domain";

export const publicService = {
  getProducts: async (params?: { category?: string; search?: string }) => {
    const qs = new URLSearchParams();
    if (params?.category && params.category !== "All") qs.set("category", params.category);
    if (params?.search?.trim()) qs.set("search", params.search.trim());
    const query = qs.toString();
    const res = await apiClient.get<ApiResponse<SupplementProduct[]>>(
      `/products${query ? `?${query}` : ""}`,
    );
    return res.data.data;
  },
  getProductBySlug: async (slug: string) => {
    const res = await apiClient.get<ApiResponse<SupplementProduct>>(`/products/${slug}`);
    return res.data.data;
  },
  getMembershipPlans: async () => {
    const res = await apiClient.get<ApiResponse<MembershipPlan[]>>("/memberships/plans");
    return res.data.data;
  },
  getFacilities: async () => {
    const res = await apiClient.get<ApiResponse<Facility[]>>("/facilities");
    return res.data.data;
  },
  getTrainers: async () => {
    const res = await apiClient.get<ApiResponse<TrainerProfile[]>>("/pt/trainers");
    return res.data.data;
  },
  getPTPackages: async () => {
    const res = await apiClient.get<ApiResponse<PTPackage[]>>("/pt/packages");
    return res.data.data;
  },
  getSiteSettings: async () => {
    const res = await apiClient.get<ApiResponse<PublicSiteSettings>>("/site-settings/public");
    return res.data.data;
  },
  submitContact: async (payload: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }) => {
    const res = await apiClient.post<ApiResponse<null>>("/site-settings/contact", payload);
    return res.data;
  },
};
