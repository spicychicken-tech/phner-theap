"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { TemplateEditor } from "@/components/features/editor/TemplateEditor";
import {
  getHostInvitation,
  isForbiddenError,
  isUnauthorizedError,
  loadDemoDesign,
  SAMPLE_EDITABLE_INVITATIONS,
  type EditableInvitation,
} from "@/lib/editor";

function EditorPageContent() {
  const params = useParams<{ locale: string; id: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const locale = params?.locale === "km" ? "km" : "en";
  const id = params?.id ?? "demo";
  const isKhmer = locale === "km";
  const queryTemplate = searchParams.get("template");
  const queryTitle = searchParams.get("title");
  const queryPalette = searchParams.get("palette");

  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const sampleInvitation = useMemo<EditableInvitation | null>(() => {
    const base = SAMPLE_EDITABLE_INVITATIONS[id];
    if (!base) return null;
    const resolvedId = queryTemplate ? `${id}-${queryTemplate}` : id;
    const savedDraft = isClient ? loadDemoDesign(resolvedId) : undefined;
    return {
      ...base,
      id: resolvedId,
      templateId: queryTemplate || queryPalette || base.templateId,
      title: queryTitle || base.title,
      draftDesign: savedDraft,
    };
  }, [id, isClient, queryPalette, queryTemplate, queryTitle]);

  const [fetchedInvitation, setFetchedInvitation] =
    useState<EditableInvitation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [paymentRequired, setPaymentRequired] = useState(false);

  const invitation = sampleInvitation ?? fetchedInvitation;

  useEffect(() => {
    if (sampleInvitation) {
      return;
    }

    let active = true;
    getHostInvitation(id)
      .then((data) => {
        if (active) setFetchedInvitation(data);
      })
      .catch((err) => {
        if (!active) return;
        if (isUnauthorizedError(err)) {
          router.replace(
            `/${locale}/login?next=${encodeURIComponent(`/${locale}/editor/${id}`)}`
          );
          return;
        }
        if (isForbiddenError(err)) {
          setPaymentRequired(true);
          setError(
            isKhmer
              ? "សូមទិញគំរូធៀបនេះជាមុនសិន ដើម្បីបើកការរចនា។"
              : "Purchase this invitation template first to unlock customization."
          );
          return;
        }
        setError(
          isKhmer
            ? "រកមិនឃើញធៀបអញ្ជើញនេះទេ ឬអ្នកមិនមែនជាម្ចាស់។"
            : "Invitation not found or you do not have access."
        );
      });

    return () => {
      active = false;
    };
  }, [id, isKhmer, locale, router, sampleInvitation]);

  if (error && !sampleInvitation) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#fff7f6] px-4 text-center">
        <p className="text-sm font-medium text-[#48232d]">{error}</p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          {paymentRequired ? (
            <Link
              href={`/${locale}/orders`}
              className="rounded-xl bg-[#48232d] px-4 py-2 text-xs font-semibold text-[#f9e9eb] hover:bg-[#5e2f3c]"
            >
              {isKhmer ? "ទៅកាន់ការបញ្ជាទិញ" : "Go to Orders & Checkout"}
            </Link>
          ) : null}
          <Link
            href={`/${locale}/invitations`}
            className="rounded-xl border border-[#f1dfe2] bg-white px-4 py-2 text-xs font-semibold text-[#48232d] hover:bg-[#fff7f6]"
          >
            {isKhmer ? "ទៅកាន់ធៀបរបស់ខ្ញុំ" : "Back to invitations"}
          </Link>
          <Link
            href={`/${locale}/editor/demo`}
            className="rounded-xl border border-[#f1dfe2] bg-white px-4 py-2 text-xs font-semibold text-[#48232d] hover:bg-[#fff7f6]"
          >
            {isKhmer ? "សាកល្បងកម្មវិធីរចនា" : "Try Demo Studio"}
          </Link>
        </div>
      </div>
    );
  }

  if (!invitation) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fff7f6] text-sm text-[#512b35]">
        {isKhmer ? "កំពុងផ្ទុកកម្មវិធីរចនា..." : "Loading template studio..."}
      </div>
    );
  }

  return (
    <TemplateEditor
      locale={locale}
      invitation={invitation}
      isDemo={Boolean(sampleInvitation)}
    />
  );
}

export default function EditorPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#fff7f6] text-sm text-[#512b35]">
          Loading template studio...
        </div>
      }
    >
      <EditorPageContent />
    </Suspense>
  );
}
