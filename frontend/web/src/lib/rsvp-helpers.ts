export const RSVP_STATUSES = ["attending", "declined"] as const;
export type RsvpStatus = (typeof RSVP_STATUSES)[number];

export const MEAL_CHOICES = ["standard", "vegetarian", "halal", "seafood", "none"] as const;
export type MealChoice = (typeof MEAL_CHOICES)[number];

export const MEAL_OPTIONS: readonly {
  id: MealChoice;
  labelEn: string;
  labelKm: string;
}[] = [
  { id: "standard", labelEn: "Khmer / Standard Menu", labelKm: "ម្ហូបប្រពៃណីខ្មែរ / ទូទៅ" },
  { id: "vegetarian", labelEn: "Vegetarian", labelKm: "ម្ហូបបួស (Vegetarian)" },
  { id: "halal", labelEn: "Halal", labelKm: "ហាឡាល់ (Halal)" },
  { id: "seafood", labelEn: "Seafood-free / Custom", labelKm: "មិនទទួលទានគ្រឿងសមុទ្រ / ផ្សេងទៀត" },
  { id: "none", labelEn: "No meal needed", labelKm: "មិនបាច់រៀបចំអាហារ" },
];

export function getMealLabel(choice: MealChoice | null | undefined, locale: "en" | "km"): string {
  const match = MEAL_OPTIONS.find((item) => item.id === choice) ?? MEAL_OPTIONS[0];
  return locale === "km" ? match.labelKm : match.labelEn;
}

/** Validates and normalizes guest RSVP form fields before sending to the backend. */
export function normalizeRsvpSubmission(input: {
  token?: string;
  guestName: string;
  status: RsvpStatus;
  attendeeCount: number;
  maxAttendees?: number;
  mealChoice: MealChoice;
  mealNotes: string;
  note: string;
}):
  | {
      ok: true;
      payload: {
        token?: string;
        guestName?: string;
        status: RsvpStatus;
        attendeeCount: number;
        mealChoice: MealChoice;
        mealNotes?: string;
        note?: string;
      };
    }
  | { ok: false; error: "missingName" | "invalidCount" | "exceedsLimit" } {
  const trimmedToken = input.token?.trim() || "";
  const trimmedName = input.guestName.trim();

  if (!trimmedToken && !trimmedName) {
    return { ok: false, error: "missingName" };
  }

  const isAttending = input.status === "attending";
  if (isAttending) {
    if (!Number.isInteger(input.attendeeCount) || input.attendeeCount < 1) {
      return { ok: false, error: "invalidCount" };
    }
    const maxAllowed = input.maxAttendees ?? 11;
    if (input.attendeeCount > maxAllowed) {
      return { ok: false, error: "exceedsLimit" };
    }
  }

  const trimmedMealNotes = input.mealNotes.trim().slice(0, 255);
  const trimmedNote = input.note.trim().slice(0, 255);

  return {
    ok: true,
    payload: {
      ...(trimmedToken ? { token: trimmedToken } : { guestName: trimmedName.slice(0, 100) }),
      status: input.status,
      attendeeCount: isAttending ? input.attendeeCount : 0,
      mealChoice: isAttending ? input.mealChoice : "none",
      ...(trimmedMealNotes ? { mealNotes: trimmedMealNotes } : {}),
      ...(trimmedNote ? { note: trimmedNote } : {}),
    },
  };
}
