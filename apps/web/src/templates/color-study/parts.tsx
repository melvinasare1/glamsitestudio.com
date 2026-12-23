/* eslint-disable @next/next/no-img-element -- photos carry their own srcset (see photoSources); logos have unknown proportions */
import { getImageProps } from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { opensInNewTab } from "../shared";
import { logoSources } from "../logo";
import { capPhoneDensity } from "../media";
import styles from "./study.module.css";

/** Small building blocks every Color Study section shares. */

export type NavLink = { href: string; label: string };

export function externalProps(href: string) {
  return opensInNewTab(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};
}

export const container = "mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-14";

export const h2 = `${styles.display} ${styles.h2}`;

/** Secondary text: always the ground's own text color, slightly thinned. */
export const quiet = "text-[color-mix(in_srgb,currentColor_86%,transparent)]";

/**
 * The one button: two chips butted together, the label and a pigment cell
 * holding the arrow. The pigment floods the label on hover.
 */
export function Button({
  href,
  children,
  tone = "ink",
  arrow = true,
  className = "",
  tabIndex,
  onClick,
}: {
  href: string;
  children: React.ReactNode;
  tone?: "ink" | "light";
  arrow?: boolean;
  className?: string;
  tabIndex?: number;
  onClick?: () => void;
}) {
  const external = opensInNewTab(href);
  const Icon = external ? ArrowUpRight : ArrowRight;
  return (
    <a href={href} {...externalProps(href)} data-tone={tone} tabIndex={tabIndex} onClick={onClick} className={`${styles.btn} ${className}`}>
      <span className={styles.btnLabel}>{children}</span>
      {arrow ? (
        <span className={styles.btnCell} aria-hidden>
          <Icon className="size-5" strokeWidth={2.25} />
        </span>
      ) : null}
      {external ? <span className="sr-only">(opens in a new tab)</span> : null}
    </a>
  );
}

export function TextLink({ href, children, className = "", label }: { href: string; children: React.ReactNode; className?: string; label?: string }) {
  return (
    <a href={href} {...externalProps(href)} aria-label={label} className={`${styles.link} ${className}`}>
      {children}
      {opensInNewTab(href) ? <span className="sr-only"> (opens in a new tab)</span> : null}
    </a>
  );
}

/** The business name in the display face, or their logo. */
export function Wordmark({ name, logo, className = "" }: { name: string; logo: string; className?: string }) {
  if (logo) return <img {...logoSources(logo, 160)} alt={name} className={`h-9 w-auto max-w-[160px] object-contain ${className}`} />;
  return <span className={`${styles.display} ${styles.name} block truncate py-1 text-[1rem] min-[400px]:text-[1.25rem] sm:text-[1.375rem] ${className}`}>{name}</span>;
}

