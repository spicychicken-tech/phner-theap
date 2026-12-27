import { Check } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";

import styles from "./InvitationStudio.module.css";

export type InvitationStep = "template" | "details" | "design" | "review";

export function InvitationStepper({ locale, current, selected, customizable, onStep }: {
  locale: Locale;
  current: InvitationStep;
  selected: boolean;
  customizable: boolean;
  onStep: (step: InvitationStep) => void;
}) {
  const { invitation: copy } = getMessages(locale);
  const steps: InvitationStep[] = customizable
    ? ["template", "details", "design", "review"]
    : ["template", "details", "review"];
  return (
    <nav className={styles.tabs} aria-label={copy.steps}>
      {steps.map((step, index) => {
        const done = (step === "template" && selected && current !== "template") ||
          (current === "review" && step !== current);
        return (
          <button type="button" key={step} aria-current={step === current ? "step" : undefined}
            disabled={step === current || (!selected && step !== "template")}
            onClick={() => onStep(step)}>
            <span data-done={done} aria-hidden>{done ? <Check size={15} /> : index + 1}</span>
            {step === "design" ? (locale === "km" ? "ការរចនា" : "Design") : copy[step]}
          </button>
        );
      })}
    </nav>
  );
}
