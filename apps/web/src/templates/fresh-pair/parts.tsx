/* eslint-disable @next/next/no-img-element -- photos carry their own srcset (see photoSources); logos have unknown proportions */
import { getImageProps } from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { logoSources } from "../logo";
import { capPhoneDensity } from "../media";
import { opensInNewTab } from "../shared";
import styles from "./freshpair.module.css";

/** Small building blocks every Fresh Pair section shares. */

export type NavLink = { href: string; label: string };

export function externalProps(href: string) {
  return opensInNewTab(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};
}

export const container = "mx-auto w-full max-w-[1400px] px-5 sm:px-8 lg:px-12";
export const h2 = `${styles.mold} ${styles.h2}`;
export const quiet = styles.quiet;

/**
 * The one button. "solid" takes the text color of the panel it sits on, so it
 * always stands out there; "line" is the quiet second action.
 */
export function Button({
  href,
  children,
  tone = "solid",
  arrow = true,
  className = "",
  ...rest
}: {
  href: string;
  children: React.ReactNode;
  tone?: "solid" | "line";
  arrow?: boolean;
  className?: string;
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "className">) {
  const external = opensInNewTab(href);
  const Icon = external ? ArrowUpRight : ArrowRight;
  return (
    <a href={href} {...externalProps(href)} {...rest} data-tone={tone} className={`${styles.btn} ${className}`}>
      <span>{children}</span>
      {arrow ? <Icon className="size-[1.15rem] shrink-0" strokeWidth={2.5} aria-hidden /> : null}
      {external ? <span className="sr-only">(opens in a new tab)</span> : null}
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

export function Wordmark({ name, logo, className = "" }: { name: string; logo: string; className?: string }) {
  if (logo) return <img {...logoSources(logo, 160)} alt={name} className={`h-9 w-auto max-w-[160px] object-contain ${className}`} />;
  return <span className={`${styles.mold} line-clamp-2 break-words text-[1.0625rem] leading-[1.25] sm:text-[1.1875rem] ${className}`}>{name}</span>;
}

/**
 * A cut panel: a curved shape laid over whatever is behind it, with rows of
 * stitching following its edge. Both paths live in a 100 × 100 box that
 * stretches to the panel's size; the stitches keep their size. Decorative.
 */
export function Panel({ shape, stitches, fill, thread, className = "" }: { shape: string; stitches: string[]; fill: string; thread: string; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className={`${styles.panel} ${className}`}>
      <path d={shape} style={{ fill }} />
      {stitches.map((path) => (
        <path key={path} d={path} className={styles.thread} style={{ stroke: thread }} vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  );
}

/** The outsole: a gum band with lugs along its lower edge. Decorative. */
export function Outsole({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`${styles.outsole} ${className}`} />;
}

const UNSPLASH = /^https:\/\/images\.unsplash\.com\//;
const WIDTHS = [160, 320, 480, 768, 1080, 1440, 1920];

function unsplashAt(src: string, width: number) {
  const url = new URL(src);
  url.searchParams.set("auto", "format");
  url.searchParams.set("fit", "crop");
  url.searchParams.set("q", "75");
  url.searchParams.set("w", String(width));
  return url.toString();
}

/**
 * src/srcSet for a photo. Unsplash photos are resized by Unsplash's own CDN;
 * everything else, such as owner uploads, goes through next/image.
 */
export function photoSources(src: string, wanted: string, priority = false) {
  const sizes = capPhoneDensity(wanted);
  if (UNSPLASH.test(src)) {
    return { src: unsplashAt(src, 1080), srcSet: WIDTHS.map((width) => `${unsplashAt(src, width)} ${width}w`).join(", "), sizes };
  }
  const { props } = getImageProps({ src, alt: "", width: 1600, height: 1600, sizes, priority });
  return { src: props.src, srcSet: props.srcSet, sizes };
}

/** A tiny copy of a photo, only ever read for its colors. */
export function sampleUrl(src: string) {
  if (UNSPLASH.test(src)) return unsplashAt(src, 64);
  return getImageProps({ src, alt: "", width: 64, height: 64 }).props.src;
}

/** A photo that fills its (positioned) frame. */
export function Photo({ src, alt, sizes, priority = false, className = "" }: { src: string; alt: string; sizes: string; priority?: boolean; className?: string }) {
  return (
    <img
      {...photoSources(src, sizes, priority)}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      className={`absolute inset-0 h-full w-full object-cover ${className}`}
    />
  );
}

/** The opening photo. With a separate phone photo, each screen downloads only its own. */
export function OpeningPhoto({ wide, phone, className = "" }: { wide: string; phone: string; className?: string }) {
  const { srcSet, sizes } = photoSources(phone, "100vw", true);
  return (
    <picture>
      {phone !== wide && srcSet ? <source media="(max-width: 1023px)" srcSet={srcSet} sizes={sizes} /> : null}
      <img {...photoSources(wide, "(min-width: 1024px) 64vw, 100vw", true)} alt="" fetchPriority="high" decoding="async" className={`absolute inset-0 h-full w-full object-cover ${className}`} />
    </picture>
  );
}

/** Shown beside invented content, in the demo and on sites still showing it. */
export function SampleNote({ show, children, className = "" }: { show: boolean; children: React.ReactNode; className?: string }) {
  if (!show) return null;
  return <p className={`text-[0.875rem] font-medium ${className}`}>{children}</p>;
}

/** "Kim Tran" → "KT". */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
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