const STROKES = [
  "M12 5L120 5.4L270 5.6L420 4.1L570 4.1L720 5.8L895 5L895 7.5L927 7.5L924 13.5L911 13.5L911 19.5L906 19.5L904 23L916 23L913 25.5L922 25.5L922 28L928 28L925 30.5L935 30.5L935 36.5L898 36.5L896 44.5L949 44.5L948 49L935 49L932 51.5L924 51.5L923 55L930 55L926 63L945 63L945 71L935 71L938 75.5L949 75.5L945 80L943 80L946 83.5L959 83.5L961 86L947 86L945 90.5L928 90.5L926 94L930 94L929 96.5L926 96.5L926 101L925 101L929 105.5L891 105.5L895 109L921 109L918 112.5L919 112.5L920 117L948 117L944 121.5L927 121.5L926 126L930 126L928 128.5L922 128.5L922 136.5L877 136.5L877 141L866 141L864 147L906 147L906 155L891 155L889 158.5L888 158.5L888 162L885 162L881 165.5L911 165.5L907 171.5L890 171.5L890 176L875 176L879 178.5L872 178.5L871 186.5L869 186.5L871 195L860 194.5L710 193.4L560 194.2L410 195.6L260 194.9L110 193.7L14 195L14 187L6 187L6 175L3 175L3 163L14 163L14 147L3 147L3 131L14 131L14 126L4 126L4 114L13 114L13 106L12 106L12 101L14 101L14 85L10 85L10 77L14 77L14 65L5 65L5 60L11 60L11 52L7 52L7 36L14 36L14 20L12 20Z",
  "M9 5L120 4.2L270 6.7L420 6.2L570 6L720 4.1L915 5L918 9.5L872 9.5L875 14L899 14L899 17.5L913 17.5L917 21L920 21L917 23.5L914 23.5L910 28L925 28L928 36L930 36L930 42L894 42L890 50L922 50L924 52.5L938 52.5L940 57L923 57L923 65L929 65L931 73L956 73L960 75.5L895 75.5L899 81.5L948 81.5L948 85L954 85L955 91L942 91L945 97L948 97L947 100.5L925 100.5L929 104L926 104L925 107.5L927 107.5L927 110L887 110L885 112.5L928 112.5L929 116L916 116L912 124L885 124L885 132L922 132L922 134.5L907 134.5L903 140.5L929 140.5L928 143L918 143L916 147.5L910 147.5L906 151L919 151L917 154.5L906 154.5L907 160.5L889 160.5L888 163L894 163L895 167.5L903 167.5L902 171L899 171L896 177L900 177L899 181.5L833 181.5L833 186L836 186L836 188.5L874 188.5L876 195L860 195.3L710 194.6L560 194.9L410 193.1L260 194.3L110 194.5L10 195L10 179L6 179L6 167L4 167L4 162L11 162L11 157L10 157L10 145L10 145L10 137L8 137L8 129L7 129L7 124L9 124L9 116L11 116L11 108L13 108L13 103L14 103L14 95L10 95L10 87L14 87L14 71L4 71L4 55L6 55L6 39L5 39L5 34L4 34L4 26L9 26Z",
  "M10 5L120 6.6L270 5.1L420 4.7L570 6.2L720 4.5L906 5L906 7.5L923 7.5L920 15.5L946 15.5L949 18L935 18L934 21.5L938 21.5L941 25L937 25L937 27.5L966 27.5L964 30L950 30L947 33.5L953 33.5L949 38L950 38L953 41.5L913 41.5L911 44L947 44L949 48.5L960 48.5L959 54.5L918 54.5L917 59L940 59L944 63.5L949 63.5L946 69.5L950 69.5L953 74L908 74L908 78.5L919 78.5L915 82L941 82L942 85.5L958 85.5L957 90L945 90L946 94.5L897 94.5L896 98L926 98L927 102.5L923 102.5L926 110.5L897 110.5L893 116.5L933 116.5L934 120L941 120L938 128L948 128L946 134L955 134L954 140L946 140L945 146L917 146L920 148.5L936 148.5L937 154.5L919 154.5L918 162.5L906 162.5L905 167L863 167L864 173L858 173L858 181L893 181L889 185.5L876 185.5L878 195L860 193.7L710 195.6L560 195.5L410 193L260 193.2L110 194.6L12 195L12 179L7 179L7 171L5 171L5 163L9 163L9 151L15 151L15 139L10 139L10 123L6 123L6 115L4 115L4 110L6 110L6 94L12 94L12 86L4 86L4 74L14 74L14 58L8 58L8 42L5 42L5 37L14 37L14 25L7 25L7 13L10 13Z",
];

/**
 * One loaded stroke of a tint brush, bristle marks at the end where it lifts
 * off. Decorative; stretches to its frame. `blend` makes it translucent
 * acetate, so it mixes with whatever is under it.
 */
export function Stroke({ color, variant = 0, blend = false, className = "" }: { color: string; variant?: number; blend?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden className={`pointer-events-none absolute ${blend ? styles.blend : ""} ${className}`}>
      <path d={STROKES[variant % STROKES.length]} fill={color} />
    </svg>
  );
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

/** Small note shown only beside invented content. */
export function SampleNote({ demo, children, className = "" }: { demo: boolean; children: React.ReactNode; className?: string }) {
  if (!demo) return null;
  return <p className={`text-[0.8125rem] font-medium opacity-80 ${className}`}>{children}</p>;
}

/** "Mira Novak" → "MN". */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "";
  const first = parts[0][0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] ?? "" : "";
  return (first + last).toUpperCase();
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

export function SocialLinks({ links, className = "" }: { links: SocialLink[]; className?: string }) {
  if (!links.length) return null;
  return (
    <ul className={`flex flex-wrap gap-x-6 ${className}`}>
      {links.map((link) => (
        <li key={link.key}>
          <a href={link.href} target="_blank" rel="noopener noreferrer" className={`${styles.link} gap-2`}>
            <svg viewBox="0 0 24 24" className="size-[1.1rem] fill-current" aria-hidden>
              <path d={SOCIAL_PATHS[link.key]} />
            </svg>
            {SOCIAL_NAME[link.key]}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
