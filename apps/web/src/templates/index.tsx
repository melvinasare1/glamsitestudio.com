import { getTemplate } from "@glamsite/shared/templates";
import type { SiteData } from "@glamsite/shared/types";
import { AtelierSite } from "./atelier/AtelierSite";
import { ColorStudySite } from "./color-study/ColorStudySite";
import { CurlAssemblySite } from "./curl-assembly/CurlAssemblySite";
import { ExhibitSite } from "./exhibit/ExhibitSite";
import { FreshPairSite } from "./fresh-pair/FreshPairSite";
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
  "fresh-pair": FreshPairSite,
  lido: LidoSite,
  luxe: LuxeSite,
  "petal-press": PetalPressSite,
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
