"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { X } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { getMessages, type Messages } from "@/i18n/messages";
import type { HostInvitation } from "@/lib/host-invitations";
import { previewInvitations, previewLimit } from "@/lib/host-invitations-preview";
import styles from "@/styles/Host.module.css";

type Action =
  | { kind: "newInvite" | "upgrade" | "favorites" | "orders" | "studio" }
  | { kind: "edit" | "duplicate" | "unpublish" | "share"; item: HostInvitation };

interface Preview {
  items: readonly HostInvitation[];
  open: (action: Action) => void;
  name: string;
}
const Context = createContext<Preview | null>(null);

// Keep the page segment mounted for Next.js while the layout checks the session.
export function HostPage({ children }: { children: React.ReactNode }) {
  return useContext(Context) ? children : null;
}

export function usePreview() {
  const value = useContext(Context);
  if (!value) throw new Error("Host preview requires HostLayout");
  return value;
}

export function Label({
  id,
  values,
}: {
  id: keyof Messages["host"];
  values?: Record<string, string | number>;
}) {
  const { locale } = useParams<{ locale: Locale }>();
  const alternate = locale === "km" ? "en" : "km";
  function text(lang: Locale) {
    const label = getMessages(lang).host[id];
    return label.replace(/\{(\w+)\}/g, (_, key) => String(values?.[key] ?? ""));
  }
  return (
    <span className={styles.label}>
      <span lang={locale}>{text(locale)}</span>
      <small lang={alternate}>{text(alternate)}</small>
    </span>
  );
}

// Only fictional invitations are held here. Never persist or send these changes.
export function HostPreview({ name, children }: { name: string; children: React.ReactNode }) {
  const { locale } = useParams<{ locale: Locale }>();
  const copy = getMessages(locale).host;
  const [items, setItems] = useState(previewInvitations);
  const [action, setAction] = useState<Action | null>(null);
  const [notice, setNotice] = useState("");
  function save(item: HostInvitation) {
    setItems((prev) => [item, ...prev.filter((row) => row.id !== item.id)]);
    setAction(null);
    setNotice(copy.saved);
  }
  return (
    <Context.Provider
      value={{
        name,
        items,
        open: (next) => {
          setNotice("");
          setAction(next);
        },
      }}
    >
      {children}
      {notice && (
        <div className={styles.notice} role="status">
          {notice} · {copy.preview}
          <button aria-label={copy.close} onClick={() => setNotice("")}>
            <X size={18} />
          </button>
        </div>
      )}
      {action && (
        <ActionDialog
          action={action}
          full={items.length >= previewLimit}
          save={save}
          close={() => setAction(null)}
        />
      )}
    </Context.Provider>
  );
}

function ActionDialog({
  action,
  full,
  save,
  close,
}: {
  action: Action;
  full: boolean;
  save: (item: HostInvitation) => void;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const { locale } = useParams<{ locale: Locale }>();
  const copy = getMessages(locale).host;
  const item = "item" in action ? action.item : undefined;
  const creating = action.kind === "newInvite" || action.kind === "duplicate";
  const [feedback, setFeedback] = useState("");
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  const details = item ? [item.title[locale], item.date].join(" · ") : "";

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const title = String(data.get("title")).trim();
    const type = data.get("event");
    if (!title || (type !== "wedding" && type !== "birthday" && type !== "blessing")) return;
    const base =
      action.kind === "edit"
        ? action.item
        : {
            id: crypto.randomUUID(),
            status: "draft" as const,
            views: 0,
            accepted: 0,
            wishes: 0,
          };
    save({
      ...base,
      title: item ? { ...item.title, [locale]: title } : { en: title, km: title },
      event: type,
      date: String(data.get("date")),
    });
  }

  async function copyDetails() {
    try {
      await navigator.clipboard.writeText(details);
      setFeedback(copy.copied);
    } catch {
      setFeedback(copy.manual);
    }
  }

  return (
    <dialog ref={ref} onClose={close} aria-labelledby="host-action">
      <div className={styles.dialogTitle}>
        <h2 id="host-action">{copy[action.kind]}</h2>
        <button aria-label={copy.close} onClick={close}>
          <X size={20} />
        </button>
      </div>
      <p>{copy.preview}</p>
      {creating && full ? (
        <p>{copy.limit}</p>
      ) : creating || action.kind === "edit" ? (
        <form className={styles.editor} onSubmit={submit}>
          <label>
            {copy.title}
            <input
              name="title"
              required
              maxLength={64}
              pattern=".*\S.*"
              defaultValue={item?.title[locale] ?? ""}
            />
          </label>
          <label>
            {copy.event}
            <select name="event" defaultValue={item?.event}>
              {(["wedding", "birthday", "blessing"] as const).map((type) => (
                <option key={type} value={type}>
                  {copy[type]}
                </option>
              ))}
            </select>
          </label>
          <label>
            {copy.date}
            <input type="date" name="date" required defaultValue={item?.date} />
          </label>
          <button type="submit">{creating ? copy.save : copy.saveEdit}</button>
        </form>
      ) : action.kind === "share" ? (
        <>
          <p className="my-4 select-all">{details}</p>
          <button className={styles.primary} onClick={copyDetails}>
            {copy.copy}
          </button>
          <p role="status">{feedback}</p>
        </>
      ) : action.kind === "unpublish" ? (
        <>
          <p className="my-4">{details}</p>
          <button
            className={styles.primary}
            onClick={() => save({ ...action.item, status: "unpublished" })}
          >
            {copy.unpublish}
          </button>
        </>
      ) : (
        <p className="mt-4">{copy.missing}</p>
      )}
    </dialog>
  );
}
