export function CambodiaFlagIcon({ className = "h-3.5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 18"
      aria-hidden="true"
      className={`shrink-0 rounded-[3px] ring-1 ring-black/15 ${className}`}
    >
      <rect width="24" height="18" fill="#032EA1" />
      <rect y="4.5" width="24" height="9" fill="#E00025" />
      <path
        d="M12 6.2l.8 1.5h1l.5 1.3h1v2.8H8.7V9h1l.5-1.3h1L12 6.2z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function UkFlagIcon({ className = "h-3.5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 18"
      aria-hidden="true"
      className={`shrink-0 rounded-[3px] ring-1 ring-black/15 ${className}`}
    >
      <rect width="24" height="18" fill="#012169" />
      <path d="M0 0L24 18M24 0L0 18" stroke="#FFFFFF" strokeWidth="3.2" />
      <path d="M0 0L24 18M24 0L0 18" stroke="#C8102E" strokeWidth="1.6" />
      <path d="M12 0V18M0 9H24" stroke="#FFFFFF" strokeWidth="5" />
      <path d="M12 0V18M0 9H24" stroke="#C8102E" strokeWidth="3" />
    </svg>
  );
}
