"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import {
  ArrowDown, ArrowUp, ArrowUpDown, ChevronDown, Copy, Eye, MapPin, Plus, Sparkles, Trash2, X,
} from "lucide-react";
import type { Locale } from "@/i18n/config";
import {
  formatInvitationDate, formatInvitationTime, newActivity, orderBySchedule, type Activity,
} from "@/lib/invitation-form";
import type { BuiltIn } from "@/lib/templates/builtins/types";
import { Programme } from "../invitation/Programme";
import styles from "./ProgrammeEditor.module.css";

export function ProgrammeEditor({
  locale, design, rows, live, hidden, onChange, children,
}: {
  locale: Locale;
  design?: BuiltIn;
  rows: Activity[];
  live?: Activity[];
  hidden?: boolean;
  onChange: (rows: Activity[]) => void;
  children: (row: Activity) => ReactNode;
}) {
  const t = (en: string, km: string) => locale === "km" ? km : en;
  const [expanded, setExpanded] = useState("");
  const preview = useRef<HTMLDialogElement>(null);
  const [previewing, setPreviewing] = useState(false);
  const group = useId();
  const atLimit = rows.length >= 50;
  const byId = new Map(live?.map(item => [item.id, item]));
  const activities = rows.map(row => byId.get(row.id) ?? row);
  const ordered = orderBySchedule(activities);
  const sorted = ordered.every((item, i) => item.id === rows[i].id);

  function add(form: HTMLFormElement | null, after?: number) {
    if (!form || atLimit) return;
    const row = newActivity(new FormData(form), after === undefined ? undefined : rows[after].id);
    const next = [...rows];
    next.splice(after === undefined ? rows.length : after + 1, 0, row);
    onChange(next);
    setExpanded(row.id);
    requestAnimationFrame(() => {
      const field = form.elements.namedItem(row.id + ".eventName");
      if (field instanceof HTMLInputElement) {
        field.focus();
        field.select();
      }
    });
  }

  function move(from: number, to: number) {
    const next = [...rows];
    next.splice(to, 0, ...next.splice(from, 1));
    onChange(next);
  }

  function remove(item: Activity) {
    if (!window.confirm(t(
      "Remove this activity from the programme?", "ដកសកម្មភាពនេះចេញពីកម្មវិធីមែនទេ?"
    ))) return;
    onChange(rows.filter(row => row.id !== item.id));
  }

  return (
    <div className={styles.editor}>
      <div className={styles.bar}>
        <p>{t("Guests see activities in this order.", "ភ្ញៀវនឹងឃើញសកម្មភាពតាមលំដាប់នេះ។")}</p>
        {rows.length > 1 && (
          <button type="button" disabled={sorted} onClick={() => onChange(ordered)}>
            <ArrowUpDown size={15} />{t("Sort by time", "តម្រៀបតាមពេលវេលា")}
          </button>
        )}
        {rows.length > 0 && (
          <button type="button" aria-haspopup="dialog" onClick={() => {
            setPreviewing(true);
            preview.current?.showModal();
          }}>
            <Eye size={16} />{t("Preview programme", "មើលកម្មវិធី")}
          </button>
        )}
      </div>
      {hidden && <p role="status" className={styles.notice}>
        {t("Hidden from guests. Show Programme in Design → Sections to include it.",
          "កម្មវិធីត្រូវបានលាក់។ បើកកម្មវិធីនៅ រចនាប័ទ្ម → ផ្នែក ដើម្បីបង្ហាញដល់ភ្ញៀវ។")}
      </p>}
      {rows.length === 0 && (
        <div className={styles.empty}>
          <Sparkles size={22} aria-hidden />
          <div>
            <strong>{t("Plan your day", "រៀបចំកម្មវិធីរបស់អ្នក")}</strong>
            <p>{design ? design.programme.map(item => item.name[locale]).join("  ·  ")
              : t("Add ceremonies, meals or other activities.", "បន្ថែមពិធី អាហារ ឬសកម្មភាពផ្សេងៗ។")}</p>
          </div>
          {design && <button type="button" onClick={({ currentTarget }) => {
            if (!currentTarget.form) return;
            const data = new FormData(currentTarget.form);
            onChange(design.programme.map(({ name, startTime }) => ({
              ...newActivity(data), eventName: name[locale], startTime,
            })));
          }}>{t("Use suggested programme", "ប្រើកម្មវិធីគំរូ")}</button>}
        </div>
      )}
      <ol>
        {rows.map((row, index) => {
          const { id } = row;
          const item = activities[index];
          const open = expanded === id;
          const label = t("Activity", "សកម្មភាព") + " " + (index + 1);
          const schedule = [formatInvitationDate(item.eventDate, locale), formatInvitationTime(item)]
            .filter(Boolean).join(" · ");
          const controls = [
            { title: t("Move up", "ឡើងលើ"), icon: ArrowUp, disabled: !index, run: () => move(index, index - 1) },
            { title: t("Move down", "ចុះក្រោម"), icon: ArrowDown, disabled: index === rows.length - 1, run: () => move(index, index + 1) },
            { title: t("Duplicate", "ចម្លង"), icon: Copy, disabled: atLimit, run: (form: HTMLFormElement | null) => add(form, index) },
            { title: t("Remove", "ដកចេញ"), icon: Trash2, disabled: false, run: () => remove(item) },
          ];
          return (
            <li key={id} className={styles.row}>
              <input type="hidden" name="activityId" value={id} />
              <div className={styles.summary}>
                <button type="button" className={styles.toggle} aria-expanded={open} id={group + id + "-toggle"}
                  aria-controls={group + id} onClick={() => setExpanded(open ? "" : id)}>
                  <span className={styles.number}>{index + 1}</span>
                  <span className="min-w-0">
                    <strong>{item.eventName || label}</strong>
                    <small>{schedule || t("Set date and time", "កំណត់កាលបរិច្ឆេទ និងម៉ោង")}</small>
                    {item.venueName && <small><MapPin size={12} aria-hidden />{item.venueName}</small>}
                  </span>
                  <ChevronDown size={16} aria-hidden />
                </button>
                <div className={styles.actions}>
                  {controls.map(({ title, icon: Icon, disabled, run }) => (
                    <button key={title} type="button" title={title} aria-label={title + " · " + label}
                      disabled={disabled} onClick={e => run(e.currentTarget.form)}>
                      <Icon size={16} aria-hidden />
                    </button>
                  ))}
                </div>
              </div>
              <fieldset id={group + id} data-activity-fields hidden={!open}>
                <legend className="sr-only">{label}</legend>
                {children(row)}
                <button type="button" className={styles.done} onClick={() => {
                  setExpanded("");
                  document.getElementById(group + id + "-toggle")?.focus();
                }}>
                  {t("Done", "រួចរាល់")}
                </button>
              </fieldset>
            </li>
          );
        })}
      </ol>
      <div className={styles.add}>
        <button type="button" disabled={atLimit} onClick={e => add(e.currentTarget.form)}>
          <Plus size={16} />{t("Add activity", "បន្ថែមសកម្មភាព")}
        </button>
        <small>{atLimit ? t("50 activities maximum", "អតិបរមា ៥០ សកម្មភាព") :
          t("Starts with your event date and venue.", "ប្រើកាលបរិច្ឆេទ និងទីកន្លែងរបស់ពិធី។")}</small>
      </div>
      <dialog ref={preview} className={styles.preview} aria-label={t("Programme preview", "មើលកម្មវិធី")}
        onClose={() => setPreviewing(false)}
        onKeyDown={event => { if (event.key === "Escape") event.stopPropagation(); }}>
        <button type="button" className={styles.close} aria-label={t("Close", "បិទ")}
          onClick={() => preview.current?.close()}><X size={18} /></button>
        {previewing && <Programme activities={activities} locale={locale} design={design} />}
      </dialog>
    </div>
  );
}
