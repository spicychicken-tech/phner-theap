"use client";

import { Minus, Plus, Save, UserPlus, X } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import type { Locale } from "@/i18n/config";
import { ApiError } from "@/lib/api-client";
import {
  createGuest,
  createGuestGroup,
  updateGuest,
  type GuestGroupItem,
  type GuestItem,
} from "@/lib/guests";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+\d\s().-]{6,20}$/;

interface GuestFormModalProps {
  open: boolean;
  invitationId: string;
  locale: Locale;
  groups: GuestGroupItem[];
  guest: GuestItem | null;
  defaultGroupId?: string;
  onClose: () => void;
  onSaved: (guest: GuestItem, createdGroup: GuestGroupItem | null, isEdit: boolean) => void;
}

export function GuestFormModal({
  open,
  invitationId,
  locale,
  groups,
  guest,
  defaultGroupId,
  onClose,
  onSaved,
}: GuestFormModalProps) {
  if (!open) return null;

  return (
    <GuestFormModalContent
      key={`${invitationId}-${guest?.id ?? "new"}-${defaultGroupId ?? ""}`}
      invitationId={invitationId}
      locale={locale}
      groups={groups}
      guest={guest}
      defaultGroupId={defaultGroupId}
      onClose={onClose}
      onSaved={onSaved}
    />
  );
}

