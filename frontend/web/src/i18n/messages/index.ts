import type { Locale } from "../config";
import { en } from "./en";
import { km } from "./km";

export type Messages = typeof en;

const messages = { en, km } satisfies Record<Locale, Messages>;

export function getMessages(locale: Locale): Messages {
  return messages[locale];
}
