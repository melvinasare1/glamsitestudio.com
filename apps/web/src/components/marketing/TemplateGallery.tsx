import { LaptopFrame } from "./DeviceFrames";
import { SitePreview } from "./SitePreview";

/**
 * Template cards. Live templates show the real template rendered with demo
 * content; templates still being designed show a coded "coming soon" panel.
 */
const CARDS: { name: string; templateId: string | null }[] = [
  { name: "Hair Salon", templateId: "luxe" },
  { name: "Nail Studio", templateId: null },
  { name: "Barbershop", templateId: "barber" },
  { name: "Lash & Brow", templateId: null },
  { name: "Heavenly Massage", templateId: "heavenly-massage" },
];

function ComingSoonPanel({ name }: { name: string }) {
  return (
    <div className="flex aspect-[1280/900] flex-col items-center justify-center gap-2 bg-white p-6 text-center">
      <span className="font-didone text-3xl leading-none">{name}</span>
      <span className="text-sm text-mauve">In design now</span>
    </div>
  );
}

export function TemplateGallery() {
  return (
    <ul className="mt-12 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
      {CARDS.map((card) => {
        const body = (
          <>
            <div className="rounded-2xl bg-gradient-to-br from-petal to-[#F3D9E3] p-6 sm:p-7">
              <LaptopFrame>
                {card.templateId ? (
                  <SitePreview templateId={card.templateId} viewportWidth={1280} viewportHeight={760} />
                ) : (
                  <ComingSoonPanel name={card.name} />
                )}
              </LaptopFrame>
            </div>
            <p className="mt-5 text-center text-lg font-bold text-plum">{card.name}</p>
            {!card.templateId ? <p className="mt-1 text-center text-sm text-mauve">Coming soon</p> : null}
          </>
        );
        return (
          <li key={card.name}>
            {card.templateId ? (
              <div className="group relative">
                {body}
                <a
                  href={`/demo/${card.templateId}`}
                  className="absolute inset-0"
                  aria-label={`Open the ${card.name} demo`}
                />
              </div>
            ) : (
              <div>{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
