/* eslint-disable @next/next/no-img-element -- photos carry their own srcset (see photoSources); logos have unknown proportions */
import { getImageProps } from "next/image";
import { opensInNewTab } from "../shared";
import { logoSources } from "../logo";
import { capPhoneDensity } from "../media";
import styles from "./takeone.module.css";

/** Small building blocks every Take One scene shares. */

export type NavLink = { href: string; label: string };

export function externalProps(href: string) {
  return opensInNewTab(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};
}

export const container = "mx-auto w-full max-w-[1400px] px-5 sm:px-8 lg:px-12";

/** Scene heading: a wide title card. */
export const h2 = `${styles.title} ${styles.h2}`;

/** Secondary text. */
export const quiet = "text-[color-mix(in_srgb,currentColor_78%,transparent)]";

/** The booking button: a block of lamp colour. "ink" is for the lamp-coloured scene, where it would vanish. */
export function Button({
  href,
  children,
  tone = "lamp",
  className = "",
  tabIndex,
  onClick,
}: {
  href: string;
  children: React.ReactNode;
  tone?: "lamp" | "ink";
  className?: string;
  tabIndex?: number;
  onClick?: () => void;
}) {
  return (
    <a href={href} {...externalProps(href)} data-tone={tone} tabIndex={tabIndex} onClick={onClick} className={`${styles.btn} ${className}`}>
      {children}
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

/**
 * The scene marker: a screenplay slugline ("Int. The salon — Day") above each
 * heading. Fixed template copy plus the business's own street and hours, never
 * an invented claim.
 */
export function Slug({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <p className={`${styles.slug} ${className}`}>{children}</p>;
}

/** Viewfinder corners, drawn just inside the nearest positioned box. Decorative. */
export function FrameMarks({ className = "" }: { className?: string }) {
  return <span aria-hidden className={`${styles.marks} ${className}`} />;
}

/** The business name in wide title type, or their logo. */
export function Wordmark({ name, logo, className = "" }: { name: string; logo: string; className?: string }) {
  if (logo) return <img {...logoSources(logo, 160)} alt={name} className={`h-9 w-auto max-w-[160px] object-contain ${className}`} />;
  return <span className={`${styles.wordmark} ${className}`}>{name}</span>;
}

const UNSPLASH = /^https:\/\/images\.unsplash\.com\//;
const WIDTHS = [160, 320, 480, 768, 1080, 1440, 1920, 2400];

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
    return { src: at(1080), srcSet: WIDTHS.map((width) => `${at(width)} ${width}w`).join(", "), sizes };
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
      className={`absolute inset-0 h-full w-full object-cover ${className}`}
    />
  );
}

/** Small note shown only beside the demo's invented content. */
export function SampleNote({ demo, children, className = "" }: { demo: boolean; children: React.ReactNode; className?: string }) {
  if (!demo) return null;
  return <p className={`text-[0.875rem] ${quiet} ${className}`}>{children}</p>;
}

const SOCIAL_NAME = { instagram: "Instagram", tiktok: "TikTok", facebook: "Facebook" } as const;

export type SocialLink = { key: keyof typeof SOCIAL_NAME; href: string };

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
