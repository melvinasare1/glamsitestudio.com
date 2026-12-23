import { getTemplate } from "@glamsite/shared/templates";
import type { SiteData } from "@glamsite/shared/types";
import { AtelierSite } from "./atelier/AtelierSite";
import { ColorStudySite } from "./color-study/ColorStudySite";
import { CurlAssemblySite } from "./curl-assembly/CurlAssemblySite";
import { ExhibitSite } from "./exhibit/ExhibitSite";
import { LidoSite } from "./lido/LidoSite";
import { LuxeSite } from "./luxe/LuxeSite";
import { PetalPressSite } from "./petal-press/PetalPressSite";
import { PlatformEightSite } from "./platform-eight/PlatformEightSite";
import { SalonSite } from "./salon/SalonSite";
import { SideBSite } from "./side-b/SideBSite";
import { SoftKilnSite } from "./soft-kiln/SoftKilnSite";
import { StarterSite } from "./starter/StarterSite";
import { SundownClubSite } from "./sundown-club/SundownClubSite";
import { TakeOneSite } from "./take-one/TakeOneSite";
import { HeavenlyMassageSite } from "./heavenly-massage/HeavenlyMassageSite";
import { HairStudioSite } from "./hair-studio/HairStudioSite";
import { PivotSite } from "./pivot/PivotSite";

type SiteComponent = (props: { data: SiteData; demo?: boolean }) => React.ReactNode;

/**
 * Template id → the component that renders it. Templates still waiting for
 * their design use the starter layout.
 */
const SITE_COMPONENTS: Record<string, SiteComponent> = {
  atelier: AtelierSite,
  "color-study": ColorStudySite,
  "curl-assembly": CurlAssemblySite,
  exhibit: ExhibitSite,
  lido: LidoSite,
  luxe: LuxeSite,
  "petal-press": PetalPressSite,
  pivot: PivotSite,
  "platform-eight": PlatformEightSite,
  salon: SalonSite,
  "side-b": SideBSite,
  "soft-kiln": SoftKilnSite,
  "sundown-club": SundownClubSite,
  "take-one": TakeOneSite,
  barber: StarterSite,
  "heavenly-massage": HeavenlyMassageSite,
  "hair-studio": HairStudioSite,
};

export function SiteRenderer({ data, demo = false }: { data: SiteData; demo?: boolean }) {
  const Component = SITE_COMPONENTS[getTemplate(data.business.templateId).id] ?? StarterSite;
  return <Component data={data} demo={demo} />;
}
