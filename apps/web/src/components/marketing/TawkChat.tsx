import Script from "next/script";
import { tawkSnippet } from "@glamsite/shared/support-chat";

/**
 * Tawk.to live chat for prospects, on every marketing page (mounted in the
 * marketing layout only, never on salons' own sites or the demo templates).
 * Loads after the page is idle so it doesn't slow the homepage down.
 */
export function TawkChat() {
  return (
    <Script id="tawk-to" strategy="lazyOnload">
      {tawkSnippet()}
    </Script>
  );
}
