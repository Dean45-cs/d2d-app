/**
 * Hilfe fuer aeltere Browser (Chrome und Samsung Internet ab Version 90,
 * etwa auf einem Galaxy Tab A mit Android 7-9). Das Stylesheet bereitet
 * postcss-legacy.mjs beim Bauen vor; was sich nur im Browser loesen laesst,
 * steht hier. In neuen Browsern tut das Skript nichts.
 *
 *  - color-mix (ab Chrome 111): die Toenungen lesen dann rgb(var(--accent-rgb) / 0.16).
 *    Das Skript rechnet die Kanaele der Grundfarben aus und setzt sie an
 *    <html> - neu, sobald Thema, Akzent, Kontrast oder Hell/Dunkel wechseln.
 *  - :has() (ab Chrome 105): das Skript setzt Merkmale (data-has-tour ...)
 *    an die Elemente, die das Gesuchte enthalten. Die passenden Regeln
 *    schreibt postcss-legacy.mjs (HAS) - beide Listen gehoeren zusammen.
 *  - Aelter als Chrome 90: ein Hinweis, den Browser zu aktualisieren.
 *
 * Als ES5 geschrieben und vor dem ersten Bild ausgefuehrt (Wurzel-Layout).
 */

/** Grundfarben, deren Kanaele als --name-rgb gebraucht werden (postcss-legacy.mjs: MIX_BASES). */
export const MIX_BASES = ["accent", "accent-vivid", "ink", "bg", "surface"];

/** [enthaltendes Element, Gesuchtes, Merkmal] (postcss-legacy.mjs: HAS). */
export const HAS_PAIRS: Array<[string, string, string]> = [
  [".shell", ".tour", "data-has-tour"],
  [".shell-main", ".tour", "data-has-tour"],
  ["html", ".work-shell", "data-has-work-shell"],
  [".work-shell", ".tour[data-map]", "data-has-tour-map"],
  [".work-main", '.tour[data-map="map"]', "data-has-map-view"],
];

/** Merkmale an <html>, nach denen sich die Farben richten. */
const THEME_ATTRIBUTES = ["data-theme", "data-accent", "data-brand", "data-power", "data-contrast"];

export const OLD_BROWSER_TEXT =
  "Dein Browser ist veraltet – manches sieht falsch aus oder geht nicht. Bitte Chrome im Play Store aktualisieren (oder Chrome statt des vorinstallierten Browsers nutzen).";

export const LEGACY_SCRIPT = `try{(function(){
var w=window,d=document,root=d.documentElement,C=w.CSS;
if(!C||!C.supports)return;
function raf(f){var on=false;return function(){if(on)return;on=true;(w.requestAnimationFrame||setTimeout)(function(){on=false;f()})}}
if(!C.supports("color","color-mix(in srgb, red 50%, transparent)")){
var bases=${JSON.stringify(MIX_BASES)};
var mix=function(){var b=d.body;if(!b)return;var p=d.createElement("i");p.style.display="none";b.appendChild(p);
for(var i=0;i<bases.length;i++){p.style.color="";p.style.color="var(--"+bases[i]+")";var c=(getComputedStyle(p).color.match(/[\\d.]+/g)||[]);if(c.length>=3)root.style.setProperty("--"+bases[i]+"-rgb",c[0]+" "+c[1]+" "+c[2])}
b.removeChild(p)};
mix();d.addEventListener("DOMContentLoaded",mix);
new MutationObserver(raf(mix)).observe(root,{attributes:true,attributeFilter:${JSON.stringify(THEME_ATTRIBUTES)}});
var q=w.matchMedia&&w.matchMedia("(prefers-color-scheme: dark)");if(q&&q.addListener)q.addListener(mix);
}
var noHas=true;try{noHas=!C.supports("selector(:has(*))")}catch(e){}
if(noHas){
var pairs=${JSON.stringify(HAS_PAIRS)};
var has=function(){for(var i=0;i<pairs.length;i++){var list=d.querySelectorAll(pairs[i][0]);for(var j=0;j<list.length;j++){var el=list[j],on=!!el.querySelector(pairs[i][1]);if(on!==el.hasAttribute(pairs[i][2])){if(on)el.setAttribute(pairs[i][2],"");else el.removeAttribute(pairs[i][2])}}}};
var sync=raf(has);
new MutationObserver(sync).observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:["data-map"]});
d.addEventListener("DOMContentLoaded",has);
}
if(!C.supports("overflow","clip")){
d.addEventListener("DOMContentLoaded",function(){try{if(sessionStorage.getItem("d2d.oldBrowser"))return}catch(e){}
var n=d.createElement("div");n.setAttribute("role","alert");n.style.cssText="position:fixed;left:12px;right:12px;bottom:12px;z-index:2147483647;display:flex;gap:12px;align-items:center;padding:12px 16px;border-radius:14px;background:#1c1c1e;color:#fff;font:15px/1.35 sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.35)";
var t=d.createElement("span");t.style.flex="1";t.textContent=${JSON.stringify(OLD_BROWSER_TEXT)};
var x=d.createElement("button");x.type="button";x.textContent="OK";x.style.cssText="min-width:56px;min-height:44px;border:0;border-radius:10px;background:#fff;color:#000;font:600 15px sans-serif";
x.onclick=function(){n.parentNode.removeChild(n);try{sessionStorage.setItem("d2d.oldBrowser","1")}catch(e){}};
n.appendChild(t);n.appendChild(x);d.body.appendChild(n)});
}
})()}catch(e){}`;
