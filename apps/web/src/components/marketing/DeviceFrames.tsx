/** Device frames drawn in CSS. Whatever is inside them is a live component or a template screenshot. */

export function LaptopFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full">
      <div className="overflow-hidden rounded-t-[0.9rem] border-[0.45rem] border-b-0 border-espresso bg-espresso shadow-[0_28px_50px_-30px_rgba(28,19,22,0.6)]">
        <div className="overflow-hidden rounded-[0.15rem]">{children}</div>
      </div>
      <div aria-hidden className="relative h-[0.8rem] rounded-b-md bg-gradient-to-b from-[#e2d6cc] to-[#c9b9ac]">
        <div className="absolute left-1/2 top-0 h-[3px] w-[22%] -translate-x-1/2 rounded-b-full bg-[#b5a394]" />
      </div>
    </div>
  );
}

export function BrowserFrame({ children, address }: { children: React.ReactNode; address?: string }) {
  return (
    <div className="overflow-hidden rounded-[0.6rem] border border-espresso/10 bg-white shadow-[0_24px_50px_-28px_rgba(28,19,22,0.5)]">
      <div className="flex items-center gap-1.5 border-b border-espresso/10 bg-ivory px-3 py-2" aria-hidden>
        <span className="size-2 rounded-full bg-espresso/15" />
        <span className="size-2 rounded-full bg-espresso/15" />
        <span className="size-2 rounded-full bg-espresso/15" />
        {address ? (
          <span className="mx-auto truncate rounded-full bg-white px-3 py-0.5 text-[10px] font-medium text-smoke">{address}</span>
        ) : null}
      </div>
      {children}
    </div>
  );
}

/** A phone drawn in CSS; the screen keeps a 390 x 780 ratio. */
export function PhoneFrame({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`relative rounded-[2.4rem] bg-espresso p-[0.55rem] shadow-[0_40px_70px_-35px_rgba(28,19,22,0.75)] ring-1 ring-white/10 ${className}`}
    >
      <div className="relative aspect-[390/780] overflow-hidden rounded-[1.9rem] bg-white">
        <span aria-hidden className="absolute left-1/2 top-2 z-20 h-[1.15rem] w-[34%] -translate-x-1/2 rounded-full bg-espresso" />
        {children}
      </div>
    </div>
  );
}
