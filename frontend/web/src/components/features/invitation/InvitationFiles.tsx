import Image from "next/image";
import { Download, FileText, Trash2 } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { InvitationFile } from "@/lib/invitation-files";

export function InvitationFiles({ files, locale, base, remove, busy }: {
  files?: InvitationFile[];
  locale: Locale;
  base: string;
  remove?: (id: string) => void;
  busy?: boolean;
}) {
  if (!files?.length) return null;
  const km = locale === "km";
  return (
    <section className="my-4 rounded-2xl border border-[#e8dcd1] bg-white p-4 text-left text-[#48232d]">
      <h2 className="mb-3 text-base font-semibold">{km ? "រូបថត និងឯកសារ" : "Photos and files"}</h2>
      <ul className="grid gap-3">
        {files.map(({ id, mimeType, sizeBytes }, index) => {
          const photo = mimeType === "image/webp";
          const kind = photo ? (km ? "រូបថត" : "Photo") : mimeType === "text/plain" ? "TXT" : "PDF";
          const label = kind + " " + (index + 1);
          const url = base + "/" + encodeURIComponent(id);
          return (
            <li key={id} className="min-w-0 overflow-hidden rounded-xl border border-[#eee2d9]">
              {photo && (
                <a href={url} target="_blank" rel="noreferrer">
                  <Image src={url} alt={label} width={1600} height={1600} unoptimized
                    crossOrigin={remove ? "use-credentials" : undefined} referrerPolicy="no-referrer"
                    className="h-auto max-h-[60vh] w-full bg-[#fcf8f3] object-contain" />
                </a>
              )}
              <div className="flex items-center gap-2 px-3 text-sm">
                <a href={url} target="_blank" rel="noreferrer"
                  className="flex min-h-11 flex-1 items-center gap-2 font-semibold hover:underline">
                  {!photo && <FileText size={17} aria-hidden />}
                  {label}
                  <span className="text-xs font-normal text-[#755e58]">{Math.ceil(sizeBytes / 1024)} KB</span>
                  {!photo && <Download size={16} aria-label={km ? "ទាញយក" : "Download"} />}
                </a>
                {remove && (
                  <button type="button" aria-label={(km ? "លុប " : "Remove ") + label}
                    onClick={() => remove(id)} disabled={busy}
                    className="flex size-11 items-center justify-center rounded-full text-[#902633] hover:bg-rose-50 disabled:opacity-50">
                    <Trash2 size={17} aria-hidden />
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function GuestFiles({ slug, files, locale }: {
  slug: string; files?: InvitationFile[]; locale: Locale;
}) {
  return <InvitationFiles files={files} locale={locale} base={`/api/v1/guest/invitations/${encodeURIComponent(slug)}/files`} />;
}
