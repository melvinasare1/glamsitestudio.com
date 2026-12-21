/* eslint-disable @next/next/no-img-element -- photos carry their own srcset (see photoSources); logos have unknown proportions */
import { getImageProps } from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { opensInNewTab } from "../shared";
import styles from "./exhibit.module.css";
import { logoSources } from "../logo";
import { capPhoneDensity } from "../media";

/** Small building blocks every Exhibit section shares. */

export type NavLink = { href: string; label: string };

export function externalProps(href: string) {
  return opensInNewTab(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};
}

/**
 * The one button: a square block. `tone` follows its ground: "show" (the
 * show colour) on wall or floor, "wall" on the show colour or ink, "ink" on
 * light grounds where the show colour is already in use nearby.
 */
export function Block({
  href,
  children,
  tone = "show",
  className = "",
  tabIndex,
  onClick,
}: {
  href: string;
  children: React.ReactNode;
  tone?: "show" | "wall" | "ink";
  className?: string;
  tabIndex?: number;
  onClick?: () => void;
}) {
  const external = opensInNewTab(href);
  const Icon = external ? ArrowUpRight : ArrowRight;
  return (
    <a href={href} {...externalProps(href)} data-tone={tone} tabIndex={tabIndex} onClick={onClick} className={`${styles.block} inline-flex ${className}`}>
      <span>{children}</span>
      <Icon className="size-5 shrink-0" strokeWidth={1.75} aria-hidden />
      {external ? <span className="sr-only">(opens in a new tab)</span> : null}
    </a>
  );
}

export function TextLink({ href, children, className = "" }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <a href={href} {...externalProps(href)} className={`${styles.textLink} ${className}`}>
      {children}
      {opensInNewTab(href) ? <span className="sr-only"> (opens in a new tab)</span> : null}
    </a>
  );
}

export const container = "mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10";

/** Section heading: wall vinyl. */
export const h2 = `${styles.vinyl} text-[clamp(2.75rem,1.6rem+4.6vw,6rem)]`;

/** Catalogue data: work numbers, times, prices. */
export const mono = `${styles.mono} text-[0.8125rem] leading-[1.4]`;

/** Secondary text on the wall. */
export const quiet = "text-[color-mix(in_srgb,var(--ex-ink)_68%,transparent)]";

/** Two-digit catalogue number: 1 → "01". */
export function no(index: number) {
  return String(index + 1).padStart(2, "0");
}

/** The business name set as a heavy wordmark, or their logo. */
export function Wordmark({ name, logo, className = "" }: { name: string; logo: string; className?: string }) {
  if (logo) return <img {...logoSources(logo, 150)} alt={name} className={`h-8 w-auto max-w-[150px] object-contain ${className}`} />;
  return (
    <span className={`block truncate text-[1.25rem] font-bold sm:text-[1.375rem] leading-none tracking-[-0.03em] ${className}`}>{name}</span>
  );
}

const UNSPLASH = /^https:\/\/images\.unsplash\.com\//;
const WIDTHS = [160, 320, 480, 768, 1080, 1440, 1920, 2560];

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
      url.searchParams.set("fit", "crop");
      url.searchParams.set("q", "75");
      url.searchParams.set("w", String(width));
      return url.toString();
    };
    return { src: at(1440), srcSet: WIDTHS.map((width) => `${at(width)} ${width}w`).join(", "), sizes };
  }
  const { props } = getImageProps({ src, alt: "", width: 1600, height: 1600, sizes, priority });
  return { src: props.src, srcSet: props.srcSet, sizes };
}

/** A photo that fills its (positioned) frame. */
export function Photo({
  src,
  alt,
  sizes,
  priority = false,
  className = "",
}: {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <img
      {...photoSources(src, sizes, priority)}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      className={`absolute inset-0 h-full w-full ${className.includes("object-contain") ? "" : "object-cover"} ${className}`}
    />
  );
}

/** Small note shown only on the template demo, beside invented content. */
export function SampleNote({ demo, children, className = "" }: { demo: boolean; children: React.ReactNode; className?: string }) {
  if (!demo) return null;
  return <p className={`${mono} opacity-70 ${className}`}>{children}</p>;
}

const SOCIAL_PATHS: Record<string, string> = {
  instagram:
    "M12 2.2c3.2 0 3.6 0 4.8.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1 .4 2.2.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1 .4-2.2.4-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-1.2-.1-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1-.4-2.2C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1-.4 2.2-.4C8.4 2.2 8.8 2.2 12 2.2Zm0 4.6a5.2 5.2 0 1 0 0 10.4 5.2 5.2 0 0 0 0-10.4Zm0 8.6a3.4 3.4 0 1 1 0-6.8 3.4 3.4 0 0 1 0 6.8Zm5.4-9.9a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Z",
  tiktok:
    "M16.6 2h-3.3v13.2a2.8 2.8 0 1 1-2.8-2.8c.3 0 .6 0 .8.1V9.1a6.2 6.2 0 1 0 5.3 6.1V8.6a8 8 0 0 0 4.6 1.5V6.8a4.7 4.7 0 0 1-4.6-4.8Z",
  facebook:
    "M13.5 21.9v-7.4H16l.4-3h-2.9V9.6c0-.8.2-1.4 1.4-1.4h1.6V5.6c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.2H8v3h2.4v7.4a10 10 0 1 1 3.1 0Z",
};

export type SocialLink = { key: "instagram" | "tiktok" | "facebook"; href: string };

const SOCIAL_NAME: Record<SocialLink["key"], string> = { instagram: "Instagram", tiktok: "TikTok", facebook: "Facebook" };

/** Socials as words, the way a gallery lists them; the icon is a small companion. */
export function SocialLinks({ links, className = "" }: { links: SocialLink[]; className?: string }) {
  if (!links.length) return null;
  return (
    <ul className={`flex flex-wrap gap-x-5 ${className}`}>
      {links.map((link) => (
        <li key={link.key}>
          <a href={link.href} target="_blank" rel="noopener noreferrer" className={`${styles.textLink} gap-2`}>
            <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden>
              <path fillRule="evenodd" d={SOCIAL_PATHS[link.key]} />
            </svg>
            {SOCIAL_NAME[link.key]}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
