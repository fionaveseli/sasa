const GLYPHS: Record<string, string> = {
  die: '<rect x="30" y="30" width="40" height="40" rx="9" fill="#fff"/><g fill="C"><circle cx="41" cy="41" r="4.5"/><circle cx="59" cy="41" r="4.5"/><circle cx="50" cy="50" r="4.5"/><circle cx="41" cy="59" r="4.5"/><circle cx="59" cy="59" r="4.5"/></g>',
  pawn: '<g fill="#fff"><circle cx="50" cy="36" r="10"/><path d="M44 46h12l5 20H39z"/><rect x="33" y="66" width="34" height="8" rx="3"/></g>',
  rook: '<path fill="#fff" d="M34 28h8v7h5v-7h6v7h5v-7h8v15l-6 5v18h6v8H34v-8h6V48l-6-5z"/>',
  card: '<g stroke="C" stroke-width="2"><rect x="33" y="30" width="26" height="38" rx="4" fill="#fff" transform="rotate(-12 46 49)"/><rect x="42" y="31" width="26" height="38" rx="4" fill="#fff" transform="rotate(10 55 50)"/></g><path fill="C" d="M56 42l7 9-9 8-6-10z"/>',
  hex: '<path fill="none" stroke="#fff" stroke-width="7" stroke-linejoin="round" d="M50 28l19 11v22L50 72 31 61V39z"/><circle cx="50" cy="50" r="6" fill="#fff"/>',
  bolt: '<path fill="#fff" d="M55 25L33 54h14l-4 22 23-31H52z"/>',
  token: '<g fill="#fff"><ellipse cx="50" cy="64" rx="20" ry="8"/><ellipse cx="50" cy="53" rx="20" ry="8" stroke="C" stroke-width="2"/><ellipse cx="50" cy="42" rx="20" ry="8" stroke="C" stroke-width="2"/></g>',
  star: '<path fill="#fff" d="M50 26l7 16 17 2-13 12 4 17-15-9-15 9 4-17-13-12 17-2z"/>',
  shield: '<path fill="#fff" d="M50 24l22 7v18c0 14-10 23-22 27-12-4-22-13-22-27V31z"/><path fill="C" d="M50 33l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z"/>',
};

const COLORS = ["#4F1787", "#0F766E", "#B45309", "#BE185D", "#1D4ED8", "#15803D"];

export type Glyph = "die" | "pawn" | "rook" | "card" | "hex" | "bolt" | "token" | "star" | "shield";

/** A small round badge, used as the logo of a sample team or university. */
export const crest = (glyph: Glyph, color: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="${color}"/>${GLYPHS[
      glyph
    ].replaceAll('"C"', `"${color}"`)}</svg>`,
  )}`;

export const crestFor = (id: number) =>
  crest(
    (Object.keys(GLYPHS) as Glyph[])[id % 8],
    COLORS[id % COLORS.length],
  );
