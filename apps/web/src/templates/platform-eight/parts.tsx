/* eslint-disable @next/next/no-img-element -- photos carry their own srcset (see photoSources); logos have unknown proportions */
import { getImageProps } from "next/image";
import { opensInNewTab } from "../shared";
import { logoSources } from "../logo";
import { capPhoneDensity } from "../media";
import { textOn } from "./lines";
import styles from "./platform.module.css";

/** Small building blocks every Platform Eight section shares. */

export type NavLink = { href: string; label: string };

/** A service category as a line: its number, name and colour. */
export type Line = { id: string; number: number; name: string; color: string };

export const container = "mx-auto w-full max-w-[1400px] px-5 sm:px-8 lg:px-12";

export const h2 = `${styles.sign} ${styles.h2}`;

/** Secondary text. */
export const quiet = "text-[color-mix(in_srgb,currentColor_76%,transparent)]";

export function externalProps(href: string) {
  return opensInNewTab(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};
}

/** The one arrow, drawn heavy and square like the ones on station signs. */
export function Arrow({ to = "right", className = "" }: { to?: "right" | "down" | "left" | "up-right" | "down-right"; className?: string }) {
  const turn = { right: 0, "down-right": 45, down: 90, left: 180, "up-right": -45 }[to];
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={`${styles.arrow} ${className}`} style={{ rotate: `${turn}deg` }}>
      <path d="M2 12H20M11.5 3.5 20 12l-8.5 8.5" fill="none" stroke="currentColor" strokeWidth="4" strokeLinejoin="miter" />
    </svg>
  );
}

/** The one button: a sign with its arrow on a separate tile. */
export function Button({
  href,
  children,
  arrow = true,
  tone = "main",
  className = "",
  onClick,
}: {
  href: string;
  children: React.ReactNode;
  arrow?: boolean;
  tone?: "main" | "ink";
  className?: string;
  onClick?: () => void;
}) {
  const external = opensInNewTab(href);
  return (
    <a href={href} {...externalProps(href)} data-tone={tone} onClick={onClick} className={`${styles.btn} ${className}`}>
      <span className={styles.btnText}>{children}</span>
      {arrow ? (
        <span className={styles.btnTile}>
          <Arrow to={external ? "up-right" : "right"} />
        </span>
      ) : null}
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

/** A line's marker, cut to the shape of a painted nail. */
export function Marker({ line, className = "" }: { line: Line; className?: string }) {
  return (
    <span aria-hidden className={`${styles.marker} ${className}`} style={{ background: line.color, color: textOn(line.color) }}>
      {line.number}
    </span>
  );
}

/** The business name in sign lettering, or their logo. */
export function Wordmark({ name, logo }: { name: string; logo: string }) {
  if (logo) return <img {...logoSources(logo, 180)} alt={name} className="h-9 w-auto max-w-[180px] object-contain" />;
  return <span className={`${styles.sign} line-clamp-2 pb-0.5 text-[1.0625rem] min-[380px]:text-[1.1875rem] sm:text-[1.375rem]`}>{name}</span>;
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
export function Photo({ src, alt, sizes, className = "" }: { src: string; alt: string; sizes: string; className?: string }) {
  return (
    <img
      {...photoSources(src, sizes)}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={`absolute inset-0 h-full w-full object-cover ${className}`}
    />
  );
}

/** Small note shown beside invented demo content. */
export function SampleNote({ demo, children, className = "" }: { demo: boolean; children: React.ReactNode; className?: string }) {
  if (!demo) return null;
  return <p className={`text-[0.9375rem] ${quiet} ${className}`}>{children}</p>;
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
