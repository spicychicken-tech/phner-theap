import Image from "next/image";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import type { Messages } from "@/i18n/messages";
import { TemplateSection } from "./TemplateSection";
import type { LotusDesign } from "@/lib/templates/catalog";
import styles from "@/styles/LotusPreview.module.css";

function Corners() {
  return [0, 1, 2, 3].map(i => <span key={i} className={styles.corners} />);
}

export function LotusCover({ design }: { design: LotusDesign }) {
  return <TemplateSection design={design} sectionId="cover" className={styles.cover} />;
}

function Envelope({ envelope }: Pick<LotusDesign, "envelope">) {
  return (
    <div className={styles.envelope} lang="km" aria-hidden="true">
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

export function LotusEnvelope({ copy, design }: { design: LotusDesign; copy: Messages["home"]["lotusPreview"] }) {
  const [stage, setStage] = useState<"cover" | "opening" | "film" | "details" | "failed">("cover");
  const [loading, setLoading] = useState(true);
  const opening = stage === "opening";
  const film = stage === "film";

  return (
    <div data-lotus="" className={styles.preview}>
      {stage === "cover" ? (
        <button className={styles.start} aria-label={copy.open}
          onClick={() => {
            setLoading(true);
            setStage(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "details" : "opening");
          }}>
          <LotusCover design={design} />
        </button>
      ) : (
        <button className={styles.back} aria-label={copy.back} onClick={() => setStage("cover")}>
          <ArrowLeft size={19} />
        </button>
      )}
      {!opening && !film && <span className={styles.names} lang="km">{design.envelope.names}</span>}
      {opening && (
        <div className={styles.scene} onAnimationEnd={(event) => {
          if (event.target === event.currentTarget) setStage("film");
        }}>
          <Corners />
          <strong lang="km">{design.envelope.heading}</strong>
          <Envelope envelope={design.envelope} />
        </div>
      )}
      {(opening || film) && (
        <button className={styles.skip} onClick={() => setStage("details")}>{copy.skip}</button>
      )}
      {film && (
        <>
          <video src={design.assets[design.envelope.filmAssetId]} muted autoPlay playsInline
            onPlaying={() => setLoading(false)} onWaiting={() => setLoading(true)}
            onError={() => setStage("failed")} onEnded={() => setStage("details")} />
          {loading && <span className={styles.notice} role="status">{copy.loading}</span>}
        </>
      )}
      {(stage === "details" || stage === "failed") && (
        <div className={styles.pages}>
          <TemplateSection design={design} sectionId="details" className={styles.details} />
          <Image src={design.assets[design.envelope.photoAssetId]} width={960} height={640} alt="" unoptimized />
        </div>
      )}
      {stage === "failed" && <span role="status" className={styles.notice}>{copy.unavailable}</span>}
    </div>
  );
}
