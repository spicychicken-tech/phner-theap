"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  Calendar,
  Edit3,
  Eye,
  EyeOff,
  MailOpen,
  MapPin,
  QrCode,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import { InvitationShareModal } from "@/components/features/invitation/InvitationShareModal";
import { localizePath } from "@/i18n/config";
import { ApiError } from "@/lib/api-client";
import { addInvitation } from "@/lib/cart";
import {
  formatInvitationAddress,
  formatInvitationDate,
  formatInvitationTime,
} from "@/lib/invitation-form";
import {
  getInvitationDrafts,
  publishInvitation,
  unpublishInvitation,
  type InvitationDraft,
} from "@/lib/invitations";
import { CreateInvitationLink } from "./CreateInvitationLink";
import { InvitationEditModal } from "./InvitationEditModal";
import { useHostSession } from "./host-session-context";

type InvitationStatusTab = "all" | "upcoming" | "drafts" | "past" | "trash";

interface HostInvitationItem {
  draft?: InvitationDraft;
  id: string;
  slug: string;
  titleEn: string;
  titleKm: string;
  categoryEn: string;
  categoryKm: string;
  eventDate: string; // YYYY-MM-DD
  venueEn: string;
  venueKm: string;
  status: "published" | "draft";
  isDeleted: boolean;
  rsvpAttending: number;
  rsvpPending: number;
}

const INITIAL_INVITATIONS: HostInvitationItem[] = [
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
    isDeleted: false,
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
    isDeleted: false,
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
    isDeleted: false,
    rsvpAttending: 0,
    rsvpPending: 0,
  },
  {
    id: "inv-4",
    slug: "vannak-graduation-2026",
    titleEn: "Vannak University Graduation Celebration",
    titleKm: "ពិធីអបអរសាទរទទួលសញ្ញាបត្រ វណ្ណៈ",
    categoryEn: "Graduation",
    categoryKm: "បញ្ចប់ការសិក្សា",
    eventDate: "2026-10-12",
    venueEn: "Chroy Changvar Convention Center",
    venueKm: "មជ្ឈមណ្ឌលសន្និបាតជ្រោយចង្វារ",
    status: "published",
    isDeleted: false,
    rsvpAttending: 84,
    rsvpPending: 0,
  },
  {
    id: "inv-5",
    slug: "engagement-draft-sample",
    titleEn: "Bopha & Rithy Engagement Draft",
    titleKm: "សេចក្តីព្រាងពិធីភ្ជាប់ពាក្យ បុប្ផា និង រិទ្ធី",
    categoryEn: "Engagement",
    categoryKm: "ភ្ជាប់ពាក្យ",
    eventDate: "2027-04-02",
    venueEn: "Sofitel Phnom Penh Phokeethra",
    venueKm: "សណ្ឋាគារ Sofitel ភ្នំពេញ",
    status: "draft",
    isDeleted: true,
    rsvpAttending: 0,
    rsvpPending: 0,
  },
];

function isValidStatusTab(value: string | null): value is InvitationStatusTab {
  return (
    value === "all" ||
    value === "upcoming" ||
    value === "drafts" ||
    value === "past" ||
    value === "trash"
  );
}

function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function isPastDate(eventDate: string, todayIso: string): boolean {
  return eventDate < todayIso;
}

function matchesTab(
  item: HostInvitationItem,
  tab: InvitationStatusTab,
  todayIso: string
): boolean {
  if (tab === "trash") return item.isDeleted;
  if (item.isDeleted) return false;
  if (tab === "all") return true;
  if (tab === "drafts") return item.status === "draft";
  if (tab === "upcoming") {
    return item.status === "published" && !isPastDate(item.eventDate, todayIso);
  }
  return item.status === "published" && isPastDate(item.eventDate, todayIso);
}

function draftRow(draft: InvitationDraft): HostInvitationItem {
  return {
    draft,
    id: draft.id,
    slug: draft.slug ?? "",
    titleEn: draft.title,
    titleKm: draft.title,
    categoryEn: draft.event.eventName,
    categoryKm: draft.event.eventName,
    eventDate: draft.event.eventDate,
    venueEn: draft.event.venueName,
    venueKm: draft.event.venueName,
    status: draft.status,
    isDeleted: false,
    rsvpAttending: 0,
    rsvpPending: 0,
  };
}

