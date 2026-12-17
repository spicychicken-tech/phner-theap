import { Suspense } from "react";
import { HostCreateInvitationView } from "@/components/features/host/HostCreateInvitationView";

type Props = { params: Promise<{ templateId: string }> };

async function SelectedTemplate({ params }: Props) {
  const { templateId } = await params;
  return <HostCreateInvitationView key={templateId} initialTemplateId={templateId} />;
}

export default function CreateFromTemplatePage({ params }: Props) {
  return (
    <Suspense fallback={null}>
      <SelectedTemplate params={params} />
    </Suspense>
  );
}
