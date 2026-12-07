/**
 * Die Marker der App - als DOM-Elemente, damit sie auf Apple Karten und auf
 * dem OpenStreetMap-Rueckfall gleich aussehen. Gestaltet in globals.css
 * (Abschnitt "Karten").
 *
 * Jeder Baustein beschreibt sich zusaetzlich als `native` - so zeichnet ihn
 * die native Apple-Karte der iPad-App (die keine HTML-Elemente kennt). Wer
 * hier am Aussehen dreht, aendert beides: CSS und Beschreibung.
 */

import type { NativeMarkerSpec } from "./types";

function el(tag: string, className: string, text?: string): HTMLElement {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/** Rundes Nummernschild - Farbe allein soll nie die Kennzeichnung sein. */
export function badgeMarker(color: string, label: string, size = 28) {
  const native: NativeMarkerSpec = {
    shape: "circle",
    size: [size, size],
    fill: color,
    stroke: "#ffffff",
    strokeWidth: 2,
    text: label,
    textColor: "#ffffff",
    fontSize: label.length > 2 ? 10 : 12,
    weight: "bold",
    shadow: true,
  };
  return {
    native,
    size: [size, size] as [number, number],
    element: () => {
      const node = el("span", "map-badge", label);
      node.style.background = color;
      node.style.width = `${size}px`;
      node.style.height = `${size}px`;
      if (label.length > 2) node.style.fontSize = "10px";
      return node;
    },
  };
}

/**
 * Eine Tuer mit Hausnummer - fuer die 3D-Karte im Arbeitsmodus. Der Stand
 * steckt in Form und Flaeche (globals.css, ".map-door"), die Nummer steht
 * darin: so findet man das Haus, ohne die Legende zu lesen.
 */
/** Farben der Tuer je Stand - wie .map-door[data-state] in globals.css. */
const DOOR_LOOK: Record<string, { fill: string; text: string; stroke: string; width: number; scale?: number }> = {
  open: { fill: "var(--surface)", text: "var(--ink)", stroke: "var(--accent)", width: 2.5 },
  retry: { fill: "#8e8e93", text: "#ffffff", stroke: "#ffffff", width: 2 },
  appointment: { fill: "var(--ink)", text: "var(--surface)", stroke: "var(--surface)", width: 2 },
  sale: { fill: "var(--result)", text: "var(--result-label)", stroke: "#ffffff", width: 2 },
  done: { fill: "#aeaeb2", text: "#ffffff", stroke: "#ffffff", width: 1.5, scale: 0.8 },
  blocked: { fill: "var(--danger)", text: "#ffffff", stroke: "#ffffff", width: 1.5, scale: 0.8 },
};

export function doorMarker(state: string, label: string, size = 34, last = false) {
  // Unsichtbarer Rand drumherum: 44 Punkte zum Antippen, auch im Gehen.
  const box = Math.max(size, 44);
  const look = DOOR_LOOK[state] ?? DOOR_LOOK.open;
  const visible = Math.round(size * (look.scale ?? 1));
  const native: NativeMarkerSpec = {
    shape: "circle",
    size: [visible, visible],
    fill: look.fill,
    stroke: look.stroke,
    strokeWidth: look.width,
    text: label,
    textColor: look.text,
    fontSize: label.length > 3 ? 10 : label.length > 2 ? 11 : 13,
    weight: "bold",
    shadow: true,
    // Wo man zuletzt war: ein Ring drumherum (.map-door[data-last]).
    ...(last ? { ring: "var(--accent)", ringWidth: 3, ringGap: 2 } : {}),
  };
  return {
    native,
    size: [box, box] as [number, number],
    element: () => {
      const hit = el("span", "map-door-hit");
      hit.style.width = `${box}px`;
      hit.style.height = `${box}px`;
      const door = el("span", "map-door", label);
      door.dataset.state = state;
      if (last) door.dataset.last = "";
      door.style.width = `${size}px`;
      door.style.height = `${size}px`;
      if (label.length > 3) door.style.fontSize = "10px";
      else if (label.length > 2) door.style.fontSize = "11px";
      hit.appendChild(door);
      return hit;
    },
  };
}

/**
 * Profilbild auf einer Flaeche: wer das Gebiet bearbeitet. Der Ring traegt
 * die Farbe des Gebietsstands. Ohne Bild (oder wenn es nicht laedt) stehen
 * die Anfangsbuchstaben im Ton der Person da - wie ueberall in der App.
 */
export function avatarMarker(color: string, person: { name: string; avatar: string; tone: string }, size = 34) {
  const native: NativeMarkerSpec = {
    shape: "circle",
    size: [size, size],
    fill: "var(--surface)",
    stroke: color,
    strokeWidth: 3,
    ring: "#ffffff",
    ringWidth: 1.5,
    ringGap: 0,
    text: initialsOf(person.name),
    textColor: "var(--ink)",
    fontSize: Math.round(size * 0.36),
    weight: "bold",
    image: person.avatar || undefined,
    shadow: true,
  };
  return {
    native,
    size: [size, size] as [number, number],
    element: () => {
      const node = el("span", "map-avatar");
      node.style.width = `${size}px`;
      node.style.height = `${size}px`;
      node.style.borderColor = color;
      const showInitials = () => {
        node.replaceChildren();
        const letters = el("span", "map-avatar-initials avatar-initials", initialsOf(person.name));
        letters.dataset.tone = person.tone;
        letters.style.fontSize = `${Math.round(size * 0.36)}px`;
        node.appendChild(letters);
      };
      if (person.avatar) {
        const image = document.createElement("img");
        image.src = person.avatar;
        image.alt = "";
        image.decoding = "async";
        image.draggable = false;
        image.addEventListener("error", showInitials, { once: true });
        node.appendChild(image);
      } else {
        showInitials();
      }
      return node;
    },
  };
}

/** "Alex Krüger" -> "AK" */
function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((part) => part[0]?.toLocaleUpperCase("de-DE") ?? "").join("") || "–";
}

