"use client";

import Link from "next/link";
import { InvitationUploads } from "./InvitationUploads";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  ArrowRight,
  Calendar,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  LayoutGrid,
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
import { ApiError, apiFetch } from "@/lib/api-client";
import type { InvitationFile } from "@/lib/invitation-files";
import { addInvitation } from "@/lib/cart";
import { getInvitationGuests, type InvitationGuestListResponse } from "@/lib/guests";
import { getHostRsvpReport, type HostRsvpReport } from "@/lib/rsvp";
import {
  readInvitation,
  type FormErrors,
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
} from "./InvitationStudioPreview";

import { focusInvitationError, InvitationEventForm } from "./InvitationEventForm";
import { getMessages } from "@/i18n/messages";
import { HostCreateInvitationView } from "./HostCreateInvitationView";
import { artwork, builtInFor } from "@/lib/templates/builtins";
import { TemplatePreview } from "../templates/TemplatePreview";
import { HostRsvpPanel } from "./HostRsvpPanel";
import styles from "./InvitationStudio.module.css";
import detailsStyles from "./InvitationDetails.module.css";

type StudioTab = "overview" | "details" | "design" | "files" | "guests" | "share" | "rsvp";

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
  const params = useSearchParams();
  if (params.get("new") === "1") {
    const template = params.get("template") || "";
    return <HostCreateInvitationView key={template} initialTemplateId={template} returnId={params.get("id")} />;
  }
  return <SavedInvitations />;
}

