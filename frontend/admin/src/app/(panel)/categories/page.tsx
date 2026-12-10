import type { Metadata } from "next";
import { CategoriesDirectory } from "@/components/categories/CategoriesDirectory";

export const metadata: Metadata = {
  title: "Categories — Phner Theap Admin",
  description:
    "View bilingual English and Khmer ceremony categories for Phner Theap digital invitations.",
};

export default function AdminCategoriesPage() {
  return <CategoriesDirectory />;
}
