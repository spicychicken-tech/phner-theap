export function Bilingual({ en, km }: { en: string; km: string }) {
  return (
    <span className="flex flex-col gap-0.5 leading-snug">
      <span lang="en">{en}</span>
      <span lang="km" className="text-[max(0.75rem,0.45em)] leading-relaxed">
        {km}
      </span>
    </span>
  );
}
