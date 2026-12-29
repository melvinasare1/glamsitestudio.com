/* eslint-disable @next/next/no-img-element -- the logo's aspect ratio is unknown, so it stays a plain <img> */
import { ArrowRight } from "lucide-react";
import { logoSources } from "../logo";
import { opensInNewTab } from "../shared";
import styles from "./salon.module.css";

/** Small building blocks every Salon section shares. */

export type NavLink = { href: string; label: string };
export type SocialLink = { key: "instagram" | "tiktok" | "facebook"; href: string };

/** The inside padding of a room. */
export const room = "px-5 py-12 md:px-8 md:py-16 lg:px-10 lg:py-20";
export const h2 = `${styles.title} text-[clamp(2.25rem,1.7rem+2vw,3.5rem)]`;
export const h3 = `${styles.title} text-[1.5rem]`;
export const muted = "text-[var(--sl-muted)]";

export function externalProps(href: string) {
  return opensInNewTab(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};
}

export function NewTabNote({ href }: { href: string }) {
  return opensInNewTab(href) ? <span className="sr-only"> (opens in a new tab)</span> : null;
}

/** The front door: the page's one terracotta block, and always the way to book. */
export function FrontDoor({ href, label, large = false }: { href: string; label: string; large?: boolean }) {
  return (
    <a href={href} {...externalProps(href)} className={styles.doorway}>
      <span className={`${styles.leaf} ${large ? "p-6 md:p-8" : "p-4 lg:p-6"}`}>
        <span
          className={`${styles.title} hyphens-auto ${
            large ? "text-[clamp(2rem,1.4rem+1.6vw,2.75rem)]" : "text-[1.0625rem] sm:text-[1.25rem] xl:text-[1.625rem]"
          }`}
        >
          {label}
          <NewTabNote href={href} />
        </span>
        <span className={`${styles.handle} self-end`} aria-hidden>
          <ArrowRight className="size-6" />
        </span>
      </span>
    </a>
  );
}

export function Wordmark({ name, logo }: { name: string; logo: string }) {
  if (logo) return <img {...logoSources(logo, 200)} alt={name} className="h-9 w-auto max-w-[200px] object-contain object-left" />;
  return (
    <span className={`${styles.title} line-clamp-2 !leading-[1.2] ${name.length > 24 ? "text-base md:text-lg" : "text-[1.375rem]"}`}>{name}</span>
  );
}

/** Marks invented content, on the demo and on sites still showing it. */
export function SampleNote({ show, children, className = "" }: { show: boolean; children: React.ReactNode; className?: string }) {
  if (!show) return null;
  return <p className={`text-[0.875rem] leading-snug ${muted} ${className}`}>{children}</p>;
}

const SOCIAL_NAME: Record<SocialLink["key"], string> = { instagram: "Instagram", tiktok: "TikTok", facebook: "Facebook" };

export function Socials({ links, className = "" }: { links: SocialLink[]; className?: string }) {
  if (!links.length) return null;
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`}>
      {links.map((link) => (
        <li key={link.key}>
          <a href={link.href} target="_blank" rel="noopener noreferrer" className={styles.btn}>
            {SOCIAL_NAME[link.key]}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
