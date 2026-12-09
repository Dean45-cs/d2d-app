/*
 * Aeltere Android-Tablets (z. B. Samsung Galaxy Tab A mit Android 7-9)
 * laufen oft mit einem Chrome oder Samsung Internet, das juenger ist als
 * Chrome 90, aber aelter als das, wofuer Tailwind 4 baut (Chrome 111).
 * Ohne Hilfe fehlte dort fast alles: Regeln in @layer (erst ab Chrome 99)
 * ignoriert der Browser komplett - keine Abstaende, keine Farben, kein Raster.
 *
 * Dieses PostCSS-Plugin laeuft nach Tailwind und macht das Ergebnis fuer
 * Chrome ab 90 lesbar, ohne neuere Browser zu aendern:
 *
 *  1. @layer aufloesen: erst die Ebenen in ihrer Reihenfolge, dahinter alles
 *     ohne Ebene. Genau so gewichtet sie auch ein Browser, der @layer kennt
 *     (Regeln ohne Ebene gewinnen) - das Ergebnis ist ueberall gleich.
 *  2. dvh/svh/lvh: davor dieselbe Angabe in vh (Chrome bis 107 kennt nur vh).
 *  3. translate/scale/rotate als eigene Eigenschaft (ab Chrome 104): fuer
 *     Browser ohne sie dieselbe Bewegung als transform.
 *  4. color-mix (ab Chrome 111): Ersatz mit derselben Farbe und Deckkraft
 *     statt der vollen Farbe - die Kanaele setzt src/lib/legacy.ts.
 *  5. :has() (ab Chrome 105): Kopie der Regel mit einem Merkmal, das
 *     src/lib/legacy.ts im Browser setzt.
 *
 * Vorsicht bei 1: !important in einer Ebene gewaenne in neuen Browsern gegen
 * !important ohne Ebene. Das Plugin meldet beim Bauen, wenn das vorkommt.
 */

const VIEWPORT_UNITS = /(\d*\.?\d+)(d|s|l)v(h|w|min|max)\b/g;

/** "@layer a, b;" oder "@layer a { ... }" - die Namen in Reihenfolge. */
function layerNames(atRule) {
  return atRule.params
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);
}

function flattenLayers(root, result) {
  const order = [];
  const content = new Map();
  const unlayered = [];

  const remember = (name) => {
    if (!content.has(name)) {
      content.set(name, []);
      order.push(name);
    }
  };

  for (const node of [...root.nodes]) {
    if (node.type === "atrule" && node.name === "layer") {
      const names = layerNames(node);
      if (!node.nodes) {
        names.forEach(remember);
      } else {
        // Anonyme Ebene ("@layer { }") bekommt einen eigenen Platz.
        const name = names[0] ?? `__anon${order.length}`;
        remember(name);
        // Verschachtelte Ebenen in diesem Block: in sich aufloesen.
        const inner = node.clone();
        flattenLayers(inner, result);
        inner.walkDecls((decl) => {
          if (decl.important) {
            result.warn(`!important in @layer ${name} (${decl.parent?.selector ?? ""}) - Gewichtung kann abweichen`, {
              node: decl,
            });
          }
        });
        content.get(name).push(...inner.nodes);
      }
      node.remove();
    } else {
      unlayered.push(node);
      node.remove();
    }
  }

  // @charset und @import muessen vorn bleiben.
  const head = unlayered.filter((node) => node.type === "atrule" && (node.name === "charset" || node.name === "import"));
  const rest = unlayered.filter((node) => !head.includes(node));
  root.append(...head);
  for (const name of order) root.append(...content.get(name));
  root.append(...rest);
}

/** Bereits eine vh-Angabe direkt davor? Dann nichts doppeln. */
function hasFallbackBefore(decl, value) {
  const prev = decl.prev();
  return prev && prev.type === "decl" && prev.prop === decl.prop && prev.value === value;
}

function viewportFallbacks(root) {
  root.walkDecls((decl) => {
    if (decl.prop.startsWith("--")) return;
    if (!/\d(d|s|l)v(h|w|min|max)\b/.test(decl.value)) return;
    const value = decl.value.replace(VIEWPORT_UNITS, "$1v$3");
    if (hasFallbackBefore(decl, value)) return;
    decl.cloneBefore({ value });
  });
}

