import { Suspense } from "react";
import { HostGuestsView } from "@/components/features/host/HostGuestsView";

export default function HostGuestsPage() {
  return (
    <Suspense fallback={null}>
      <HostGuestsView />
    </Suspense>
  );
}
