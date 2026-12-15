"use client";

import { useState } from "react";
import { changePassword, extractApiMessage } from "@/lib/auth";

export default function HostDashboardPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleRenewPassword(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New passwords do not match");
      return;
    }

    setSubmitting(true);
    try {
      const res = await changePassword({ currentPassword, newPassword });
      setSuccess(res.message);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(extractApiMessage(err, "Could not update password"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[#f1dfe2] bg-white p-6">
        <h1 className="text-xl font-bold text-[#1f2433]">Host Dashboard</h1>
        <p className="mt-1 text-sm text-[#5a6478]">
          Protected route active (PT-009). Dashboard &amp; invitations UI will
          be built in T300.
        </p>
      </section>

      <section id="account" className="max-w-md rounded-xl border border-[#f1dfe2] bg-white p-6">
        <h2 className="text-base font-semibold text-[#1f2433]">
          Renew Password
        </h2>
        <form onSubmit={handleRenewPassword} className="mt-4 space-y-3">
          {error ? (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-[#c0392b]"
            >
              {error}
            </div>
          ) : null}

          {success ? (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-[#2e7d5b]">
              {success}
            </div>
          ) : null}

          <div>
            <label
              htmlFor="current-pw"
              className="mb-1 block text-xs font-medium text-[#1f2433]"
            >
              Current password
            </label>
            <input
              id="current-pw"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded-lg border border-[#f1dfe2] px-3 py-2 text-sm outline-none focus:border-[#48232d]"
            />
          </div>

          <div>
            <label
              htmlFor="new-pw"
              className="mb-1 block text-xs font-medium text-[#1f2433]"
            >
              New password (min 8 characters)
            </label>
            <input
              id="new-pw"
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-lg border border-[#f1dfe2] px-3 py-2 text-sm outline-none focus:border-[#48232d]"
            />
          </div>

          <div>
            <label
              htmlFor="confirm-pw"
              className="mb-1 block text-xs font-medium text-[#1f2433]"
            >
              Confirm new password
            </label>
            <input
              id="confirm-pw"
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-lg border border-[#f1dfe2] px-3 py-2 text-sm outline-none focus:border-[#48232d]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-[#48232d] px-4 py-2 text-sm font-medium text-[#f9e9eb] transition hover:bg-[#5e2f3c] disabled:opacity-60"
          >
            {submitting ? "Updating..." : "Update password"}
          </button>
        </form>
      </section>
    </div>
  );
}
