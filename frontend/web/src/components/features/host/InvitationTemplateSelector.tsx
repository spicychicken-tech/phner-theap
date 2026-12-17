import { Check, Flower2, LayoutTemplate, Sprout } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import type { TemplateChoice } from "@/lib/invitations";

export function InvitationTemplateSelector({
  locale,
  options,
  selected,
  onSelect,
  error,
}: {
  locale: Locale;
  options: TemplateChoice[];
  selected?: TemplateChoice;
  onSelect: (id: string) => void;
  error?: string;
}) {
  const { invitation: copy } = getMessages(locale);
  return (
    <fieldset className="min-w-0" aria-describedby={error ? "template-error" : undefined}>
      <legend className="text-xl font-bold">{copy.chooseTemplate}</legend>
      <p className="mt-1 text-sm text-[#775e65]">{copy.sampleTemplates}</p>
      {error && (
        <p id="template-error" role="alert" className="mt-3 text-sm text-red-700">
          {error}
        </p>
      )}
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {options.map((option) => {
          const active = selected?.id === option.id;
          const green = option.id === "tpl-emerald-ivory";
          const Motif = green ? Sprout : Flower2;
          return (
            <label
              key={option.id}
              className={
                "relative cursor-pointer overflow-hidden rounded-2xl border bg-white p-2 transition focus-within:ring-2 focus-within:ring-[#9d435d] focus-within:ring-offset-2 " +
                (active
                  ? "border-[#ae4966] ring-1 ring-[#ae4966]"
                  : "border-[#eadadd] hover:border-[#c47b8f]")
              }
            >
              <input
                className="sr-only"
                type="radio"
                name="templateId"
                value={option.id}
                required
                checked={active}
                onChange={() => onSelect(option.id)}
              />
              <span
                aria-hidden
                className={
                  "absolute right-5 top-5 grid size-6 place-items-center rounded-full border " +
                  (active ? "border-[#a84360] bg-[#a84360] text-white" : "border-black/20 bg-white")
                }
              >
                {active && <Check size={16} strokeWidth={3} />}
              </span>
              <div
                aria-hidden
                className={
                  "grid h-28 place-items-center rounded-xl sm:h-52 " +
                  (green
                    ? "bg-gradient-to-br from-[#e9f2eb] to-[#c2d8c8] text-[#3c6955]"
                    : "bg-gradient-to-br from-[#fff0ec] to-[#f0c4ca] text-[#9b4560]")
                }
              >
                <div className="rounded-t-full bg-[#fffdf6] p-1.5 shadow-md sm:p-2">
                  <div className="flex h-20 w-16 flex-col items-center justify-center gap-2 rounded-t-full border border-current/40 sm:h-36 sm:w-28 sm:gap-3">
                    <Motif size={33} strokeWidth={1.25} />
                    <span className="h-px w-1/2 bg-current/60" />
                    <span className="h-px w-1/3 bg-current/40" />
                  </div>
                </div>
              </div>
              <span className="block px-2 pt-3 font-semibold">{option.name[locale]}</span>
              <span className="block px-2 pb-2 pt-1 text-sm text-[#775e65]">
                {option.ceremony[locale]}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export function SelectedTemplate({
  locale,
  selected,
  onChange,
}: {
  locale: Locale;
  selected: TemplateChoice;
  onChange: () => void;
}) {
  const { invitation: copy } = getMessages(locale);
  return (
    <div className="flex items-center gap-3">
      <span className="hidden size-11 shrink-0 items-center justify-center rounded-xl bg-[#fcf0f3] text-[#a84360] sm:flex">
        <LayoutTemplate size={21} aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="mb-1 text-[13px] leading-5 text-[#775e65]">{copy.selectedTemplate}</p>
        <p className="text-[15px] font-semibold leading-6 [overflow-wrap:anywhere]">
          {selected.name[locale]}
          <span className="block text-sm font-normal text-[#775e65] sm:inline">
            <span aria-hidden className="mx-2 hidden sm:inline">
              ·
            </span>
            {selected.ceremony[locale]}
          </span>
        </p>
      </div>
      <button
        type="button"
        onClick={onChange}
        className="shrink-0 rounded-full border border-[#e6d5d9] px-3 py-2 text-xs font-semibold text-[#98405a] transition hover:bg-[#fff7f6] sm:px-4 sm:text-sm"
        aria-label={copy.changeTemplate}
      >
        <span className="sm:hidden">{copy.change}</span>
        <span className="hidden sm:inline">{copy.changeTemplate}</span>
      </button>
    </div>
  );
}
