/* eslint-disable @next/next/no-img-element -- photos carry their own srcset (see photoSources); logos have unknown proportions */
import { getImageProps } from "next/image";
import { ArrowUpRight } from "lucide-react";
import { opensInNewTab } from "../shared";
import styles from "./atelier.module.css";
import { logoSources } from "../logo";
import { capPhoneDensity } from "../media";

/** Small building blocks every Atelier section shares. */

export type NavLink = { href: string; label: string };

export function externalProps(href: string) {
  return opensInNewTab(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};
}

/**
 * The one button. `tone` follows the ground it sits on: "light" is a paper
 * button for carmine or ink grounds, "brand" a carmine button for paper.
 */
export function Button({
  href,
  children,
  tone = "brand",
  className = "",
  full = false,
}: {
  href: string;
  children: React.ReactNode;
  tone?: "brand" | "light" | "ink";
  className?: string;
  full?: boolean;
}) {
  const external = opensInNewTab(href);
  return (
    <a
      href={href}
      {...externalProps(href)}
      data-tone={tone}
      className={`${styles.button} ${full ? "w-full justify-center" : ""} ${className}`}
    >
      <span>{children}</span>
      {external ? (
        <>
          <ArrowUpRight className="size-4 shrink-0" aria-hidden />
          <span className="sr-only">(opens in a new tab)</span>
        </>
      ) : null}
    </a>
  );
}

/** Underlined text link; the underline draws in on hover. */
export function TextLink({
  href,
  children,
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <a href={href} {...externalProps(href)} className={`${styles.textLink} ${className}`}>
      {children}
    </a>
  );
}

/** Condensed small caps used for labels, prices and the shade index. */
export const label =
  "font-[family-name:var(--at-font-sans)] [font-stretch:78%] text-[0.75rem] font-semibold uppercase tracking-[0.14em]";

/** Section heading in the heading face. */
export const h2 =
  "font-[family-name:var(--at-heading)] [font-stretch:var(--at-heading-stretch)] [font-weight:var(--at-heading-weight)] text-[clamp(2.25rem,1.4rem+3.2vw,4.25rem)] leading-[1] tracking-[-0.015em] [text-wrap:balance]";

export const container = "mx-auto w-full max-w-[1360px] px-4 sm:px-6 lg:px-10";

/** The business name set as a wide-tracked wordmark, or their logo. */
export function Wordmark({ name, logo, className = "" }: { name: string; logo: string; className?: string }) {
  if (logo) return <img {...logoSources(logo, 160)} alt={name} className={`h-9 w-auto max-w-[160px] object-contain ${className}`} />;
  return (
    <span
      className={`block truncate font-[family-name:var(--at-font-sans)] text-[1.05rem] font-bold uppercase leading-none tracking-[0.32em] [font-stretch:118%] ${className}`}
    >
      {name}
    </span>
  );
}

const UNSPLASH = /^https:\/\/images\.unsplash\.com\//;
const WIDTHS = [160, 320, 480, 768, 1080, 1440, 1920, 2560];

/**
 * src/srcSet for a photo. Unsplash photos are resized by Unsplash's own CDN
 * (fast, and it never sends the full original); everything else, such as
 * owner uploads, goes through next/image's optimiser.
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

/** A photo that fills its (positioned) frame. `sizes` matters: the browser downloads only the width it shows. */
export function Photo({
  src,
  alt,
  sizes,
  priority = false,
  className = "",
  position,
}: {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  position?: string;
}) {
  return (
    <img
      {...photoSources(src, sizes, priority)}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      className={`absolute inset-0 h-full w-full object-cover ${className}`}
      style={position ? { objectPosition: position } : undefined}
    />
  );
}

/** Small note shown only on the template demo, beside invented content. */
export function SampleNote({ demo, children }: { demo: boolean; children: React.ReactNode }) {
  if (!demo) return null;
  return <p className={`${label} mt-6 opacity-70`}>{children}</p>;
}

const SOCIAL_PATHS: Record<string, string> = {
  instagram:
    "M12 2.2c3.2 0 3.6 0 4.8.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1 .4 2.2.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1 .4-2.2.4-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-1.2-.1-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1-.4-2.2C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1-.4 2.2-.4C8.4 2.2 8.8 2.2 12 2.2Zm0 4.6a5.2 5.2 0 1 0 0 10.4 5.2 5.2 0 0 0 0-10.4Zm0 8.6a3.4 3.4 0 1 1 0-6.8 3.4 3.4 0 0 1 0 6.8Zm5.4-9.9a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Z",
  tiktok:
    "M16.6 2h-3.3v13.2a2.8 2.8 0 1 1-2.8-2.8c.3 0 .6 0 .8.1V9.1a6.2 6.2 0 1 0 5.3 6.1V8.6a8 8 0 0 0 4.6 1.5V6.8a4.7 4.7 0 0 1-4.6-4.8Z",
  facebook:
    "M13.5 21.9v-7.4H16l.4-3h-2.9V9.6c0-.8.2-1.4 1.4-1.4h1.6V5.6c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.2H8v3h2.4v7.4a10 10 0 1 1 3.1 0Z",
};

export type SocialLink = {
  key: "instagram" | "tiktok" | "facebook";
  href: string;
};

export function SocialLinks({ links, className = "" }: { links: SocialLink[]; className?: string }) {
  if (!links.length) return null;
  return (
    <ul className={`flex gap-1 ${className}`}>
      {links.map((link) => (
        <li key={link.key}>
          <a
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${link.key.charAt(0).toUpperCase()}${link.key.slice(1)} (opens in a new tab)`}
            className={`${styles.iconLink} flex size-11 items-center justify-center`}
          >
            <svg viewBox="0 0 24 24" className="size-[19px] fill-current" aria-hidden>
              <path fillRule="evenodd" d={SOCIAL_PATHS[link.key]} />
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
