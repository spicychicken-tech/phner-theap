import { Suspense } from "react";
import { HostInvitationsView } from "@/components/features/host/HostInvitationsView";

export default function InvitationsPage() {
  return (
    <Suspense fallback={null}>
      <HostInvitationsView />
    </Suspense>
  );
}
