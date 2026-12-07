import Script from "next/script";

/**
 * Tawk.to live chat for prospects, on every marketing page (mounted in the
 * marketing layout only, never on salons' own sites or the demo templates).
 * Free; owners keep using the dashboard's own chat. Loads after the page is
 * idle so it doesn't slow the homepage down.
 */
const TAWK_SRC = "https://embed.tawk.to/6b16784d36ffca3cfb2d784f/1k97sbt1p";

export function TawkChat() {
  return (
    <Script id="tawk-to" strategy="lazyOnload">
      {`var Tawk_API=Tawk_API||{}, Tawk_LoadStart=new Date();
(function(){
var s1=document.createElement("script"),s0=document.getElementsByTagName("script")[0];
s1.async=true;
s1.src=${JSON.stringify(TAWK_SRC)};
s1.charset="UTF-8";
s1.setAttribute("crossorigin","*");
s0.parentNode.insertBefore(s1,s0);
})();`}
    </Script>
  );
}
