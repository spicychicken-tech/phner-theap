"use client";

import { Check, Utensils, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import type { Locale } from "@/i18n/config";
import {
  getMealLabel,
  MEAL_OPTIONS,
  normalizeRsvpSubmission,
  submitGuestRsvp,
  type GuestRsvpRecord,
  type GuestRsvpStateResponse,
  type MealChoice,
  type RsvpStatus,
} from "@/lib/rsvp";

interface GuestRsvpSectionProps {
  slug: string;
  locale: Locale;
  isLive: boolean;
  token?: string;
  initialGuestName?: string;
  rsvpState?: GuestRsvpStateResponse | null;
  loading?: boolean;
  loadError?: boolean;
  onSubmitted?: (saved: GuestRsvpRecord) => void;
}

export function GuestRsvpSection({
  slug,
  locale,
  isLive,
  token,
  initialGuestName = "",
  rsvpState,
  loading = false,
  loadError = false,
  onSubmitted,
}: GuestRsvpSectionProps) {
  const isKhmer = locale === "km";
  const existing = rsvpState?.response ?? null;
  const identifiedGuest = rsvpState?.guest ?? null;

  const [editing, setEditing] = useState(existing === null);
  const [guestName, setGuestName] = useState(
    identifiedGuest?.fullName ?? existing?.responderName ?? initialGuestName
  );
  const [status, setStatus] = useState<RsvpStatus>(existing?.status ?? "attending");
  const [attendeeCount, setAttendeeCount] = useState<number>(
    existing?.attendeeCount && existing.attendeeCount > 0 ? existing.attendeeCount : 1
  );
  const [mealChoice, setMealChoice] = useState<MealChoice>(
    existing?.mealChoice && existing.mealChoice !== "none" ? existing.mealChoice : "standard"
  );
  const [mealNotes, setMealNotes] = useState(existing?.mealNotes ?? "");
  const [note, setNote] = useState(existing?.note ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [sampleSaved, setSampleSaved] = useState<GuestRsvpRecord | null>(null);
  const [error, setError] = useState("");
  const [successNotice, setSuccessNotice] = useState("");

  const activeResponse = isLive ? existing : sampleSaved;
  const maxAllowed = identifiedGuest?.maxAttendees ?? 11;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const normalized = normalizeRsvpSubmission({
      token: isLive ? token : undefined,
      guestName,
      status,
      attendeeCount,
      maxAttendees: maxAllowed,
      mealChoice,
      mealNotes,
      note,
    });

    if (!normalized.ok) {
      if (normalized.error === "missingName") {
        setError(isKhmer ? "សូមបញ្ចូលឈ្មោះរបស់អ្នក។" : "Please enter your name.");
      } else if (normalized.error === "exceedsLimit") {
        setError(
          isKhmer
            ? `ចំនួនអ្នកចូលរួមមិនអាចលើសពី ${maxAllowed} នាក់ទេ។`
            : `Attendee count cannot exceed ${maxAllowed}.`
        );
      } else {
        setError(
          isKhmer ? "សូមជ្រើសរើសចំនួនអ្នកចូលរួមយ៉ាងតិច ១ នាក់។" : "Select at least 1 attendee."
        );
      }
      return;
    }

    setError("");
    setSuccessNotice("");

    if (!isLive) {
      setSampleSaved({
        id: "sample-rsvp",
        guestId: null,
        responderName: normalized.payload.guestName || guestName || "Guest",
        status: normalized.payload.status,
        attendeeCount: normalized.payload.attendeeCount,
        mealChoice: normalized.payload.mealChoice,
        mealNotes: normalized.payload.mealNotes ?? null,
        note: normalized.payload.note ?? null,
        respondedAt: new Date().toISOString(),
      });
      setEditing(false);
      setSuccessNotice(
        isKhmer
          ? "នេះជាការសាកល្បងលើធៀបគំរូ។ ធៀបដែលបានផ្សាយពិតប្រាកដនឹងរក្សាទុកចម្លើយទៅកាន់ម្ចាស់ពិធី។"
          : "Sample RSVP preview saved locally. Live published invitations save replies directly for the host."
      );
      return;
    }

    setSubmitting(true);
    try {
      const saved = await submitGuestRsvp(slug, normalized.payload);
      onSubmitted?.(saved);
      setEditing(false);
      setSuccessNotice(
        isKhmer
          ? "បានផ្ញើការឆ្លើយតប RSVP របស់អ្នករួចរាល់! សូមអរគុណ។"
          : "Your RSVP reply has been saved! Thank you."
      );
    } catch {
      setError(
        isKhmer
          ? "មិនអាចផ្ញើការឆ្លើយតបបានទេ។ សូមសាកម្ដងទៀត។"
          : "Could not submit your RSVP right now. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      aria-labelledby="guest-rsvp-heading"
      className="rounded-2xl border border-[#e6dcd0] bg-white p-6 text-left text-[#231d18] shadow-xs sm:p-7"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#eee5d6] pb-3.5">
        <div>
          <h2 id="guest-rsvp-heading" className="font-[var(--font-display)] text-xl font-bold text-[#231d18]">
            {isKhmer ? "បញ្ជាក់ការចូលរួម (RSVP)" : "RSVP"}
          </h2>
          <p className="mt-0.5 text-sm text-[#746a61]">
            {isKhmer ? "សូមមេត្តាបញ្ជាក់វត្តមាន និងជម្រើសអាហាររបស់អ្នក" : "Kindly confirm your attendance and meal choice."}
          </p>
        </div>

        {identifiedGuest && (
          <span className="text-xs font-medium text-[#746a61]">
            {isKhmer
              ? `អនុញ្ញាតអតិបរមា ${identifiedGuest.maxAttendees} នាក់`
              : `Max ${identifiedGuest.maxAttendees} ${
                  identifiedGuest.maxAttendees === 1 ? "seat" : "seats"
                }`}
          </span>
        )}
      </div>

      {loading ? (
        <p role="status" className="mt-4 text-sm text-[#746a61]">
          {isKhmer ? "កំពុងផ្ទុកព័ត៌មាន RSVP..." : "Loading RSVP details..."}
        </p>
      ) : loadError ? (
        <p role="alert" className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
          {isKhmer
            ? "តំណភ្ញៀវផ្ទាល់ខ្លួននេះមិនត្រឹមត្រូវ ឬផុតកំណត់។"
            : "This personal guest link was not recognized or is unavailable."}
        </p>
      ) : activeResponse && !editing ? (
        <div className="mt-4 space-y-3 rounded-xl border border-[#eee5d6] bg-[#fdfaf4] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#231d18]">
              {activeResponse.status === "attending" ? (
                <Check size={16} className="text-[#23714e]" aria-hidden="true" />
              ) : (
                <X size={16} className="text-[#721f24]" aria-hidden="true" />
              )}
              <span>
                {activeResponse.status === "attending"
                  ? isKhmer
                    ? `${activeResponse.responderName} · ចូលរួម (${activeResponse.attendeeCount} នាក់)`
                    : `${activeResponse.responderName} · Attending (${activeResponse.attendeeCount})`
                  : isKhmer
                    ? `${activeResponse.responderName} · មិនអាចចូលរួមបាន`
                    : `${activeResponse.responderName} · Unable to attend`}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                setEditing(true);
                setSuccessNotice("");
              }}
              className="cursor-pointer rounded-lg border border-[#e6dcd0] bg-white px-3 py-1 text-xs font-semibold text-[#231d18] transition hover:bg-[#fdfaf4]"
            >
              {isKhmer ? "កែប្រែ" : "Change"}
            </button>
          </div>

          {activeResponse.status === "attending" && (
            <p className="inline-flex items-center gap-1.5 text-xs text-[#5c5147]">
              <Utensils size={13} aria-hidden="true" className="text-[#865b20]" />
              <span>
                {isKhmer ? "អាហារ៖ " : "Meal: "}
                <strong className="font-semibold text-[#231d18]">
                  {getMealLabel(activeResponse.mealChoice, locale)}
                </strong>
                {activeResponse.mealNotes ? ` (${activeResponse.mealNotes})` : ""}
              </span>
            </p>
          )}

          {activeResponse.note && (
            <p className="text-xs italic text-[#5c5147]">“{activeResponse.note}”</p>
          )}

          {successNotice && (
            <p role="status" className="text-xs font-medium text-[#23714e]">
              {successNotice}
            </p>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {!identifiedGuest && (
            <div>
              <label htmlFor={`rsvp-name-${slug}`} className="text-xs font-semibold text-[#231d18]">
                {isKhmer ? "ឈ្មោះរបស់អ្នក" : "Your name"}
              </label>
              <input
                id={`rsvp-name-${slug}`}
                type="text"
                required
                maxLength={100}
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder={isKhmer ? "ឧ. ចាន់ សុខា" : "e.g. Sokha Chan"}
                className="mt-1.5 block min-h-10 w-full rounded-lg border border-[#dfd5c9] bg-[#fdfaf4] px-3.5 py-2 text-sm text-[#231d18] outline-none focus:border-[#721f24] focus:bg-white"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setStatus("attending")}
              className={`cursor-pointer rounded-lg border px-3 py-2.5 text-sm font-semibold transition ${
                status === "attending"
                  ? "border-[#721f24] bg-[#721f24] text-white"
                  : "border-[#dfd5c9] bg-[#fdfaf4] text-[#231d18] hover:border-[#721f24]"
              }`}
            >
              {isKhmer ? "ចូលរួម" : "Attending"}
            </button>

            <button
              type="button"
              onClick={() => setStatus("declined")}
              className={`cursor-pointer rounded-lg border px-3 py-2.5 text-sm font-semibold transition ${
                status === "declined"
                  ? "border-[#231d18] bg-[#231d18] text-white"
                  : "border-[#dfd5c9] bg-[#fdfaf4] text-[#746a61] hover:border-[#231d18]"
              }`}
            >
              {isKhmer ? "មិនអាចចូលរួម" : "Unable to attend"}
            </button>
          </div>

          {status === "attending" && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor={`rsvp-count-${slug}`}
                  className="text-xs font-semibold text-[#231d18]"
                >
                  {isKhmer ? "ចំនួនភ្ញៀវ" : "Guests"}
                </label>
                <select
                  id={`rsvp-count-${slug}`}
                  value={attendeeCount}
                  onChange={(e) => setAttendeeCount(Number(e.target.value))}
                  className="mt-1.5 block min-h-10 w-full rounded-lg border border-[#dfd5c9] bg-[#fdfaf4] px-3 py-2 text-sm text-[#231d18] outline-none focus:border-[#721f24] focus:bg-white"
                >
                  {Array.from({ length: maxAllowed }, (_, idx) => idx + 1).map((count) => (
                    <option key={count} value={count}>
                      {isKhmer
                        ? `${count} នាក់`
                        : `${count} ${count === 1 ? "person" : "people"}`}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor={`rsvp-meal-${slug}`}
                  className="text-xs font-semibold text-[#231d18]"
                >
                  {isKhmer ? "ជម្រើសអាហារ" : "Meal preference"}
                </label>
                <select
                  id={`rsvp-meal-${slug}`}
                  value={mealChoice}
                  onChange={(e) => setMealChoice(e.target.value as MealChoice)}
                  className="mt-1.5 block min-h-10 w-full rounded-lg border border-[#dfd5c9] bg-[#fdfaf4] px-3 py-2 text-sm text-[#231d18] outline-none focus:border-[#721f24] focus:bg-white"
                >
                  {MEAL_OPTIONS.map((option) => (
                    <option key={option.id} value={option.id}>
                      {isKhmer ? option.labelKm : option.labelEn}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor={`rsvp-meal-notes-${slug}`}
                  className="text-xs font-semibold text-[#231d18]"
                >
                  {isKhmer ? "កំណត់ចំណាំអំពីអាហារ (បើមាន)" : "Dietary notes (optional)"}
                </label>
                <input
                  id={`rsvp-meal-notes-${slug}`}
                  type="text"
                  maxLength={255}
                  value={mealNotes}
                  onChange={(e) => setMealNotes(e.target.value)}
                  placeholder={
                    isKhmer ? "ឧ. មិនទទួលទានសាច់គោ ឬអាឡែកហ្ស៊ី" : "e.g. No peanuts, halal preference"
                  }
                  className="mt-1.5 block min-h-10 w-full rounded-lg border border-[#dfd5c9] bg-[#fdfaf4] px-3.5 py-2 text-sm text-[#231d18] outline-none focus:border-[#721f24] focus:bg-white"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor={`rsvp-note-${slug}`} className="text-xs font-semibold text-[#231d18]">
              {isKhmer ? "សារទៅម្ចាស់ពិធី (បើមាន)" : "Note for host (optional)"}
            </label>
            <input
              id={`rsvp-note-${slug}`}
              type="text"
              maxLength={255}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={
                isKhmer ? "សូមអបអរសាទរ!" : "Warm wishes or arrival note..."
              }
              className="mt-1.5 block min-h-10 w-full rounded-lg border border-[#dfd5c9] bg-[#fdfaf4] px-3.5 py-2 text-sm text-[#231d18] outline-none focus:border-[#721f24] focus:bg-white"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            {activeResponse && (
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="mr-auto cursor-pointer text-xs font-semibold text-[#746a61] hover:underline"
              >
                {isKhmer ? "បោះបង់" : "Cancel"}
              </button>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="min-h-10 cursor-pointer rounded-lg bg-[#721f24] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#5c181c] disabled:opacity-60"
            >
              {submitting
                ? isKhmer
                  ? "កំពុងផ្ញើ..."
                  : "Sending..."
                : isKhmer
                  ? "ផ្ញើការឆ្លើយតប"
                  : "Submit RSVP"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
