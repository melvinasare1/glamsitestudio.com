import { ArrowUpRight } from "lucide-react";
import { LaptopFrame } from "./DeviceFrames";
import { FEATURED_TEMPLATES } from "./nav";
import { SitePreview } from "./SitePreview";

/** The 3 featured templates, one row on wide screens. Each shows the top of the template's live demo. */
export function TemplateGallery() {
  return (
    <ul className="mt-12 grid gap-x-6 gap-y-12 md:grid-cols-3 lg:mt-14">
      {FEATURED_TEMPLATES.map((template, index) => (
        <li key={template.templateId}>
          <div className="group relative">
            <div className="rounded-[0.35rem] bg-clay px-5 pb-6 pt-7 transition-[transform,box-shadow] duration-300 group-hover:-translate-y-0.5 group-hover:shadow-[0_30px_60px_-40px_rgba(28,19,22,0.55)] sm:px-7">
              <div className="transition-transform duration-500 group-hover:scale-[1.02]">
                <LaptopFrame>
                  <SitePreview templateId={template.templateId} viewportWidth={1280} viewportHeight={760} sizes="(min-width: 1312px) 380px, (min-width: 768px) 30vw, 90vw" />
                </LaptopFrame>
              </div>
            </div>
            <div className="mt-5 flex items-start justify-between gap-4 border-t border-espresso/15 pt-4">
              <div>
                <p className="text-xs font-semibold tabular-nums text-smoke">0{index + 1}</p>
                <p className="mt-1 text-2xl font-extrabold tracking-[-0.04em] text-espresso">{template.name}</p>
                <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-smoke">{template.line}</p>
              </div>
              <span className="mt-4 inline-flex shrink-0 items-center gap-1.5 rounded-full bg-lacquer px-4 py-2.5 text-sm font-semibold text-ivory transition-colors duration-150 group-hover:bg-lacquer-dark">
                Try the live demo
                <ArrowUpRight className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
              </span>
            </div>
            {/* One overlay link over the whole card. */}
            <a
              href={`/demo/${template.templateId}`}
              className="absolute inset-0 rounded-[0.35rem] focus-visible:outline-offset-8"
              aria-label={`Try the live ${template.name} demo`}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
