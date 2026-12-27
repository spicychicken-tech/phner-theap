"use client";

import { ArrowLeft, ArrowRight, ChevronLeft, Pencil, Save } from "lucide-react";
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
import { InvitationEventForm, InvitationReview } from "./InvitationEventForm";
import { InvitationStepper } from "./InvitationStepper";
import { InvitationTemplateSelector, SelectedTemplate } from "./InvitationTemplateSelector";
import { builtInFor } from "@/lib/templates/builtins";
import { consumeDesign, type StudioTransfer } from "@/lib/templates/builtins/studio-transfer";
import { TemplatePreview } from "../templates/TemplatePreview";

type Stage =
  { step: "template" | "details"; review?: never } | { step: "review"; review: InvitationDetails };

const button =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition disabled:opacity-60 sm:px-5";
const secondary = button + " border border-[#e9e1d5] bg-white text-[#231d18] hover:border-[#b68638]/60";
const primary = button + " bg-[#721f24] text-white hover:bg-[#5c181c]";

export function HostCreateInvitationView({
  initialTemplateId = "",
}: {
  initialTemplateId?: string;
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
    setStage(next);
    heading.current?.focus();
  }

  function resetForm() {
    formRef.current?.reset();
    setTemplateId(initialTemplateId);
    setSavedDraftId(null);
    setDirty(false);
    goTo({ step: "template" });
  }

  function cancel() {
    if (dirty && !window.confirm(copy.discard)) return;
    resetForm();
    router.push(invitationsPath);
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
          router.replace(`${invitationsPath}?status=drafts&created=${persistedDraftId}`);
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
      requestAnimationFrame(() =>
        form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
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

  const templateError =
    templateId && !selected ? copy.unavailable : errors.templateId && copy.requiredTemplate;

  return (
    <div className="mx-auto max-w-4xl space-y-5 text-[#231d18]">
      <div>
        <button
          type="button"
          onClick={cancel}
          disabled={busy}
          className="mb-3 inline-flex items-center gap-1 text-sm text-[#746a61] hover:underline"
        >
          <ChevronLeft size={16} aria-hidden />
          {header.myInvitations}
        </button>
        <h1 ref={heading} tabIndex={-1} className="font-[var(--font-display)] text-2xl font-bold tracking-tight text-[#231d18] outline-none">
          {step === "review" ? copy.reviewHeading : copy.create}
        </h1>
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
            if (!(target instanceof HTMLInputElement)) return;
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
            <InvitationStepper current={step} locale={locale} onBack={(step) => goTo({ step })} />
            <div className="flex min-w-0 flex-col gap-5 rounded-3xl border border-[#e9e1d5] bg-[#fdfaf4] p-5 shadow-sm sm:px-7 sm:py-6">
              {/* Keep inputs mounted so going back never discards unsaved values. */}
              <div hidden={step !== "template"}>
                <InvitationTemplateSelector
                  locale={locale}
                  selected={selected}
                  options={options}
                  onSelect={setTemplateId}
                  onUse={(id) => {
                    setTemplateId(id);
                    goTo({ step: "details" });
                  }}
                  error={templateError}
                />
              </div>
              {step !== "template" && selected && (
                <SelectedTemplate
                  locale={locale}
                  selected={selected}
                  onChange={() => goTo({ step: "template" })}
                />
              )}
              <div hidden={step !== "details"} className="space-y-5">
                <InvitationEventForm locale={locale} errors={errors} design={design} defaultValues={initial} />
              </div>
              {review && <InvitationReview locale={locale} details={review} />}
              {review && selected && (
                <TemplatePreview template={selected} locale={locale} details={review} className={`${secondary} self-start`}>
                  {locale === "km" ? "មើលជាភ្ញៀវ" : "Preview as guest"}
                </TemplatePreview>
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
                  onClick={() => goTo({ step: review ? "details" : "template" })}
                >
                  {review ? <Pencil size={16} aria-hidden /> : <ArrowLeft size={16} aria-hidden />}
                  {review ? copy.edit : copy.back}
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
                <button key={step} type="submit" className={primary}>
                  {step === "template" ? copy.continue : busy ? copy.checking : copy.reviewDetails}
                  <ArrowRight size={16} aria-hidden />
                </button>
              )}
            </div>
          </fieldset>
        </form>
      )}
    </div>
  );
}
