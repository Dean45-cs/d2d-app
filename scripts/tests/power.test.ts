import assert from "node:assert/strict";
import { afterEach, beforeEach, mock, test } from "node:test";
import {
  IDLE_MS,
  POWER_AUTO_KEY,
  POWER_KEY,
  POWER_SCRIPT,
  applyPowerSaving,
  autoPowerReason,
  onPowerChange,
  powerSaving,
  setAutoPowerReason,
  setPowerSaving,
  storedPowerSaving,
  whileActive,
} from "../../src/lib/power";
import { LIGHT_STATUS, STATUS_META_ID } from "../../src/lib/preferences";
import { powerReason, type DeviceState } from "../../src/lib/native-power";
import { SAVE_WARM_INTERVAL_MS, WARM_INTERVAL_MS, shouldWarm } from "../../src/lib/offline-pages";

/*
 * Akku schonen (src/lib/power.ts): Fenster, Seite und Uhr sind nachgebaut,
 * die Uhr laeuft per mock.timers.
 */

class MemoryStorage implements Storage {
  private entries = new Map<string, string>();
  get length(): number { return this.entries.size; }
  clear(): void { this.entries.clear(); }
  getItem(key: string): string | null { return this.entries.get(key) ?? null; }
  key(index: number): string | null { return [...this.entries.keys()][index] ?? null; }
  removeItem(key: string): void { this.entries.delete(key); }
  setItem(key: string, value: string): void { this.entries.set(key, String(value)); }
}

/** Ein <head> mit den zwei Farben, die Next.js aus layout.tsx setzt. */
class FakeHead {
  children: FakeMeta[] = [];
  get firstChild() { return this.children[0] ?? null; }
  prepend(node: FakeMeta) {
    node.remove();
    node.parent = this;
    this.children.unshift(node);
  }
}

class FakeMeta {
  id = "";
  name = "";
  content = "";
  media = "";
  parent: FakeHead | null = null;
  remove() {
    if (!this.parent) return;
    this.parent.children = this.parent.children.filter((node) => node !== this);
    this.parent = null;
  }
}

let storage: MemoryStorage;
let head: FakeHead;
let fakeWindow: EventTarget & { localStorage: Storage };
let fakeDocument: EventTarget & {
  visibilityState: DocumentVisibilityState;
  documentElement: { dataset: Record<string, string | undefined> };
  head: FakeHead;
  getElementById: (id: string) => FakeMeta | null;
  createElement: (tag: string) => FakeMeta;
};

/** Die Farbe der Statusleiste: das erste passende meta-Tag gilt (hier: Hell). */
function statusBar(): string {
  return head.children.find((meta) => meta.name === "theme-color" && !meta.media.includes("dark"))!.content;
}
const originals = new Map<string, PropertyDescriptor | undefined>();

function install(name: string, value: unknown) {
  if (!originals.has(name)) originals.set(name, Object.getOwnPropertyDescriptor(globalThis, name));
  Object.defineProperty(globalThis, name, { configurable: true, writable: true, value });
}

beforeEach(() => {
  storage = new MemoryStorage();
  head = new FakeHead();
  for (const [media, content] of [["(prefers-color-scheme: dark)", "#000000"], ["(prefers-color-scheme: light)", "#f2f2f7"]]) {
    head.prepend(Object.assign(new FakeMeta(), { name: "theme-color", media, content }));
  }
  fakeWindow = Object.assign(new EventTarget(), { localStorage: storage });
  fakeDocument = Object.assign(new EventTarget(), {
    visibilityState: "visible" as DocumentVisibilityState,
    documentElement: { dataset: {} as Record<string, string | undefined> },
    head,
    getElementById: (id: string) => head.children.find((node) => node.id === id) ?? null,
    createElement: () => new FakeMeta(),
  });
  install("window", fakeWindow);
  install("document", fakeDocument);
});

afterEach(() => {
  mock.timers.reset();
  for (const [name, descriptor] of originals) {
    if (descriptor) Object.defineProperty(globalThis, name, descriptor);
    else delete (globalThis as Record<string, unknown>)[name];
  }
  originals.clear();
});

function setVisibility(state: DocumentVisibilityState) {
  fakeDocument.visibilityState = state;
  fakeDocument.dispatchEvent(new Event("visibilitychange"));
}

/* ------------------------------ Der Schalter ----------------------------- */

test("switching on keeps the app light, holds one status colour and is remembered", () => {
  let changes = 0;
  const stop = onPowerChange(() => changes++);

  setPowerSaving(true);
  assert.equal(storage.getItem(POWER_KEY), "save");
  assert.equal(storedPowerSaving(), true);
  assert.equal(powerSaving(), true);
  // Die App ist immer hell - der Modus spart ueber Glas, Bewegung und Ortung.
  assert.equal(fakeDocument.documentElement.dataset.theme, "light");
  assert.equal(statusBar(), LIGHT_STATUS);

  setPowerSaving(false);
  assert.equal(storage.getItem(POWER_KEY), null);
  assert.equal(powerSaving(), false);
  assert.equal(fakeDocument.documentElement.dataset.theme, "light");
  assert.equal(statusBar(), LIGHT_STATUS);
  assert.equal(head.children.filter((meta) => meta.id === STATUS_META_ID).length, 1);
  assert.equal(changes, 2);
  stop();
});

