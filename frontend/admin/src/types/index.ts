export interface ApiHealthResponse {
  status: "ok" | "degraded";
  service: string;
  database: {
    status: "connected" | "disconnected";
    name?: string;
  };
  timestamp: string;
}

export interface BilingualText {
  en: string;
  km: string;
}

export type CategoryStatusFilter = "all" | "active" | "hidden";

export interface CategoryItem {
  _id?: string;
  slug: string;
  name: BilingualText;
  description: BilingualText;
  icon: string;
  sortOrder: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CategoriesListMeta {
  total: number;
  totalAll: number;
  activeCount: number;
  hiddenCount: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CategoriesListResponse {
  data: CategoryItem[];
  meta: CategoriesListMeta;
}

export interface CreateCategoryPayload {
  slug?: string;
  name: BilingualText;
  description?: Partial<BilingualText>;
  icon?: string;
  sortOrder?: number;
  isActive?: boolean;
}

export interface UpdateCategoryPayload {
  slug?: string;
  name?: BilingualText;
  description?: Partial<BilingualText>;
  icon?: string;
  sortOrder?: number;
  isActive?: boolean;
}

export interface AdminOverviewMetric {
  value: number;
  change: number;
  changeUnit: "percent" | "count";
  format: "count" | "currency";
  currency?: string;
}

export interface AdminOverviewData {
  metrics: {
    hosts: AdminOverviewMetric;
    invitations: AdminOverviewMetric;
    templates: AdminOverviewMetric;
    orders: AdminOverviewMetric;
    revenue: AdminOverviewMetric;
    subscriptions: AdminOverviewMetric;
  };
  invitationTrend: Array<{
    date: string;
    count: number;
  }>;
  popularTemplates: Array<{
    id: string;
    name: BilingualText;
    uses: number;
    accent: "lotus" | "crimson" | "golden";
  }>;
  failedEmailJobs: number;
  recentOrders: Array<{
    id: string;
    hostName: string;
    total: number;
    currency: string;
    status: "paid" | "pending";
  }>;
}
