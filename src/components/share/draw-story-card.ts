import { characterText, houseSigilSrc, type Character } from "@/lib/data";
import type { Lang } from "@/lib/i18n/lang";

/**
 * The 1080 x 1920 story card, drawn on a canvas. It follows the site: a flat
 * house-colour page, one cream card standing on a ledge, one pattern panel
 * with the friend, then the name, the house, a line about them and keywords.
 */

const W = 1080;
const H = 1920;
const FONT = '"FC Mittraphap Rounded"';

// The same values as the tokens in globals.css (canvas cannot read CSS variables).
const CREAM = "#fffdf9";
const INK = "#181818";
const MUTED = "rgb(24 24 24 / 0.62)";
const LEDGE = "#d7d3cc";
const LEDGE_2 = "#e6e1d8";
const PATTERN_OPACITY = 0.6;

const CARD = { x: 64, y: 200, w: 952, h: 1530, r: 64 };
const ART = { x: 96, y: 232, w: 888, h: 800, r: 40 };
const PAD = 128;
const TEXT_W = W - PAD * 2;

async function loadImage(src: string) {
  const img = new window.Image();
  img.src = src;
  await img.decode();
  return img;
}

/** Decoration is a finishing touch: a browser that cannot draw it still gets a card. */
async function optionalImage(src: string) {
  try {
    return await loadImage(src);
  } catch {
    return null;
  }
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/** Break Thai or English text into at most `maxLines` lines no wider than `maxWidth`. */
function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number) {
  const parts =
    typeof Intl.Segmenter === "function"
      ? [...new Intl.Segmenter("th", { granularity: "word" }).segment(text)].map((s) => s.segment)
      : [...text];
  const lines: string[] = [];
  let line = "";
  for (const part of parts) {
    if (line && ctx.measureText(line + part).width > maxWidth) {
      lines.push(line.trim());
      line = part.trimStart();
    } else {
      line += part;
    }
  }
  if (line.trim()) lines.push(line.trim());
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] += "…";
    return kept;
  }
  return lines;
}