/** Werte einer Eigenschaft wie "translate: -50% 0" in Teile zerlegen - Klammern bleiben ganz. */
function splitSpaces(value) {
  const parts = [];
  let depth = 0;
  let current = "";
  for (const char of value.trim()) {
    if (char === "(") depth++;
    if (char === ")") depth--;
    if (char === " " && depth === 0) {
      if (current) parts.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  if (current) parts.push(current);
  return parts;
}

const SKIP = new Set(["none", "initial", "inherit", "unset", "revert", "revert-layer"]);

function transformFor(prop, value) {
  if (SKIP.has(value.trim())) return null;
  const parts = splitSpaces(value);
  if (prop === "translate") {
    if (parts.length === 3) return `translate3d(${parts.join(", ")})`;
    return `translate(${parts.join(", ")})`;
  }
  if (prop === "scale") {
    if (parts.length === 3) return `scale3d(${parts.join(", ")})`;
    return `scale(${parts.join(", ")})`;
  }
  if (prop === "rotate") {
    // "rotate: x 45deg" (Achse) kommt in der App nicht vor - nur Winkel.
    return parts.length === 1 ? `rotate(${parts[0]})` : null;
  }
  return null;
}

function transformFallbacks(root, postcss) {
  const rules = [];
  root.walkRules((rule) => {
    if (rule.parent?.type === "atrule" && /keyframes$/.test(rule.parent.name)) return;
    const own = rule.nodes.filter((node) => node.type === "decl" && ["translate", "rotate", "scale"].includes(node.prop));
    if (own.length) rules.push([rule, own]);
  });

  for (const [rule, decls] of rules) {
    // Reihenfolge wie im Browser: translate, rotate, scale, dann transform.
    const byProp = Object.fromEntries(decls.map((decl) => [decl.prop, decl.value]));
    const parts = ["translate", "rotate", "scale"]
      .filter((prop) => byProp[prop] !== undefined)
      .map((prop) => transformFor(prop, byProp[prop]))
      .filter(Boolean);
    if (!parts.length) continue;
    const existing = rule.nodes.find((node) => node.type === "decl" && node.prop === "transform");
    if (existing && existing.value !== "none") parts.push(existing.value);

    const fallback = postcss.rule({ selector: rule.selector });
    fallback.append(postcss.decl({ prop: "transform", value: parts.join(" ") }));
    const supports = postcss.atRule({ name: "supports", params: "not (translate: 0)" });
    supports.append(fallback);
    rule.after(supports);
  }
}

/**
 * Farben, deren Kanaele src/lib/legacy.ts in Browsern ohne color-mix als
 * --name-rgb ("r g b") an <html> setzt. Kommt ein anderer Name dazu, meldet
 * das Plugin es beim Bauen - dann dort ergaenzen.
 */
export const MIX_BASES = ["accent", "accent-vivid", "ink", "bg", "surface"];

const MIX = /^color-mix\(in (?:srgb|oklab),\s*var\(--([a-z0-9-]+)\)\s+(\d+(?:\.\d+)?)%,\s*transparent\)$/i;

/**
 * Lightning CSS (in Tailwind) schreibt vor jedes color-mix einen Ersatz fuer
 * aeltere Browser - die erste Farbe, voll deckend. Fuer "Akzent zu 16 %
 * ueber transparent" waere das eine knallige Flaeche statt einer Toenung.
 * Hier wird der Ersatz zur selben Farbe mit Deckkraft: rgb(var(--accent-rgb) / 0.16).
 */
function colorMixFallbacks(root, result) {
  root.walkAtRules("supports", (supports) => {
    if (!supports.params.includes("color-mix")) return;
    supports.each((rule) => {
      if (rule.type !== "rule") return;
      rule.each((decl) => {
        if (decl.type !== "decl") return;
        const match = decl.value.trim().match(MIX);
        if (!match) return;
        const [, base, percent] = match;
        if (!MIX_BASES.includes(base)) {
          result.warn(`color-mix mit --${base}: in MIX_BASES und src/lib/legacy.ts ergaenzen`, { node: decl });
          return;
        }
        const fallback = findFallback(supports, rule.selector, decl.prop);
        if (fallback) fallback.value = `rgb(var(--${base}-rgb) / ${Number(percent) / 100})`;
      });
    });
  });
}

/** Der Ersatz steht in einer Regel mit demselben Selektor kurz vor dem @supports. */
function findFallback(supports, selector, prop) {
  let node = supports.prev();
  for (let step = 0; node && step < 6; step++, node = node.prev()) {
    if (node.type !== "rule" || node.selector !== selector) continue;
    let found = null;
    node.each((decl) => {
      if (decl.type === "decl" && decl.prop === prop) found = decl;
    });
    if (found) return found;
  }
  return null;
}

/**
 * :has() (ab Chrome 105): src/lib/legacy.ts setzt in Browsern ohne :has()
 * Merkmale an die Elemente, die das Gesuchte enthalten. Hier bekommt jede
 * Regel mit :has() eine Kopie mit dem Merkmal - nur fuer diese Browser.
 * Neue :has()-Regeln: hier und in legacy.ts (HAS) eintragen.
 */
export const HAS = {
  ".tour": "data-has-tour",
  ".work-shell": "data-has-work-shell",
  ".tour[data-map]": "data-has-tour-map",
  ".tour[data-map=map]": "data-has-map-view",
};

function hasFallbacks(root, result, postcss) {
  const rules = [];
  root.walkRules((rule) => {
    if (rule.selector.includes(":has(")) rules.push(rule);
  });
  for (const rule of rules) {
    let unknown = null;
    const selector = rule.selector.replace(/:has\(([^()]+)\)/g, (match, inner) => {
      const key = inner.trim().replace(/["']/g, "");
      const attr = HAS[key];
      if (!attr) unknown = inner;
      return `[${attr}]`;
    });
    if (unknown) {
      result.warn(`:has(${unknown}) ohne Ersatz - in HAS und src/lib/legacy.ts eintragen`, { node: rule });
      continue;
    }
    const supports = postcss.atRule({ name: "supports", params: "not selector(:has(*))" });
    supports.append(rule.clone({ selector }));
    rule.after(supports);
  }
}

/** @type {import('postcss').PluginCreator<{}>} */
const plugin = () => ({
  postcssPlugin: "d2d-legacy",
  OnceExit(root, { result, postcss }) {
    // Nur das Stylesheet, das Tailwind gebaut hat (oder das eigene Ebenen nutzt).
    flattenLayers(root, result);
    viewportFallbacks(root);
    transformFallbacks(root, postcss);
    colorMixFallbacks(root, result);
    hasFallbacks(root, result, postcss);
  },
});
plugin.postcss = true;

export default plugin;
