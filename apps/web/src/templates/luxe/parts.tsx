/* eslint-disable @next/next/no-img-element -- a logo's aspect ratio is unknown, so it stays a plain <img> */
import { opensInNewTab } from "../shared";
import { logoSources } from "../logo";
import styles from "./luxe.module.css";

export type NavLink = { href: string; label: string };
export type SocialLink = { key: "instagram" | "tiktok" | "facebook"; href: string };

export function externalProps(href: string) {
  return opensInNewTab(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};
}

function NewTabNote({ href }: { href: string }) {
  return opensInNewTab(href) ? <span className="sr-only"> (opens in a new tab)</span> : null;
}

export function BookButton({ href, label, className = "", onClick }: { href: string; label: string; className?: string; onClick?: () => void }) {
  return (
    <a href={href} {...externalProps(href)} onClick={onClick} className={`${styles.button} ${className}`}>
      {label}
      <NewTabNote href={href} />
    </a>
  );
}

export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} {...externalProps(href)} className={styles.textLink}>
      {children}
      <NewTabNote href={href} />
    </a>
  );
}

export function Wordmark({ name, logo }: { name: string; logo: string }) {
  if (logo) return <img {...logoSources(logo, 320)} alt={name} className={styles.logo} />;
  return <span className={`${styles.wordmark} ${name.length > 22 ? styles.wordmarkLong : ""}`}>{name}</span>;
}

/** Marks invented demo content, so it can't be mistaken for the salon's own. */
export function SampleNote({ children }: { children: React.ReactNode }) {
  return <p className={styles.sample}>{children}</p>;
}

/** Where a headline divides: after its own punctuation near the middle, or else at the most central space. */
export function partHeadline(text: string): [string, string] {
  const clean = text.trim();
  const middle = clean.length / 2;
  const nearest = (pattern: RegExp, reach: number) =>
    [...clean.matchAll(pattern)]
      .map((match) => match.index! + match[0].length)
      .filter((at) => at < clean.length && Math.abs(at - middle) <= clean.length * reach)
      .sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle))[0];
  const at = nearest(/[,.:;!?–—]\s+/g, 0.28) ?? nearest(/\s+/g, 0.5);
  return at ? [clean.slice(0, at).trim(), clean.slice(at).trim()] : [clean, ""];
}

/**
 * The Luxe signature: one line, and a headline that falls either side of it.
 * Used twice only, to open the page and to close it.
 */
export function PartedHeadline({ text, as: Tag }: { text: string; as: "h1" | "h2" }) {
  const [first, second] = partHeadline(text);
  const longest = Math.max(first.length, second.length, ...text.split(/\s+/).map((word) => word.length * 1.15));
  const size = longest <= 14 ? styles.partedLarge : longest <= 24 ? styles.partedMedium : styles.partedSmall;
  return (
    <Tag className={`${styles.parted} ${size}`}>
      <span className={styles.partedFirst}>{first}</span>
      {second ? (
        <>
          {" "}
          <span className={styles.partedSecond}>{second}</span>
        </>
      ) : null}
    </Tag>
  );
}

const SOCIAL_LABELS = { instagram: "Instagram", tiktok: "TikTok", facebook: "Facebook" };

export function Socials({ links }: { links: SocialLink[] }) {
  if (!links.length) return null;
  return (
    <ul className={styles.socials}>
      {links.map((link) => (
        <li key={link.key}>
          <TextLink href={link.href}>{SOCIAL_LABELS[link.key]}</TextLink>
        </li>
      ))}
    </ul>
  );
}