/** Draw the card for one friend and return it as a PNG blob. */
export async function drawStoryCard(c: Character, keywords: readonly string[], lang: Lang = "th") {
  const text = characterText(c, lang);
  await Promise.all([
    document.fonts.load(`400 32px ${FONT}`),
    document.fonts.load(`600 90px ${FONT}`),
  ]);
  await document.fonts.ready;

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.textBaseline = "alphabetic";

  // The friend is the one image the card cannot do without.
  const [art, logo, pattern, sigil] = await Promise.all([
    loadImage(c.image),
    optionalImage("/logos/Logo_main.svg"),
    optionalImage(`/patterns/house-${c.house.id}.svg`),
    optionalImage(houseSigilSrc(c.house)),
  ]);

  // Page
  ctx.fillStyle = c.house.color;
  ctx.fillRect(0, 0, W, H);
  if (logo) {
    const w = 300;
    ctx.drawImage(logo, (W - w) / 2, 86, w, (w * 215.37) / 1036.38);
  }

  // Card on its two ledge bands
  ctx.fillStyle = LEDGE_2;
  roundRect(ctx, CARD.x, CARD.y + 24, CARD.w, CARD.h, CARD.r);
  ctx.fill();
  ctx.fillStyle = LEDGE;
  roundRect(ctx, CARD.x, CARD.y + 12, CARD.w, CARD.h, CARD.r);
  ctx.fill();
  ctx.fillStyle = CREAM;
  roundRect(ctx, CARD.x, CARD.y, CARD.w, CARD.h, CARD.r);
  ctx.fill();

  // Pattern panel with the friend
  ctx.save();
  roundRect(ctx, ART.x, ART.y, ART.w, ART.h, ART.r);
  ctx.clip();
  ctx.fillStyle = c.house.color;
  ctx.fillRect(ART.x, ART.y, ART.w, ART.h);
  if (pattern) {
    const tw = 907;
    const th = 605;
    ctx.globalAlpha = PATTERN_OPACITY;
    for (let y = ART.y; y < ART.y + ART.h; y += th)
      for (let x = ART.x; x < ART.x + ART.w; x += tw) ctx.drawImage(pattern, x, y, tw, th);
    ctx.globalAlpha = 1;
  }
  const scale = Math.min(700 / art.width, 700 / art.height);
  ctx.drawImage(
    art,
    ART.x + (ART.w - art.width * scale) / 2,
    ART.y + (ART.h - art.height * scale) / 2,
    art.width * scale,
    art.height * scale,
  );
  ctx.restore();

  // Type pill on the panel
  ctx.font = `600 52px ${FONT}`;
  const pillW = ctx.measureText(c.type).width + 72;
  const pillH = 84;
  const pillX = ART.x + ART.w - 28 - pillW;
  const pillY = ART.y + ART.h - 28 - pillH;
  ctx.save();
  ctx.shadowColor = "rgb(24 24 24 / 0.14)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = CREAM;
  roundRect(ctx, pillX, pillY, pillW, pillH, pillH / 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = c.house.ink;
  ctx.textAlign = "center";
  ctx.fillText(c.type, pillX + pillW / 2, pillY + 58);

  // Name
  ctx.textAlign = "left";
  ctx.fillStyle = MUTED;
  ctx.font = `400 40px ${FONT}`;
  ctx.fillText("I feel like", PAD, 1118);
  ctx.fillStyle = INK;
  let size = 150;
  ctx.font = `600 ${size}px ${FONT}`;
  const nameW = ctx.measureText(c.name).width;
  if (nameW > TEXT_W) {
    size = Math.floor((size * TEXT_W) / nameW);
    ctx.font = `600 ${size}px ${FONT}`;
  }
  ctx.fillText(c.name, PAD, 1256);

  // House
  let textX = PAD;
  if (sigil) {
    ctx.drawImage(sigil, PAD, 1290, 72, 72);
    textX = PAD + 92;
  }
  ctx.fillStyle = c.house.ink;
  ctx.font = `600 40px ${FONT}`;
  ctx.fillText(`${c.house.name} House`, textX, 1340);

  // A line about them
  ctx.fillStyle = INK;
  ctx.font = `600 54px ${FONT}`;
  const lines = wrap(ctx, text.tagline, TEXT_W, 2);
  lines.forEach((line, i) => ctx.fillText(line, PAD, 1448 + i * 76));

  // A longer line, only as many rows as fit above the keywords.
  const descStart = 1448 + (lines.length - 1) * 76 + 64;
  const descRows = descStart <= 1576 ? Math.floor((1576 - descStart) / 54) + 1 : 0;
  if (descRows > 0) {
    ctx.fillStyle = MUTED;
    ctx.font = `400 38px ${FONT}`;
    wrap(ctx, text.description, TEXT_W, descRows).forEach((line, i) =>
      ctx.fillText(line, PAD, descStart + i * 54),
    );
  }

  // Keywords
  ctx.font = `400 36px ${FONT}`;
  let chipX = PAD;
  for (const word of keywords.slice(0, 3)) {
    const w = ctx.measureText(word).width + 56;
    if (chipX + w > PAD + TEXT_W) break;
    ctx.fillStyle = c.house.color;
    roundRect(ctx, chipX, 1616, w, 72, 36);
    ctx.fill();
    ctx.fillStyle = c.house.ink;
    ctx.fillText(word, chipX + 28, 1664);
    chipX += w + 16;
  }

  // Footer
  ctx.textAlign = "center";
  ctx.fillStyle = INK;
  ctx.font = `600 44px ${FONT}`;
  ctx.fillText("A little place to be you.", W / 2, 1838);
  ctx.fillStyle = MUTED;
  ctx.font = `400 34px ${FONT}`;
  ctx.fillText(
    lang === "en" ? "Find your friend at Pawsons" : "ค้นหาเพื่อนของคุณที่ Pawsons",
    W / 2,
    1888,
  );

  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Cannot export"))), "image/png"),
  );
}
