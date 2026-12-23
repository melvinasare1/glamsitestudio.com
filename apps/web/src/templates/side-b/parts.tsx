/* eslint-disable @next/next/no-img-element -- photos carry their own srcset (see photoSources); logos have unknown proportions */
import { Fragment } from "react";
import { getImageProps } from "next/image";
import { opensInNewTab } from "../shared";
import { logoSources } from "../logo";
import { capPhoneDensity } from "../media";
import styles from "./sideb.module.css";

/** Small building blocks every Side B section shares. */

export type NavLink = { href: string; label: string };

export function externalProps(href: string) {
  return opensInNewTab(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};
}

export const container = "mx-auto w-full max-w-[1400px] px-5 sm:px-8 lg:px-12";

/** Section heading. */
export const h2 = `${styles.display} ${styles.h2}`;

/** Secondary text. */
export const quiet = "text-[color-mix(in_srgb,currentColor_76%,transparent)]";

/** Hairline in the section's own text colour. */
export const rule = "border-[color-mix(in_srgb,currentColor_20%,transparent)]";

type Beat = "short" | "mid" | "long";

/** Roughly how wide a letter is in each beat, in ems. */
const LETTER: Record<Beat, number> = { short: 0.45, mid: 0.64, long: 0.86 };

function beats(line: string): { word: string; beat: Beat; width: number }[] {
  let long = 0;
  return line
    .trim()
    .split(/\s+/)
    .map((word) => {
      const letters = word.replace(/[^\p{L}\p{N}]/gu, "").length;
      const beat: Beat = letters <= 3 ? "short" : letters >= 10 ? "mid" : long++ % 2 === 0 ? "long" : "mid";
      return { word, beat, width: word.length * LETTER[beat] };
    });
}

/** The widest single word in a headline, in ems, so its size can be capped to fit a narrow phone. */
export function widestWord(line: string): number {
  return Math.max(1, ...beats(line).map((item) => item.width));
}

/**
 * Sets a line of display type with a beat: short words run narrow, longer
 * ones alternate wide and regular. It is the same rule for any owner's words,
 * and screen readers and copy-paste still get one plain sentence.
 */
export function Rhythm({ children }: { children: string }) {
  return (
    <>
      {beats(children).map(({ word, beat }, index) => (
        <Fragment key={index}>
          {index > 0 ? " " : null}
          <span data-beat={beat} className={styles.beat}>
            {word}
          </span>
        </Fragment>
      ))}
    </>
  );
}

/** The one button: a push key with a lit face. "lit" books; "plain" is the quiet second action. */
export function Button({
  href,
  children,
  tone = "lit",
  className = "",
  onClick,
}: {
  href: string;
  children: React.ReactNode;
  tone?: "lit" | "plain";
  className?: string;
  onClick?: () => void;
}) {
  return (
    <a href={href} {...externalProps(href)} data-tone={tone} onClick={onClick} className={`${styles.key} ${className}`}>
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

/** The business name, or their logo. */
export function Wordmark({ name, logo, className = "" }: { name: string; logo: string; className?: string }) {
  if (logo) return <img {...logoSources(logo, 180)} alt={name} className={`h-10 w-auto max-w-[180px] object-contain ${className}`} />;
  return <span className={`${styles.display} ${styles.wordmark} ${className}`}>{name}</span>;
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

/** Small note shown only beside invented demo content. */
export function SampleNote({ show, children, className = "" }: { show: boolean; children: React.ReactNode; className?: string }) {
  if (!show) return null;
  return <p className={`text-[0.875rem] ${quiet} ${className}`}>{children}</p>;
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