test("applying again adds no second colour and keeps it in front", () => {
  applyPowerSaving(true);
  // Ein Seitenwechsel setzt die Farben von Next.js davor.
  head.prepend(Object.assign(new FakeMeta(), { name: "theme-color", media: "(prefers-color-scheme: light)", content: "#f2f2f7" }));
  assert.equal(statusBar(), "#f2f2f7");
  applyPowerSaving(true);
  assert.equal(statusBar(), LIGHT_STATUS);
  assert.equal(head.children.filter((meta) => meta.content === LIGHT_STATUS).length, 1);
  applyPowerSaving(false);
  assert.equal(statusBar(), LIGHT_STATUS);
});

test("another window of the app switching the mode is picked up", () => {
  let changes = 0;
  const stop = onPowerChange(() => changes++);
  // Der andere Tab hat schon gespeichert, wenn das Ereignis hier ankommt.
  storage.setItem(POWER_KEY, "save");
  const event = Object.assign(new Event("storage"), { key: POWER_KEY, newValue: "save" });
  fakeWindow.dispatchEvent(event);
  assert.equal(powerSaving(), true);
  assert.equal(changes, 1);
  stop();
});

test("the early script sets the mode before React, and only when it is stored", () => {
  // Im Browser ist localStorage auch ohne "window." erreichbar.
  install("localStorage", storage);
  new Function(POWER_SCRIPT)();
  assert.equal(fakeDocument.documentElement.dataset.power, undefined);

  storage.setItem(POWER_KEY, "save");
  new Function(POWER_SCRIPT)();
  assert.equal(fakeDocument.documentElement.dataset.power, "save");
  assert.equal(fakeDocument.documentElement.dataset.theme, "light");
  assert.equal(statusBar(), LIGHT_STATUS);
  // Und wieder aus: das Tag des Skripts ist dasselbe, das applyPowerSaving kennt.
  applyPowerSaving(false);
  assert.equal(statusBar(), LIGHT_STATUS);
  assert.equal(head.children.length, 3);
});

test("without storage the mode is simply off", () => {
  const blocked = new EventTarget();
  Object.defineProperty(blocked, "localStorage", {
    get() {
      throw new Error("blocked");
    },
  });
  install("window", blocked);
  assert.equal(storedPowerSaving(), false);
});

/* ------------------------ Von selbst (iPad-App) -------------------------- */

const calm: DeviceState = { lowPower: false, battery: 0.8, charging: false, thermal: "nominal" };

test("the app names a reason: iOS low power mode, heat, low battery without charger", () => {
  assert.equal(powerReason(calm), null);
  assert.equal(powerReason({ ...calm, lowPower: true }), "Stromsparmodus von iOS");
  assert.equal(powerReason({ ...calm, thermal: "serious" }), "Gerät ist heiß");
  assert.equal(powerReason({ ...calm, thermal: "fair" }), null);
  assert.equal(powerReason({ ...calm, battery: 0.15 }), "Akku unter 20 %");
  assert.equal(powerReason({ ...calm, battery: 0.15, charging: true }), null);
  assert.equal(powerReason({ ...calm, battery: -1 }), null, "unbekannter Akkustand");
});

test("a reason switches the mode on by itself and off again when it is over", () => {
  let changes = 0;
  const stop = onPowerChange(() => changes++);
  setAutoPowerReason("Akku unter 20 %");
  assert.equal(powerSaving(), true);
  assert.equal(autoPowerReason(), "Akku unter 20 %");
  assert.equal(storedPowerSaving(), false, "nicht als eigene Wahl gemerkt");
  setAutoPowerReason("Akku unter 20 %");
  assert.equal(changes, 1, "derselbe Anlass meldet nichts Neues");
  setAutoPowerReason(null);
  assert.equal(powerSaving(), false);
  assert.equal(changes, 2);
  stop();
});

test("switching off during a reason holds until the reason is over", () => {
  setAutoPowerReason("Stromsparmodus von iOS");
  setPowerSaving(false);
  assert.equal(powerSaving(), false);
  assert.equal(autoPowerReason(), null);
  // Die App meldet denselben Anlass erneut (Neustart): bleibt aus.
  setAutoPowerReason(null);
  setAutoPowerReason("Stromsparmodus von iOS");
  assert.equal(powerSaving(), true, "vorbei und wiedergekommen: wieder an");
  setPowerSaving(false);
  setAutoPowerReason("Gerät ist heiß");
  assert.equal(powerSaving(), true, "ein anderer Anlass zaehlt neu");
});

