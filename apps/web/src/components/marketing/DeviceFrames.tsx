/** Device frames drawn in CSS. Whatever is inside them is a real, live component. */

export function BrowserFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-xl border border-plum/10 bg-white shadow-[0_18px_40px_-24px_rgba(43,22,49,0.45)]">
      <div className="flex items-center gap-1.5 border-b border-plum/10 bg-porcelain px-3 py-2" aria-hidden>
        <span className="size-2 rounded-full bg-plum/15" />
        <span className="size-2 rounded-full bg-plum/15" />
        <span className="size-2 rounded-full bg-plum/15" />
      </div>
      {children}
    </div>
  );
}
