import { LaptopFrame } from "./DeviceFrames";
import { SitePreview } from "./SitePreview";

/** The 6 live templates, 3 to a row on wide screens. Each is a real template rendered with demo content. */
const CARDS: { name: string; templateId: string }[] = [
  { name: "Colour & Curl Studio", templateId: "atelier" },
  { name: "Hair Salon", templateId: "luxe" },
  { name: "Beauty Salon", templateId: "salon" },
  { name: "Wig Boutique", templateId: "hair-studio" },
  { name: "Massage & Wellness", templateId: "heavenly-massage" },
  { name: "Gallery Hair Studio", templateId: "exhibit" },
];

export function TemplateGallery() {
  return (
    <ul className="mt-12 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      {CARDS.map((card) => (
        <li key={card.name}>
          <div className="group relative">
            <div className="rounded-2xl bg-gradient-to-br from-petal to-[#F3D9E3] p-6 sm:p-7">
              <LaptopFrame>
                <SitePreview templateId={card.templateId} viewportWidth={1280} viewportHeight={760} />
              </LaptopFrame>
            </div>
            <p className="mt-5 text-center text-lg font-bold text-plum">{card.name}</p>
            <a
              href={`/demo/${card.templateId}`}
              className="absolute inset-0"
              aria-label={`Open the ${card.name} demo`}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
