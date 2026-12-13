import { apiClient } from "@/services/api";
import type { ApiResponse, HealthStatus } from "@/types/api";

export async function fetchHealthStatus(): Promise<ApiResponse<HealthStatus>> {
  const response = await apiClient.get<ApiResponse<HealthStatus>>("/health");
  return response.data;
}
