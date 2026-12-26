import type { ReactNode } from "react";
import { Bilingual } from "@/components/layout/Bilingual";

export const card =
  "min-w-0 rounded-2xl border border-[#efdde0] bg-white p-5 shadow-[0_4px_18px_#48232d06] sm:p-6";
export const action =
  "inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-full border border-[#ead3d8] px-4 py-2 text-sm font-medium transition-colors hover:bg-[var(--nav-cream)] focus-visible:outline-offset-4 disabled:cursor-wait disabled:opacity-60";
export const primary =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--nav-plum)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#b65069] focus-visible:outline-offset-4 disabled:cursor-wait disabled:opacity-60";

export function OrderHeading({
  title,
  subtitle,
}: {
  title: { en: string; km: string };
  subtitle: { en: string; km: string };
}) {
  return (
    <header className="mb-6">
      <h1 className="text-2xl font-bold tracking-tight text-[#48232d]">
        <Bilingual {...title} />
      </h1>
      <p className="mt-2 text-sm leading-6 text-[#6b5359]">
        <Bilingual {...subtitle} />
      </p>
    </header>
  );
}

export function OrderRow({ en, km, children }: { en: string; km: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(6rem,1fr)_minmax(0,2fr)] items-center gap-3">
      <dt className="text-sm">
        <Bilingual en={en} km={km} />
      </dt>
      <dd className="text-right wrap-anywhere tabular-nums">{children}</dd>
    </div>
  );
}
