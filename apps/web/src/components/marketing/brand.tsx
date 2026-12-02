/** Shared marketing-site pieces usable from server and client components alike. */

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`text-[1.3rem] font-extrabold leading-none tracking-[-0.04em] ${className}`}>
      Glam Site <span className="font-editorial text-[1.5rem] font-normal italic tracking-[-0.01em]">Studios</span>
    </span>
  );
}

/** The one primary button: cherry lacquer pill. Size comes from the caller. */
export const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-full bg-lacquer font-semibold text-ivory shadow-[0_14px_30px_-14px_rgba(142,31,58,0.75)] transition-[background-color,transform] duration-150 hover:-translate-y-px hover:bg-lacquer-dark active:translate-y-0 active:scale-[0.98]";

/** The one secondary button: outlined pill. */
export const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-full border border-espresso/20 font-semibold text-espresso transition-[border-color,background-color,transform] duration-150 hover:-translate-y-px hover:border-espresso hover:bg-white/60 active:translate-y-0 active:scale-[0.98]";

/** Small uppercase label above a heading. */
export const eyebrow = "text-xs font-semibold uppercase tracking-[0.18em] text-lacquer";

/** Section headline: bold, tight Manrope, with an optional editorial italic phrase inside it. */
export const sectionHeading = "text-[2.5rem] font-extrabold leading-[0.98] tracking-[-0.045em] sm:text-5xl lg:text-[3.6rem]";

export function Accent({ children }: { children: React.ReactNode }) {
  return <em className="font-editorial text-[1.12em] font-normal italic tracking-[-0.02em]">{children}</em>;
}
