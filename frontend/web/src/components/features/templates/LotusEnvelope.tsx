import Image from "next/image";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import type { Messages } from "@/i18n/messages";
import { openingStage } from "@/lib/templates/resolve-design";
import { TemplateSection } from "./TemplateSection";
import type { LotusDesign } from "@/lib/templates/catalog";
import { resolveTemplateAsset } from "../../../../../shared/src/templates/assets";
import styles from "@/styles/LotusPreview.module.css";

function Corners() {
  return [0, 1, 2, 3].map(i => <span key={i} className={styles.corners} />);
}

export function LotusCover({ design }: { design: LotusDesign }) {
  return <TemplateSection design={design} sectionId="cover" className={styles.cover} />;
}

function Envelope({ envelope, locale }: {
  envelope: Omit<LotusDesign["envelope"], "filmAssetId" | "photoAssetId">;
  locale: string;
}) {
  return (
    <div className={styles.envelope} lang={locale} aria-hidden="true">
      <div className={styles.flap}>{envelope.names}</div>
      <div className={styles.letter}>
        <Corners />
        <span>{envelope.welcome}</span>
        <strong>{envelope.guest}</strong>
        <span>{envelope.date}</span>
      </div>
      <div className={styles.pocket}>{envelope.date}</div>
      <div className={styles.seal} />
    </div>
  );
}

type GuestOpening = {
  locale: "km" | "en";
  title: string;
  date: string;
  welcome: string;
  onOpen: () => void;
};

export function LotusEnvelope({ copy, design, guest }: {
  design: LotusDesign;
  copy: Messages["home"]["lotusPreview"];
  guest?: GuestOpening;
}) {
  const envelope = guest
    ? { names: "", heading: guest.title, welcome: guest.welcome, guest: "", date: guest.date }
    : design.envelope;
  const background = resolveTemplateAsset(design.assets, "splash", "image");
  const [stage, setStage] = useState<"cover" | "opening" | "film" | "details" | "failed">("cover");
  const [loading, setLoading] = useState(true);
  function showDetails() {
    if (guest) guest.onOpen();
    else setStage("details");
  }
  const opening = stage === "opening";
  const film = stage === "film";
  const filmSrc = resolveTemplateAsset(design.assets, design.envelope.filmAssetId, "video");
  const photoSrc = resolveTemplateAsset(design.assets, design.envelope.photoAssetId, "image");

  return (
    <div data-lotus="" className={styles.preview}>
      {stage === "cover" ? (
        <button type="button" className={styles.start} aria-label={copy.open}
          onClick={() => {
            setLoading(true);
            const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            if (openingStage(design.opening, reducedMotion) === "details") showDetails();
            else setStage("opening");
          }}>
          {guest ? (
            <span className={styles.cover} style={{
              backgroundColor: design.theme.background,
              backgroundImage: background ? `url("${background}")` : undefined,
              backgroundSize: "cover",
              color: design.theme.ink,
            }}>
              <span className="max-w-[80cqw] wrap-anywhere">{guest.title}</span>
              <span>{guest.date}</span>
              <span className="text-[4cqw] underline">{copy.open}</span>
            </span>
          ) : <LotusCover design={design} />}
        </button>
      ) : (
        <button type="button" className={styles.back} aria-label={copy.back} onClick={() => setStage("cover")}>
          <ArrowLeft size={19} />
        </button>
      )}
      {!guest && !opening && !film && <span className={styles.names} lang="km">{design.envelope.names}</span>}
      {opening && (
        <div className={styles.scene} onAnimationEnd={(event) => {
          if (event.target !== event.currentTarget) return;
          if (!guest && filmSrc) setStage("film");
          else showDetails();
        }}>
          <Corners />
          <strong lang={guest?.locale ?? "km"}>{envelope.heading}</strong>
          <Envelope envelope={envelope} locale={guest?.locale ?? "km"} />
        </div>
      )}
      {(opening || film) && (
        <button type="button" className={styles.skip} onClick={showDetails}>{copy.skip}</button>
      )}
      {film && (
        <>
          <video src={filmSrc} muted autoPlay playsInline
            onPlaying={() => setLoading(false)} onWaiting={() => setLoading(true)}
            onError={() => setStage("failed")} onEnded={() => setStage("details")} />
          {loading && <span className={styles.notice} role="status">{copy.loading}</span>}
        </>
      )}
      {(stage === "details" || stage === "failed") && (
        <div className={styles.pages}>
          <TemplateSection design={design} sectionId="details" className={styles.details} />
          {photoSrc && <Image src={photoSrc} width={960} height={640} alt="" unoptimized />}
        </div>
      )}
      {stage === "failed" && <span role="status" className={styles.notice}>{copy.unavailable}</span>}
    </div>
  );
}
