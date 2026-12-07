/**
 * Live chat (Tawk.to, free) for prospects on the marketing site and for
 * owners in the dashboard. One Tawk.to property, so every chat lands in the
 * same inbox. Rendered into a next/script inline script by each app.
 */
export const TAWK_EMBED_SRC = "https://embed.tawk.to/6b16784d36ffca3cfb2d784f/1k97sbt1p";

export type ChatVisitor = { name: string; email: string };

/** The Tawk.to embed snippet. With a visitor, the chat shows us who's asking
 * (the signed-in owner) without making them type their details. */
export function tawkSnippet(visitor?: ChatVisitor): string {
  // Escape "<" so an owner-typed business name can't close the inline <script> tag.
  const preset = visitor
    ? `Tawk_API.visitor=${JSON.stringify({ name: visitor.name, email: visitor.email }).replace(/</g, "\\u003c")};\n`
    : "";
  return `var Tawk_API=Tawk_API||{}, Tawk_LoadStart=new Date();
${preset}(function(){
var s1=document.createElement("script"),s0=document.getElementsByTagName("script")[0];
s1.async=true;
s1.src=${JSON.stringify(TAWK_EMBED_SRC)};
s1.charset="UTF-8";
s1.setAttribute("crossorigin","*");
s0.parentNode.insertBefore(s1,s0);
})();`;
}
