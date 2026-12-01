// The Grove logo: white leaf in a green circle, next to the lowercase wordmark.
// Used on the map pill, the desktop top bar, sign-in and the business dashboard.
export function Logo({ className = "", compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 whitespace-nowrap ${className}`}>
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-green">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14" />
          <path d="M5 19 13 11" />
        </svg>
      </span>
      <span className={`font-heading leading-none font-extrabold tracking-[-0.5px] text-green-dark ${compact ? "text-[22px]" : "text-2xl"}`}>grove</span>
    </span>
  );
}
