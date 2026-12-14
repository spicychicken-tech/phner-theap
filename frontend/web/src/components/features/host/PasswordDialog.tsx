"use client";

import { type RefObject, useEffect, useState } from "react";
import { Lock, X } from "lucide-react";
import { AuthField } from "@/components/features/auth/AuthField";
import { changePassword, extractApiMessage } from "@/lib/auth";
import type { Messages } from "@/i18n/messages";
import styles from "@/styles/Host.module.css";

export function PasswordDialog({
  copy,
  ref: dialog,
}: {
  copy: Messages["host"];
  ref: RefObject<HTMLDialogElement | null>;
}) {
  const [current, setCurrent] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);
  const [formKey, setFormKey] = useState(0);

  useEffect(() => {
    if (!success) return;
    const timer = window.setTimeout(() => setSuccess(false), 3500);
    return () => window.clearTimeout(timer);
  }, [success]);

  function clearFields() {
    setCurrent("");
    setPassword("");
    setConfirm("");
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSuccess(false);
    setError("");
    if (!current || password.length < 8) return setError(copy.passwordLength);
    if (password !== confirm) return setError(copy.mismatch);
    setBusy(true);
    try {
      await changePassword({ currentPassword: current, newPassword: password });
      dialog.current?.close();
      setSuccess(true);
    } catch (err) {
      setError(extractApiMessage(err, copy.passwordError));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <dialog
        ref={dialog}
        aria-labelledby="password-title"
        onClose={() => {
          clearFields();
          setError("");
          // Reset the password visibility toggles before the next opening.
          setFormKey((key) => key + 1);
        }}
      >
        <div className="mb-5 flex items-center justify-between gap-2">
          <h2 id="password-title">{copy.password}</h2>
          <button type="button" aria-label={copy.close} onClick={() => dialog.current?.close()}>
            <X size={20} />
          </button>
        </div>
        <form key={formKey} onSubmit={submit} onChange={() => setError("")}>
          <fieldset disabled={busy}>
            <AuthField
              id="current-pw"
              autoComplete="current-password"
              type="password"
              icon={<Lock size={16} />}
              label={copy.current}
              placeholder=""
              value={current}
              onChange={setCurrent}
              showPasswordToggle
            />
            <AuthField
              id="new-pw"
              autoComplete="new-password"
              type="password"
              icon={<Lock size={16} />}
              label={copy.newPassword}
              placeholder={copy.minimum}
              value={password}
              onChange={setPassword}
              showPasswordToggle
            />
            <AuthField
              id="confirm-pw"
              autoComplete="new-password"
              type="password"
              icon={<Lock size={16} />}
              label={copy.confirm}
              placeholder=""
              value={confirm}
              onChange={setConfirm}
              showPasswordToggle
            />
            {error && (
              <p role="alert" className="mb-3 text-red-800">
                {error}
              </p>
            )}
            <button type="submit" className="w-full">
              {busy ? copy.saving : copy.password}
            </button>
          </fieldset>
        </form>
      </dialog>
      {success && (
        <p role="status" className={styles.notice}>
          {copy.updated}
        </p>
      )}
    </>
  );
}
