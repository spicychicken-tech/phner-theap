"use client";

import { Eye, Save, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { localizePath, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { ApiError } from "@/lib/api-client";
import { addInvitation } from "@/lib/cart";
import { readInvitation, type FormErrors } from "@/lib/invitation-form";
import {
  publishInvitation,
  updateInvitationDraft,
  type InvitationDraft,
} from "@/lib/invitations";
import { InvitationEventForm } from "./InvitationEventForm";

interface InvitationEditModalProps {
  invitation: InvitationDraft | null;
  locale: Locale;
  onClose: () => void;
  onSaved: (updated: InvitationDraft, publishedNow: boolean) => void;
}

export function InvitationEditModal({
  invitation,
  locale,
  onClose,
  onSaved,
}: InvitationEditModalProps) {
  if (!invitation) return null;

  return (
    <InvitationEditModalContent
      key={`${invitation.id}-${invitation.status}`}
      invitation={invitation}
      locale={locale}
      onClose={onClose}
      onSaved={onSaved}
    />
  );
}

function InvitationEditModalContent({
  invitation,
  locale,
  onClose,
  onSaved,
}: {
  invitation: InvitationDraft;
  locale: Locale;
  onClose: () => void;
  onSaved: (updated: InvitationDraft, publishedNow: boolean) => void;
}) {
  const isKhmer = locale === "km";
  const router = useRouter();
  const { invitation: copy, header } = getMessages(locale);
  const [errors, setErrors] = useState<FormErrors>({});
  const [failure, setFailure] = useState("");
  const [busyAction, setBusyAction] = useState<"save" | "publish" | "checkout" | null>(null);
  const busy = busyAction !== null;

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !busy) {
        onClose();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [busy, onClose]);

  async function saveFromForm(form: HTMLFormElement, publishAfterSave: boolean) {
    if (busy) return;
    if (publishAfterSave && !invitation.premium) {
      setFailure(copy.paymentRequired);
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

    setBusyAction(publishAfterSave ? "publish" : "save");
    try {
      const updated = await updateInvitationDraft(invitation.id, {
        title: result.data.title,
        event: result.data.event,
      });
      if (publishAfterSave) {
        const published = await publishInvitation(invitation.id);
        onSaved({ ...updated, status: published.status }, true);
      } else {
        onSaved(updated, false);
      }
    } catch (error) {
      const status = error instanceof ApiError ? error.status : undefined;
      if (publishAfterSave && status === 403) {
        setFailure(copy.paymentRequired);
      } else if (status === 401 || status === 403) {
        setFailure(copy.signInAgain);
      } else if (status === 400) {
        setFailure(copy.invalidDetails);
      } else {
        setFailure(
          publishAfterSave
            ? isKhmer
              ? "មិនអាចរក្សាទុក និងផ្សាយធៀបបានទេ។ សូមសាកម្ដងទៀត។"
              : "Could not save and publish the invitation. Please try again."
            : isKhmer
              ? "មិនអាចរក្សាទុកការកែប្រែបានទេ។ សូមសាកម្ដងទៀត។"
              : "Could not save your changes. Please try again."
        );
      }
    } finally {
      setBusyAction(null);
    }
  }

  async function checkoutFromForm(form: HTMLFormElement) {
    if (busy) return;
    const result = readInvitation(new FormData(form));
    setErrors(result.errors);
    setFailure("");
    if (Object.keys(result.errors).length) {
      requestAnimationFrame(() =>
        form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      );
      return;
    }

    setBusyAction("checkout");
    try {
      await updateInvitationDraft(invitation.id, {
        title: result.data.title,
        event: result.data.event,
      });
      await addInvitation(invitation.id);
      router.push(localizePath(locale, "/orders"));
    } catch (error) {
      const status = error instanceof ApiError ? error.status : undefined;
      if (status === 401 || status === 403) {
        setFailure(copy.signInAgain);
      } else if (status === 409) {
        router.push(localizePath(locale, "/orders"));
      } else if (status === 400) {
        setFailure(copy.invalidDetails);
      } else {
        setFailure(
          isKhmer
            ? "មិនអាចចាប់ផ្តើមការទូទាត់បានទេ។ សេចក្តីព្រាងរបស់អ្នកនៅតែរក្សាទុក។"
            : "Could not start checkout. Your saved draft is still available."
        );
      }
    } finally {
      setBusyAction(null);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void saveFromForm(event.currentTarget, false);
  }

  return (
    <div
      role="presentation"
      onClick={() => {
        if (!busy) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#231016]/50 p-4 backdrop-blur-[3px]"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-invitation-dialog-title"
        onClick={(event) => event.stopPropagation()}
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#efe2e5] bg-white shadow-2xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[#f2e6e9] bg-[#fffaf9] px-6 py-4">
          <div className="min-w-0">
            <h2
              id="edit-invitation-dialog-title"
              className="truncate text-lg font-bold text-[#48232d]"
            >
              {isKhmer ? "កែប្រែព័ត៌មានធៀប" : "Edit Invitation Details"}
            </h2>
            <p className="mt-0.5 text-xs text-[#6b5359]">
              {invitation.status === "published"
                ? isKhmer
                  ? "ស្ថានភាពបច្ចុប្បន្ន៖ បានផ្សាយ"
                  : "Current status: Published"
                : isKhmer
                  ? "ស្ថានភាពបច្ចុប្បន្ន៖ សេចក្តីព្រាង"
                  : "Current status: Draft"}
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            aria-label={isKhmer ? "បិទ" : "Close"}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#e6d5d9] bg-white text-[#48232d] transition hover:bg-[#fdf1f3] disabled:opacity-60"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <form
          noValidate
          onSubmit={handleSubmit}
          onChange={(event) => {
            const target = event.target;
            if (!(target instanceof HTMLInputElement)) return;
            setFailure("");
            setErrors((previous) => ({
              ...previous,
              [target.name]: undefined,
              ...(target.name === "startTime" && { endTime: undefined }),
            }));
          }}
          className="space-y-5 p-6 text-[#48232d]"
        >
          <input type="hidden" name="templateId" value={invitation.templateId} />
          <fieldset disabled={busy} className="space-y-5">
            <InvitationEventForm
              locale={locale}
              errors={errors}
              defaultValues={invitation}
            />
          </fieldset>

          {failure && (
            <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
              {failure}
            </p>
          )}
          {invitation.status === "draft" && !invitation.premium && (
            <p role="status" className="text-sm text-[#714735]">
              {copy.paymentRequired}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#f2e6e9] pt-4">
            <button
              type="button"
              disabled={busy}
              onClick={onClose}
              className="mr-auto min-h-10 cursor-pointer px-2 text-sm font-semibold text-[#775e65] hover:underline disabled:opacity-60"
            >
              {header.cancel}
            </button>

            <button
              type="submit"
              disabled={busy}
              className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-full border border-[#e6d5d9] bg-white px-4 py-2 text-sm font-semibold text-[#48232d] transition hover:border-[#48232d] disabled:opacity-60"
            >
              <Save size={15} aria-hidden="true" />
              <span>
                {busyAction === "save"
                  ? copy.saving
                  : invitation.status === "draft"
                    ? copy.saveDraft
                    : isKhmer
                      ? "រក្សាទុកការកែប្រែ"
                      : "Save changes"}
              </span>
            </button>

            {invitation.status === "draft" && !invitation.premium && (
              <button
                type="button"
                disabled={busy}
                onClick={(event) => {
                  const form = event.currentTarget.form;
                  if (form) void checkoutFromForm(form);
                }}
                className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#48232d] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#5e2f3c] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busyAction === "checkout"
                  ? isKhmer
                    ? "កំពុងបើកការទូទាត់…"
                    : "Opening checkout…"
                  : isKhmer
                    ? "ទូទាត់ប្រាក់"
                    : "Checkout"}
              </button>
            )}

            {invitation.status === "draft" && (
              <button
                type="button"
                disabled={busy || !invitation.premium}
                title={!invitation.premium ? copy.paymentRequired : undefined}
                onClick={(event) => {
                  const form = event.currentTarget.form;
                  if (form) void saveFromForm(form, true);
                }}
                className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#48232d] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#5e2f3c] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Eye size={15} aria-hidden="true" />
                <span>
                  {busyAction === "publish"
                    ? copy.publishing
                    : isKhmer
                      ? "រក្សាទុក និងផ្សាយ"
                      : "Save & Publish"}
                </span>
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
