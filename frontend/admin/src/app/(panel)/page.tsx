import { AdminOverview } from "@/components/overview/AdminOverview";
import { ADMIN_OVERVIEW_PREVIEW_DATA } from "@/lib/admin-overview-preview";
import { parseAdminOverviewData } from "@/lib/admin-overview";

export default function AdminOverviewPage() {
  const data = parseAdminOverviewData(ADMIN_OVERVIEW_PREVIEW_DATA);
  return <AdminOverview data={data} isPreview />;
}
