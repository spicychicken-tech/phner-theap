import type { ReactNode } from "react";
import { Bilingual } from "@/components/layout/Bilingual";

export const card = "min-w-0 rounded-lg border border-[#e2cebc] bg-[#fdfbf8] p-5";
export const action =
  "inline-flex items-center gap-2 rounded-md border border-[#e2cebc] px-3 py-2 text-sm transition hover:bg-[#f2e7da] focus-visible:outline-offset-4";
export const primary = action + " border-transparent bg-[#210e13] text-white hover:bg-[#54202c]";

export function OrderHeading({
  title,
  subtitle,
}: {
  title: { en: string; km: string };
  subtitle: { en: string; km: string };
}) {
  return (
    <header className="mb-5">
      <h1 className="font-en text-3xl sm:text-[2.5rem]">
        <Bilingual {...title} />
      </h1>
      <p className="mt-4 text-[15px] text-[#714735]">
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
