/**
 * Nummernschilder auf den eingefaerbten Haeusern (Arbeitsmodus, 3D-Karte).
 *
 * Dieselbe Sprache wie die Tuerkreise (globals.css, ".map-door"): Flaeche,
 * Rand und Schrift je Stand, weicher Schatten. Hier als Kapsel, die mit der
 * Nummer mitwaechst ("11, 12"), gezeichnet von der Karte selbst - darunter,
 * ab Nahzoom, eine helle Zeile mit dem, was man vor dem Klingeln wissen will
 * (door-info.ts).
 *
 * Die Bilder entstehen erst, wenn die Karte eins braucht
 * (maplibre-engine.ts, setMissingStyleImageResolver). Der Name traegt alles,
 * was zum Zeichnen noetig ist - so ueberstehen sie jeden Stilwechsel.
 */

export interface HouseBadge {
  /** Flaeche des Schilds. */
  fill: string;
  /** Schrift. */
  ink: string;
  /** Rand und seine Breite in Punkten. */
  ring: string;
  ringWidth: number;
  /** Kleiner - erledigt, gesperrt: wie die Kreise dieser Staende. */
  small?: boolean;
  /** Ring mit etwas Luft drumherum - das zuletzt betretene Haus. */
  outline?: string;
}

/** Bildname fuer ein Schild - er traegt alles, was zum Zeichnen noetig ist. */
export function badgeImageId(badge: HouseBadge): string {
  const width = Math.round(badge.ringWidth * 10);
  return ["d2d-badge", badge.fill, badge.ring, width, badge.small ? 1 : 0, badge.outline ?? ""].join("|");
}

/** Helle Kapsel unter dem Schild. */
export const CAPTION_IMAGE = "d2d-caption";

/** Schrift im Schild und in der Zeile darunter, in Punkten. */
export const BADGE_TEXT = { normal: 13, small: 11, last: 14, caption: 11 } as const;

/** Hoehe der Kapseln in Punkten - fuer den Abstand der Zeile unter dem Schild. */
export const BADGE_HEIGHT = { normal: 26, small: 21, caption: 19 } as const;

/**
 * Platz fuer den Schatten rings um eine Kapsel, in Punkten. Zaehlt beim
 * Ausweichen mit - die Zeile unter dem Schild haelt deshalb BADGE_GAP Abstand.
 */
export const SHADOW = 5;
/** Abstand der Mitten von Schild und Zeile darunter, ohne die Hoehen selbst. */
export const BADGE_GAP = SHADOW * 2 + 2;
/** Ring ums zuletzt betretene Haus: Abstand und Breite. */
const LAST_GAP = 2;
const LAST_WIDTH = 3;

export interface BadgeImage {
  width: number;
  height: number;
  data: Uint8ClampedArray;
  /** Wo die Kapsel waechst und wo die Schrift sitzt - in Bildpixeln. */
  stretchX: Array<[number, number]>;
  content: [number, number, number, number];
}

/** Zeichnet das Bild zu einem Namen aus badgeImageId oder CAPTION_IMAGE - null fuer fremde Namen. */
export function drawHouseImage(id: string, pixelRatio: number): BadgeImage | null {
  if (id === CAPTION_IMAGE) {
    return capsule(pixelRatio, BADGE_HEIGHT.caption, {
      fill: "rgba(255, 255, 255, 0.94)",
      ring: "rgba(0, 0, 0, 0.07)",
      ringWidth: 0.75,
      shadow: 0.16,
    });
  }
  const parts = id.split("|");
  if (parts[0] !== "d2d-badge" || parts.length !== 6) return null;
  const [, fill, ring, width, small, last] = parts;
  return capsule(pixelRatio, small === "1" ? BADGE_HEIGHT.small : BADGE_HEIGHT.normal, {
    fill,
    ring,
    ringWidth: Number(width) / 10,
    shadow: 0.3,
    last: last || undefined,
  });
}

function capsule(
  pixelRatio: number,
  height: number,
  style: { fill: string; ring: string; ringWidth: number; shadow: number; last?: string },
): BadgeImage | null {
  if (typeof document === "undefined") return null;
  const radius = height / 2;
  // Zwei Punkte gerade Strecke zwischen den Rundungen: dort waechst die Kapsel.
  const straight = 2;
  const outer = style.last ? LAST_GAP + LAST_WIDTH : 0;
  const pad = SHADOW + outer;
  const boxWidth = height + straight + pad * 2;
  const boxHeight = height + pad * 2;

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(boxWidth * pixelRatio);
  canvas.height = Math.round(boxHeight * pixelRatio);
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.scale(pixelRatio, pixelRatio);

  const pill = (inset: number) => {
    const x = pad + inset;
    const y = pad + inset;
    const w = height + straight - inset * 2;
    const h = height - inset * 2;
    const r = Math.max(0, radius - inset);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(x + r, y + h);
    ctx.arc(x + r, y + r, r, Math.PI / 2, (Math.PI * 3) / 2);
    ctx.closePath();
  };

  if (style.last) {
    // Ring im Akzent mit etwas Luft - beim Herauskommen sofort wiederzufinden.
    ctx.lineWidth = LAST_WIDTH;
    ctx.strokeStyle = style.last;
    pill(-(LAST_GAP + LAST_WIDTH / 2));
    ctx.stroke();
  }

  // Rand mit weichem Schatten: das Schild liegt ueber der Karte, nicht in ihr.
  ctx.save();
  ctx.shadowColor = `rgba(0, 0, 0, ${style.shadow})`;
  ctx.shadowBlur = 4 * pixelRatio;
  ctx.shadowOffsetY = 1.5 * pixelRatio;
  ctx.fillStyle = style.ring;
  pill(0);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = style.fill;
  pill(style.ringWidth);
  ctx.fill();

  const px = (value: number) => Math.round(value * pixelRatio);
  return {
    width: canvas.width,
    height: canvas.height,
    data: ctx.getImageData(0, 0, canvas.width, canvas.height).data,
    stretchX: [[px(pad + radius), px(pad + radius + straight)]],
    // Senkrecht das ganze Bild: sonst streckt die Karte die Kapsel auf die Hoehe des Bilds.
    content: [px(pad + radius - 4), 0, px(pad + radius + straight + 4), canvas.height],
  };
}
