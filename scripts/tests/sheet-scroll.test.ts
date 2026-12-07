import assert from "node:assert/strict";
import { afterEach, test } from "node:test";

/*
 * Blaetter sperren das Rollen der Seite (src/components/Sheet.tsx). Gezaehlt
 * statt gemerkt: ueberschnitten sich zwei Blaetter, blieb die Seite frueher
 * gesperrt - im Mehrfamilienhaus liess sich die Liste der Klingeln nicht
 * mehr rollen.
 */

const body = { style: { overflow: "" } };
Object.defineProperty(globalThis, "document", { configurable: true, value: { body } });

afterEach(() => {
  body.style.overflow = "";
});

test("ueberschneiden sich zwei Blaetter, ist die Seite danach wieder frei", async () => {
  const { lockPageScroll } = await import("../../src/components/Sheet");
  const first = lockPageScroll();
  assert.equal(body.style.overflow, "hidden");
  // Das naechste Blatt oeffnet, waehrend das erste noch hinausgleitet ...
  const second = lockPageScroll();
  first();
  assert.equal(body.style.overflow, "hidden", "solange ein Blatt offen ist, bleibt die Seite still");
  second();
  assert.equal(body.style.overflow, "", "danach rollt die Seite wieder");
});

test("doppeltes Freigeben zaehlt nur einmal", async () => {
  const { lockPageScroll } = await import("../../src/components/Sheet");
  const a = lockPageScroll();
  const b = lockPageScroll();
  a();
  a();
  assert.equal(body.style.overflow, "hidden");
  b();
  assert.equal(body.style.overflow, "");
});