function GuestFormModalContent({
  invitationId,
  locale,
  groups,
  guest,
  defaultGroupId,
  onClose,
  onSaved,
}: Omit<GuestFormModalProps, "open">) {
  const isKhmer = locale === "km";
  const isEdit = guest !== null;
  const initialGroup =
    guest?.groupId ?? (defaultGroupId && defaultGroupId !== "ungrouped" ? defaultGroupId : "");

  const [fullName, setFullName] = useState(guest?.fullName ?? "");
  const [email, setEmail] = useState(guest?.email ?? "");
  const [phone, setPhone] = useState(guest?.phone ?? "");
  const [groupId, setGroupId] = useState(initialGroup);
  const [newGroupName, setNewGroupName] = useState("");
  const [creatingInlineGroup, setCreatingInlineGroup] = useState(false);
  const [plusOnes, setPlusOnes] = useState(guest?.plusOnes ?? 0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !busy) {
        onClose();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [busy, onClose]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const trimmedGroup = newGroupName.trim();

    if (!trimmedName) {
      setError(isKhmer ? "សូមបញ្ចូលឈ្មោះភ្ញៀវ។" : "Guest full name is required.");
      return;
    }
    if (trimmedEmail && !EMAIL_REGEX.test(trimmedEmail)) {
      setError(isKhmer ? "សូមបញ្ចូលអ៊ីមែលឱ្យបានត្រឹមត្រូវ។" : "Enter a valid email address.");
      return;
    }
    if (trimmedPhone && !PHONE_REGEX.test(trimmedPhone)) {
      setError(
        isKhmer
          ? "លេខទូរស័ព្ទត្រូវមាន ៦ ដល់ ២០ តួអក្សរ។"
          : "Phone number must be 6 to 20 valid characters."
      );
      return;
    }
    if (creatingInlineGroup && !trimmedGroup) {
      setError(isKhmer ? "សូមបញ្ចូលឈ្មោះក្រុមថ្មី។" : "Enter a name for the new group.");
      return;
    }

    setBusy(true);
    setError("");
    let createdGroup: GuestGroupItem | null = null;
    try {
      let resolvedGroupId: string | null = groupId || null;
      if (creatingInlineGroup && trimmedGroup) {
        createdGroup = await createGuestGroup(invitationId, trimmedGroup);
        resolvedGroupId = createdGroup.id;
      }

      const saved = isEdit
        ? await updateGuest(invitationId, guest.id, {
            fullName: trimmedName,
            email: trimmedEmail || null,
            phone: trimmedPhone || null,
            groupId: resolvedGroupId,
            plusOnes,
          })
        : await createGuest(invitationId, {
            fullName: trimmedName,
            ...(trimmedEmail ? { email: trimmedEmail } : {}),
            ...(trimmedPhone ? { phone: trimmedPhone } : {}),
            ...(resolvedGroupId ? { groupId: resolvedGroupId } : {}),
            plusOnes,
          });

      onSaved(saved, createdGroup, isEdit);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setError(
          isKhmer ? "មានក្រុមឈ្មោះនេះរួចហើយ។" : "A group with that name already exists."
        );
      } else {
        setError(
          isKhmer
            ? "មិនអាចរក្សាទុកព័ត៌មានភ្ញៀវបានទេ។ សូមពិនិត្យទិន្នន័យម្តងទៀត។"
            : "Could not save guest details. Check the fields and try again."
        );
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      role="presentation"
      onClick={() => {
        if (!busy) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#231016]/50 p-4 backdrop-blur-[3px]"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="guest-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#efe2e5] bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#f2e6e9] bg-[#fffaf9] px-6 py-4">
          <div className="flex items-center gap-2 text-[#48232d]">
            <UserPlus size={18} aria-hidden="true" className="text-[#b65069]" />
            <h2 id="guest-modal-title" className="text-lg font-bold">
              {isEdit
                ? isKhmer
                  ? "កែប្រែព័ត៌មានភ្ញៀវ"
                  : "Edit Guest"
                : isKhmer
                  ? "បន្ថែមភ្ញៀវថ្មី"
                  : "Add Guest"}
            </h2>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            aria-label={isKhmer ? "បិទ" : "Close"}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#e6d5d9] bg-white text-[#48232d] transition hover:bg-[#fdf1f3] disabled:opacity-60"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6 text-[#48232d]">
          <div>
            <label htmlFor="guest-full-name" className="text-sm font-semibold">
              {isKhmer ? "ឈ្មោះភ្ញៀវ" : "Full name"}
            </label>
            <input
              id="guest-full-name"
              type="text"
              required
              maxLength={100}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={isKhmer ? "ឧ. ចាន់ សុខា" : "e.g. Sokha Chan"}
              className="mt-1.5 block min-h-11 w-full rounded-xl border border-[#e6d5d9] bg-white px-3.5 py-2 text-sm text-[#48232d] outline-none focus:border-[#b65069] focus:ring-2 focus:ring-[#f5d4da]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="guest-phone" className="text-sm font-semibold">
                {isKhmer ? "លេខទូរស័ព្ទ" : "Phone"}{" "}
                <span className="text-xs font-normal text-[#775e65]">
                  ({isKhmer ? "មិនបាច់បំពេញក៏បាន" : "optional"})
                </span>
              </label>
              <input
                id="guest-phone"
                type="tel"
                maxLength={20}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="012 345 678"
                className="mt-1.5 block min-h-11 w-full rounded-xl border border-[#e6d5d9] bg-white px-3.5 py-2 text-sm text-[#48232d] outline-none focus:border-[#b65069] focus:ring-2 focus:ring-[#f5d4da]"
              />
            </div>

            <div>
              <label htmlFor="guest-email" className="text-sm font-semibold">
                {isKhmer ? "អ៊ីមែល" : "Email"}{" "}
                <span className="text-xs font-normal text-[#775e65]">
                  ({isKhmer ? "មិនបាច់បំពេញក៏បាន" : "optional"})
                </span>
              </label>
              <input
                id="guest-email"
                type="email"
                maxLength={150}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="guest@example.com"
                className="mt-1.5 block min-h-11 w-full rounded-xl border border-[#e6d5d9] bg-white px-3.5 py-2 text-sm text-[#48232d] outline-none focus:border-[#b65069] focus:ring-2 focus:ring-[#f5d4da]"
              />
            </div>
          </div>

          {/* Group Selection */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="guest-group-select" className="text-sm font-semibold">
                {isKhmer ? "ក្រុមភ្ញៀវ" : "Group"}
              </label>
              <button
                type="button"
                onClick={() => {
                  setCreatingInlineGroup((prev) => !prev);
                  setError("");
                }}
                className="cursor-pointer text-xs font-semibold text-[#b65069] hover:text-[#48232d]"
              >
                {creatingInlineGroup
                  ? isKhmer
                    ? "ជ្រើសរើសក្រុមដែលមាន"
                    : "Choose existing group"
                  : isKhmer
                    ? "+ បង្កើតក្រុមថ្មី"
                    : "+ Create new group"}
              </button>
            </div>

            {creatingInlineGroup ? (
              <input
                type="text"
                maxLength={100}
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                placeholder={isKhmer ? "ឧ. គ្រួសារ ឬ មិត្តភក្តិ" : "e.g. Bride Family, VIP"}
                className="mt-1.5 block min-h-11 w-full rounded-xl border border-[#e6d5d9] bg-white px-3.5 py-2 text-sm text-[#48232d] outline-none focus:border-[#b65069] focus:ring-2 focus:ring-[#f5d4da]"
              />
            ) : (
              <select
                id="guest-group-select"
                value={groupId}
                onChange={(e) => setGroupId(e.target.value)}
                className="mt-1.5 block min-h-11 w-full rounded-xl border border-[#e6d5d9] bg-white px-3.5 py-2 text-sm text-[#48232d] outline-none focus:border-[#b65069] focus:ring-2 focus:ring-[#f5d4da]"
              >
                <option value="">{isKhmer ? "គ្មានក្រុម (ទូទៅ)" : "Ungrouped"}</option>
                {groups.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Plus-ones Stepper */}
          <div className="rounded-2xl border border-[#efe2e5] bg-[#fffaf9] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#48232d]">
                  {isKhmer ? "ចំនួនភ្ញៀវបន្ថែម (Plus-ones)" : "Plus-ones allowed"}
                </p>
                <p className="mt-0.5 text-xs text-[#6b5359]">
                  {isKhmer
                    ? `សរុប ${plusOnes + 1} នាក់ (ភ្ញៀវ ១ + បន្ថែម ${plusOnes})`
                    : `${plusOnes + 1} total ${plusOnes === 0 ? "seat" : "seats"} (guest + ${plusOnes} extra)`}
                </p>
              </div>

              <div className="inline-flex items-center gap-2 rounded-full border border-[#e6d5d9] bg-white p-1">
                <button
                  type="button"
                  disabled={plusOnes <= 0}
                  onClick={() => setPlusOnes((v) => Math.max(0, v - 1))}
                  aria-label={isKhmer ? "បន្ថយភ្ញៀវបន្ថែម" : "Decrease plus-ones"}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#48232d] transition hover:bg-[#fdf1f3] disabled:opacity-40"
                >
                  <Minus size={14} aria-hidden="true" />
                </button>
                <span className="min-w-10 text-center text-sm font-bold tabular-nums text-[#48232d]">
                  +{plusOnes}
                </span>
                <button
                  type="button"
                  disabled={plusOnes >= 10}
                  onClick={() => setPlusOnes((v) => Math.min(10, v + 1))}
                  aria-label={isKhmer ? "បន្ថែមភ្ញៀវបន្ថែម" : "Increase plus-ones"}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#48232d] transition hover:bg-[#fdf1f3] disabled:opacity-40"
                >
                  <Plus size={14} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 border-t border-[#f2e6e9] pt-4">
            <button
              type="button"
              disabled={busy}
              onClick={onClose}
              className="mr-auto min-h-10 cursor-pointer px-2 text-sm font-semibold text-[#775e65] hover:underline disabled:opacity-60"
            >
              {isKhmer ? "បោះបង់" : "Cancel"}
            </button>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#48232d] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#5e2f3c] disabled:opacity-60"
            >
              <Save size={15} aria-hidden="true" />
              <span>
                {busy
                  ? isKhmer
                    ? "កំពុងរក្សាទុក..."
                    : "Saving..."
                  : isEdit
                    ? isKhmer
                      ? "រក្សាទុកការកែប្រែ"
                      : "Save changes"
                    : isKhmer
                      ? "បន្ថែមភ្ញៀវ"
                      : "Add guest"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
