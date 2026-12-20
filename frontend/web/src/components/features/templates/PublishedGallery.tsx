import { Suspense } from "react";
import { connection } from "next/server";
import { apiFetch } from "@/lib/api-client";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/messages";
import { TemplateBrowser, type PublishedTemplate } from "./TemplateBrowser";

type Props = { locale: Locale; copy: Messages["home"]; featured?: boolean };

async function Gallery(props: Props) {
  await connection();
  const catalog = await apiFetch<PublishedTemplate[]>("/templates", {cache:"no-store"}).catch(() => null);
  return <TemplateBrowser {...props} catalog={catalog}/>;
}

export function PublishedGallery(props: Props) {
  return <Suspense fallback={<p role="status">{props.locale === "km" ? "កំពុងផ្ទុកគំរូ…" : "Loading templates…"}</p>}>
    <Gallery {...props}/>
  </Suspense>;
}
