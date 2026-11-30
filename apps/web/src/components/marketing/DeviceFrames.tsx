/** Device frames drawn in CSS. Whatever is inside them is a real, live component. */

export function LaptopFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full">
      <div className="overflow-hidden rounded-t-xl border-[0.5rem] border-b-0 border-plum bg-plum shadow-[0_24px_50px_-28px_rgba(43,22,49,0.55)]">
        <div className="overflow-hidden rounded-[0.15rem]">{children}</div>
      </div>
      {/* Keyboard deck */}
      <div aria-hidden className="relative h-[0.85rem] rounded-b-md bg-gradient-to-b from-[#ddd2d6] to-[#c7b9c0]">
        <div className="absolute left-1/2 top-0 h-[3px] w-[22%] -translate-x-1/2 rounded-b-full bg-[#b3a2aa]" />
      </div>
    </div>
  );
}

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