test("switching on during a dismissed reason takes the dismissal back, without storing", () => {
  setAutoPowerReason("Gerät ist heiß");
  setPowerSaving(false);
  setPowerSaving(true);
  assert.equal(powerSaving(), true);
  assert.equal(storedPowerSaving(), false);
  setAutoPowerReason(null);
  assert.equal(powerSaving(), false);
});

test("the early script also honours a reason from the last start", () => {
  install("localStorage", storage);
  storage.setItem(POWER_AUTO_KEY, "Akku unter 20 %");
  new Function(POWER_SCRIPT)();
  assert.equal(fakeDocument.documentElement.dataset.power, "save");
});

/* --------------------------- Nur bei Bedienung --------------------------- */

test("location runs while the app is used and rests when nobody touches it", () => {
  mock.timers.enable({ apis: ["setTimeout", "Date"], now: 1_000_000 });
  const calls: string[] = [];
  const cleanup = whileActive(() => calls.push("start"), () => calls.push("stop"));
  assert.deepEqual(calls, ["start"]);

  // Ein Tipp kurz vor Ablauf schiebt die Pause hinaus.
  mock.timers.tick(IDLE_MS - 1000);
  fakeWindow.dispatchEvent(new Event("pointerdown"));
  mock.timers.tick(IDLE_MS - 1000);
  assert.deepEqual(calls, ["start"]);

  // Gespraech an der Tuer: niemand tippt - die Ortung ruht.
  mock.timers.tick(1000);
  assert.deepEqual(calls, ["start", "stop"]);

  // Der naechste Tipp weckt sie.
  fakeWindow.dispatchEvent(new Event("pointerdown"));
  assert.deepEqual(calls, ["start", "stop", "start"]);

  cleanup();
  assert.deepEqual(calls, ["start", "stop", "start", "stop"]);
  // Nach dem Aufraeumen weckt nichts mehr.
  fakeWindow.dispatchEvent(new Event("pointerdown"));
  mock.timers.tick(IDLE_MS * 2);
  assert.equal(calls.length, 4);
});

test("location rests in the background and resumes on return", () => {
  mock.timers.enable({ apis: ["setTimeout", "Date"], now: 1_000_000 });
  const calls: string[] = [];
  const cleanup = whileActive(() => calls.push("start"), () => calls.push("stop"));

  setVisibility("hidden");
  assert.deepEqual(calls, ["start", "stop"]);
  // Tippen auf eine unsichtbare Seite gibt es nicht - und es weckt auch nichts.
  fakeWindow.dispatchEvent(new Event("keydown"));
  assert.deepEqual(calls, ["start", "stop"]);
  // Kein verwaister Zeitgeber, der spaeter noch einmal stoppt.
  mock.timers.tick(IDLE_MS * 2);
  assert.deepEqual(calls, ["start", "stop"]);

  setVisibility("visible");
  assert.deepEqual(calls, ["start", "stop", "start"]);
  cleanup();
});

test("a page opened in the background does not start locating", () => {
  mock.timers.enable({ apis: ["setTimeout", "Date"], now: 1_000_000 });
  fakeDocument.visibilityState = "hidden";
  const calls: string[] = [];
  const cleanup = whileActive(() => calls.push("start"), () => calls.push("stop"));
  assert.deepEqual(calls, []);
  setVisibility("visible");
  assert.deepEqual(calls, ["start"]);
  cleanup();
});

test("scrolling keeps location awake without restarting it", () => {
  mock.timers.enable({ apis: ["setTimeout", "Date"], now: 1_000_000 });
  const calls: string[] = [];
  const cleanup = whileActive(() => calls.push("start"), () => calls.push("stop"));
  for (let i = 0; i < 300; i++) {
    mock.timers.tick(500);
    fakeWindow.dispatchEvent(new Event("wheel"));
  }
  assert.deepEqual(calls, ["start"]);
  cleanup();
});

/* -------------------------- Gespeicherte Seiten -------------------------- */

test("stored pages are refreshed far less often in power saving mode", () => {
  storage.setItem("d2d_pages_warmed_at", String(1_000_000));
  install("navigator", { onLine: true, serviceWorker: { controller: {} } });
  Object.assign(fakeWindow, { matchMedia: () => ({ matches: true }) });

  const later = 1_000_000 + WARM_INTERVAL_MS + 1;
  applyPowerSaving(true);
  assert.equal(shouldWarm(later), false);
  assert.equal(shouldWarm(1_000_000 + SAVE_WARM_INTERVAL_MS + 1), true);

  applyPowerSaving(false);
  storage.setItem("d2d_pages_warmed_at", String(1_000_000));
  assert.equal(shouldWarm(later), true);
});
