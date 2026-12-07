/**
 * Erzeugt die PNG-Symbole der App aus den SVG-Vorlagen in public/.
 *
 *   npm run icons              alle
 *   npm run icons -- neu       nur die der neuen Marke (klassisch: nur die bisherigen)
 *
 * Vorlagen (Geometrie wie in src/components/Logo.tsx):
 *   public/icon.svg           gerundetes Quadrat mit Verlauf, Licht und
 *                             Lichtkante; Marke hell mit weichem Schatten
 *   public/icon-maskable.svg  Verlauf randlos, Marke in der sicheren Zone (80 %)
 *   public/logo-mark.svg      nur die Form - weiss als Benachrichtigungs-Symbol
 *                             (badge) fuer die Statusleiste unter Android
 *
 * Dazu die Bilder der nativen iPad-/iPhone-App (ios/, siehe docs/IPHONE-IPAD.md):
 * App-Symbol 1024 px deckend und der Startbildschirm (Symbol mittig auf dem
 * Hintergrund der App).
 *
 * Die neue Marke (Beta, die offene Tuer) hat dieselben Vorlagen in
 * public/marke-neu/; ihre PNGs landen daneben, dazu app-icon-1024.png fuer
 * die native App. Noch zeigen weder Manifest noch iOS-Projekt darauf - sie
 * liegen fuer den Wechsel bereit.
 *
 * Nach jeder Aenderung an den Vorlagen erneut laufen lassen und die PNGs
 * mit einchecken. In public/sw.js die VERSION erhoehen, damit installierte
 * Apps die neuen Symbole holen.
 */
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const pub = (name) => fileURLToPath(new URL(`../public/${name}`, import.meta.url));
const assets = (name) => fileURLToPath(new URL(`../ios/App/App/Assets.xcassets/${name}`, import.meta.url));

// Hintergrund der App (wie background_color im Manifest) - fuer den Startbildschirm.
const BACKGROUND = "#f2f2f7";
const SPLASH = 2732;
const SPLASH_ICON = 360;

/**
 * Die Saetze von Vorlagen. opaque: dunkles Ende des Verlaufs - Hintergrund,
 * wo kein Alpha erlaubt ist. native: in das iOS-Projekt schreiben.
 */
const SETS = {
  klassisch: { dir: "", opaque: "#06612f", native: true },
  neu: { dir: "marke-neu/", opaque: "#0a4ae0", native: false },
};

/** SVG direkt in der Zielgroesse rastern - schaerfer als nachtraegliches Skalieren. */
async function render(svg, size) {
  const buffer = Buffer.from(svg);
  const { width = size } = await sharp(buffer).metadata();
  const density = (72 * size) / width;
  return sharp(buffer, { density }).resize(size, size, { fit: "fill" });
}

async function buildSet(name, { dir, opaque, native }) {
  console.log(`- ${name}`);
  const icon = await readFile(pub(`${dir}icon.svg`), "utf8");
  const maskable = await readFile(pub(`${dir}icon-maskable.svg`), "utf8");
  const mark = await readFile(pub(`${dir}logo-mark.svg`), "utf8");
  // Die Statusleiste nimmt nur die Deckkraft: Form weiss auf Transparenz.
  const badge = mark.replace(/<style>[\s\S]*?<\/style>/, "").replaceAll("currentColor", "#fff");
  // iOS rundet selbst ab und fuellt Transparenz schwarz: dort das Quadrat
  // randlos und deckend (ohne rx), sonst bleiben dunkle Ecken stehen. Die
  // Lichtkante folgt dem eigenen Radius - im Quadrat entfaellt sie.
  const square = icon.replace(/\s*<rect class="rim"[^>]*\/>/, "").replace(/\srx="[^"]*"/g, "");

  const jobs = [
    { name: "icon-192.png", svg: icon, size: 192 },
    { name: "icon-512.png", svg: icon, size: 512 },
    { name: "favicon-32.png", svg: icon, size: 32 },
    { name: "apple-touch-icon.png", svg: square, size: 180, opaque: true },
    { name: "icon-maskable-512.png", svg: maskable, size: 512, opaque: true },
    { name: "badge-96.png", svg: badge, size: 96 },
  ];

  for (const job of jobs) {
    let image = await render(job.svg, job.size);
    if (job.opaque) image = image.flatten({ background: opaque });
    const png = await image.png({ compressionLevel: 9, palette: false }).toBuffer();
    await writeFile(pub(dir + job.name), png);
    console.log(`${(dir + job.name).padEnd(34)} ${job.size} px  ${(png.length / 1024).toFixed(1)} KB`);
  }

  // Native App: Apple verlangt das Symbol ohne Transparenz und rundet selbst ab.
  const appIcon = await (await render(square, 1024)).flatten({ background: opaque }).png().toBuffer();
  if (!native) {
    await writeFile(pub(`${dir}app-icon-1024.png`), appIcon);
    console.log(`${`${dir}app-icon-1024.png`.padEnd(34)} 1024 px  ${(appIcon.length / 1024).toFixed(1)} KB`);
    return;
  }
  await writeFile(assets("AppIcon.appiconset/AppIcon-512@2x.png"), appIcon);
  console.log(`${"ios AppIcon".padEnd(34)} 1024 px  ${(appIcon.length / 1024).toFixed(1)} KB`);

  // Startbildschirm: wird mittig beschnitten (scaleAspectFill) - das Symbol
  // bleibt deshalb klein in der Mitte, der Rand ist nur Hintergrund.
  const splashMark = await (await render(icon, SPLASH_ICON)).png().toBuffer();
  const splash = await sharp({
    create: { width: SPLASH, height: SPLASH, channels: 3, background: BACKGROUND },
  })
    .composite([{ input: splashMark, gravity: "center" }])
    .png({ compressionLevel: 9 })
    .toBuffer();
  for (const name of ["splash-2732x2732.png", "splash-2732x2732-1.png", "splash-2732x2732-2.png"]) {
    await writeFile(assets(`Splash.imageset/${name}`), splash);
  }
  console.log(`${"ios Splash".padEnd(34)} ${SPLASH} px  ${(splash.length / 1024).toFixed(1)} KB`);
}

async function main() {
  const wanted = process.argv.slice(2);
  const unknown = wanted.filter((name) => !(name in SETS));
  if (unknown.length > 0) throw new Error(`Unbekannt: ${unknown.join(", ")} - es gibt ${Object.keys(SETS).join(", ")}`);
  for (const [name, set] of Object.entries(SETS)) {
    if (wanted.length === 0 || wanted.includes(name)) await buildSet(name, set);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
