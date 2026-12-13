export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface HealthStatus {
  status: string;
  service: string;
  environment: string;
  database: string;
  uptimeSeconds: number;
  timestamp: string;
}
