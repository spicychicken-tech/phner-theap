import Image from "next/image";
import type { CSSProperties } from "react";
import { coverSamples, royalLotus, type Design } from "@/lib/templates/catalog";
import { LotusCover } from "./LotusEnvelope";
import styles from "@/styles/TemplateGallery.module.css";

const ornaments = {
  engagement: "M90 92Q45 48 90 4Q135 48 90 92Z",
  birthday: "M90 90L87 42L90 31L93 42ZM90 19a4 4 0 1 1 0 .1",
  housewarming: "M90 91V25Q60 25 60 55T90 91ZM90 76Q113 68 113 47Q90 47 90 76",
  graduation: "M90 92L73 55L90 5L107 55ZM90 80L84 55L90 38L96 55Z",
};

export function InvitationCover({ design }: { design: Design }) {
  if (design.preset === "lotus-envelope") return <LotusCover design={royalLotus} />;
  const colors = { color: design.ink, "--cover-panel": design.panel } as CSSProperties;

  const { title, mark, subtitle } = coverSamples[design.occasion];
  if (design.preset === "ornament-cover") {
    const ornament = ornaments[design.occasion];
    return (
      <span className={styles.cover} style={colors} aria-hidden="true" lang="en">
        <svg className={styles.art} viewBox="0 0 180 320" fill="none" stroke="currentColor" strokeWidth=".65">
          {[0, 180].map((angle) => (
            <g key={angle} transform={`rotate(${angle} 90 160)`}>
              {Array.from({ length: 13 }, (_, i) => (
                <path key={i} d={ornament} transform={`rotate(${(i - 6) * 15} 90 4)`} />
              ))}
              <path d="M90 93Q91 101 98 102Q91 103 90 111Q89 103 82 102Q89 101 90 93Z" fill="currentColor" />
            </g>
          ))}
        </svg>
        <span className={styles.lettering}>
          <small>{title}</small>
          <span>{mark}</span>
          <small>{subtitle}</small>
        </span>
      </span>
    );
  }

  return (
    <span className={styles.cover} style={colors} aria-hidden="true" lang="en">
      <Image key={design.id} src={design.thumbnail} alt="" fill unoptimized
        onError={(event) => { event.currentTarget.hidden = true; }} />
      <span className={styles.type}>
        <small>{title}</small>
        <span>{mark}</span>
        <small>{subtitle}</small>
      </span>
    </span>
  );
}
