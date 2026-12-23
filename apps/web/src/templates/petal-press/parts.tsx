/* eslint-disable @next/next/no-img-element -- photos carry their own srcset (see photoSources); logos have unknown proportions */
import { getImageProps } from "next/image";
import { opensInNewTab } from "../shared";
import { logoSources } from "../logo";
import { capPhoneDensity } from "../media";
import styles from "./petal.module.css";

/** Small building blocks every Petal Press section shares. */

export type NavLink = { href: string; label: string };

export function externalProps(href: string) {
  return opensInNewTab(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};
}

export const container = "mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12";

export const h2 = `${styles.block} text-[clamp(3rem,2.1rem+3.9vw,6rem)]`;

/** A block of ink pressed onto the page. It sinks a little when it's pressed. */
export function Button({
  href,
  children,
  tone = "ink",
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  tone?: "ink" | "sheet";
  className?: string;
}) {
  return (
    <a href={href} {...externalProps(href)} data-tone={tone} className={`${styles.btn} ${className}`}>
      <span className="relative">{children}</span>
      {opensInNewTab(href) ? <span className="sr-only"> (opens in a new tab)</span> : null}
    </a>
  );
}

export function TextLink({ href, children, className = "" }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <a href={href} {...externalProps(href)} className={`${styles.link} ${className}`}>
      {children}
      {opensInNewTab(href) ? <span className="sr-only"> (opens in a new tab)</span> : null}
    </a>
  );
}

/** The business name in block letters, or their logo. */
export function Wordmark({ name, logo }: { name: string; logo: string }) {
  if (logo) return <img {...logoSources(logo, 160)} alt={name} className="h-10 w-auto max-w-[160px] object-contain" />;
  return <span className={`${styles.block} ${name.length > 26 ? "text-[1.125rem]" : "text-[1.5rem]"} line-clamp-2 sm:text-[1.75rem]`}>{name}</span>;
}

const UNSPLASH = /^https:\/\/images\.unsplash\.com\//;
const WIDTHS = [160, 320, 480, 768, 1080, 1440, 1920];

/**
 * src/srcSet for a photo. Unsplash photos are resized by Unsplash's own CDN;
 * everything else, such as owner uploads, goes through next/image.
 */
export function photoSources(src: string, wanted: string, priority = false) {
  const sizes = capPhoneDensity(wanted);
  if (UNSPLASH.test(src)) {
    const url = new URL(src);
    const at = (width: number) => {
      url.searchParams.set("auto", "format");
      url.searchParams.set("q", "75");
      url.searchParams.set("w", String(width));
      return url.toString();
    };
    return { src: at(1080), srcSet: WIDTHS.map((width) => `${at(width)} ${width}w`).join(", "), sizes };
  }
  const { props } = getImageProps({ src, alt: "", width: 1600, height: 1600, sizes, priority });
  return { src: props.src, srcSet: props.srcSet, sizes };
}

/** A photo that fills its (positioned) frame. */
export function Photo({ src, alt, sizes, className = "" }: { src: string; alt: string; sizes: string; className?: string }) {
  return <img {...photoSources(src, sizes)} alt={alt} loading="lazy" decoding="async" className={`absolute inset-0 h-full w-full object-cover ${className}`} />;
}

/** Small note shown beside invented content, on the demo and on sites still showing it. */
export function SampleNote({ show, children, className = "" }: { show: boolean; children: React.ReactNode; className?: string }) {
  if (!show) return null;
  return <p className={`text-[0.875rem] opacity-80 ${className}`}>{children}</p>;
}

/** "Marisol Vega" → "MV". */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const last = parts.length > 1 ? (parts[parts.length - 1][0] ?? "") : "";
  return ((parts[0]?.[0] ?? "") + last).toUpperCase();
}

export type SocialLink = { key: "instagram" | "tiktok" | "facebook"; href: string };

const SOCIAL_NAME: Record<SocialLink["key"], string> = { instagram: "Instagram", tiktok: "TikTok", facebook: "Facebook" };

export function SocialLinks({ links, className = "" }: { links: SocialLink[]; className?: string }) {
  if (!links.length) return null;
  return (
    <ul className={`flex flex-wrap gap-x-6 ${className}`}>
      {links.map((link) => (
        <li key={link.key}>
          <TextLink href={link.href}>{SOCIAL_NAME[link.key]}</TextLink>
        </li>
      ))}
    </ul>
  );
}
