"use client";

import {
  BarChart3Icon,
  CalendarClockIcon,
  CalendarDaysIcon,
  ContactIcon,
  ExternalLinkIcon,
  GiftIcon,
  HandCoinsIcon,
  LayoutDashboardIcon,
  LayoutTemplateIcon,
  LifeBuoyIcon,
  MailIcon,
  PackageIcon,
  PaletteIcon,
  PiggyBankIcon,
  ReceiptIcon,
  ScissorsIcon,
  SparklesIcon,
  Settings2Icon,
  SettingsIcon,
  TagIcon,
  UsersIcon,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { NavMain, type NavSection } from "@/components/nav-main";
import { Sidebar, SidebarContent } from "@/components/ui/sidebar";
import { usesAiCredits } from "@glamsite/shared/credits";
import { templateShowsSection } from "@glamsite/shared/templates";
import { useBusiness } from "@/lib/business-context";

// Only for templates with a shop.
const STORE_URLS = new Set(["/products", "/orders"]);

const SECTIONS: NavSection[] = [
  { items: [{ title: "Overview", url: "/", icon: LayoutDashboardIcon }] },
  {
    label: "Bookings",
    items: [
      { title: "Appointments", url: "/appointments", icon: CalendarDaysIcon },
      { title: "Customers", url: "/customers", icon: ContactIcon },
      { title: "Rules", url: "/booking", icon: CalendarClockIcon },
      { title: "Discounts", url: "/discounts", icon: TagIcon },
      { title: "Referrals", url: "/referrals", icon: GiftIcon },
    ],
  },
  {
    label: "Site",
    items: [
      { title: "Website", url: "/website", icon: PaletteIcon },
      { title: "Templates", url: "/templates", icon: LayoutTemplateIcon },
      { title: "Services", url: "/services", icon: ScissorsIcon },
      { title: "Products", url: "/products", icon: PackageIcon },
      { title: "Team", url: "/team", icon: UsersIcon },
    ],
  },
  {
    label: "Business",
    items: [
      { title: "Orders", url: "/orders", icon: ReceiptIcon },
      { title: "Analytics", url: "/analytics", icon: BarChart3Icon },
      { title: "Finance", url: "/finance", icon: PiggyBankIcon },
      { title: "Messages", url: "/messages", icon: MailIcon },
      { title: "Business details", url: "/details", icon: SettingsIcon },
      { title: "Settings", url: "/settings", icon: Settings2Icon },
      { title: "Earn", url: "/earn", icon: HandCoinsIcon },
    ],
  },
  { items: [{ title: "Support", url: "/support", icon: LifeBuoyIcon }] },
];

export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();
  const { business, siteUrl, pendingCount } = useBusiness();

  // AI credits sit under Products, for templates that make AI looks.
  const hasShop = templateShowsSection(business.templateId, "shop");
  const aiCredits = usesAiCredits(business.templateId);
  const sections = SECTIONS.map((section) => ({
    ...section,
    items: section.items.flatMap((item) => {
      if (!hasShop && STORE_URLS.has(item.url)) return [];
      if (item.url === "/appointments") return [{ ...item, badge: pendingCount }];
      if (item.url === "/products" && aiCredits) return [item, { title: "AI credits", url: "/ai-credits", icon: SparklesIcon }];
      return [item];
    }),
  }));
  const withSite: NavSection[] =
    business.status === "live"
      ? [...sections, { items: [{ title: "View site", url: siteUrl, icon: ExternalLinkIcon, external: true }] }]
      : sections;

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarContent className="pt-2">
        <NavMain sections={withSite} pathname={pathname} />
      </SidebarContent>
    </Sidebar>
  );
}
