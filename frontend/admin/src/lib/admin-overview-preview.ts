import type { AdminOverviewData } from "@/types";

const dailyInvitationCounts = [
  30, 34, 38, 42, 45, 43, 41, 39, 45, 56, 68, 80, 85, 82,
  78, 74, 70, 68, 72, 80, 88, 96, 103, 109, 114, 118, 123, 128,
];

export const ADMIN_OVERVIEW_PREVIEW_DATA: AdminOverviewData = {
  metrics: {
    hosts: {
      value: 1248,
      change: 8,
      changeUnit: "percent",
      format: "count",
    },
    invitations: {
      value: 3620,
      change: 12,
      changeUnit: "percent",
      format: "count",
    },
    templates: {
      value: 42,
      change: 3,
      changeUnit: "count",
      format: "count",
    },
    orders: {
      value: 312,
      change: 6,
      changeUnit: "percent",
      format: "count",
    },
    revenue: {
      value: 5940,
      change: 10,
      changeUnit: "percent",
      format: "currency",
      currency: "USD",
    },
    subscriptions: {
      value: 187,
      change: 4,
      changeUnit: "percent",
      format: "count",
    },
  },
  invitationTrend: dailyInvitationCounts.map((count, index) => ({
    date: `2026-02-${String(index + 1).padStart(2, "0")}`,
    count,
  })),
  popularTemplates: [
    {
      id: "lotus-letter",
      name: { en: "The Lotus Letter", km: "លិខិតផ្កាឈូក" },
      uses: 348,
      accent: "lotus",
    },
    {
      id: "crimson-vow",
      name: { en: "Crimson Vow", km: "ពាក្យសច្ចាក្រហម" },
      uses: 264,
      accent: "crimson",
    },
    {
      id: "golden-house",
      name: { en: "Golden House", km: "ផ្ទះមាស" },
      uses: 186,
      accent: "golden",
    },
  ],
  failedEmailJobs: 3,
  recentOrders: [
    {
      id: "PT-2027-0312",
      hostName: "Sokha Dara",
      total: 29,
      currency: "USD",
      status: "paid",
    },
    {
      id: "PT-2027-0311",
      hostName: "Malika Chann",
      total: 9,
      currency: "USD",
      status: "pending",
    },
  ],
};
