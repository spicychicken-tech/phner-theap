"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  MailOpen,
  MapPin,
  Palette,
  Pencil,
  Plus,
  QrCode,
  Search,
  Send,
  Share2,
  Sparkles,
  Users,
} from "lucide-react";
import { InvitationShareModal } from "@/components/features/invitation/InvitationShareModal";
import { localizePath } from "@/i18n/config";
import { ApiError } from "@/lib/api-client";
import { addInvitation } from "@/lib/cart";
import { getInvitationGuests, type InvitationGuestListResponse } from "@/lib/guests";
import {
  formatInvitationAddress,
  formatInvitationDate,
  formatInvitationTime,
} from "@/lib/invitation-form";
import {
  getInvitationDrafts,
  publishInvitation,
  unpublishInvitation,
  updateInvitationDraft,
  type InvitationDraft,
} from "@/lib/invitations";
import { useHostSession } from "./host-session-context";
import {
  daysUntilEvent,
  InvitationStudioPhonePreview,
  SetupProgressRing,
} from "./InvitationStudioPreview";

type StudioTab = "overview" | "details" | "design" | "guests" | "share" | "rsvp";

interface HostInvitationItem {
  draft?: InvitationDraft;
  id: string;
  slug: string;
  titleEn: string;
  titleKm: string;
  categoryEn: string;
  categoryKm: string;
  eventDate: string;
  venueEn: string;
  venueKm: string;
  status: "published" | "draft";
  rsvpAttending: number;
  rsvpPending: number;
}

const DEMO_INVITATIONS: HostInvitationItem[] = [
  {
    id: "inv-1",
    slug: "sokha-dara-wedding",
    titleEn: "Sokha & Dara Wedding Ceremony",
    titleKm: "ពិធីមង្គលការ សុខា និង តារា",
    categoryEn: "Wedding",
    categoryKm: "មង្គលការ",
    eventDate: "2027-02-14",
    venueEn: "Koh Pich Diamond Hall, Phnom Penh",
    venueKm: "មជ្ឈមណ្ឌលកោះពេជ្រ រាជធានីភ្នំពេញ",
    status: "published",
    rsvpAttending: 142,
    rsvpPending: 38,
  },
  {
    id: "inv-2",
    slug: "nary-birthday-25",
    titleEn: "Nary’s 25th Birthday Dinner",
    titleKm: "ពិធីខួបកំណើតគម្រប់ ២៥ ឆ្នាំ របស់ ណារី",
    categoryEn: "Birthday",
    categoryKm: "ខួបកំណើត",
    eventDate: "2027-01-18",
    venueEn: "Rosewood Garden Terrace, Phnom Penh",
    venueKm: "សួនអាហារដ្ឋាន Rosewood ភ្នំពេញ",
    status: "published",
    rsvpAttending: 28,
    rsvpPending: 12,
  },
  {
    id: "inv-3",
    slug: "sophea-house-blessing",
    titleEn: "Sophea Family House Blessing",
    titleKm: "ពិធីឡើងគេហដ្ឋានថ្មី គ្រួសារ សុភា",
    categoryEn: "House Blessing",
    categoryKm: "ឡើងគេហដ្ឋានថ្មី",
    eventDate: "2027-03-05",
    venueEn: "Borey Peng Huoth Boeung Snor",
    venueKm: "បុរីប៉េងហួត បឹងស្នោ",
    status: "draft",
    rsvpAttending: 0,
    rsvpPending: 0,
  },
];

function draftToItem(draft: InvitationDraft): HostInvitationItem {
  return {
    draft,
    id: draft.id,
    slug: draft.slug ?? draft.id,
    titleEn: draft.title,
    titleKm: draft.title,
    categoryEn: draft.event.eventName,
    categoryKm: draft.event.eventName,
    eventDate: draft.event.eventDate,
    venueEn: formatInvitationAddress(draft.event),
    venueKm: formatInvitationAddress(draft.event),
    status: draft.status,
    rsvpAttending: 0,
    rsvpPending: 0,
  };
}