/** Griff zum Ziehen (Mittelpunkt des Umkreises, Ecken einer Flaeche). */
export function handleMarker(color: string, size = 18) {
  const native: NativeMarkerSpec = {
    shape: "circle",
    size: [size, size],
    fill: color,
    stroke: "#ffffff",
    strokeWidth: 3,
    halo: "var(--accent-tint)",
    haloSize: size + 12,
    shadow: true,
  };
  return {
    native,
    size: [size + 12, size + 12] as [number, number],
    element: () => {
      // Groessere unsichtbare Flaeche drumherum: leichter mit dem Daumen zu treffen.
      const hit = el("span", "map-handle-hit");
      hit.style.width = `${size + 12}px`;
      hit.style.height = `${size + 12}px`;
      const dot = el("span", "map-handle");
      dot.style.background = color;
      dot.style.width = `${size}px`;
      dot.style.height = `${size}px`;
      hit.appendChild(dot);
      return hit;
    },
  };
}

/** Schriftzug auf einer Flaeche, z. B. "Vergeben: Nordstadt". */
export function labelMarker(text: string, width = 140) {
  const native: NativeMarkerSpec = {
    shape: "pill",
    size: [width, 20],
    fill: "var(--glass-strong)",
    text,
    textColor: "var(--ink)",
    fontSize: 11,
    weight: "semibold",
  };
  return {
    native,
    size: [width, 22] as [number, number],
    element: () => {
      const wrap = el("span", "map-label-wrap");
      wrap.style.width = `${width}px`;
      wrap.appendChild(el("span", "map-label", text));
      return wrap;
    },
  };
}

/**
 * Preis-Pin der Energiekarte: Farbe = Preisstufe, Groesse = Abstand zum
 * Bundesschnitt. `open`: Ort ohne Preis - gestrichelt, zum Antippen und Eintragen.
 */
export function priceMarker(color: string, diameter: number, selected: boolean, open = false) {
  const box = Math.round(diameter + 8);
  const shown = Math.round(diameter * (selected ? 1.3 : 1));
  const native: NativeMarkerSpec = open
    ? { shape: "circle", size: [shown, shown], fill: "var(--surface)", stroke: "var(--muted)", strokeWidth: 2, dashed: true }
    : {
        shape: "circle",
        size: [shown, shown],
        fill: color,
        stroke: "#ffffff",
        strokeWidth: 2,
        shadow: true,
        ...(selected ? { ring: "var(--ink)", ringWidth: 4, ringGap: 0 } : {}),
      };
  return {
    native,
    size: [box, box] as [number, number],
    element: () => {
      const wrap = el("span", "map-price-wrap");
      wrap.style.width = `${box}px`;
      wrap.style.height = `${box}px`;
      const dot = el("span", `map-price${selected ? " is-selected" : ""}${open ? " is-open" : ""}`);
      dot.style.background = color;
      dot.style.width = `${diameter}px`;
      dot.style.height = `${diameter}px`;
      wrap.appendChild(dot);
      return wrap;
    },
  };
}

/** Der eigene Standort: blauer Punkt mit weissem Rand und sanftem Puls. */
export function userMarker() {
  const native: NativeMarkerSpec = {
    shape: "circle",
    size: [18, 18],
    fill: "var(--ink)",
    stroke: "#ffffff",
    strokeWidth: 3,
    halo: "color-mix(in srgb, var(--ink) 22%, transparent)",
    haloSize: 24,
    shadow: true,
  };
  return {
    native,
    size: [22, 22] as [number, number],
    element: () => {
      const wrap = el("span", "map-me");
      wrap.appendChild(el("span", "map-me-dot"));
      return wrap;
    },
  };
}
