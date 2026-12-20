import type { Metadata } from "next";
import { TemplatesDirectory } from "@/components/templates/TemplatesDirectory";

export const metadata: Metadata = { title: "Templates — Phner Theap Admin" };

export default function TemplatesPage() {
  return <TemplatesDirectory />;
}