function SavedInvitations() {
  const { locale, user } = useHostSession();
  const isKhmer = locale === "km";
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedId = searchParams.get("id") || searchParams.get("created") || "";
  const requestedTab = searchParams.get("tab") as StudioTab | null;

  const [invitations, setInvitations] = useState<HostInvitationItem[]>(user.role === "host" ? [] : DEMO_INVITATIONS);
  const [loadFailed, setLoadFailed] = useState(false);
  const [activeTab, setActiveTab] = useState<StudioTab>(
    requestedTab && ["overview", "details", "design", "files", "guests", "share", "rsvp"].includes(requestedTab)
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
  const [invitationFiles, setInvitationFiles] = useState<InvitationFile[] | null>(null);
  const [rsvpData, setRsvpData] = useState<HostRsvpReport | null>(null);
  const [rsvpError, setRsvpError] = useState("");
  const [rsvpRefreshNonce, setRsvpRefreshNonce] = useState(0);

  const [editErrors, setEditErrors] = useState<FormErrors>({});
  const [unsaved, setUnsaved] = useState<InvitationDraft>();
  const [savingDetails, setSavingDetails] = useState(false);
  const [autoSaveId, setAutoSaveId] = useState<string>();
  const editForm = useRef<HTMLFormElement>(null);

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
          setLoadFailed(true);
          setLoading(false);
        }
      });
    return () => controller.abort();
  }, [user.role]);

  const activeInvitation = useMemo(() => {
    if (!invitations.length) return null;
    const byQuery = requestedId ? invitations.find((item) => item.id === requestedId) : undefined;
    return byQuery ?? invitations[0];
  }, [invitations, requestedId]);

  useEffect(() => {
    if (user.role !== "host" || !activeInvitation?.draft) return;
    const controller = new AbortController();
    Promise.allSettled([
      getInvitationGuests(activeInvitation.id, { signal: controller.signal }),
      getHostRsvpReport(activeInvitation.id, controller.signal),
      apiFetch<InvitationFile[]>(
        `/host/invitations/${encodeURIComponent(activeInvitation.id)}/files`,
        { cache: "no-store", signal: controller.signal }
      ),
    ]).then(([guestResult, rsvpResult, filesResult]) => {
      if (controller.signal.aborted) return;
      if (guestResult.status === "fulfilled") {
        setGuestData(guestResult.value);
      } else {
        setGuestData(null);
      }
      if (filesResult.status === "fulfilled") {
        setInvitationFiles(filesResult.value);
      } else {
        setInvitationFiles(null);
      }
      if (rsvpResult.status === "fulfilled") {
        setRsvpData(rsvpResult.value);
        setRsvpError("");
      } else {
        setRsvpData(null);
        setRsvpError(
          isKhmer
            ? "មិនអាចទាញយកទិន្នន័យ RSVP បានទេ។"
            : "Could not load RSVP report for this invitation."
        );
      }
    });
    return () => controller.abort();
  }, [activeInvitation?.draft, activeInvitation?.id, isKhmer, rsvpRefreshNonce, user.role]);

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

  const autoSave = !!autoSaveId && autoSaveId === activeInvitation?.id && activeInvitation.status === "draft";
  useEffect(() => {
    if (!autoSave || !unsaved || activeTab !== "details" || savingDetails || unsaved.id !== autoSaveId) return;
    const timer = setTimeout(() => {
      const form = editForm.current;
      if (form && !Object.keys(readInvitation(new FormData(form)).errors).length) form.requestSubmit();
    }, 1500);
    return () => clearTimeout(timer);
  }, [autoSave, autoSaveId, activeTab, unsaved, savingDetails]);

  function trackDetails(form: HTMLFormElement) {
    const draft = activeInvitation?.draft;
    if (!draft) return;
    const { data, errors } = readInvitation(new FormData(form));
    setUnsaved({ ...draft, ...data });
    setEditErrors(previous => Object.keys(previous).length ? errors : previous);
    setFeedback(null);
  }

  function canLeave() {
    return !savingDetails && (!unsaved || window.confirm(getMessages(locale).invitation.discard));
  }

  function selectProject(id: string) {
    if (id === activeInvitation?.id || !canLeave()) return;
    window.scrollTo({ top: 0 });
    setEditErrors({});
    setUnsaved(undefined);
    setAutoSaveId(undefined);
    setActiveTab("overview");
    setGuestData(null);
    setInvitationFiles(null);
    setRsvpData(null);
    setRsvpError("");
    setFeedback(null);
    router.replace(localizePath(locale, `/invitations?id=${encodeURIComponent(id)}`), {
      scroll: true,
    });
  }

  async function handleSaveDetails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (savingDetails || !activeInvitation?.draft) return;
    const form = event.currentTarget;
    const { data, errors } = readInvitation(new FormData(form));
    setEditErrors(errors);
    if (Object.keys(errors).length) {
      setActiveTab("details");
      requestAnimationFrame(() => focusInvitationError(form));
      return;
    }
    setSavingDetails(true);
    setFeedback(null);
    try {
      const updated = await updateInvitationDraft(activeInvitation.id, {
        title: data.title,
        event: data.event,
        appearance: data.appearance,
      });
      // A slow save must not clear edits made while the request was in flight.
      setUnsaved(current => current === unsaved ? undefined : current);
      setInvitations((prev) =>
        prev.map((item) => (item.id === updated.id ? draftToItem({ ...item.draft, ...updated }) : item))
      );
      if (!autoSave || activeTab !== "details") setFeedback({
        tone: "ok",
        text: activeTab === "design" ? (isKhmer ? "បានរក្សាទុកការរចនា។" : "Design saved.")
          : isKhmer ? "បានរក្សាទុកព័ត៌មានពិធីដោយជោគជ័យ។" : "Event details saved.",
      });
    } catch (error) {
      setAutoSaveId(undefined);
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
    if (unsaved) {
      setFeedback({ tone: "err", text: isKhmer ? "សូមរក្សាទុកការកែប្រែជាមុន។" : "Save your edits before changing publication status." });
      setActiveTab("details");
      return;
    }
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

    setBusyId(item.id);
    try {
      if (item.status === "draft" && !item.draft.premium) {
        await addInvitation(item.id);
        router.push(localizePath(locale, "/orders"));
        return;
      }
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
        router.push(localizePath(locale, "/orders"));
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
    if (!activeInvitation || activeInvitation.status !== "published") return "";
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
          title: displayCategory,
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

  if (loadFailed) {
    return (
      <p role="alert">
        {isKhmer ? "មិនអាចផ្ទុកធៀបបានទេ។" : "Could not load invitations."}{" "}
        <button className="underline" onClick={() => window.location.reload()}>{isKhmer ? "ព្យាយាមម្តងទៀត" : "Try again"}</button>
      </p>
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
          href={localizePath(locale, "/invitations?new=1")}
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
  const totalFiles = invitationFiles?.length ?? 0;
  const maxAttendees = guestData?.summary.maxAttendees ?? activeInvitation.rsvpAttending;
  const totalPlusOnes = guestData?.summary.totalPlusOnes ?? 0;
  const groupCount = guestData?.summary.groupCount ?? 0;

  const hasDetails = Boolean(
    activeInvitation.titleEn.trim() && activeInvitation.eventDate && (activeInvitation.draft?.event.venueName.trim() || activeInvitation.venueEn.trim())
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
      title: isPublished ? (isKhmer ? "ចែករំលែកធៀប" : "Share invitation") : (isKhmer ? "ផ្សាយធៀបអញ្ជើញ" : "Publish invitation"),
      done: isPublished,
      action: () => isPublished ? setActiveTab("share") : handleTogglePublish(activeInvitation),
    },
  ];
  const completedSteps = checklist.filter((step) => step.done).length;
  const setupPercent = Math.round((completedSteps / checklist.length) * 100);
  const nextStep = checklist.find(step => !step.done) ?? checklist[checklist.length - 1];
  const newHref = localizePath(locale, "/invitations?new=1&id=" + encodeURIComponent(activeInvitation.id));
  const draft = activeInvitation.draft;
  const design = draft && builtInFor({ id: draft.templateId, designRevision: draft.designRevision });

  const tabs: { id: StudioTab; label: string; count?: number }[] = [
    { id: "overview", label: isKhmer ? "ទិដ្ឋភាពទូទៅ" : "Overview" },
    { id: "details", label: isKhmer ? "ព័ត៌មានពិធី" : "Details" },
    { id: "design", label: isKhmer ? "ការរចនា" : "Design" },
    ...(draft ? [{ id: "files" as const, label: isKhmer ? "ឯកសារ" : "Files", count: totalFiles }] : []),
    { id: "guests", label: isKhmer ? "ភ្ញៀវ" : "Guests", count: totalGuests },
    { id: "share", label: isKhmer ? "ចែករំលែក" : "Share" },
    { id: "rsvp", label: "RSVP", count: rsvpData?.totals.attendingSeats ?? maxAttendees },
  ];

  const editing = unsaved && unsaved.id === draft?.id ? unsaved : draft;
  const previewHref = activeInvitation.draft
    ? isPublished
      ? localizePath(locale, `/invite/${activeInvitation.slug}`)
      : localizePath(locale, `/editor/${activeInvitation.id}`)
    : localizePath(locale, `/invite/${activeInvitation.slug}`);

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex min-w-0 flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#865b20]">
            <Sparkles size={16} aria-hidden />
            {isKhmer ? "ស្ទូឌីយោធៀបអញ្ជើញ" : "Invitation studio"}
          </span>
          <div className="relative">
            <select aria-label={isKhmer ? "ជ្រើសរើសធៀបដែលបានរក្សាទុក" : "Choose a saved invitation"}
              className="min-h-11 max-w-full cursor-pointer appearance-none rounded-xl border border-[#e2d3b7] bg-white py-2 pr-10 pl-3.5 text-sm font-semibold sm:max-w-64"
              value={activeInvitation.id} onChange={event => selectProject(event.target.value)}>
              {invitations.map(item => <option key={item.id} value={item.id}>{isKhmer ? item.titleKm : item.titleEn}</option>)}
            </select>
            <ChevronDown
              size={16}
              aria-hidden
              className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#746a61]"
            />
          </div>
        </label>
        <Link href={newHref} onNavigate={event => { if (!canLeave()) event.preventDefault(); }} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#721f24] px-5 text-sm font-semibold text-white hover:bg-[#56181d]">
          <Plus size={16} aria-hidden />{isKhmer ? "បង្កើតធៀបថ្មី" : "New invitation"}
        </Link>
      </div>
      <section className={styles.banner}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-[var(--font-display)] wrap-anywhere text-xl font-bold tracking-tight text-[#231d18] sm:text-2xl">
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
            {editing && design && (!isPublished || unsaved) ? (
              <TemplatePreview locale={locale} details={editing}
                template={{ ...design, designRevision: design.revision, ceremony: design.heading, previewImage: artwork(design) }}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#e9e1d5] bg-white px-4 text-sm font-semibold hover:border-[#b68638]">
                <Eye size={16} aria-hidden />{isKhmer ? "មើលជាមុន" : "Preview"}
              </TemplatePreview>
            ) : (
              <Link href={previewHref} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#e9e1d5] bg-white px-4 text-sm font-semibold">
                <Eye size={16} aria-hidden />{isKhmer ? "មើលជាមុន" : "Preview"}
              </Link>
            )}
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

      {feedback && !(feedback.tone === "ok" && unsaved && activeTab === "details") ? (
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

      <nav aria-label={isKhmer ? "ផ្ទាំងគ្រប់គ្រងធៀបអញ្ជើញ" : "Invitation studio tabs"} className={styles.tabs}>
        {tabs.map((tab, index) => {
          const done =
            checklist.find((step) => step.id === tab.id)?.done ||
            (tab.id === "files" && totalFiles > 0) ||
            (tab.id === "share" && isPublished);
          return (
            <button key={tab.id} type="button" aria-current={activeTab === tab.id ? "page" : undefined}
              onClick={() => setActiveTab(tab.id)}>
              <span aria-hidden data-done={done}>
                {index === 0 ? <LayoutGrid size={14} /> : done ? <Check size={15} /> : index}
              </span>
              {tab.label}{tab.count ? ` (${tab.count})` : ""}
            </button>
          );
        })}
      </nav>

      {draft && activeTab === "files" && (
        <InvitationUploads
          key={"files-" + draft.id}
          id={draft.id}
          locale={locale}
          published={isPublished}
          initialFiles={invitationFiles}
          onFilesChange={setInvitationFiles}
        />
      )}

      {/* TAB 1: OVERVIEW */}
      {activeTab === "overview" ? (
        <div className="space-y-5">
          <div className={styles.workspace}>
            <div className={`${styles.phone} space-y-4`}>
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
                  onClick={() => isPublished ? setActiveTab("share") : handleTogglePublish(activeInvitation)}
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

            <div className="min-w-0 space-y-4">
              <section className="rounded-2xl border border-[#e2d3b7] bg-gradient-to-r from-[#fff9eb] to-[#fffdfa] p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#721f24] text-[#f0d18f]">
                      {nextStep.id === "guests" ? <Users size={23} aria-hidden /> : <Sparkles size={22} aria-hidden />}
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-[#865b20]">{isKhmer ? "ជំហានបន្ទាប់" : "Next step"}</p>
                      <h2 className="mt-1 text-lg font-bold">{nextStep.title}</h2>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" disabled={!!busyId} onClick={nextStep.action}
                      className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#721f24] px-4 text-sm font-semibold text-white">
                      {nextStep.id === "publish" ? nextStep.title : isKhmer ? "បន្ត" : "Continue"}
                      <ArrowRight size={16} aria-hidden />
                    </button>
                    {isPublished && (
                      <button type="button" onClick={copyPublicUrl}
                        className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#e2d3b7] bg-white px-3 text-sm font-semibold">
                        <Copy size={15} aria-hidden />
                        {copiedPublicUrl ? (isKhmer ? "បានចម្លង" : "Copied") : (isKhmer ? "ចម្លងតំណ" : "Copy link")}
                      </button>
                    )}
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-2">
                  {checklist.map(step => <span key={step.id} aria-hidden className={`h-2 flex-1 rounded-full ${step.done ? "bg-[#31815c]" : "bg-[#eee1c8]"}`} />)}
                  <span className="text-xs font-semibold text-[#765e35]">
                    {isKhmer ? `រួចរាល់ ${completedSteps}/${checklist.length}` : `${completedSteps} of ${checklist.length} done`}
                  </span>
                </div>
              </section>
              <div className="grid divide-y divide-[#eee5d6] rounded-2xl border border-[#e9e1d5] bg-white shadow-sm sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                {[
                  { label: isKhmer ? "ព័ត៌មានពិធី" : "Event", steps: [checklist[0]], caption: formatInvitationDate(activeInvitation.eventDate, locale) },
                  { label: isKhmer ? "ការរចនា" : "Design", steps: [checklist[1]], caption: design?.name[locale] ?? displayCategory },
                  { label: isKhmer ? "ផ្ញើធៀប" : "Send", steps: checklist.slice(2), caption: isKhmer ? `ភ្ញៀវ ${totalGuests}` : `${totalGuests} guests` },
                ].map(({ label, steps, caption }, index) => (
                  <section key={label} className="min-w-0 p-4">
                    <h3 className="flex items-center gap-2 font-bold">
                      <span className={`grid size-7 place-items-center rounded-lg text-xs text-white ${steps.every(step => step.done) ? "bg-[#23714e]" : "bg-[#721f24]"}`}>
                        {index + 1}
                      </span>{label}
                    </h3>
                    <p className="mt-2 truncate text-xs text-[#746a61]">{caption}</p>
                    {steps.map(step => (
                      <button key={step.id} type="button" disabled={!!busyId} onClick={step.action}
                        className="mt-1 flex min-h-11 w-full items-center gap-2 rounded-lg text-left text-sm hover:bg-[#fff8eb]">
                        {step.done && <Check size={16} className="shrink-0 text-[#23714e]" aria-hidden />}
                        {step.title}<ArrowRight size={14} className="ml-auto shrink-0" aria-hidden />
                      </button>
                    ))}
                  </section>
                ))}
              </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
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

      {draft && (
        <form ref={editForm} key={draft.id} hidden={activeTab !== "details" && activeTab !== "design"} noValidate
          onSubmit={handleSaveDetails}
          onChange={event => trackDetails(event.currentTarget)}>
          <fieldset disabled={savingDetails && !autoSave} className="min-w-0">
            <input type="hidden" name="templateId" value={draft.templateId} />
            <div className={activeTab === "details" ? styles.workspace : undefined}>
              <div className={activeTab === "details" || design ? "min-w-0" : "min-w-0 space-y-4 rounded-2xl border border-[#e9e1d5] bg-white p-4 sm:p-5"}>
                {activeTab === "design" && !design && (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-lg font-bold">{draft.templateId}</h2>
                    <Link href={localizePath(locale, `/editor/${draft.id}`)}
                      onNavigate={event => { if (!canLeave()) event.preventDefault(); }}
                      className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#721f24] px-4 text-sm font-semibold text-white">
                      <Palette size={16} aria-hidden />{isKhmer ? "បើកកម្មវិធីរចនា" : "Open Design Editor"}
                    </Link>
                  </div>
                )}
                <InvitationEventForm locale={locale} errors={editErrors} design={design} defaultValues={draft}
                  panel={activeTab === "design" ? "design" : "details"}
                  onProgrammeChange={trackDetails}
                  saveStatus={<div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                    <span role="status" className="rounded-full border border-[#dfd4bc] bg-white px-3 py-2 text-[#695333]">
                      {savingDetails ? getMessages(locale).invitation.saving
                        : unsaved ? (isKhmer ? "មិនទាន់រក្សាទុក" : "Unsaved changes")
                        : (isKhmer ? "បានរក្សាទុក" : "Saved")}
                    </span>
                    {draft.status === "draft" && (
                      <button type="button" role="switch" aria-checked={autoSave}
                        onClick={() => setAutoSaveId(autoSave ? undefined : draft.id)}
                        className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#ded1be] bg-white px-3 aria-checked:border-[#a8cdb4] aria-checked:bg-[#edf8ef] aria-checked:text-[#206446]">
                        <span aria-hidden className={`flex w-7 rounded-full p-0.5 ${autoSave ? "justify-end bg-[#216c48]" : "bg-[#8b807b]"}`}>
                          <span className="size-3 rounded-full bg-white" />
                        </span>
                        {isKhmer ? "រក្សាទុកស្វ័យប្រវត្តិ" : "Autosave draft"}
                      </button>
                    )}
                  </div>}
                  detailsActions={
                    <button type="submit" disabled={!unsaved || savingDetails}>
                      {savingDetails ? getMessages(locale).invitation.saving : (isKhmer ? "រក្សាទុក" : "Save changes")}
                    </button>
                  }
                  finishAction={design && <button type="button" className={detailsStyles.primary} onClick={() => setActiveTab("design")}>
                    {isKhmer ? "បន្ទាប់ · រចនាប័ទ្ម" : "Next · Design"}<ArrowRight size={16} />
                  </button>}
                  onDesignChange={appearance => {
                    setUnsaved(previous => ({ ...(previous ?? draft), appearance }));
                    setFeedback(null);
                  }}
                  designActions={<>
                    <Link href={localizePath(locale, `/editor/${draft.id}`)}
                      onNavigate={event => { if (!canLeave()) event.preventDefault(); }}
                      className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-[#721f24] hover:underline">
                      <Palette size={16} aria-hidden />{isKhmer ? "កម្មវិធីរចនា" : "Advanced editor"}
                    </Link>
                    <button type="submit" disabled={!unsaved || savingDetails}
                      className="min-h-11 rounded-full bg-[#721f24] px-5 text-sm font-semibold text-white disabled:opacity-60">
                      {savingDetails ? getMessages(locale).invitation.saving : (isKhmer ? "រក្សាទុកការកែប្រែ" : "Save changes")}
                    </button>
                  </>} />
                {activeTab === "design" && (
                  <Link href={localizePath(locale, "/templates")} className="inline-block py-3 text-sm font-semibold underline"
                    onNavigate={event => { if (!canLeave()) event.preventDefault(); }}>
                    {isKhmer ? "មើលគំរូ" : "Browse templates"}
                  </Link>
                )}
              </div>
              {activeTab === "details" && (
                <aside className={styles.phone}>
                  <InvitationStudioPhonePreview showDetails draft={editing} locale={locale} title={displayTitle}
                    category={displayCategory} eventDate={editing?.event.eventDate} venueName={editing?.event.venueName}
                    startTime={editing?.event.startTime} onOpenDesign={() => setActiveTab("design")} />
                </aside>
              )}
            </div>
          </fieldset>
        </form>
      )}
      {!draft && (activeTab === "details" || activeTab === "design") && (
        <Link href={newHref} className="font-semibold underline">{getMessages(locale).invitation.create}</Link>
      )}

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
      {activeTab === "share" && !isPublished ? (
        <p role="status" className="rounded-2xl border border-[#e9e1d5] bg-white p-5">
          {isKhmer ? "សូមផ្សាយធៀបដើម្បីទទួលបានតំណចែករំលែក និងកូដ QR។" : "Publish this invitation to get a shareable link and QR code."}
        </p>
      ) : activeTab === "share" ? (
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
              href={`https://t.me/share/url?url=${encodeURIComponent(publicUrl)}&text=${encodeURIComponent(displayCategory)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#e9e1d5] bg-white px-4 py-2 text-xs font-semibold text-[#231d18] hover:border-[#b68638]/60"
            >
              Telegram
            </a>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`${displayCategory} ${publicUrl}`)}`}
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
        <HostRsvpPanel
          locale={locale}
          report={rsvpData}
          loading={Boolean(activeInvitation.draft && !rsvpData && !rsvpError)}
          error={rsvpError}
          onRefresh={() => setRsvpRefreshNonce((prev) => prev + 1)}
          onGoToGuests={() => setActiveTab("guests")}
          onOpenShare={() => setActiveTab("share")}
        />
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
            href={newHref}
            onNavigate={event => { if (!canLeave()) event.preventDefault(); }}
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
          titleEn={activeInvitation.categoryEn}
          titleKm={activeInvitation.categoryKm}
          defaultLocale={locale}
          onClose={() => setShareOpen(false)}
        />
      ) : null}
    </div>
  );
}
