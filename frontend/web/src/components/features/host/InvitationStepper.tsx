import { Check } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";

const steps = ["template", "details", "review"] as const;

type InvitationStep = (typeof steps)[number];

export function InvitationStepper({
  locale,
  current,
  onBack,
}: {
  locale: Locale;
  current: InvitationStep;
  onBack: (step: Exclude<InvitationStep, "review">) => void;
}) {
  const { invitation: copy } = getMessages(locale);
  const active = steps.indexOf(current);
  return (
    <ol
      className="flex justify-between gap-2 border-b border-[#eadadd] pb-5"
      aria-label={copy.steps}
    >
      {steps.map((step, index) => {
        const complete = index < active;
        return (
          <li key={step} className="flex flex-1 items-center gap-2 last:flex-none sm:gap-4">
            <button
              type="button"
              disabled={!complete}
              aria-current={index === active ? "step" : undefined}
              onClick={() => step !== "review" && onBack(step)}
              className={
                "flex flex-col items-center gap-1 text-xs font-semibold sm:flex-row sm:gap-2.5 sm:text-sm " +
                (complete
                  ? "cursor-pointer text-[#98405a] hover:underline"
                  : index === active
                    ? "text-[#48232d]"
                    : "text-[#77646a]")
              }
            >
              <span
                className={
                  "grid size-8 place-items-center rounded-full " +
                  (complete
                    ? "bg-[#f6dce3]"
                    : index === active
                      ? "bg-[#48232d] text-white"
                      : "border border-[#dfcfd4] bg-white")
                }
              >
                {complete ? <Check size={16} aria-hidden /> : index + 1}
              </span>
              {copy[step]}
            </button>
            {index < steps.length - 1 && (
              <span
                aria-hidden
                className={"h-px flex-1 " + (complete ? "bg-[#c47b8f]" : "bg-[#e1cfd4]")}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