export function HostInvitationsView() {
  const { locale, user } = useHostSession();
  const isKhmer = locale === "km";
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedId = searchParams.get("id") || searchParams.get("created") || "";
  const requestedTab = searchParams.get("tab") as StudioTab | null;

  const [invitations, setInvitations] = useState<HostInvitationItem[]>(DEMO_INVITATIONS);
  const [activeId, setActiveId] = useState<string>("");
  const [activeTab, setActiveTab] = useState<StudioTab>(
    requestedTab && ["overview", "details", "design", "guests", "share", "rsvp"].includes(requestedTab)
      ? requestedTab
      : "overview"
  );
  const [projectSearch, setProjectSearch] = useState("");
  const [loading, setLoading] = useState(user.role === "host");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ tone: "ok" | "err"; text: string } | null>(null);
  const [copiedPublicUrl, setCopiedPublicUrl] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [guestData, setGuestData] = useState<InvitationGuestListResponse | null>(null);

  // Details tab form state (initialized from active invitation or user edits)
  const [detailDrafts, setDetailDrafts] = useState<
    Record<
      string,
      {
        title: string;
        eventName: string;
        eventDate: string;
        startTime: string;
        endTime: string;
        venueName: string;
        streetAddress: string;
        mapUrl: string;
        province: string;
      }
    >
  >({});
  const [savingDetails, setSavingDetails] = useState(false);

  // Design modules local toggles (UI parity with Saambot)
  const [modules, setModules] = useState({
    countdown: true,
    gallery: true,
    map: true,
    schedule: true,
    calendar: true,
  });

  useEffect(() => {
    if (user.role !== "host") return;
    const controller = new AbortController();
    getInvitationDrafts(controller.signal)
      .then((drafts) => {
        const mapped = drafts.map(draftToItem);
        setInvitations(mapped);
        setLoading(false);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });
    return () => controller.abort();
  }, [user.role]);

  const activeInvitation = useMemo(() => {
    if (!invitations.length) return null;
    const byState = invitations.find((item) => item.id === activeId);
    if (byState) return byState;
    const byQuery = requestedId ? invitations.find((item) => item.id === requestedId) : undefined;
    return byQuery ?? invitations[0];
  }, [activeId, invitations, requestedId]);

  const detailValues = useMemo(() => {
    if (!activeInvitation) {
      return {
        title: "",
        eventName: "",
        eventDate: "",
        startTime: "",
        endTime: "",
        venueName: "",
        streetAddress: "",
        mapUrl: "",
        province: "",
      };
    }
    const edited = detailDrafts[activeInvitation.id];
    if (edited) return edited;
    if (activeInvitation.draft) {
      return {
        title: activeInvitation.draft.title,
        eventName: activeInvitation.draft.event.eventName,
        eventDate: activeInvitation.draft.event.eventDate,
        startTime: activeInvitation.draft.event.startTime,
        endTime: activeInvitation.draft.event.endTime ?? "",
        venueName: activeInvitation.draft.event.venueName,
        streetAddress: activeInvitation.draft.event.address ?? "",
        mapUrl: activeInvitation.draft.event.mapUrl ?? "",
        province: activeInvitation.draft.event.province ?? "",
      };
    }
    return {
      title: isKhmer ? activeInvitation.titleKm : activeInvitation.titleEn,
      eventName: isKhmer ? activeInvitation.categoryKm : activeInvitation.categoryEn,
      eventDate: activeInvitation.eventDate,
      startTime: "18:00",
      endTime: "21:00",
      venueName: isKhmer ? activeInvitation.venueKm : activeInvitation.venueEn,
      streetAddress: "",
      mapUrl: "",
      province: "",
    };
  }, [activeInvitation, detailDrafts, isKhmer]);

  function updateDetailField(
    field: keyof typeof detailValues,
    value: string
  ) {
    if (!activeInvitation) return;
    setDetailDrafts((prev) => ({
      ...prev,
      [activeInvitation.id]: {
        ...detailValues,
        [field]: value,
      },
    }));
  }

  useEffect(() => {
    if (user.role !== "host" || !activeInvitation?.draft) return;
    const controller = new AbortController();
    getInvitationGuests(activeInvitation.id, { signal: controller.signal })
      .then(setGuestData)
      .catch(() => {
        if (!controller.signal.aborted) {
          setGuestData(null);
        }
      });
    return () => controller.abort();
  }, [activeInvitation?.draft, activeInvitation?.id, user.role]);

  const filteredProjects = useMemo(() => {
    const q = projectSearch.trim().toLowerCase();
    if (!q) return invitations;
    return invitations.filter((item) =>
      [item.titleEn, item.titleKm, item.categoryEn, item.venueEn]
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [invitations, projectSearch]);

  function selectProject(id: string) {
    setActiveId(id);
    setFeedback(null);
    router.replace(localizePath(locale, `/invitations?id=${encodeURIComponent(id)}`), {
      scroll: false,
    });
  }

  async function handleSaveDetails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeInvitation) return;
    if (!activeInvitation.draft) {
      setFeedback({
        tone: "err",
        text: isKhmer
          ? "សូមចូលគណនី Host ឬបង្កើតធៀបថ្មីដើម្បីរក្សាទុកទិន្នន័យពិត។"
          : "Sign in as a host or create a real draft to save changes.",
      });
      return;
    }

    const candidateEvent = {
      eventName: detailValues.eventName.trim(),
      eventDate: detailValues.eventDate,
      startTime: detailValues.startTime,
      endTime: detailValues.endTime,
      venueName: detailValues.venueName.trim(),
      ...(detailValues.streetAddress.trim()
        ? { address: detailValues.streetAddress.trim() }
        : {}),
      ...(detailValues.mapUrl.trim() ? { mapUrl: detailValues.mapUrl.trim() } : {}),
      ...(detailValues.province.trim()
        ? { province: detailValues.province.trim() }
        : {}),
    };

    if (
      !detailValues.title.trim() ||
      !candidateEvent.eventName ||
      !candidateEvent.eventDate ||
      !candidateEvent.startTime ||
      !candidateEvent.endTime ||
      !candidateEvent.venueName
    ) {
      setFeedback({
        tone: "err",
        text: isKhmer ? "សូមពិនិត្យព័ត៌មានម្ដងទៀត។" : "Please fill in all required event fields.",
      });
      return;
    }

    setSavingDetails(true);
    setFeedback(null);
    try {
      const updated = await updateInvitationDraft(activeInvitation.id, {
        title: detailValues.title.trim(),
        event: candidateEvent,
      });
      setInvitations((prev) =>
        prev.map((item) => (item.id === updated.id ? draftToItem(updated) : item))
      );
      setFeedback({
        tone: "ok",
        text: isKhmer ? "បានរក្សាទុកព័ត៌មានពិធីដោយជោគជ័យ។" : "Event details saved.",
      });
    } catch (error) {
      setFeedback({
        tone: "err",
        text:
          error instanceof ApiError
            ? error.message
            : isKhmer
              ? "មិនអាចរក្សាទុកបានទេ។"
              : "Could not save event details.",
      });
    } finally {
      setSavingDetails(false);
    }
  }

  async function handleTogglePublish(item: HostInvitationItem) {
    if (busyId) return;
    setFeedback(null);
    if (!item.draft) {
      setInvitations((prev) =>
        prev.map((row) =>
          row.id === item.id
            ? { ...row, status: row.status === "published" ? "draft" : "published" }
            : row
        )
      );
      return;
    }

    if (item.status === "draft" && !item.draft.premium) {
      await addInvitation(item.id);
      router.push(localizePath(locale, `/checkout?invitationId=${encodeURIComponent(item.id)}`));
      return;
    }

    setBusyId(item.id);
    try {
      if (item.status === "published") {
        await unpublishInvitation(item.id);
        setInvitations((prev) =>
          prev.map((row) =>
            row.id === item.id && row.draft
              ? { ...row, status: "draft", draft: { ...row.draft, status: "draft" } }
              : row
          )
        );
        setFeedback({
          tone: "ok",
          text: isKhmer ? "បានប្តូរទៅជាសេចក្តីព្រាង។" : "Moved back to draft.",
        });
      } else {
        const result = await publishInvitation(item.id);
        setInvitations((prev) =>
          prev.map((row) =>
            row.id === item.id && row.draft
              ? {
                  ...row,
                  status: "published",
                  slug: result.slug ?? row.slug,
                  draft: {
                    ...row.draft,
                    status: "published",
                    slug: result.slug ?? row.draft.slug,
                  },
                }
              : row
          )
        );
        setFeedback({
          tone: "ok",
          text: isKhmer ? "បានផ្សាយធៀបអញ្ជើញដោយជោគជ័យ!" : "Invitation published!",
        });
      }
    } catch (error) {
      if (error instanceof ApiError && error.status === 403) {
        await addInvitation(item.id);
        router.push(localizePath(locale, `/checkout?invitationId=${encodeURIComponent(item.id)}`));
        return;
      }
      setFeedback({
        tone: "err",
        text:
          error instanceof ApiError
            ? error.message
            : isKhmer
              ? "ប្រតិបត្តិការមិនជោគជ័យ។"
              : "Could not update publication status.",
      });
    } finally {
      setBusyId(null);
    }
  }

  const publicUrl = useMemo(() => {
    if (!activeInvitation) return "";
    const path = localizePath(locale, `/invite/${activeInvitation.slug}`);
    if (typeof window !== "undefined") {
      return `${window.location.origin}${path}`;
    }
    return `http://localhost:3000${path}`;
  }, [activeInvitation, locale]);

  async function copyPublicUrl() {
    if (!publicUrl) return;
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopiedPublicUrl(true);
      window.setTimeout(() => setCopiedPublicUrl(false), 2000);
    } catch {
      setCopiedPublicUrl(false);
    }
  }

  async function shareWithWebApi() {
    if (!activeInvitation || !publicUrl) return;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: isKhmer ? activeInvitation.titleKm : activeInvitation.titleEn,
          url: publicUrl,
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    await copyPublicUrl();
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl space-y-4">
        <div className="h-36 animate-pulse rounded-3xl border border-[#e9e1d5] bg-[#fdfaf4]" />
        <div className="h-12 animate-pulse rounded-full border border-[#e9e1d5] bg-[#fdfaf4]" />
        <div className="grid gap-5 lg:grid-cols-[300px_1fr]">
          <div className="h-96 animate-pulse rounded-3xl border border-[#e9e1d5] bg-[#fdfaf4]" />
          <div className="h-96 animate-pulse rounded-3xl border border-[#e9e1d5] bg-[#fdfaf4]" />
        </div>
      </div>
    );
  }

  if (!activeInvitation) {
    return (
      <div className="mx-auto max-w-3xl rounded-3xl border border-[#e9e1d5] bg-[#fdfaf4] p-10 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#b68638]/40 bg-[#f0d18f]/35 text-[#865b20]">
          <MailOpen className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-[var(--font-display)] text-2xl font-bold text-[#231d18]">
          {isKhmer ? "មិនទាន់មានធៀបអញ្ជើញនៅឡើយទេ" : "Start your first invitation"}
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#746a61]">
          {isKhmer
            ? "ជ្រើសរើសគំរូធៀបអញ្ជើញ ហើយបំពេញព័ត៌មានពិធីដើម្បីចាប់ផ្តើម។"
            : "Pick a Khmer or modern template and set up your event details in minutes."}
        </p>
        <Link
          href={localizePath(locale, "/invitations/create")}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#721f24] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#5c181c]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{isKhmer ? "បង្កើតធៀបអញ្ជើញថ្មី" : "Create invitation"}</span>
        </Link>
      </div>
    );
  }

  const displayTitle = isKhmer ? activeInvitation.titleKm : activeInvitation.titleEn;
  const displayCategory = isKhmer ? activeInvitation.categoryKm : activeInvitation.categoryEn;
  const displayVenue = isKhmer ? activeInvitation.venueKm : activeInvitation.venueEn;
  const isPublished = activeInvitation.status === "published";
  const isPremium = activeInvitation.draft ? Boolean(activeInvitation.draft.premium) : true;
  const daysLeft = daysUntilEvent(activeInvitation.eventDate);
  const totalGuests = guestData?.summary.totalGuests ?? 0;
  const maxAttendees = guestData?.summary.maxAttendees ?? activeInvitation.rsvpAttending;
  const totalPlusOnes = guestData?.summary.totalPlusOnes ?? 0;
  const groupCount = guestData?.summary.groupCount ?? 0;

  // Setup checklist (Saambot-style progress tracking)
  const hasDetails = Boolean(
    activeInvitation.titleEn.trim() && activeInvitation.eventDate && activeInvitation.venueEn.trim()
  );
  const hasDesign = Boolean(activeInvitation.draft?.templateId || activeInvitation.slug);
  const hasGuests = totalGuests > 0 || activeInvitation.rsvpAttending > 0;
  const checklist = [
    {
      id: "details",
      title: isKhmer ? "ព័ត៌មានពិធី" : "Event details",
      done: hasDetails,
      action: () => setActiveTab("details"),
    },
    {
      id: "design",
      title: isKhmer ? "ជ្រើសរើសការរចនា" : "Choose design",
      done: hasDesign,
      action: () => setActiveTab("design"),
    },
    {
      id: "guests",
      title: isKhmer ? "បន្ថែម និងអញ្ជើញភ្ញៀវ" : "Add and invite guests",
      done: hasGuests,
      action: () => setActiveTab("guests"),
    },
    {
      id: "publish",
      title: isKhmer ? "ផ្សាយធៀបអញ្ជើញរបស់អ្នក" : "Publish your invitation",
      done: isPublished,
      action: () => handleTogglePublish(activeInvitation),
    },
  ];
  const completedSteps = checklist.filter((step) => step.done).length;
  const setupPercent = Math.round((completedSteps / checklist.length) * 100);
  const nextStep = checklist.find((step) => !step.done) ?? checklist[checklist.length - 1];

  const tabs: { id: StudioTab; label: string; count?: number }[] = [
    { id: "overview", label: isKhmer ? "ទិដ្ឋភាពទូទៅ" : "Overview" },
    { id: "details", label: isKhmer ? "ព័ត៌មានពិធី" : "Details" },
    { id: "design", label: isKhmer ? "ការរចនា" : "Design" },
    { id: "guests", label: isKhmer ? "ភ្ញៀវ" : "Guests", count: totalGuests },
    { id: "share", label: isKhmer ? "ចែករំលែក" : "Share" },
    { id: "rsvp", label: "RSVP", count: maxAttendees },
  ];

  const previewHref = activeInvitation.draft
    ? isPublished
      ? localizePath(locale, `/invite/${activeInvitation.slug}`)
      : localizePath(locale, `/editor/${activeInvitation.id}`)
    : localizePath(locale, `/invite/${activeInvitation.slug}`);

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      {/* Studio Header Card */}
      <section className="rounded-3xl border border-[#e9e1d5] bg-[#fdfaf4] p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e9e1d5]/80 pb-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#865b20]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {isKhmer ? "ស្ទូឌីយោធៀបអញ្ជើញ" : "INVITATION STUDIO"}
            </span>
            <span className="rounded-full border border-[#e9e1d5] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#746a61]">
              {invitations.length} {isKhmer ? "គម្រោង" : invitations.length === 1 ? "project" : "projects"}
            </span>
          </div>
          <Link
            href={localizePath(locale, "/invitations/create")}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#b68638]/50 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#865b20] transition hover:bg-[#f0d18f]/25"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {isKhmer ? "បង្កើតធៀបថ្មី" : "New invitation"}
          </Link>
        </div>

        <div className="mt-4 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-[var(--font-display)] text-2xl font-bold tracking-tight text-[#231d18] sm:text-3xl">
                {displayTitle}
              </h1>
              <span
                className={`inline-flex items-center rounded-full px-3 py-0.5 text-xs font-semibold ${
                  isPublished
                    ? "bg-[#0b4c4b]/10 text-[#0b4c4b]"
                    : "bg-[#f0d18f]/45 text-[#865b20]"
                }`}
              >
                {isPublished
                  ? isKhmer
                    ? "កំពុងផ្សាយ"
                    : "Active"
                  : isKhmer
                    ? "សេចក្តីព្រាង"
                    : "Draft"}
              </span>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#746a61] sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-[#b68638]" aria-hidden="true" />
                {formatInvitationDate(activeInvitation.eventDate, locale)}
                {activeInvitation.draft?.event.startTime
                  ? ` · ${formatInvitationTime(activeInvitation.draft.event)}`
                  : ""}
              </span>
              {displayVenue ? (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#b68638]" aria-hidden="true" />
                  {displayVenue}
                </span>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={previewHref}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#e9e1d5] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-wide text-[#231d18] transition hover:border-[#b68638]/60"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              {isKhmer ? "មើលជាមុន" : "Preview"}
            </Link>
            <button
              type="button"
              onClick={() => setActiveTab("details")}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#721f24] px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white transition hover:bg-[#5c181c]"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              {isKhmer ? "កែសម្រួលព័ត៌មាន" : "Edit details"}
            </button>
            <button
              type="button"
              disabled={busyId === activeInvitation.id}
              onClick={() => handleTogglePublish(activeInvitation)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wide transition disabled:opacity-60 ${
                isPublished
                  ? "border border-[#e9e1d5] bg-white text-[#746a61] hover:text-[#231d18]"
                  : "bg-[#0b4c4b] text-white hover:bg-[#083a39]"
              }`}
            >
              {isPublished ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  {isKhmer ? "ឈប់ផ្សាយ" : "Unpublish"}
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  {activeInvitation.draft && !isPremium
                    ? isKhmer
                      ? "ទូទាត់ និងផ្សាយ"
                      : "Unlock & Publish"
                    : isKhmer
                      ? "ផ្សាយឥឡូវនេះ"
                      : "Publish"}
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {feedback ? (
        <div
          role="status"
          className={`rounded-2xl border px-4 py-3 text-sm font-medium ${
            feedback.tone === "ok"
              ? "border-[#0b4c4b]/30 bg-[#0b4c4b]/5 text-[#0b4c4b]"
              : "border-[#721f24]/30 bg-[#721f24]/5 text-[#721f24]"
          }`}
        >
          {feedback.text}
        </div>
      ) : null}

      {/* 6-Tab Navigation Pill Bar */}
      <nav
        aria-label={isKhmer ? "ផ្ទាំងគ្រប់គ្រងធៀបអញ្ជើញ" : "Invitation studio tabs"}
        className="flex items-center gap-2 overflow-x-auto pb-1"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                isActive
                  ? "bg-[#0b4c4b] text-white shadow-sm"
                  : "border border-[#e9e1d5] bg-[#fdfaf4] text-[#746a61] hover:border-[#b68638]/50 hover:text-[#231d18]"
              }`}
            >
              <span>{tab.label}</span>
              {tab.count !== undefined ? (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    isActive ? "bg-white/20 text-white" : "bg-[#e9e1d5]/70 text-[#231d18]"
                  }`}
                >
                  {tab.count}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* TAB 1: OVERVIEW */}
      {activeTab === "overview" ? (
        <div className="space-y-5">
          {/* Top 4-KPI Strip */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                label: isKhmer ? "ភ្ញៀវសរុប" : "Guests",
                value: totalGuests,
                hint: isKhmer ? `${groupCount} ក្រុម` : `${groupCount} groups`,
              },
              {
                label: isKhmer ? "ចំនួនអតិបរមា" : "Attending / Seats",
                value: maxAttendees,
                hint: isKhmer ? `+${totalPlusOnes} អ្នករួមដំណើរ` : `+${totalPlusOnes} plus-ones`,
              },
              {
                label: isKhmer ? "ថ្ងៃនៅសល់" : "Days to go",
                value: daysLeft === null ? "—" : Math.max(0, daysLeft),
                hint: formatInvitationDate(activeInvitation.eventDate, locale),
              },
              {
                label: isKhmer ? "ការរៀបចំរួចរាល់" : "Setup complete",
                value: `${setupPercent}%`,
                hint: `${completedSteps}/${checklist.length} ${isKhmer ? "ជំហាន" : "steps"}`,
              },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="rounded-2xl border border-[#e9e1d5] bg-[#fdfaf4] p-4 shadow-sm"
              >
                <p className="text-xs font-medium text-[#746a61]">{kpi.label}</p>
                <p className="mt-1 font-[var(--font-display)] text-2xl font-bold text-[#231d18]">
                  {kpi.value}
                </p>
                <p className="mt-0.5 text-[11px] text-[#865b20]">{kpi.hint}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-5 lg:grid-cols-[290px_1fr]">
            {/* Left Rail */}
            <div className="space-y-4">
              <InvitationStudioPhonePreview
                draft={activeInvitation.draft}
                locale={locale}
                title={displayTitle}
                category={displayCategory}
                eventDate={activeInvitation.eventDate}
                startTime={activeInvitation.draft?.event.startTime}
                venueName={displayVenue}
                onOpenDesign={() => setActiveTab("design")}
              />

              {/* Plan / Publishing Card */}
              <div className="rounded-2xl bg-gradient-to-br from-[#721f24] to-[#4a1216] p-5 text-white shadow-sm">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#f0d18f]">
                  {isKhmer ? "ស្ថានភាពគម្រោង" : "YOUR PLAN"}
                </p>
                <p className="mt-1 font-[var(--font-display)] text-lg font-bold">
                  {isPremium
                    ? isKhmer
                      ? "គម្រោងពេញលេញ"
                      : "Published Access"
                    : isKhmer
                      ? "សេចក្តីព្រាងឥតគិតថ្លៃ"
                      : "Draft Preview"}
                </p>
                <p className="mt-1 text-xs text-white/80">
                  {isPublished
                    ? isKhmer
                      ? "តំណភ្ជាប់សាធារណៈរបស់អ្នកកំពុងដំណើរការ។"
                      : "Your public invitation link is live and ready to share."
                    : isKhmer
                      ? "ទូទាត់ដើម្បីដោះសោតំណភ្ជាប់សាធារណៈ និងការកែសម្រួល។"
                      : "Complete checkout to publish your live guest link."}
                </p>
                <button
                  type="button"
                  onClick={() => handleTogglePublish(activeInvitation)}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#f0d18f] px-4 py-2 text-xs font-bold uppercase tracking-wide text-[#231d18] transition hover:bg-[#e5c278]"
                >
                  <span>
                    {isPublished
                      ? isKhmer
                        ? "ចែករំលែកតំណភ្ជាប់"
                        : "Share Link"
                      : isKhmer
                        ? "ផ្សាយធៀបអញ្ជើញ"
                        : "Publish Invitation"}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Right Main Column */}
            <div className="space-y-4">
              {/* Setup Progress Card */}
              <section className="rounded-3xl border border-[#e9e1d5] bg-[#fdfaf4] p-5 shadow-sm sm:p-6">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#865b20]">
                      {isKhmer ? "វឌ្ឍនភាពនៃការរៀបចំ" : "SETUP PROGRESS"}
                    </p>
                    <h2 className="mt-1 font-[var(--font-display)] text-lg font-bold text-[#231d18]">
                      {isKhmer
                        ? `បានបញ្ចប់ ${completedSteps} ក្នុងចំណោម ${checklist.length} ជំហាន`
                        : `${completedSteps} of ${checklist.length} steps complete`}
                    </h2>
                  </div>
                  <SetupProgressRing completed={completedSteps} total={checklist.length} />
                </div>

                {/* Next step highlight */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#b68638]/40 bg-[#f0d18f]/25 px-4 py-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#865b20]">
                      {isKhmer ? "ជំហានបន្ទាប់" : "NEXT STEP"}
                    </p>
                    <p className="text-sm font-semibold text-[#231d18]">{nextStep.title}</p>
                  </div>
                  <button
                    type="button"
                    onClick={nextStep.action}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#721f24] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#5c181c]"
                  >
                    <span>{isKhmer ? "ធ្វើឥឡូវនេះ" : "Do it"}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                {/* Checklist */}
                <div className="mt-4 divide-y divide-[#e9e1d5]/70">
                  {checklist.map((step, index) => (
                    <div
                      key={step.id}
                      className="flex items-center justify-between gap-3 py-3 text-sm"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                            step.done
                              ? "bg-[#0b4c4b] text-white"
                              : "border border-[#e9e1d5] bg-white text-[#746a61]"
                          }`}
                        >
                          {step.done ? <Check className="h-3.5 w-3.5" /> : index + 1}
                        </span>
                        <span className="font-medium text-[#231d18]">{step.title}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            step.done
                              ? "bg-[#0b4c4b]/10 text-[#0b4c4b]"
                              : "bg-[#e9e1d5]/60 text-[#746a61]"
                          }`}
                        >
                          {step.done
                            ? isKhmer
                              ? "រួចរាល់"
                              : "Complete"
                            : isKhmer
                              ? "ត្រូវធ្វើ"
                              : "To do"}
                        </span>
                        <button
                          type="button"
                          onClick={step.action}
                          className="text-xs font-semibold text-[#721f24] hover:underline"
                        >
                          {step.done ? (isKhmer ? "គ្រប់គ្រង ›" : "Manage ›") : isKhmer ? "ចាប់ផ្តើម ›" : "Start ›"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-[#e9e1d5] pt-4">
                  <button
                    type="button"
                    onClick={copyPublicUrl}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#e9e1d5] bg-white px-4 py-2 text-xs font-semibold text-[#231d18] transition hover:border-[#b68638]/60"
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    {copiedPublicUrl
                      ? isKhmer
                        ? "បានចម្លង!"
                        : "Copied!"
                      : isKhmer
                        ? "ចម្លងតំណភ្ជាប់"
                        : "Copy link"}
                  </button>
                  <button
                    type="button"
                    onClick={nextStep.action}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0b4c4b] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#083a39]"
                  >
                    <span>{isKhmer ? "បន្តការរៀបចំ" : "Continue setup"}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </section>

              {/* Invitation Report Card */}
              <section className="rounded-3xl border border-[#e9e1d5] bg-[#fdfaf4] p-5 shadow-sm sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#865b20]">
                      {isKhmer ? "របាយការណ៍ភ្ញៀវ" : "INVITATION REPORT"}
                    </p>
                    <h2 className="mt-1 font-[var(--font-display)] text-lg font-bold text-[#231d18]">
                      {isKhmer ? "ស្ថិតិភ្ញៀវ និងការចូលរួម" : "Guest & RSVP overview"}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab("rsvp")}
                    className="text-xs font-semibold text-[#721f24] hover:underline"
                  >
                    {isKhmer ? "មើលរបាយការណ៍ពេញ →" : "View full RSVP report →"}
                  </button>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-3">
                  <div className="rounded-2xl border border-[#e9e1d5] bg-white p-3">
                    <p className="text-[11px] text-[#746a61]">
                      {isKhmer ? "ភ្ញៀវបានអញ្ជើញ" : "Invited guests"}
                    </p>
                    <p className="mt-1 text-xl font-bold text-[#231d18]">{totalGuests}</p>
                  </div>
                  <div className="rounded-2xl border border-[#e9e1d5] bg-white p-3">
                    <p className="text-[11px] text-[#746a61]">
                      {isKhmer ? "ចំនួនកៅអីសរុប" : "Headcount"}
                    </p>
                    <p className="mt-1 text-xl font-bold text-[#0b4c4b]">{maxAttendees}</p>
                  </div>
                  <div className="rounded-2xl border border-[#e9e1d5] bg-white p-3">
                    <p className="text-[11px] text-[#746a61]">
                      {isKhmer ? "ក្រុមភ្ញៀវ" : "Groups"}
                    </p>
                    <p className="mt-1 text-xl font-bold text-[#865b20]">{groupCount}</p>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      ) : null}

      {/* TAB 2: DETAILS */}
      {activeTab === "details" ? (
        <form onSubmit={handleSaveDetails} className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-[var(--font-display)] text-xl font-bold text-[#231d18]">
              {isKhmer ? "ព័ត៌មានលម្អិតនៃពិធី" : "Event details"}
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#0b4c4b]/10 px-3 py-1 text-xs font-semibold text-[#0b4c4b]">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              {activeInvitation.draft
                ? isKhmer
                  ? "រួចរាល់សម្រាប់រក្សាទុក"
                  : "Ready to save"
                : isKhmer
                  ? "គំរូសាកល្បង"
                  : "Sample mode"}
            </span>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {/* Card 1: The essentials */}
            <div className="rounded-3xl border border-[#e9e1d5] bg-[#fdfaf4] p-5 shadow-sm">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#865b20]">
                {isKhmer ? "ព័ត៌មានសំខាន់ៗ" : "THE ESSENTIALS"}
              </p>
              <div className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#231d18]">
                    {isKhmer ? "ចំណងជើងពិធី *" : "Event title *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={detailValues.title}
                    onChange={(e) => updateDetailField("title", e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#e9e1d5] bg-white px-3.5 py-2.5 text-sm text-[#231d18] outline-none focus:border-[#721f24]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#231d18]">
                    {isKhmer ? "ឈ្មោះកម្មវិធី *" : "Event type / ceremony *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={detailValues.eventName}
                    onChange={(e) => updateDetailField("eventName", e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#e9e1d5] bg-white px-3.5 py-2.5 text-sm text-[#231d18] outline-none focus:border-[#721f24]"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#231d18]">
                      {isKhmer ? "កាលបរិច្ឆេទ *" : "Date *"}
                    </label>
                    <input
                      type="date"
                      required
                      value={detailValues.eventDate}
                      onChange={(e) => updateDetailField("eventDate", e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#e9e1d5] bg-white px-3 py-2 text-sm text-[#231d18] outline-none focus:border-[#721f24]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#231d18]">
                      {isKhmer ? "ម៉ោងចាប់ផ្តើម *" : "Start *"}
                    </label>
                    <input
                      type="time"
                      required
                      value={detailValues.startTime}
                      onChange={(e) => updateDetailField("startTime", e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#e9e1d5] bg-white px-3 py-2 text-sm text-[#231d18] outline-none focus:border-[#721f24]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#231d18]">
                      {isKhmer ? "ម៉ោងបញ្ចប់ *" : "End *"}
                    </label>
                    <input
                      type="time"
                      required
                      value={detailValues.endTime}
                      onChange={(e) => updateDetailField("endTime", e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#e9e1d5] bg-white px-3 py-2 text-sm text-[#231d18] outline-none focus:border-[#721f24]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Card 2: Location */}
            <div className="rounded-3xl border border-[#e9e1d5] bg-[#fdfaf4] p-5 shadow-sm">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#865b20]">
                {isKhmer ? "ទីតាំងកម្មវិធី" : "LOCATION"}
              </p>
              <div className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#231d18]">
                    {isKhmer ? "ទីកន្លែង *" : "Venue name *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={detailValues.venueName}
                    onChange={(e) => updateDetailField("venueName", e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#e9e1d5] bg-white px-3.5 py-2.5 text-sm text-[#231d18] outline-none focus:border-[#721f24]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#231d18]">
                    {isKhmer ? "អាសយដ្ឋាន (ស្រេចចិត្ត)" : "Address (optional)"}
                  </label>
                  <input
                    type="text"
                    value={detailValues.streetAddress}
                    onChange={(e) => updateDetailField("streetAddress", e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#e9e1d5] bg-white px-3.5 py-2.5 text-sm text-[#231d18] outline-none focus:border-[#721f24]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#231d18]">
                    {isKhmer ? "តំណ Google Maps (ស្រេចចិត្ត)" : "Google Maps link (optional)"}
                  </label>
                  <input
                    type="url"
                    placeholder="https://maps.google.com/..."
                    value={detailValues.mapUrl}
                    onChange={(e) => updateDetailField("mapUrl", e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#e9e1d5] bg-white px-3.5 py-2.5 text-sm text-[#231d18] outline-none focus:border-[#721f24]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: Province / City */}
          <div className="rounded-3xl border border-[#e9e1d5] bg-[#fdfaf4] p-5 shadow-sm">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#865b20]">
              {isKhmer ? "រាជធានី / ខេត្ត (ស្រេចចិត្ត)" : "PROVINCE / CITY (OPTIONAL)"}
            </p>
            <input
              type="text"
              value={detailValues.province}
              onChange={(e) => updateDetailField("province", e.target.value)}
              placeholder={
                isKhmer
                  ? "ឧ. រាជធានីភ្នំពេញ"
                  : "e.g. Phnom Penh"
              }
              className="mt-3 w-full rounded-xl border border-[#e9e1d5] bg-white px-3.5 py-2.5 text-sm text-[#231d18] outline-none focus:border-[#721f24]"
            />
          </div>

          <button
            type="submit"
            disabled={savingDetails}
            className="w-full rounded-full bg-[#721f24] px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-white shadow-sm transition hover:bg-[#5c181c] disabled:opacity-60"
          >
            {savingDetails
              ? isKhmer
                ? "កំពុងរក្សាទុក..."
                : "Saving..."
              : isKhmer
                ? "រក្សាទុកធៀបអញ្ជើញរបស់ខ្ញុំ"
                : "SAVE MY INVITATION"}
          </button>
        </form>
      ) : null}

      {/* TAB 3: DESIGN */}
      {activeTab === "design" ? (
        <div className="grid gap-5 lg:grid-cols-[290px_1fr]">
          <InvitationStudioPhonePreview
            draft={activeInvitation.draft}
            locale={locale}
            title={displayTitle}
            category={displayCategory}
            eventDate={activeInvitation.eventDate}
            startTime={activeInvitation.draft?.event.startTime}
            venueName={displayVenue}
          />

          <div className="space-y-4">
            <section className="rounded-3xl border border-[#e9e1d5] bg-[#fdfaf4] p-5 shadow-sm sm:p-6">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#865b20]">
                {isKhmer ? "ការរចនាបច្ចុប្បន្ន" : "CURRENT DESIGN"}
              </p>
              <h2 className="mt-1 font-[var(--font-display)] text-xl font-bold text-[#231d18]">
                {activeInvitation.draft?.templateId || displayCategory}
              </h2>
              <p className="mt-1 text-sm text-[#746a61]">
                {isKhmer
                  ? "បើកកម្មវិធីរចនាដើម្បីកែពណ៌ អក្សរ និងធាតុផ្សំលើធៀបអញ្ជើញ។"
                  : "Open the visual card editor to customize colors, typography, and decorative elements."}
              </p>

              <div className="mt-4 flex flex-wrap gap-2.5">
                <Link
                  href={localizePath(locale, `/editor/${activeInvitation.id}`)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#721f24] px-5 py-2.5 text-xs font-bold uppercase tracking-wide text-white transition hover:bg-[#5c181c]"
                >
                  <Palette className="h-3.5 w-3.5" aria-hidden="true" />
                  {isKhmer ? "បើកកម្មវិធីរចនា" : "Open Design Editor →"}
                </Link>
                <Link
                  href={localizePath(locale, "/templates")}
                  className="inline-flex items-center gap-2 rounded-full border border-[#e9e1d5] bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-wide text-[#231d18] transition hover:border-[#b68638]/60"
                >
                  {isKhmer ? "ប្តូរគំរូធៀប" : "Browse Templates"}
                </Link>
              </div>
            </section>

            <section className="rounded-3xl border border-[#e9e1d5] bg-[#fdfaf4] p-5 shadow-sm sm:p-6">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#865b20]">
                {isKhmer ? "ផ្នែកបន្ថែមលើធៀបអញ្ជើញ" : "INVITATION MODULES"}
              </p>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {(
                  [
                    ["countdown", isKhmer ? "រាប់ថយក្រោយថ្ងៃពិធី" : "Countdown timer"],
                    ["gallery", isKhmer ? "វិចិត្រសាលរូបភាព" : "Photo gallery"],
                    ["map", isKhmer ? "ផែនទី Google Maps" : "Map location"],
                    ["schedule", isKhmer ? "កាលវិភាគកម្មវិធី" : "Event schedule"],
                    ["calendar", isKhmer ? "បន្ថែមទៅ Google Calendar" : "Google Calendar"],
                  ] as const
                ).map(([key, label]) => (
                  <label
                    key={key}
                    className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#e9e1d5] bg-white px-4 py-3 text-sm"
                  >
                    <span className="font-medium text-[#231d18]">{label}</span>
                    <input
                      type="checkbox"
                      checked={modules[key]}
                      onChange={(e) =>
                        setModules((prev) => ({ ...prev, [key]: e.target.checked }))
                      }
                      className="h-4 w-4 accent-[#0b4c4b]"
                    />
                  </label>
                ))}
              </div>
            </section>
          </div>
        </div>
      ) : null}

      {/* TAB 4: GUESTS */}
      {activeTab === "guests" ? (
        <section className="rounded-3xl border border-[#e9e1d5] bg-[#fdfaf4] p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#865b20]">
                {isKhmer ? "បញ្ជីភ្ញៀវ" : "GUEST LIST"}
              </p>
              <h2 className="mt-1 font-[var(--font-display)] text-xl font-bold text-[#231d18]">
                {totalGuests} {isKhmer ? "ភ្ញៀវ" : "guests"} · {maxAttendees}{" "}
                {isKhmer ? "កៅអីសរុប" : "total seats"}
              </h2>
            </div>
            <Link
              href={localizePath(locale, `/guests?invitationId=${encodeURIComponent(activeInvitation.id)}`)}
              className="inline-flex items-center gap-2 rounded-full bg-[#721f24] px-5 py-2.5 text-xs font-bold uppercase tracking-wide text-white transition hover:bg-[#5c181c]"
            >
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              {isKhmer ? "គ្រប់គ្រងភ្ញៀវ និងនាំចូល CSV" : "Manage Guests & Import CSV"}
            </Link>
          </div>

          {guestData && guestData.guests.length > 0 ? (
            <div className="mt-5 overflow-x-auto rounded-2xl border border-[#e9e1d5] bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#e9e1d5] bg-[#fbfaf7] text-xs uppercase text-[#746a61]">
                  <tr>
                    <th className="px-4 py-3">{isKhmer ? "ឈ្មោះ" : "Name"}</th>
                    <th className="px-4 py-3">{isKhmer ? "ទូរស័ព្ទ / អ៊ីមែល" : "Contact"}</th>
                    <th className="px-4 py-3">{isKhmer ? "ចំនួនកៅអី" : "Seats"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e9e1d5]/60">
                  {guestData.guests.slice(0, 8).map((guest) => (
                    <tr key={guest.id}>
                      <td className="px-4 py-3 font-medium text-[#231d18]">{guest.fullName}</td>
                      <td className="px-4 py-3 text-[#746a61]">
                        {guest.phone || guest.email || "—"}
                      </td>
                      <td className="px-4 py-3 font-semibold text-[#0b4c4b]">
                        {guest.maxAttendees}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-[#e9e1d5] bg-white p-8 text-center">
              <Users className="mx-auto h-8 w-8 text-[#b68638]" aria-hidden="true" />
              <p className="mt-2 text-sm font-semibold text-[#231d18]">
                {isKhmer ? "មិនទាន់មានភ្ញៀវនៅឡើយទេ" : "No guests added yet"}
              </p>
              <p className="mt-1 text-xs text-[#746a61]">
                {isKhmer
                  ? "បន្ថែមភ្ញៀវម្នាក់ៗ ឬនាំចូលពីឯកសារ CSV ។"
                  : "Add individual guests or import a CSV list to send personalized links."}
              </p>
              <Link
                href={localizePath(locale, `/guests?invitationId=${encodeURIComponent(activeInvitation.id)}`)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#0b4c4b] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#083a39]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                {isKhmer ? "បន្ថែមភ្ញៀវ" : "Add guests"}
              </Link>
            </div>
          )}
        </section>
      ) : null}

      {/* TAB 5: SHARE */}
      {activeTab === "share" ? (
        <section className="rounded-3xl border border-[#e9e1d5] bg-[#fdfaf4] p-5 shadow-sm sm:p-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#865b20]">
            {isKhmer ? "ចែករំលែកធៀបអញ្ជើញ" : "SHARE YOUR INVITATION"}
          </p>
          <h2 className="mt-1 font-[var(--font-display)] text-xl font-bold text-[#231d18]">
            {isKhmer ? "តំណភ្ជាប់សាធារណៈរបស់អ្នក" : "Public invitation link"}
          </h2>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              readOnly
              value={publicUrl}
              className="flex-1 rounded-full border border-[#e9e1d5] bg-white px-4 py-2.5 text-sm text-[#231d18]"
            />
            <button
              type="button"
              onClick={copyPublicUrl}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#721f24] px-5 py-2.5 text-xs font-bold uppercase tracking-wide text-white transition hover:bg-[#5c181c]"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              {copiedPublicUrl ? (isKhmer ? "បានចម្លង" : "Copied") : isKhmer ? "ចម្លង" : "Copy"}
            </button>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <a
              href={`https://t.me/share/url?url=${encodeURIComponent(publicUrl)}&text=${encodeURIComponent(displayTitle)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#e9e1d5] bg-white px-4 py-2 text-xs font-semibold text-[#231d18] hover:border-[#b68638]/60"
            >
              Telegram
            </a>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`${displayTitle} ${publicUrl}`)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#e9e1d5] bg-white px-4 py-2 text-xs font-semibold text-[#231d18] hover:border-[#b68638]/60"
            >
              WhatsApp
            </a>
            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(publicUrl)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#e9e1d5] bg-white px-4 py-2 text-xs font-semibold text-[#231d18] hover:border-[#b68638]/60"
            >
              Facebook
            </a>
            <button
              type="button"
              onClick={shareWithWebApi}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#e9e1d5] bg-white px-4 py-2 text-xs font-semibold text-[#231d18] hover:border-[#b68638]/60"
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              {isKhmer ? "កម្មវិធីផ្សេងទៀត" : "More apps"}
            </button>
            <button
              type="button"
              onClick={() => setShareOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#e9e1d5] bg-white px-4 py-2 text-xs font-semibold text-[#231d18] hover:border-[#b68638]/60"
            >
              <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
              QR Code
            </button>
            <Link
              href={localizePath(locale, `/invite/${activeInvitation.slug}`)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0b4c4b] px-4 py-2 text-xs font-semibold text-white hover:bg-[#083a39]"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              {isKhmer ? "បើកទំព័រធៀប" : "Open page"}
            </Link>
          </div>
        </section>
      ) : null}

      {/* TAB 6: RSVP */}
      {activeTab === "rsvp" ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-3xl bg-gradient-to-br from-[#721f24] to-[#4a1216] p-6 text-white shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#f0d18f]">
                {isKhmer ? "ទស្សនិកជន និងការចូលមើល" : "AUDIENCE"}
              </p>
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase">
                LIVE
              </span>
            </div>
            <p className="mt-4 font-[var(--font-display)] text-4xl font-bold">{maxAttendees}</p>
            <p className="mt-1 text-xs text-white/80">
              {isKhmer ? "ចំនួនភ្ញៀវរំពឹងទុកសរុប" : "Confirmed / invited seat capacity"}
            </p>
          </div>

          <div className="rounded-3xl border border-[#e9e1d5] bg-[#fdfaf4] p-6 shadow-sm">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#865b20]">
              {isKhmer ? "របាយការណ៍ឆ្លើយតប RSVP" : "GUEST RESPONSE REPORT"}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-[#e9e1d5] bg-white p-3">
                <p className="text-xs text-[#746a61]">{isKhmer ? "ភ្ញៀវសរុប" : "Total guests"}</p>
                <p className="mt-1 text-xl font-bold text-[#231d18]">{totalGuests}</p>
              </div>
              <div className="rounded-2xl border border-[#e9e1d5] bg-white p-3">
                <p className="text-xs text-[#746a61]">{isKhmer ? "អ្នករួមដំណើរ" : "Plus-ones"}</p>
                <p className="mt-1 text-xl font-bold text-[#0b4c4b]">{totalPlusOnes}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab("guests")}
              className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#721f24] px-5 py-2 text-xs font-bold uppercase tracking-wide text-white hover:bg-[#5c181c]"
            >
              {isKhmer ? "ទៅកាន់បញ្ជីភ្ញៀវ" : "Go to guests"}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}

      {/* Bottom Project Switcher ("YOUR INVITATIONS · All projects") */}
      <section className="rounded-3xl border border-[#e9e1d5] bg-[#fdfaf4] p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#865b20]">
              {isKhmer ? "ធៀបអញ្ជើញរបស់អ្នក" : "YOUR INVITATIONS"}
            </p>
            <h2 className="font-[var(--font-display)] text-lg font-bold text-[#231d18]">
              {isKhmer ? "គម្រោងទាំងអស់" : "All projects"}
            </h2>
          </div>
          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#746a61]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={projectSearch}
              onChange={(e) => setProjectSearch(e.target.value)}
              placeholder={isKhmer ? "ស្វែងរកធៀប..." : "Search projects..."}
              className="w-full rounded-full border border-[#e9e1d5] bg-white py-2 pl-9 pr-4 text-xs text-[#231d18] outline-none focus:border-[#721f24]"
            />
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {filteredProjects.map((item) => {
            const isCurrent = item.id === activeInvitation.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectProject(item.id)}
                className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition ${
                  isCurrent
                    ? "border-[#0b4c4b] bg-white ring-2 ring-[#0b4c4b]/15"
                    : "border-[#e9e1d5] bg-white hover:border-[#b68638]/60"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        item.status === "published"
                          ? "bg-[#0b4c4b]/10 text-[#0b4c4b]"
                          : "bg-[#f0d18f]/45 text-[#865b20]"
                      }`}
                    >
                      {item.status === "published"
                        ? isKhmer
                          ? "កំពុងផ្សាយ"
                          : "Active"
                        : isKhmer
                          ? "ព្រាង"
                          : "Draft"}
                    </span>
                    {isCurrent ? (
                      <span className="text-[10px] font-bold uppercase text-[#0b4c4b]">
                        {isKhmer ? "កំពុងកែ" : "Editing"}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-2 line-clamp-1 font-[var(--font-display)] text-sm font-bold text-[#231d18]">
                    {isKhmer ? item.titleKm : item.titleEn}
                  </p>
                </div>
                <p className="mt-2 text-[11px] text-[#746a61]">
                  {formatInvitationDate(item.eventDate, locale)}
                </p>
              </button>
            );
          })}

          <Link
            href={localizePath(locale, "/invitations/create")}
            className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#b68638]/60 bg-white/70 p-4 text-center text-xs font-semibold text-[#865b20] transition hover:bg-[#f0d18f]/20"
          >
            <Plus className="mb-1 h-5 w-5" aria-hidden="true" />
            <span>{isKhmer ? "បង្កើតធៀបអញ្ជើញថ្មី" : "Create new invitation"}</span>
          </Link>
        </div>
      </section>

      {shareOpen ? (
        <InvitationShareModal
          open
          slug={activeInvitation.slug}
          titleEn={activeInvitation.titleEn}
          titleKm={activeInvitation.titleKm}
          defaultLocale={locale}
          onClose={() => setShareOpen(false)}
        />
      ) : null}
    </div>
  );
}
