/* eslint-disable @next/next/no-img-element -- photos carry their own srcset (see photoSources); logos have unknown proportions */
import { getImageProps } from "next/image";
import { logoSources } from "../logo";
import { capPhoneDensity } from "../media";
import { opensInNewTab } from "../shared";
import styles from "./kiln.module.css";

/** Small building blocks every Soft Kiln section shares. */

export type NavLink = { href: string; label: string };

export function externalProps(href: string) {
  return opensInNewTab(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};
}

export const container = "mx-auto w-full max-w-[1400px] px-5 sm:px-8 lg:px-14";

/** Secondary text. */
export const quiet = "text-[color-mix(in_srgb,currentColor_80%,transparent)]";

/**
 * The one button. It is a painted nail: a solid glaze with a single window
 * reflection, which slides along when you point at it. "glaze" sits on clay;
 * "bare" is the unglazed clay button that sits on glaze.
 */
export function Button({
  href,
  children,
  tone = "glaze",
  className = "",
  tabIndex,
  onClick,
}: {
  href: string;
  children: React.ReactNode;
  tone?: "glaze" | "bare";
  className?: string;
  tabIndex?: number;
  onClick?: () => void;
}) {
  return (
    <a href={href} {...externalProps(href)} data-tone={tone} tabIndex={tabIndex} onClick={onClick} className={`${styles.btn} ${className}`}>
      <span className="relative">{children}</span>
      {opensInNewTab(href) ? <span className="sr-only">(opens in a new tab)</span> : null}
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

/** The owner's logo, or the business name in the display face. */
export function Wordmark({ name, logo, className = "" }: { name: string; logo: string; className?: string }) {
  if (logo) return <img {...logoSources(logo, 200)} alt={name} className={`h-10 w-auto max-w-[200px] object-contain ${className}`} />;
  return <span className={`${styles.display} line-clamp-2 text-[1.1875rem] leading-[1.1] sm:text-[1.375rem] ${className}`}>{name}</span>;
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

/**
 * The lower edge of a glazed section, where the glaze stops and settles over
 * whatever is below it. Goes last inside a `relative` section. Decorative.
 */
export function GlazeLine({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`${styles.line} ${className}`}>
      <span className={styles.linePool} />
    </div>
  );
}

/** Small note shown only beside the demo's invented content. */
export function SampleNote({ demo, children, className = "" }: { demo: boolean; children: React.ReactNode; className?: string }) {
  if (!demo) return null;
  return <p className={`text-[0.875rem] ${quiet} ${className}`}>{children}</p>;
}

/** "Marisol Vega" → "MV". */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return ((parts[0][0] ?? "") + last).toUpperCase();
}

/** "Soft Kiln Nail Studio" → "SK": a studio's stamp uses the first two words of its name. */
export function studioInitials(name: string): string {
  return initials(name.trim().split(/\s+/).slice(0, 2).join(" "));
}

/** A maker's mark: letters pressed into the clay with a hand-cut stamp. Decorative. */
export function Mark({ letters, shape = 0, className = "" }: { letters: string; shape?: number; className?: string }) {
  return (
    <span aria-hidden data-shape={shape % 4} className={`${styles.mark} ${styles.display} ${className}`}>
      <span>{letters}</span>
    </span>
  );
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
