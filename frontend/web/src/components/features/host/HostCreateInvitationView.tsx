"use client";

import { ArrowLeft, ArrowRight, ChevronLeft, Eye, Pencil, Save, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { localizePath } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { ApiError } from "@/lib/api-client";
import { addInvitation } from "@/lib/cart";
import { readInvitation, type FormErrors, type InvitationDetails } from "@/lib/invitation-form";
import {
  checkInvitation,
  createInvitationDraft,
  getCreationOptions,
  updateInvitationDraft,
  type TemplateChoice,
} from "@/lib/invitations";
import { useHostSession } from "./host-session-context";
import { focusInvitationError, InvitationEventForm, InvitationReview } from "./InvitationEventForm";
import { EventSummary } from "./InvitationStudioPreview";
import { InvitationStepper, type InvitationStep } from "./InvitationStepper";
import { InvitationTemplateSelector } from "./InvitationTemplateSelector";
import { builtInFor } from "@/lib/templates/builtins";
import { consumeDesign, type StudioTransfer } from "@/lib/templates/builtins/studio-transfer";
import { TemplatePreview } from "../templates/TemplatePreview";

import { DesignCard } from "../templates/DesignCard";
import styles from "./InvitationStudio.module.css";
import detailsStyles from "./InvitationDetails.module.css";

type Stage =
  { step: "template" | "details" | "design"; review?: never } | { step: "review"; review: InvitationDetails };

const button =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition disabled:opacity-60 sm:px-5";
const secondary = button + " border border-[#e9e1d5] bg-white text-[#231d18] hover:border-[#b68638]/60";
const primary = button + " bg-[#721f24] text-white hover:bg-[#5c181c]";

export function HostCreateInvitationView({
  initialTemplateId = "",
  returnId,
}: {
  initialTemplateId?: string;
  returnId: string | null;
}) {
  const { locale, user } = useHostSession();
  const router = useRouter();
  const { invitation: copy, header } = getMessages(locale);
  const invitationsPath = localizePath(locale, "/invitations");
  const [options, setOptions] = useState<TemplateChoice[] | null>(null);
  const [templateId, setTemplateId] = useState(initialTemplateId);
  const [{ step, review }, setStage] = useState<Stage>({ step: "template" });
  const [transfer, setTransfer] = useState<StudioTransfer>();
  const [errors, setErrors] = useState<FormErrors>({});
  const [failure, setFailure] = useState("");
  const [busyAction, setBusyAction] = useState<"validate" | "save" | "checkout" | null>(null);
  const [savedDraftId, setSavedDraftId] = useState<string | null>(null);
  const [snapshot, setSnapshot] = useState<InvitationDetails>();
  const [dirty, setDirty] = useState(false);
  const busy = busyAction !== null;
  const heading = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const selected = options?.find((item) => item.id === templateId);

  useEffect(() => {
    if (user.role !== "host") return;
    const controller = new AbortController();
    getCreationOptions(controller.signal)
      .then((items) => {
        if (controller.signal.aborted) return;
        const chosen = items.find(item => item.id === initialTemplateId);
        if (chosen) {
          const design = builtInFor(chosen);
          if (design) {
            try {
              setTransfer(consumeDesign(sessionStorage, design.id, design.revision));
            } catch {
              setTransfer(undefined);
            }
          }
          setStage({ step: "details" });
        }
        setOptions(items);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setFailure(copy.loadFailed);
        }
      });
    return () => controller.abort();
  }, [copy.loadFailed, user.role, initialTemplateId]);

  function goTo(next: Stage) {
    setFailure("");
    setErrors({});
    if (formRef.current && step !== "template" && next.step !== "review") {
      setSnapshot(readInvitation(new FormData(formRef.current)).data);
    }
    setStage(next);
    heading.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }

  function resetForm() {
    formRef.current?.reset();
    setTemplateId(initialTemplateId);
    setSavedDraftId(null);
    setDirty(false);
    setSnapshot(undefined);
    goTo({ step: "template" });
  }

  function cancel() {
    if (dirty && !window.confirm(copy.discard)) return;
    resetForm();
    router.replace(returnId ? invitationsPath + "?id=" + encodeURIComponent(returnId) : invitationsPath);
  }

  async function processInvitation(
    action: "validate" | "save" | "checkout",
    details: InvitationDetails
  ) {
    if (busy) return;
    setBusyAction(action);
    setFailure("");
    let persistedDraftId = savedDraftId;
    try {
      if (action === "validate") {
        const review = await checkInvitation(details);
        goTo({ step: "review", review });
      } else {
        if (persistedDraftId) {
          await updateInvitationDraft(persistedDraftId, {
            title: details.title,
            event: details.event,
            appearance: details.appearance,
          });
        } else {
          persistedDraftId = await createInvitationDraft(details);
          setSavedDraftId(persistedDraftId);
        }
        if (action === "save") {
          resetForm();
          router.replace(`${invitationsPath}?id=${encodeURIComponent(persistedDraftId)}`);
          return;
        }
        await addInvitation(persistedDraftId);
        resetForm();
        router.push(localizePath(locale, "/orders"));
      }
    } catch (error) {
      const status = error instanceof ApiError ? error.status : undefined;
      if (status === 401 || status === 403) {
        setFailure(copy.signInAgain);
      } else if (action === "checkout" && status === 409) {
        router.push(localizePath(locale, "/orders"));
      } else if (action === "checkout") {
        setFailure(persistedDraftId ? copy.checkoutFailed : copy.saveFailed);
      } else if (action === "save") {
        setFailure(copy.saveFailed);
      } else {
        setFailure(status === 400 ? copy.invalidDetails : copy.checkFailed);
      }
    } finally {
      setBusyAction(null);
    }
  }

  function navigate(next: InvitationStep) {
    if (next === "review") formRef.current?.requestSubmit();
    else goTo({ step: next });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || step === "review") return;
    const form = event.currentTarget;
    if (!selected) {
      setErrors({ templateId: "required" });
      form.querySelector<HTMLInputElement>('input[name="templateId"]')?.focus();
      return;
    }
    if (step === "template") {
      goTo({ step: "details" });
      return;
    }

    const result = readInvitation(new FormData(form));
    setErrors(result.errors);
    setFailure("");
    if (Object.keys(result.errors).length) {
      setStage({ step: "details" });
      requestAnimationFrame(() =>
        focusInvitationError(form)
      );
      return;
    }
    void processInvitation("validate", result.data);
  }

  const design = selected && builtInFor(selected);
  const initial = transfer && transfer.id === design?.id ? {
    appearance: transfer.appearance,
    event: { eventName: transfer.eventName, eventDate: transfer.eventDate, startTime: "", venueName: "" },
  } : undefined;

  const km = locale === "km";
  const current = review ?? snapshot;
  const sample = selected ?? options?.[0];
  const shown = sample && builtInFor(sample);
  const title = (current?.event.eventName ?? initial?.event.eventName) || shown?.sample[locale] || "";
  const date = current?.event.eventDate ?? initial?.event.eventDate ?? "";
  const previewEvent = current?.event ?? initial?.event;
  const preview = selected && step !== "template" && previewEvent ? {
    title: current?.title ?? "",
    templateId: selected.id,
    event: { ...previewEvent, eventName: title },
    appearance: current?.templateId === selected.id ? current.appearance : initial?.appearance,
  } : undefined;
  const appearance = current?.templateId === sample?.id ? current?.appearance : initial?.appearance;
  const templateError =
    templateId && !selected ? copy.unavailable : errors.templateId && copy.requiredTemplate;

  return (
    <div className="mx-auto max-w-6xl space-y-5 text-[#231d18]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#865b20]">
          <Sparkles size={16} aria-hidden />{km ? "ស្ទូឌីយោធៀបអញ្ជើញ" : "Invitation studio"}
        </span>
        <button
          type="button"
          onClick={cancel}
          disabled={busy}
          className="inline-flex min-h-11 items-center gap-1 text-sm text-[#746a61] hover:underline"
        >
          <ChevronLeft size={16} aria-hidden />
          {header.myInvitations}
        </button>
      </div>
      <div className={`${styles.banner} flex flex-wrap items-center justify-between gap-3`}>
        <div className="min-w-0">
        <h1 ref={heading} tabIndex={-1} className="font-[var(--font-display)] text-2xl font-bold tracking-tight text-[#231d18] outline-none">
          {step === "review" ? copy.reviewHeading : copy.create}
        </h1>
        {selected && <p className="mt-1 text-sm text-[#795b34]">{selected.name[locale]} · {selected.ceremony[locale]}</p>}
        </div>
        {selected && step !== "template" && (
          <button type="button" disabled={busy} className={secondary} onClick={() => goTo({ step: "template" })}>
            {copy.changeTemplate}
          </button>
        )}
      </div>

      {user.role !== "host" ? (
        <p role="alert">{copy.hostOnly}</p>
      ) : !options ? (
        failure ? (
          <div role="alert" className="space-y-3">
            <p>{failure}</p>
            <button className={secondary} onClick={() => window.location.reload()}>
              {copy.retry}
            </button>
          </div>
        ) : (
          <p role="status">{copy.loading}</p>
        )
      ) : !options.length ? (
        <p role="status">{copy.empty}</p>
      ) : (
        <form
          ref={formRef}
          noValidate
          onSubmit={submit}
          onChange={(event) => {
            const target = event.target;
            if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement)) return;
            if (step === "details") setSnapshot(readInvitation(new FormData(event.currentTarget)).data);
            setDirty(true);
            setFailure("");
            setErrors((previous) => ({
              ...previous,
              [target.name]: undefined,
              ...(target.name === "startTime" && { endTime: undefined }),
            }));
          }}
        >
          <fieldset disabled={busy} className="min-w-0 space-y-5">
            <InvitationStepper current={step} locale={locale} selected={!!selected} customizable={!!shown} onStep={navigate} />
            <div className={step !== "design" && shown ? styles.workspace : undefined}>
            <div className={step === "design" || step === "details" ? "min-w-0" : "flex min-w-0 flex-col gap-5 rounded-2xl border border-[#e9e1d5] bg-white p-3 shadow-sm sm:p-5"}>
              {/* Keep inputs mounted so going back never discards unsaved values. */}
              <div hidden={step !== "template"}>
                <InvitationTemplateSelector
                  locale={locale}
                  selected={selected}
                  options={options}
                  onSelect={id => { setTemplateId(id); setErrors({}); }}
                  onUse={(id) => {
                    setDirty(true);
                    setTemplateId(id);
                    goTo({ step: "details" });
                  }}
                  error={templateError}
                />
              </div>
              <div hidden={step !== "details" && step !== "design"} className="space-y-5">
                <InvitationEventForm locale={locale} errors={errors} design={design}
                  onDesignChange={() => setDirty(true)}
                  onProgrammeChange={form => {
                    setSnapshot(readInvitation(new FormData(form)).data);
                    setDirty(true);
                  }}
                  panel={step === "design" ? "design" : "details"} defaultValues={initial}
                  finishAction={design
                    ? <button type="button" className={detailsStyles.primary} onClick={() => goTo({ step: "design" })}>
                        {km ? "បន្ទាប់ · រចនាប័ទ្ម" : "Next · Design"}<ArrowRight size={16} />
                      </button>
                    : <button type="submit" className={detailsStyles.primary}>{busy ? copy.checking : copy.reviewDetails}</button>}
                />
              </div>
              {review && <InvitationReview locale={locale} details={review} />}
              {review && selected && !shown && (
                <TemplatePreview template={selected} locale={locale} details={review} className={`${secondary} self-start`}>
                  {locale === "km" ? "មើលជាភ្ញៀវ" : "Preview as guest"}
                </TemplatePreview>
              )}
            </div>
            {sample && shown && step !== "design" && (
              <aside className={`${styles.phone} rounded-2xl border border-[#e4d6bd] bg-[#fffaf2] p-4 text-center shadow-sm`}>
                <TemplatePreview template={sample} locale={locale}
                  details={preview}
                  className="mx-auto block w-full max-w-[232px] cursor-pointer">
                  <span className="block overflow-hidden rounded-[26px] border-[5px] border-[#291d16] shadow-lg">
                    <DesignCard design={shown} title={title} date={date} locale={locale} appearance={appearance}
                      heading={preview ? undefined : shown.heading[locale]} />
                  </span>
                  <span className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#721f24]">
                    <Eye size={16} aria-hidden />{step === "template" ? (km ? "មើលជាមុន" : "Preview") : (km ? "មើលជាភ្ញៀវ" : "Preview as guest")}
                  </span>
                </TemplatePreview>
                {step === "details" && previewEvent && <EventSummary event={previewEvent} />}
                {step === "template" && (
                  <button type="button" className={primary + " w-full"} onClick={() => {
                    setTemplateId(sample.id);
                    setDirty(true);
                    goTo({ step: "details" });
                  }}>{km ? "ប្រើគំរូនេះ" : "Use this template"}</button>
                )}
              </aside>
            )}
            </div>
            {failure && (
              <p role="alert" className="text-sm text-red-700">
                {failure}
              </p>
            )}
            <div
              className={
                review
                  ? "grid grid-cols-2 items-stretch gap-2 sm:flex sm:justify-end"
                  : "flex flex-wrap items-center justify-end gap-2"
              }
            >
              <button
                type="button"
                className={
                  "min-h-11 px-1 text-sm font-semibold text-[#775e65] hover:underline " +
                  (review ? "col-span-2 row-start-3 sm:mr-auto" : "mr-auto")
                }
                onClick={cancel}
              >
                {header.cancel}
              </button>
              {step !== "template" && (
                <button
                  type="button"
                  className={secondary + (review ? " max-sm:px-2" : "")}
                  onClick={() => goTo({ step: review || step === "design" ? "details" : "template" })}
                >
                  {review ? <Pencil size={16} aria-hidden /> : <ArrowLeft size={16} aria-hidden />}
                  {review ? copy.edit : step === "details" ? copy.template : copy.back}
                </button>
              )}
              {review ? (
                <>
                  <button
                    type="button"
                    className={secondary + " max-sm:px-2"}
                    onClick={() => processInvitation("save", review)}
                  >
                    <Save size={16} aria-hidden />
                    {busyAction === "save" ? (
                      copy.saving
                    ) : (
                      <>
                        <span className="sm:hidden">{copy.saveShort}</span>
                        <span className="hidden sm:inline">{copy.saveDraft}</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    className={primary + " col-span-2 max-sm:px-2"}
                    onClick={() => processInvitation("checkout", review)}
                  >
                    <ArrowRight size={16} aria-hidden />
                    {busyAction === "checkout" ? (
                      copy.checkingOut
                    ) : (
                      copy.saveAndCheckout
                    )}
                  </button>
                </>
              ) : (
                <>
                {step !== "details" && <button key={step} type="submit" className={primary}>
                  {step === "template" ? copy.continue : busy ? copy.checking : copy.reviewDetails}
                  <ArrowRight size={16} aria-hidden />
                </button>}
                </>
              )}
            </div>
          </fieldset>
        </form>
      )}
    </div>
  );
}
