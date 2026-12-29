"use client";

import {
  Check,
  ChevronDown,
  Edit3,
  FileSpreadsheet,
  FolderPlus,
  Mail,
  Minus,
  Phone,
  Plus,
  Search,
  Sparkles,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { localizePath } from "@/i18n/config";
import { ApiError } from "@/lib/api-client";
import {
  createGuestGroup,
  deleteGuest,
  deleteGuestGroup,
  getInvitationGuests,
  renameGuestGroup,
  updateGuest,
  type GuestGroupItem,
  type GuestItem,
  type GuestSummary,
  type ImportGuestsResponse,
} from "@/lib/guests";
import { getInvitationDrafts, type InvitationDraft } from "@/lib/invitations";
import { getHostRsvpReport, type HostRsvpReport } from "@/lib/rsvp";
import { CreateInvitationLink } from "./CreateInvitationLink";
import { GuestFormModal } from "./GuestFormModal";
import { GuestImportModal } from "./GuestImportModal";
import { useHostSession } from "./host-session-context";

const EMPTY_SUMMARY: GuestSummary = {
  totalGuests: 0,
  totalPlusOnes: 0,
  maxAttendees: 0,
  groupCount: 0,
};

export function HostGuestsView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale, user } = useHostSession();
  const isKhmer = locale === "km";
  const requestedInvitationId = searchParams.get("invitationId") ?? "";

  const [invitations, setInvitations] = useState<InvitationDraft[]>([]);
  const [invitationsLoaded, setInvitationsLoaded] = useState(false);
  const [selectedInvitationId, setSelectedInvitationId] = useState("");

  const [groups, setGroups] = useState<GuestGroupItem[]>([]);
  const [guests, setGuests] = useState<GuestItem[]>([]);
  const [summary, setSummary] = useState<GuestSummary>(EMPTY_SUMMARY);
  const [rsvpReport, setRsvpReport] = useState<HostRsvpReport | null>(null);
  const [loadedInvitationId, setLoadedInvitationId] = useState("");
  const [guestLoadFailed, setGuestLoadFailed] = useState(false);

  const [activeGroupFilter, setActiveGroupFilter] = useState<"all" | "ungrouped" | string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const [newGroupName, setNewGroupName] = useState("");
  const [groupBusy, setGroupBusy] = useState(false);
  const [renamingGroupId, setRenamingGroupId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");

  const [guestModalState, setGuestModalState] = useState<{
    open: boolean;
    guest: GuestItem | null;
  }>({ open: false, guest: null });
  const [importOpen, setImportOpen] = useState(false);
  const [busyGuestId, setBusyGuestId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (user.role !== "host") return;
    const controller = new AbortController();
    getInvitationDrafts(controller.signal)
      .then((items) => {
        if (controller.signal.aborted) return;
        setInvitations(items);
        setInvitationsLoaded(true);
        if (items.length > 0) {
          const match = items.find((item) => item.id === requestedInvitationId);
          setSelectedInvitationId(match ? match.id : items[0].id);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setInvitationsLoaded(true);
          setError(
            isKhmer
              ? "មិនអាចទាញយកបញ្ជីធៀបអញ្ជើញបានទេ។"
              : "Could not load your invitations."
          );
        }
      });
    return () => controller.abort();
  }, [isKhmer, requestedInvitationId, user.role]);

  const refreshGuests = useCallback(
    async (invitationId: string) => {
      if (!invitationId) return;
      try {
        const [data, report] = await Promise.all([
          getInvitationGuests(invitationId),
          getHostRsvpReport(invitationId).catch(() => null),
        ]);
        setGroups(data.groups);
        setGuests(data.guests);
        setSummary(data.summary);
        if (report) {
          setRsvpReport(report);
        }
        setLoadedInvitationId(invitationId);
        setGuestLoadFailed(false);
        setError("");
      } catch {
        setError(
          isKhmer
            ? "មិនអាចទាញយកបញ្ជីភ្ញៀវបានទេ។"
            : "Could not load guest list for this invitation."
        );
      }
    },
    [isKhmer]
  );

  useEffect(() => {
    if (!selectedInvitationId) return;
    const controller = new AbortController();
    let cancelled = false;
    Promise.all([
      getInvitationGuests(selectedInvitationId, { signal: controller.signal }),
      getHostRsvpReport(selectedInvitationId, controller.signal).catch(() => null),
    ])
      .then(([data, report]) => {
        if (cancelled || controller.signal.aborted) return;
        setGroups(data.groups);
        setGuests(data.guests);
        setSummary(data.summary);
        setRsvpReport(report);
        setLoadedInvitationId(selectedInvitationId);
        setGuestLoadFailed(false);
        setError("");
      })
      .catch((err) => {
        if (cancelled || controller.signal.aborted) return;
        if (err instanceof DOMException && err.name === "AbortError") return;
        setGuestLoadFailed(true);
        setError(
          isKhmer
            ? "មិនអាចទាញយកបញ្ជីភ្ញៀវបានទេ។"
            : "Could not load guest list for this invitation."
        );
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [isKhmer, selectedInvitationId]);

  const loadingGuests =
    Boolean(selectedInvitationId) &&
    loadedInvitationId !== selectedInvitationId &&
    !guestLoadFailed;

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 5000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  function handleSelectInvitation(nextId: string) {
    setSelectedInvitationId(nextId);
    setRsvpReport(null);
    setGuestLoadFailed(false);
    setActiveGroupFilter("all");
    setSearchQuery("");
    setNotice("");
    setError("");
    router.replace(`${localizePath(locale, "/guests")}?invitationId=${encodeURIComponent(nextId)}`, {
      scroll: false,
    });
  }

  async function handleCreateGroup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = newGroupName.trim();
    if (!selectedInvitationId || !trimmed || groupBusy) return;
    setGroupBusy(true);
    setError("");
    setNotice("");
    try {
      const created = await createGuestGroup(selectedInvitationId, trimmed);
      setNewGroupName("");
      setNotice(
        isKhmer ? `បានបង្កើតក្រុម "${created.name}"។` : `Created group "${created.name}".`
      );
      await refreshGuests(selectedInvitationId);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setError(isKhmer ? "មានក្រុមឈ្មោះនេះរួចហើយ។" : "A group with that name already exists.");
      } else {
        setError(isKhmer ? "មិនអាចបង្កើតក្រុមបានទេ។" : "Could not create group.");
      }
    } finally {
      setGroupBusy(false);
    }
  }

  async function handleRenameGroup(groupId: string) {
    const trimmed = renameValue.trim();
    if (!selectedInvitationId || !trimmed || groupBusy) return;
    setGroupBusy(true);
    setError("");
    setNotice("");
    try {
      const updated = await renameGuestGroup(selectedInvitationId, groupId, trimmed);
      setRenamingGroupId(null);
      setRenameValue("");
      setNotice(
        isKhmer ? `បានប្តូរឈ្មោះក្រុមទៅ "${updated.name}"។` : `Renamed group to "${updated.name}".`
      );
      await refreshGuests(selectedInvitationId);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setError(isKhmer ? "មានក្រុមឈ្មោះនេះរួចហើយ។" : "A group with that name already exists.");
      } else {
        setError(isKhmer ? "មិនអាចប្តូរឈ្មោះក្រុមបានទេ។" : "Could not rename group.");
      }
    } finally {
      setGroupBusy(false);
    }
  }

  async function handleDeleteGroup(group: GuestGroupItem) {
    if (!selectedInvitationId || groupBusy) return;
    const confirmed = window.confirm(
      isKhmer
        ? `លុបក្រុម "${group.name}"? ភ្ញៀវក្នុងក្រុមនេះនឹងត្រូវដកចេញពីក្រុម ប៉ុន្តែមិនត្រូវបានលុបទេ។`
        : `Delete group "${group.name}"? Guests in this group will become ungrouped.`
    );
    if (!confirmed) return;

    setGroupBusy(true);
    setError("");
    setNotice("");
    try {
      await deleteGuestGroup(selectedInvitationId, group.id);
      if (activeGroupFilter === group.id) {
        setActiveGroupFilter("all");
      }
      setNotice(isKhmer ? `បានលុបក្រុម "${group.name}"។` : `Deleted group "${group.name}".`);
      await refreshGuests(selectedInvitationId);
    } catch {
      setError(isKhmer ? "មិនអាចលុបក្រុមបានទេ។" : "Could not delete group.");
    } finally {
      setGroupBusy(false);
    }
  }

  async function handleQuickPlusOnes(guest: GuestItem, delta: number) {
    if (!selectedInvitationId || busyGuestId) return;
    const nextPlusOnes = Math.max(0, Math.min(10, guest.plusOnes + delta));
    if (nextPlusOnes === guest.plusOnes) return;

    setBusyGuestId(guest.id);
    setError("");
    try {
      await updateGuest(selectedInvitationId, guest.id, { plusOnes: nextPlusOnes });
      await refreshGuests(selectedInvitationId);
    } catch {
      setError(isKhmer ? "មិនអាចកែចំនួនភ្ញៀវបន្ថែមបានទេ។" : "Could not update plus-ones.");
    } finally {
      setBusyGuestId(null);
    }
  }

  async function handleQuickGroupAssign(guest: GuestItem, nextGroupId: string) {
    if (!selectedInvitationId || busyGuestId) return;
    setBusyGuestId(guest.id);
    setError("");
    try {
      await updateGuest(selectedInvitationId, guest.id, {
        groupId: nextGroupId || null,
      });
      await refreshGuests(selectedInvitationId);
    } catch {
      setError(isKhmer ? "មិនអាចផ្លាស់ប្តូរក្រុមភ្ញៀវបានទេ។" : "Could not update guest group.");
    } finally {
      setBusyGuestId(null);
    }
  }

  async function handleDeleteGuest(guest: GuestItem) {
    if (!selectedInvitationId || busyGuestId) return;
    setBusyGuestId(guest.id);
    setError("");
    setNotice("");
    try {
      await deleteGuest(selectedInvitationId, guest.id);
      setNotice(
        isKhmer ? `បានដក "${guest.fullName}" ចេញពីបញ្ជី។` : `Removed "${guest.fullName}".`
      );
      await refreshGuests(selectedInvitationId);
    } catch {
      setError(isKhmer ? "មិនអាចលុបភ្ញៀវបានទេ។" : "Could not remove guest.");
    } finally {
      setBusyGuestId(null);
    }
  }

  async function handleModalSaved(
    saved: GuestItem,
    createdGroup: GuestGroupItem | null,
    isEdit: boolean
  ) {
    setGuestModalState({ open: false, guest: null });
    setNotice(
      isEdit
        ? isKhmer
          ? `បានរក្សាទុកការកែប្រែសម្រាប់ "${saved.fullName}"។`
          : `Saved changes for "${saved.fullName}".`
        : createdGroup
          ? isKhmer
            ? `បានបន្ថែម "${saved.fullName}" ទៅក្រុម "${createdGroup.name}"។`
            : `Added "${saved.fullName}" to group "${createdGroup.name}".`
          : isKhmer
            ? `បានបន្ថែម "${saved.fullName}"។`
            : `Added "${saved.fullName}".`
    );
    await refreshGuests(selectedInvitationId);
  }

  async function handleImported(result: ImportGuestsResponse) {
    setImportOpen(false);
    setNotice(
      isKhmer
        ? `បាននាំចូលភ្ញៀវ ${result.importedCount} នាក់${
            result.skippedDuplicates > 0 ? ` · រំលងស្ទួន ${result.skippedDuplicates}` : ""
          }${result.createdGroupsCount > 0 ? ` · ក្រុមថ្មី ${result.createdGroupsCount}` : ""}។`
        : `Imported ${result.importedCount} ${result.importedCount === 1 ? "guest" : "guests"}${
            result.skippedDuplicates > 0 ? ` · ${result.skippedDuplicates} duplicates skipped` : ""
          }${
            result.createdGroupsCount > 0
              ? ` · ${result.createdGroupsCount} new ${
                  result.createdGroupsCount === 1 ? "group" : "groups"
                }`
              : ""
          }.`
    );
    await refreshGuests(selectedInvitationId);
  }

  const groupNameMap = useMemo(
    () => new Map(groups.map((item) => [item.id, item.name])),
    [groups]
  );

  const groupCounts = useMemo(() => {
    const counts = new Map<string, number>();
    let ungrouped = 0;
    for (const guest of guests) {
      if (!guest.groupId) {
        ungrouped += 1;
      } else {
        counts.set(guest.groupId, (counts.get(guest.groupId) ?? 0) + 1);
      }
    }
    return { ungrouped, byGroup: counts };
  }, [guests]);

  const visibleGuests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return guests.filter((guest) => {
      if (activeGroupFilter === "ungrouped" && guest.groupId !== null) return false;
      if (
        activeGroupFilter !== "all" &&
        activeGroupFilter !== "ungrouped" &&
        guest.groupId !== activeGroupFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        guest.fullName.toLowerCase().includes(q) ||
        (guest.email ?? "").toLowerCase().includes(q) ||
        (guest.phone ?? "").toLowerCase().includes(q)
      );
    });
  }, [guests, activeGroupFilter, searchQuery]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#efe2e5] pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#48232d]">
            {isKhmer ? "បញ្ជីភ្ញៀវអញ្ជើញ" : "Guest List"}
          </h1>
          <p className="mt-1 text-sm text-[#6b5359]">
            {isKhmer
              ? "បន្ថែមភ្ញៀវ នាំចូលពីឯកសារ CSV រៀបចំជាក្រុម និងកំណត់ចំនួនភ្ញៀវបន្ថែម។"
              : "Add guests, import from CSV, organize groups, and manage plus-ones."}
          </p>
        </div>

        {selectedInvitationId && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setImportOpen(true)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#e6d5d9] bg-white px-4 py-2 text-sm font-semibold text-[#48232d] transition hover:border-[#48232d]"
            >
              <FileSpreadsheet size={15} aria-hidden="true" />
              <span>{isKhmer ? "នាំចូល CSV" : "Import CSV"}</span>
            </button>
            <button
              type="button"
              onClick={() => setGuestModalState({ open: true, guest: null })}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#48232d] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#5e2f3c]"
            >
              <UserPlus size={15} aria-hidden="true" />
              <span>{isKhmer ? "បន្ថែមភ្ញៀវ" : "Add Guest"}</span>
            </button>
          </div>
        )}
      </div>

      {user.role !== "host" ? (
        <section
          role="alert"
          className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-950"
        >
          <p className="font-semibold">
            {isKhmer
              ? "សូមចូលគណនីម្ចាស់ពិធី ដើម្បីគ្រប់គ្រងបញ្ជីភ្ញៀវ។"
              : "Sign in with a host account to manage guests."}
          </p>
          <p className="mt-1 text-xs text-amber-900/90">
            {isKhmer
              ? "គណនីបច្ចុប្បន្នរបស់អ្នកមិនមែនជាគណនីម្ចាស់ពិធីទេ។ សូមចាកចេញ ហើយចូលដោយប្រើគណនីម្ចាស់ពិធី។"
              : "You are currently signed in as an admin. Sign out and sign in with a host account to create invitations and manage guests."}
          </p>
        </section>
      ) : !invitationsLoaded ? (
        <p role="status" className="text-sm text-[#6b5359]">
          {isKhmer ? "កំពុងផ្ទុកបញ្ជីធៀបអញ្ជើញ..." : "Loading your invitations..."}
        </p>
      ) : invitations.length === 0 ? (
        <section className="flex flex-col items-center justify-center rounded-2xl border border-[#efe2e5] bg-white px-6 py-14 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fdf1f3] text-[#b65069]">
            <Sparkles size={22} aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-lg font-semibold text-[#48232d]">
            {isKhmer ? "មិនទាន់មានធៀបអញ្ជើញនៅឡើយទេ" : "Create an invitation first"}
          </h2>
          <p className="mt-1 max-w-md text-sm text-[#6b5359]">
            {isKhmer
              ? "សូមបង្កើតធៀបអញ្ជើញជាមុនសិន ដើម្បីចាប់ផ្តើមបន្ថែម និងគ្រប់គ្រងបញ្ជីភ្ញៀវ។"
              : "Create and save an invitation draft or published invitation to start adding and organizing your guests."}
          </p>
          <div className="mt-5">
            <CreateInvitationLink locale={locale} />
          </div>
        </section>
      ) : (
        <>
          {/* Invitation Selector */}
          <section className="flex flex-col justify-between gap-3 rounded-2xl border border-[#efe2e5] bg-white p-4 sm:flex-row sm:items-center sm:px-5">
            <label htmlFor="guest-invitation-select" className="text-sm font-semibold text-[#48232d]">
              {isKhmer ? "ជ្រើសរើសធៀបអញ្ជើញ" : "Invitation"}
            </label>
            <div className="relative w-full sm:max-w-md">
              <select
                id="guest-invitation-select"
                value={selectedInvitationId}
                onChange={(e) => handleSelectInvitation(e.target.value)}
                className="min-h-10 w-full cursor-pointer appearance-none rounded-xl border border-[#e6d5d9] bg-[#fdfafb] py-2 pr-10 pl-3.5 text-sm font-medium text-[#48232d] outline-none focus:border-[#48232d] focus:bg-white"
              >
                {invitations.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.title} ({item.status === "published" ? (isKhmer ? "បានផ្សាយ" : "Published") : isKhmer ? "សេចក្តីព្រាង" : "Draft"})
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                aria-hidden="true"
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#775e65]"
              />
            </div>
          </section>

          {/* Status & Error Banners */}
          {error && (
            <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">
              {error}
            </p>
          )}
          {notice && (
            <div
              role="status"
              className="flex items-center justify-between gap-3 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
            >
              <span>{notice}</span>
              <button
                type="button"
                onClick={() => setNotice("")}
                aria-label={isKhmer ? "បិទការជូនដំណឹង" : "Dismiss notice"}
                className="cursor-pointer rounded-full p-1 text-emerald-800 transition hover:bg-emerald-100"
              >
                <X size={14} aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Summary KPI Strip */}
          <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#efe2e5] bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#6b5359]">
                  {isKhmer ? "ភ្ញៀវសរុប" : "Guests"}
                </span>
                <Users size={16} aria-hidden="true" className="text-[#b65069]" />
              </div>
              <p className="mt-2 text-2xl font-bold tabular-nums text-[#48232d]">
                {summary.totalGuests}
              </p>
            </div>
            <div className="rounded-2xl border border-[#efe2e5] bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#6b5359]">
                  {isKhmer ? "ភ្ញៀវបន្ថែម" : "Plus-ones"}
                </span>
                <UserPlus size={16} aria-hidden="true" className="text-[#b65069]" />
              </div>
              <p className="mt-2 text-2xl font-bold tabular-nums text-[#48232d]">
                +{summary.totalPlusOnes}
              </p>
            </div>
            <div className="rounded-2xl border border-[#efe2e5] bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#6b5359]">
                  {isKhmer ? "អាសនៈសរុប" : "Total seats"}
                </span>
                <UserCheck size={16} aria-hidden="true" className="text-[#b65069]" />
              </div>
              <p className="mt-2 text-2xl font-bold tabular-nums text-[#48232d]">
                {summary.maxAttendees}
              </p>
            </div>
            <div className="rounded-2xl border border-[#efe2e5] bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#6b5359]">
                  {isKhmer ? "ក្រុមភ្ញៀវ" : "Groups"}
                </span>
                <FolderPlus size={16} aria-hidden="true" className="text-[#b65069]" />
              </div>
              <p className="mt-2 text-2xl font-bold tabular-nums text-[#48232d]">
                {summary.groupCount}
              </p>
            </div>
          </section>

          {/* Groups Management + Guest List */}
          <section className="overflow-hidden rounded-2xl border border-[#efe2e5] bg-white">
            {/* Group Creation + Filter Bar */}
            <div className="space-y-3 border-b border-[#f2e6e9] p-4 sm:px-6">
              <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
                <form onSubmit={handleCreateGroup} className="flex flex-1 items-center gap-2 max-w-md">
                  <input
                    type="text"
                    maxLength={100}
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                    placeholder={isKhmer ? "ឈ្មោះក្រុមថ្មី (ឧ. គ្រួសារ, VIP)..." : "New group (e.g. Family, VIP)..."}
                    className="min-h-10 flex-1 rounded-full border border-[#e6d5d9] bg-[#fdfafb] px-4 py-1.5 text-sm text-[#48232d] outline-none focus:border-[#48232d] focus:bg-white"
                  />
                  <button
                    type="submit"
                    disabled={groupBusy || !newGroupName.trim()}
                    className="inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[#48232d] bg-white px-4 py-1.5 text-xs font-semibold text-[#48232d] transition hover:bg-[#fdf1f3] disabled:opacity-50"
                  >
                    <FolderPlus size={14} aria-hidden="true" />
                    <span>{isKhmer ? "បង្កើតក្រុម" : "Add Group"}</span>
                  </button>
                </form>

                <div className="relative w-full md:w-64">
                  <Search
                    size={15}
                    aria-hidden="true"
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9e6f7a]"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={isKhmer ? "ស្វែងរកភ្ញៀវ..." : "Search guests..."}
                    className="min-h-10 w-full rounded-full border border-[#e6d5d9] bg-[#fdfafb] py-1.5 pr-4 pl-9 text-sm text-[#48232d] outline-none focus:border-[#48232d] focus:bg-white"
                  />
                </div>
              </div>

              {/* Group Pills */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveGroupFilter("all")}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    activeGroupFilter === "all"
                      ? "bg-[#48232d] text-white"
                      : "bg-[#fdf5f7] text-[#6b5359] hover:text-[#48232d]"
                  }`}
                >
                  <span>{isKhmer ? "ទាំងអស់" : "All"}</span>
                  <span>({guests.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveGroupFilter("ungrouped")}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    activeGroupFilter === "ungrouped"
                      ? "bg-[#48232d] text-white"
                      : "bg-[#fdf5f7] text-[#6b5359] hover:text-[#48232d]"
                  }`}
                >
                  <span>{isKhmer ? "គ្មានក្រុម" : "Ungrouped"}</span>
                  <span>({groupCounts.ungrouped})</span>
                </button>

                {groups.map((group) => {
                  const selected = activeGroupFilter === group.id;
                  const count = groupCounts.byGroup.get(group.id) ?? 0;

                  if (renamingGroupId === group.id) {
                    return (
                      <div
                        key={group.id}
                        className="inline-flex items-center gap-1 rounded-full border border-[#48232d] bg-white px-2.5 py-1"
                      >
                        <input
                          type="text"
                          value={renameValue}
                          maxLength={100}
                          onChange={(e) => setRenameValue(e.target.value)}
                          className="w-28 bg-transparent text-xs font-medium text-[#48232d] outline-none"
                          aria-label={isKhmer ? "ឈ្មោះក្រុមថ្មី" : "New group name"}
                        />
                        <button
                          type="button"
                          disabled={groupBusy || !renameValue.trim()}
                          onClick={() => void handleRenameGroup(group.id)}
                          aria-label={isKhmer ? "រក្សាទុកឈ្មោះក្រុម" : "Save group name"}
                          className="cursor-pointer rounded-full p-1 text-emerald-700 hover:bg-emerald-50"
                        >
                          <Check size={12} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRenamingGroupId(null);
                            setRenameValue("");
                          }}
                          aria-label={isKhmer ? "បោះបង់" : "Cancel rename"}
                          className="cursor-pointer rounded-full p-1 text-[#775e65] hover:bg-[#fdf1f3]"
                        >
                          <X size={12} aria-hidden="true" />
                        </button>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={group.id}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition ${
                        selected
                          ? "bg-[#48232d] text-white"
                          : "border border-[#efe2e5] bg-[#fffaf9] text-[#48232d]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setActiveGroupFilter(group.id)}
                        className="cursor-pointer"
                      >
                        {group.name} ({count})
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setRenamingGroupId(group.id);
                          setRenameValue(group.name);
                        }}
                        aria-label={
                          isKhmer ? `ប្តូរឈ្មោះក្រុម ${group.name}` : `Rename group ${group.name}`
                        }
                        className={`cursor-pointer rounded-full p-0.5 transition ${
                          selected ? "hover:bg-white/20" : "text-[#775e65] hover:text-[#48232d]"
                        }`}
                      >
                        <Edit3 size={11} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteGroup(group)}
                        aria-label={
                          isKhmer ? `លុបក្រុម ${group.name}` : `Delete group ${group.name}`
                        }
                        className={`cursor-pointer rounded-full p-0.5 transition ${
                          selected ? "hover:bg-white/20" : "text-[#b42318] hover:bg-red-50"
                        }`}
                      >
                        <Trash2 size={11} aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Guest List */}
            {loadingGuests ? (
              <p role="status" className="px-6 py-12 text-center text-sm text-[#6b5359]">
                {isKhmer ? "កំពុងទាញយកបញ្ជីភ្ញៀវ..." : "Loading guests..."}
              </p>
            ) : visibleGuests.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fdf1f3] text-[#b65069]">
                  <Users size={22} aria-hidden="true" />
                </span>
                <h2 className="mt-4 text-base font-semibold text-[#48232d]">
                  {guests.length === 0
                    ? isKhmer
                      ? "មិនទាន់មានភ្ញៀវនៅឡើយទេ"
                      : "No guests added yet"
                    : isKhmer
                      ? "មិនមានភ្ញៀវត្រូវនឹងការស្វែងរកទេ"
                      : "No matching guests"}
                </h2>
                <p className="mt-1 max-w-md text-sm text-[#6b5359]">
                  {isKhmer
                    ? "អ្នកអាចបន្ថែមភ្ញៀវម្នាក់ម្តង ឬនាំចូលបញ្ជីភ្ញៀវច្រើននាក់តាមឯកសារ CSV។"
                    : "Add guests individually or import a CSV spreadsheet with groups and plus-ones."}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#f2e6e9]">
                {visibleGuests.map((guest) => {
                  const isBusy = busyGuestId === guest.id;
                  const groupLabel = guest.groupId ? groupNameMap.get(guest.groupId) : null;
                  const guestActivity = rsvpReport?.whoOpened.find(
                    (entry) => entry.guestId === guest.id
                  );
                  return (
                    <article
                      key={guest.id}
                      className="flex flex-col justify-between gap-4 p-4 transition hover:bg-[#fffcfd] sm:flex-row sm:items-center sm:px-6"
                    >
                      <div className="min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="truncate text-base font-semibold text-[#48232d]">
                            {guest.fullName}
                          </h2>
                          {guest.source === "import" && (
                            <span className="rounded-full bg-[#fdf1f3] px-2.5 py-0.5 text-[11px] font-medium text-[#9e435a]">
                              {isKhmer ? "នាំចូល CSV" : "Imported"}
                            </span>
                          )}
                          {groupLabel && (
                            <span className="rounded-full border border-[#e6d5d9] bg-[#fffaf9] px-2.5 py-0.5 text-[11px] font-medium text-[#6b5359]">
                              {groupLabel}
                            </span>
                          )}
                          {guestActivity?.rsvpStatus === "attending" ? (
                            <span className="text-xs font-medium text-[#23714e]">
                              · {isKhmer ? `ចូលរួម (${guestActivity.attendeeCount})` : `Attending (${guestActivity.attendeeCount})`}
                            </span>
                          ) : guestActivity?.rsvpStatus === "declined" ? (
                            <span className="text-xs font-medium text-[#721f24]">
                              · {isKhmer ? "បដិសេធ" : "Declined"}
                            </span>
                          ) : null}
                          {guestActivity?.opened ? (
                            <span className="text-xs text-[#746a61]">
                              · {isKhmer ? `បានបើក ${guestActivity.openCount}x` : `Opened ${guestActivity.openCount}x`}
                            </span>
                          ) : null}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6b5359]">
                          {guest.phone && (
                            <span className="inline-flex items-center gap-1.5">
                              <Phone size={12} aria-hidden="true" className="text-[#9e6f7a]" />
                              <span>{guest.phone}</span>
                            </span>
                          )}
                          {guest.email && (
                            <span className="inline-flex items-center gap-1.5">
                              <Mail size={12} aria-hidden="true" className="text-[#9e6f7a]" />
                              <span>{guest.email}</span>
                            </span>
                          )}
                          <span>
                            {isKhmer
                              ? `អាសនៈសរុប៖ ${guest.maxAttendees}`
                              : `${guest.maxAttendees} ${guest.maxAttendees === 1 ? "seat" : "seats"}`}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {/* Quick Group Assign */}
                        <div className="relative">
                          <select
                            aria-label={
                              isKhmer
                                ? `ជ្រើសរើសក្រុមសម្រាប់ ${guest.fullName}`
                                : `Assign group for ${guest.fullName}`
                            }
                            disabled={isBusy}
                            value={guest.groupId ?? ""}
                            onChange={(e) => void handleQuickGroupAssign(guest, e.target.value)}
                            className="min-h-8 cursor-pointer appearance-none rounded-full border border-[#e6d5d9] bg-white py-1 pr-8 pl-3 text-xs font-medium text-[#48232d] outline-none focus:border-[#48232d] disabled:opacity-60"
                          >
                            <option value="">{isKhmer ? "គ្មានក្រុម" : "Ungrouped"}</option>
                            {groups.map((item) => (
                              <option key={item.id} value={item.id}>
                                {item.name}
                              </option>
                            ))}
                          </select>
                          <ChevronDown
                            size={13}
                            aria-hidden="true"
                            className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#775e65]"
                          />
                        </div>

                        {/* Quick Plus-ones Stepper */}
                        <div className="inline-flex items-center gap-1 rounded-full border border-[#e6d5d9] bg-[#fffaf9] px-1.5 py-0.5">
                          <button
                            type="button"
                            disabled={isBusy || guest.plusOnes <= 0}
                            onClick={() => void handleQuickPlusOnes(guest, -1)}
                            aria-label={
                              isKhmer
                                ? `បន្ថយភ្ញៀវបន្ថែមសម្រាប់ ${guest.fullName}`
                                : `Decrease plus-ones for ${guest.fullName}`
                            }
                            className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-[#48232d] hover:bg-[#fdf1f3] disabled:opacity-40"
                          >
                            <Minus size={12} aria-hidden="true" />
                          </button>
                          <span className="min-w-8 text-center text-xs font-semibold tabular-nums text-[#48232d]">
                            +{guest.plusOnes}
                          </span>
                          <button
                            type="button"
                            disabled={isBusy || guest.plusOnes >= 10}
                            onClick={() => void handleQuickPlusOnes(guest, 1)}
                            aria-label={
                              isKhmer
                                ? `បន្ថែមភ្ញៀវបន្ថែមសម្រាប់ ${guest.fullName}`
                                : `Increase plus-ones for ${guest.fullName}`
                            }
                            className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-[#48232d] hover:bg-[#fdf1f3] disabled:opacity-40"
                          >
                            <Plus size={12} aria-hidden="true" />
                          </button>
                        </div>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setGuestModalState({ open: true, guest })}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#e6d5d9] bg-white px-3 py-1.5 text-xs font-medium text-[#48232d] transition hover:border-[#48232d] disabled:opacity-60"
                        >
                          <Edit3 size={13} aria-hidden="true" />
                          <span>{isKhmer ? "កែប្រែ" : "Edit"}</span>
                        </button>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleDeleteGuest(guest)}
                          aria-label={
                            isKhmer ? `លុប ${guest.fullName}` : `Delete ${guest.fullName}`
                          }
                          className="inline-flex cursor-pointer items-center justify-center rounded-full border border-[#f2d6da] bg-white p-2 text-[#b42318] transition hover:bg-red-50 disabled:opacity-60"
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}

      {selectedInvitationId && (
        <>
          <GuestFormModal
            open={guestModalState.open}
            invitationId={selectedInvitationId}
            locale={locale}
            groups={groups}
            guest={guestModalState.guest}
            defaultGroupId={activeGroupFilter}
            onClose={() => setGuestModalState({ open: false, guest: null })}
            onSaved={(saved, createdGroup, isEdit) => {
              void handleModalSaved(saved, createdGroup, isEdit);
            }}
          />

          <GuestImportModal
            open={importOpen}
            invitationId={selectedInvitationId}
            locale={locale}
            groups={groups}
            onClose={() => setImportOpen(false)}
            onImported={(result) => {
              void handleImported(result);
            }}
          />
        </>
      )}
    </div>
  );
}
