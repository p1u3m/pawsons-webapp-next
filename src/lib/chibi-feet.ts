/**
 * Where each animated chibi (public/characters/reference/chibis/{TYPE}.webp, 500x500) puts its
 * feet, measured over every frame from the alpha channel: `bottom` is the empty space under the
 * lowest foot, `center` the middle of the feet, `width` how wide they spread, all in % of the
 * picture. The character room uses them to set a ground shadow right under the feet.
 * Measure again if a chibi is redrawn.
 */
export const CHIBI_FEET: Record<string, { bottom: number; center: number; width: number }> = {
  ENFJ: { bottom: 7, center: 55.1, width: 58.2 },
  ENFP: { bottom: 13.6, center: 49.3, width: 88.2 },
  ENTJ: { bottom: 8.8, center: 51.1, width: 31.8 },
  ENTP: { bottom: 10.8, center: 51.6, width: 33.6 },
  ESFJ: { bottom: 2.8, center: 47.6, width: 57.2 },
  ESFP: { bottom: 5.4, center: 51.7, width: 29.4 },
  ESTJ: { bottom: 6, center: 49.4, width: 58.8 },
  ESTP: { bottom: 13, center: 50.4, width: 48.8 },
  INFJ: { bottom: 9.4, center: 54.4, width: 40.4 },
  INFP: { bottom: 13.2, center: 47.5, width: 39.8 },
  INTJ: { bottom: 9, center: 57.2, width: 40 },
  INTP: { bottom: 17.6, center: 49.1, width: 86.2 },
  ISFJ: { bottom: 11.8, center: 52.5, width: 34.6 },
  ISFP: { bottom: 15.2, center: 50.2, width: 39.6 },
  ISTJ: { bottom: 11.6, center: 55, width: 27.2 },
  ISTP: { bottom: 15.2, center: 55.3, width: 27 },
};

/** The ground shadow under a chibi, as CSS for an absolutely placed ellipse inside the picture box. */
export function feetShadow(type: string) {
  const f = CHIBI_FEET[type] ?? { bottom: 8, center: 50, width: 40 };
  // A little wider than the feet, never a puddle: 38% to 62% of the picture.
  const width = Math.min(62, Math.max(38, f.width + 8));
  return {
    left: `${f.center}%`,
    width: `${width}%`,
    // The shadow is 7% tall; its middle sits on the line under the feet.
    bottom: `${f.bottom - 3.5}%`,
  };
}