export function HostInvitationsView() {
  const { user } = useHostSession();
  const searchParams = useSearchParams();
  const created = searchParams.get("created");
  const published = searchParams.get("published");
  return (
    <InvitationList
      key={`${user.id}:${created ?? ""}:${published ?? ""}`}
      created={created}
      published={published}
    />
  );
}

function InvitationList({
  created,
  published,
}: {
  created: string | null;
  published: string | null;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale, user } = useHostSession();
  const isKhmer = locale === "km";

  const statusParam = searchParams.get("status");
  const activeTab: InvitationStatusTab = isValidStatusTab(statusParam)
    ? statusParam
    : "all";

  const [samples, setSamples] = useState<HostInvitationItem[]>(INITIAL_INVITATIONS);
  const [drafts, setDrafts] = useState<InvitationDraft[]>([]);
  const [loadFailed, setLoadFailed] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editingDraft, setEditingDraft] = useState<InvitationDraft | null>(null);
  const [actionNotice, setActionNotice] = useState("");
  const [actionError, setActionError] = useState("");
  useEffect(() => {
    if (user.role !== "host") return;
    const controller = new AbortController();
    getInvitationDrafts(controller.signal)
      .then((items) => {
        if (!controller.signal.aborted) {
          setDrafts(items);
          setLoadFailed(false);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setLoadFailed(true);
      });
    return () => controller.abort();
  }, [user.role]);
  const invitations = useMemo(() => [...drafts.map(draftRow), ...samples], [drafts, samples]);
  const [searchQuery, setSearchQuery] = useState("");
  const [shareTarget, setShareTarget] = useState<HostInvitationItem | null>(null);

  const todayIso = useMemo(() => getTodayIsoDate(), []);

  const counts = useMemo(() => {
    return {
      all: invitations.filter((i) => matchesTab(i, "all", todayIso)).length,
      upcoming: invitations.filter((i) => matchesTab(i, "upcoming", todayIso))
        .length,
      drafts: invitations.filter((i) => matchesTab(i, "drafts", todayIso)).length,
      past: invitations.filter((i) => matchesTab(i, "past", todayIso)).length,
      trash: invitations.filter((i) => matchesTab(i, "trash", todayIso)).length,
    };
  }, [invitations, todayIso]);

  const visibleInvitations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return invitations.filter((item) => {
      if (!matchesTab(item, activeTab, todayIso)) return false;
      if (!q) return true;
      return (
        item.titleEn.toLowerCase().includes(q) ||
        item.titleKm.toLowerCase().includes(q) ||
        item.venueEn.toLowerCase().includes(q) ||
        item.venueKm.toLowerCase().includes(q) ||
        item.categoryEn.toLowerCase().includes(q)
      );
    });
  }, [invitations, activeTab, searchQuery, todayIso]);

  function selectTab(tab: InvitationStatusTab) {
    router.replace(`${localizePath(locale, "/invitations")}?status=${tab}`, {
      scroll: false,
    });
  }

  async function handleToggleSavedPublish(draft: InvitationDraft) {
    if (busyId) return;
    const isCurrentlyPublished = draft.status === "published";
    if (!isCurrentlyPublished && !draft.premium) {
      setActionError(
        isKhmer
          ? "សូមបង់ប្រាក់សម្រាប់ធៀបនេះ មុនពេលផ្សាយ។"
          : "Pay for this invitation before publishing it."
      );
      return;
    }
    setBusyId(draft.id);
    setActionError("");
    setActionNotice("");
    try {
      const updated = isCurrentlyPublished
        ? await unpublishInvitation(draft.id)
        : await publishInvitation(draft.id);
      setDrafts((prev) =>
        prev.map((item) =>
          item.id === draft.id ? { ...item, ...updated } : item
        )
      );
      setActionNotice(
        updated.status === "published"
          ? isKhmer
            ? "បានផ្សាយធៀបអញ្ជើញរួចរាល់។"
            : "Invitation published."
          : isKhmer
            ? "បានឈប់ផ្សាយ និងរក្សាទុកជាសេចក្តីព្រាងវិញ។"
            : "Invitation unpublished and moved back to drafts."
      );
    } catch {
      setActionError(
        isCurrentlyPublished
          ? isKhmer
            ? "មិនអាចឈប់ផ្សាយធៀបបានទេ។ សូមសាកម្ដងទៀត។"
            : "Could not unpublish this invitation. Please try again."
          : isKhmer
            ? "មិនអាចផ្សាយធៀបបានទេ។ សូមសាកម្ដងទៀត។"
            : "Could not publish this invitation. Please try again."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleCheckoutSavedInvitation(draft: InvitationDraft) {
    if (busyId) return;
    setBusyId(draft.id);
    setActionError("");
    setActionNotice("");
    try {
      await addInvitation(draft.id);
      router.push(localizePath(locale, "/orders"));
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        router.push(localizePath(locale, "/orders"));
      } else {
        setActionError(
          error instanceof ApiError && error.status === 401
            ? isKhmer
              ? "សូមចូលគណនីម្ដងទៀត ដើម្បីបន្តការទូទាត់។"
              : "Please sign in again to continue to checkout."
            : isKhmer
              ? "មិនអាចចាប់ផ្តើមការទូទាត់បានទេ។ សូមសាកពីការបញ្ជាទិញ។"
              : "Could not start checkout. Try again from Orders."
        );
      }
    } finally {
      setBusyId(null);
    }
  }

  function handleSavedFromModal(updated: InvitationDraft, publishedNow: boolean) {
    setDrafts((prev) =>
      prev.map((item) =>
        item.id === updated.id ? { ...updated, premium: updated.premium ?? item.premium } : item
      )
    );
    setEditingDraft(null);
    setActionError("");
    setActionNotice(
      publishedNow
        ? isKhmer
          ? "បានរក្សាទុក និងផ្សាយធៀបអញ្ជើញរួចរាល់។"
          : "Changes saved and invitation published."
        : isKhmer
          ? "បានរក្សាទុកការកែប្រែធៀបអញ្ជើញ។"
          : "Invitation changes saved."
    );
  }

  function handleTogglePublish(id: string) {
    setSamples((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: item.status === "published" ? "draft" : "published" }
          : item
      )
    );
  }

  function handleDuplicate(item: HostInvitationItem) {
    const copy: HostInvitationItem = {
      ...item,
      id: `${item.id}-copy-${Date.now()}`,
      slug: `${item.slug}-copy`,
      titleEn: `${item.titleEn} (Copy)`,
      titleKm: `${item.titleKm} (ច្បាប់ចម្លង)`,
      status: "draft",
      isDeleted: false,
      rsvpAttending: 0,
      rsvpPending: 0,
    };
    setSamples((prev) => [copy, ...prev]);
    selectTab("drafts");
  }

  function handleMoveToTrash(id: string) {
    setSamples((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isDeleted: true } : item
      )
    );
  }

  function handleRestore(id: string) {
    setSamples((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isDeleted: false } : item
      )
    );
  }

  const tabs: { id: InvitationStatusTab; label: string; count: number }[] = [
    { id: "all", label: isKhmer ? "ទាំងអស់" : "All", count: counts.all },
    {
      id: "upcoming",
      label: isKhmer ? "ជិតមកដល់" : "Upcoming",
      count: counts.upcoming,
    },
    {
      id: "drafts",
      label: isKhmer ? "សេចក្តីព្រាង" : "Drafts",
      count: counts.drafts,
    },
    { id: "past", label: isKhmer ? "កន្លងផុត" : "Past", count: counts.past },
    { id: "trash", label: isKhmer ? "ធុងសំរាម" : "Trash", count: counts.trash },
  ];

  function getStatusBadge(item: HostInvitationItem) {
    if (item.isDeleted) {
      return {
        label: isKhmer ? "ក្នុងធុងសំរាម" : "In Trash",
        className: "bg-red-50 text-[#b42318] border-red-200",
      };
    }
    if (item.status === "draft") {
      return {
        label: isKhmer ? "សេចក្តីព្រាង" : "Draft",
        className: "bg-amber-50 text-amber-800 border-amber-200",
      };
    }
    if (isPastDate(item.eventDate, todayIso)) {
      return {
        label: isKhmer ? "បានបញ្ចប់" : "Completed",
        className: "bg-[#f6eff1] text-[#6b5359] border-[#e6d5d9]",
      };
    }
    return {
      label: isKhmer ? "បានផ្សាយ" : "Published",
      className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    };
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#efe2e5] pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#48232d]">
            {isKhmer ? "ធៀបអញ្ជើញរបស់ខ្ញុំ" : "My Invitations"}
          </h1>
          <p className="mt-1 text-sm text-[#6b5359]">
            {isKhmer
              ? "គ្រប់គ្រងធៀបអញ្ជើញកម្មវិធី ស្ថានភាពការផ្សាយ និងការឆ្លើយតប RSVP របស់ភ្ញៀវ។"
              : "Manage your ceremony invitations, publishing status, and guest RSVP responses."}
          </p>
        </div>

        <CreateInvitationLink locale={locale} />
      </div>

      {loadFailed ? (
        <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">
          {isKhmer ? "មិនអាចទាញយកសេចក្តីព្រាងបានទេ។ សូមផ្ទុកទំព័រឡើងវិញ។" : "Could not load your saved invitations. Refresh the page to try again."}
        </p>
      ) : actionError ? (
        <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">
          {actionError}
        </p>
      ) : actionNotice ? (
        <p role="status" className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900">
          {actionNotice}
        </p>
      ) : published && drafts.some((draft) => draft.id === published) ? (
        <p role="status" className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900">
          {isKhmer ? "បានផ្សាយធៀបអញ្ជើញរួចរាល់។" : "Invitation published."}
        </p>
      ) : drafts.some((draft) => draft.id === created) && (
        <p role="status" className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900">
          {isKhmer ? "បានរក្សាទុកធៀបជាសេចក្តីព្រាង។" : "Invitation saved as a private draft."}
        </p>
      )}
      {/* Filter Tabs & Search */}
      <section className="overflow-hidden rounded-2xl border border-[#efe2e5] bg-white">
        <div className="flex flex-col justify-between gap-3 border-b border-[#f2e6e9] px-4 py-3 sm:flex-row sm:items-center sm:px-6">
          <div
            role="tablist"
            aria-label={isKhmer ? "តម្រងស្ថានភាពធៀប" : "Invitation status filters"}
            className="flex items-center gap-1 overflow-x-auto py-1"
          >
            {tabs.map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => selectTab(tab.id)}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                    selected
                      ? "bg-[#48232d] text-white"
                      : "text-[#6b5359] hover:bg-[#fdf5f7] hover:text-[#48232d]"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-xs font-semibold leading-none ${
                      selected
                        ? "bg-white/20 text-white"
                        : "bg-[#f6eaed] text-[#6b5359]"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              size={15}
              aria-hidden="true"
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9e6f7a]"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isKhmer ? "ស្វែងរកធៀប..." : "Search invitations..."}
              className="w-full rounded-full border border-[#e6d5d9] bg-[#fdfafb] py-2 pr-4 pl-9 text-sm text-[#48232d] outline-none transition focus:border-[#48232d] focus:bg-white"
            />
          </div>
        </div>

        {/* Invitation List */}
        {visibleInvitations.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fdf1f3] text-[#b65069]">
              <MailOpen size={22} aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-base font-semibold text-[#48232d]">
              {activeTab === "trash"
                ? isKhmer
                  ? "ធុងសំរាមទទេ"
                  : "Trash is empty"
                : activeTab === "drafts"
                  ? isKhmer
                    ? "មិនទាន់មានសេចក្តីព្រាងទេ"
                    : "No draft invitations"
                  : activeTab === "past"
                    ? isKhmer
                      ? "មិនទាន់មានពិធីដែលបានកន្លងផុតទេ"
                      : "No past celebrations"
                    : isKhmer
                      ? "មិនមានធៀបអញ្ជើញត្រូវនឹងការស្វែងរកទេ"
                      : "No invitations found"}
            </h2>
            <p className="mt-1 max-w-md text-sm text-[#6b5359]">
              {activeTab === "trash"
                ? isKhmer
                  ? "ធៀបអញ្ជើញដែលអ្នកលុបនឹងបង្ហាញនៅទីនេះ ដើម្បីអាចស្តារឡើងវិញបាន។"
                  : "Soft-deleted invitations appear here so you can restore them anytime."
                : isKhmer
                  ? "ចាប់ផ្តើមជ្រើសរើសគំរូធៀបដ៏ស្រស់ស្អាតសម្រាប់ពិធីរបស់អ្នក។"
                  : "Choose a bilingual template to create and share your celebration invitation."}
            </p>
            {activeTab !== "trash" && (
              <Link
                href={localizePath(locale, "/templates")}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#48232d] px-5 py-2 text-sm font-medium text-white transition hover:bg-[#5e2f3c]"
              >
                <Sparkles size={15} aria-hidden="true" />
                <span>{isKhmer ? "មើលគំរូធៀប" : "Browse Templates"}</span>
              </Link>
            )}
          </div>
        ) : (
          <div className="divide-y divide-[#f2e6e9]">
            {visibleInvitations.map((item) => {
              const badge = getStatusBadge(item);
              return (
                <article
                  key={item.id}
                  className="flex flex-col justify-between gap-4 p-5 transition hover:bg-[#fffcfd] sm:flex-row sm:items-center sm:px-6"
                >
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                      {!item.draft && <span className="text-xs text-[#775e65]">{isKhmer ? "គំរូ" : "Sample"}</span>}
                      {item.draft && (
                        <span className="text-xs text-[#775e65]">
                          {item.draft.premium
                            ? isKhmer
                              ? "បានបង់"
                              : "Paid"
                            : isKhmer
                              ? "ត្រូវបង់មុនពេលផ្សាយ"
                              : "Payment required to publish"}
                        </span>
                      )}
                      <span className="max-w-full truncate rounded-full bg-[#fdf1f3] px-2.5 py-0.5 text-xs font-medium text-[#9e435a]">
                        {isKhmer ? item.categoryKm : item.categoryEn}
                      </span>
                    </div>

                    <h2 className="truncate text-base font-semibold text-[#48232d]">
                      {isKhmer ? item.titleKm : item.titleEn}
                    </h2>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6b5359]">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar size={13} aria-hidden="true" className="text-[#9e6f7a]" />
                        <span>{formatInvitationDate(item.eventDate, locale)}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin size={13} aria-hidden="true" className="text-[#9e6f7a]" />
                        <span className="truncate">
                          {isKhmer ? item.venueKm : item.venueEn}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Users size={13} aria-hidden="true" className="text-[#9e6f7a]" />
                        <span>
                          {isKhmer
                            ? `${item.rsvpAttending} ចូលរួម · ${item.rsvpPending} រង់ចាំ`
                            : `${item.rsvpAttending} attending · ${item.rsvpPending} pending`}
                        </span>
                      </span>
                    </div>

                    {item.draft && (
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6b5359] [overflow-wrap:anywhere]">
                        <span>{formatInvitationTime(item.draft.event)}</span>
                        {formatInvitationAddress(item.draft.event) && (
                          <span>{formatInvitationAddress(item.draft.event)}</span>
                        )}
                      </div>
                    )}
                  </div>

                  {item.draft ? (
                    (() => {
                      const savedDraft = item.draft;
                      const isPublished = savedDraft.status === "published";
                      const isBusy = busyId === savedDraft.id;
                      return (
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <Link
                            href={localizePath(locale, `/editor/${item.id}`)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#48232d] bg-[#48232d] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#5e2f3c]"
                          >
                            <Sparkles size={13} aria-hidden="true" />
                            <span>{isKhmer ? "រចនា" : "Customize"}</span>
                          </Link>
                          {isPublished && item.slug && (
                            <button
                              type="button"
                              onClick={() => setShareTarget(item)}
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#48232d] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#5e2f3c]"
                            >
                              <QrCode size={13} aria-hidden="true" />
                              <span>{isKhmer ? "តំណ & QR" : "Link & QR"}</span>
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={isBusy || (!isPublished && !savedDraft.premium)}
                            onClick={() => handleToggleSavedPublish(savedDraft)}
                            title={
                              !isPublished && !savedDraft.premium
                                ? isKhmer
                                  ? "សូមបង់ប្រាក់មុនពេលផ្សាយ"
                                  : "Payment is required before publishing"
                                : undefined
                            }
                            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${
                              isPublished
                                ? "border border-[#e6d5d9] bg-white text-[#48232d] hover:border-[#48232d]"
                                : "bg-[#48232d] text-white hover:bg-[#5e2f3c]"
                            }`}
                          >
                            {isPublished ? (
                              <EyeOff size={13} aria-hidden="true" />
                            ) : (
                              <Eye size={13} aria-hidden="true" />
                            )}
                            <span>
                              {isBusy
                                ? busyId === savedDraft.id && !isPublished
                                  ? isKhmer
                                    ? "កំពុងរៀបចំ..."
                                    : "Working..."
                                  : isPublished
                                    ? isKhmer
                                      ? "កំពុងឈប់ផ្សាយ..."
                                      : "Unpublishing..."
                                    : isKhmer
                                      ? "កំពុងផ្សាយ..."
                                      : "Publishing..."
                                : isPublished
                                  ? isKhmer
                                    ? "ឈប់ផ្សាយ"
                                    : "Unpublish"
                                  : isKhmer
                                    ? "ផ្សាយ"
                                    : "Publish"}
                            </span>
                          </button>

                          {!savedDraft.premium && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleCheckoutSavedInvitation(savedDraft)}
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#48232d] bg-[#48232d] px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-[#5e2f3c] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              {busyId === savedDraft.id
                                ? isKhmer
                                  ? "កំពុងបើក..."
                                  : "Opening..."
                                : isKhmer
                                  ? "ទូទាត់ប្រាក់"
                                  : "Checkout"}
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setEditingDraft(savedDraft)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#e6d5d9] bg-white px-3.5 py-1.5 text-xs font-medium text-[#48232d] transition hover:border-[#48232d] disabled:opacity-60"
                          >
                            <Edit3 size={13} aria-hidden="true" />
                            <span>{isKhmer ? "កែប្រែ" : "Edit"}</span>
                          </button>

                          <Link
                            href={`${localizePath(locale, "/guests")}?invitationId=${encodeURIComponent(savedDraft.id)}`}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#e6d5d9] bg-white px-3.5 py-1.5 text-xs font-medium text-[#48232d] transition hover:border-[#48232d]"
                          >
                            <Users size={13} aria-hidden="true" />
                            <span>{isKhmer ? "ភ្ញៀវ" : "Guests"}</span>
                          </Link>
                        </div>
                      );
                    })()
                  ) : (
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {item.isDeleted ? (
                        <button
                          type="button"
                          onClick={() => handleRestore(item.id)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#48232d] bg-white px-3.5 py-1.5 text-xs font-medium text-[#48232d] transition hover:bg-[#fdf1f3]"
                        >
                          <RotateCcw size={13} aria-hidden="true" />
                          <span>{isKhmer ? "ស្តារឡើងវិញ" : "Restore"}</span>
                        </button>
                      ) : (
                        <>
                          {item.status === "published" && (
                            <button
                              type="button"
                              onClick={() => setShareTarget(item)}
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#48232d] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#5e2f3c]"
                            >
                              <QrCode size={13} aria-hidden="true" />
                              <span>{isKhmer ? "តំណ & QR" : "Link & QR"}</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleTogglePublish(item.id)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#e6d5d9] bg-white px-3 py-1.5 text-xs font-medium text-[#48232d] transition hover:border-[#48232d]"
                          >
                            {item.status === "published" ? (
                              <EyeOff size={13} aria-hidden="true" />
                            ) : (
                              <Eye size={13} aria-hidden="true" />
                            )}
                            <span>
                              {item.status === "published"
                                ? isKhmer
                                  ? "ឈប់ផ្សាយ"
                                  : "Unpublish"
                                : isKhmer
                                  ? "ផ្សាយ"
                                  : "Publish"}
                            </span>
                          </button>

                          <Link
                            href={localizePath(locale, `/editor/${item.id}`)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#48232d] bg-[#48232d] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#5e2f3c]"
                          >
                            <Sparkles size={13} aria-hidden="true" />
                            <span>{isKhmer ? "រចនា" : "Customize"}</span>
                          </Link>

                          <button
                            type="button"
                            onClick={() => handleDuplicate(item)}
                            title={isKhmer ? "ចម្លងធៀប" : "Duplicate"}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#e6d5d9] bg-white px-3 py-1.5 text-xs font-medium text-[#6b5359] transition hover:border-[#48232d] hover:text-[#48232d]"
                          >
                            <Edit3 size={13} aria-hidden="true" />
                            <span>{isKhmer ? "ចម្លង" : "Duplicate"}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleMoveToTrash(item.id)}
                            aria-label={isKhmer ? "លុបទៅធុងសំរាម" : "Move to trash"}
                            className="inline-flex cursor-pointer items-center justify-center rounded-full border border-[#f2d6da] bg-white p-2 text-[#b42318] transition hover:bg-red-50"
                          >
                            <Trash2 size={14} aria-hidden="true" />
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {shareTarget && (
        <InvitationShareModal
          open={Boolean(shareTarget)}
          onClose={() => setShareTarget(null)}
          slug={shareTarget.slug}
          titleEn={shareTarget.titleEn}
          titleKm={shareTarget.titleKm}
          defaultLocale={locale}
        />
      )}

      <InvitationEditModal
        invitation={editingDraft}
        locale={locale}
        onClose={() => setEditingDraft(null)}
        onSaved={handleSavedFromModal}
      />
    </div>
  );
}
