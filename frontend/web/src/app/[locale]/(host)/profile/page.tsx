import { Suspense } from "react";
import { HostProfileSettingsView } from "@/components/features/host/HostProfileSettingsView";

export default function HostProfilePage() {
  return (
    <Suspense fallback={null}>
      <HostProfileSettingsView />
    </Suspense>
  );
}
