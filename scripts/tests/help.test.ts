import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { HELP_AREAS, HELP_IDS, findTopic, helpTopic, type HelpId } from "../../src/lib/help";
import { areaLabel, fold, plain, searchHelp } from "../../src/lib/help/search";
import { PERMISSIONS, type PermissionSet } from "../../src/lib/permission-definitions";
import { activeArea, navigation } from "../../src/lib/nav";

/*
 * Die Erklaerungen hinter den kleinen (i) und die Hilfeseite (src/lib/help):
 * jede ist vollstaendig, ihre Verweise stimmen, keine steht verwaist da - und
 * die Suche findet, was man erwartet.
 */

/** Alle Texte einer Erklaerung, einzeln. */
function texts(id: HelpId): string[] {
  const topic = helpTopic(id);
  return [
    topic.title,
    topic.lead,
    ...(topic.body ?? []),
    ...(topic.steps ?? []),
    ...(topic.points ?? []).flat(),
    ...(topic.calc ?? []),
    ...(topic.tip ? [topic.tip] : []),
    ...(topic.who ? [topic.who] : []),
  ];
}

test("jede Erklaerung hat Titel und Kern - und keine leeren Absaetze, Schritte oder Begriffe", () => {
  assert.ok(HELP_IDS.length > 150, "die App ist erklaert");
  for (const id of HELP_IDS) {
    const topic = helpTopic(id);
    assert.ok(topic.title.trim(), `${id}: Titel fehlt`);
    assert.ok(topic.lead.trim(), `${id}: Kern fehlt`);
    for (const text of texts(id)) {
      assert.equal(text, text.trim(), `${id}: Leerraum am Rand von "${text.slice(0, 40)}"`);
      assert.ok(text.length > 0, `${id}: leerer Text`);
    }
    for (const [term, text] of topic.points ?? []) assert.ok(term && text, `${id}: Begriff ohne Erklaerung`);
    // Ein Blatt, kein Buch: ein Satz oder zwei als Kern, nicht mehr.
    assert.ok(topic.lead.length <= 260, `${id}: der Kern ist zu lang (${topic.lead.length} Zeichen)`);
  }
});

test("Auszeichnung: nur **fett**, und jedes Paar ist geschlossen", () => {
  for (const id of HELP_IDS) {
    for (const text of texts(id)) {
      assert.equal((text.match(/\*\*/g) ?? []).length % 2, 0, `${id}: ** nicht geschlossen in "${text.slice(0, 50)}"`);
      assert.ok(!plain(text).includes("*"), `${id}: einzelner Stern in "${text.slice(0, 50)}"`);
    }
  }
});

test("Verweise (Dazu passt) zeigen auf vorhandene Erklaerungen - nicht auf sich selbst, nicht doppelt", () => {
  for (const id of HELP_IDS) {
    const related = helpTopic(id).related ?? [];
    assert.equal(new Set(related).size, related.length, `${id}: doppelter Verweis`);
    assert.ok(related.length <= 8, `${id}: zu viele Verweise (${related.length})`);
    for (const other of related) {
      assert.notEqual(other, id, `${id}: verweist auf sich selbst`);
      assert.ok(findTopic(other), `${id}: Verweis auf "${other}" - die gibt es nicht`);
    }
  }
});

test("Jede Erklaerung steht in genau einem Bereich der Hilfe - keine doppelten Schluessel in den Dateien", () => {
  const listed = HELP_AREAS.flatMap((area) => area.ids);
  assert.equal(new Set(listed).size, listed.length, "ein Schluessel steht in zwei Bereichen oder in zwei Dateien");
  assert.deepEqual([...listed].sort(), [...HELP_IDS].sort());
  for (const area of HELP_AREAS) assert.ok(area.ids.length > 0, `Bereich ${area.key} ist leer`);
  assert.equal(new Set(HELP_AREAS.map((area) => area.key)).size, HELP_AREAS.length);
  // Schluessel haben die Form "bereich.thema" (die der Rechte "recht.bereich.recht") - das Praefix zeigt, wo sie zu Hause sind.
  for (const id of HELP_IDS) assert.match(id, /^[a-z]+(\.[a-z0-9_-]+)+$/, `${id}: Form bereich.thema`);
});

/* ------------------------- Keine Erklaerung ist verwaist ------------------------ */

function sourceFiles(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) sourceFiles(full, out);
    else if (/\.tsx?$/.test(name)) out.push(full);
  }
  return out;
}

test("keine Erklaerung steht verwaist da: jede hat ein (i) in der App oder ist von einer anderen aus erreichbar", () => {
  const root = path.join(process.cwd(), "src");
  const helpDir = path.join(root, "lib", "help") + path.sep;
  const code = sourceFiles(root)
    .filter((file) => !file.startsWith(helpDir))
    .map((file) => readFileSync(file, "utf8"))
    .join("\n");

  // Die Rechte stehen im Rechte-Editor unter "recht.<Schluessel>" - zusammengesetzt, nicht als Text.
  assert.ok(code.includes("`recht.${"), "der Rechte-Editor setzt den Schluessel der Erklaerung zusammen");

  const linked = new Set(HELP_IDS.flatMap((id) => helpTopic(id).related ?? []));
  const orphans = HELP_IDS.filter((id) => {
    if (id.startsWith("recht.")) return false;
    const placed = code.includes(`"${id}"`) || code.includes(`'${id}'`) || code.includes(`\`${id}\``);
    return !placed && !linked.has(id);
  });
  assert.deepEqual(orphans, [], "diese Erklaerungen kommt man nur ueber die Hilfeseite - ein (i) oder ein Verweis fehlt");
});

test("die Rechte: zu jedem Recht gibt es eine Erklaerung, mit Titel und Beschreibung aus der Liste der Rechte", () => {
  for (const { key, label, description } of PERMISSIONS) {
    const topic = findTopic(`recht.${key}`);
    assert.ok(topic, `zu "${key}" fehlt die Erklaerung`);
    assert.equal(topic.title, label);
    assert.equal(topic.lead, description);
  }
  const rights = HELP_IDS.filter((id) => id.startsWith("recht."));
  assert.equal(rights.length, PERMISSIONS.length, "mehr Erklaerungen als Rechte");
  assert.ok(findTopic("verw.rechte"));
});

/* --------------------------------- Suche ---------------------------------- */

test("Suche: Gross- und Kleinschreibung, Umlautpunkte und das scharfe S zaehlen nicht", () => {
  assert.equal(fold("Straße"), "strasse");
  assert.equal(fold("**Tür** Öffnen"), "tur offnen");
  assert.equal(plain("Das **Wichtigste** zuerst"), "Das Wichtigste zuerst");
  assert.deepEqual(searchHelp("TUR"), searchHelp("tür"));
  assert.deepEqual(searchHelp("strasse"), searchHelp("Straße"));
});

test("Suche: leere Eingabe findet nichts, jedes Wort muss vorkommen, der Titel geht vor", () => {
  assert.deepEqual(searchHelp(""), []);
  assert.deepEqual(searchHelp("   "), []);
  assert.deepEqual(searchHelp("zzzqqq"), []);

  const one = searchHelp("provision");
  const two = searchHelp("provision boni");
  assert.ok(one.length > 5, "Provisionen sind vielfach erklaert");
  assert.ok(two.length > 0 && two.length < one.length, "mehr Woerter, weniger Treffer");
  for (const id of two) assert.ok(one.includes(id));

  // Treffer im Titel stehen vor Treffern nur im Text.
  const first = helpTopic(one[0]!);
  assert.ok(fold(first.title).includes("provision"), `"${first.title}" steht oben, obwohl der Titel das Wort nicht hat`);
  const lastTitleHit = one.map((id) => fold(helpTopic(id).title).includes("provision")).lastIndexOf(true);
  const firstTextOnlyHit = one.map((id) => fold(helpTopic(id).title).includes("provision")).indexOf(false);
  assert.ok(firstTextOnlyHit === -1 || lastTitleHit < firstTextOnlyHit, "Titeltreffer stehen vor allen anderen");
});

test("Suche: 'among' grenzt ein - wer die Verwaltung nicht sieht, findet sie nicht", () => {
  const visible = HELP_AREAS.filter((area) => area.key !== "verwaltung" && area.key !== "rechte").flatMap((area) => area.ids);
  const all = searchHelp("rechte");
  const some = searchHelp("rechte", visible);
  assert.ok(all.length > some.length, "ohne Verwaltung gibt es weniger Treffer");
  for (const id of some) assert.ok(visible.includes(id));
  assert.equal(areaLabel("verw.rechte"), HELP_AREAS.find((area) => area.key === "verwaltung")!.label);
});

/* ---------------------------------- Menue --------------------------------- */

test("Hilfe steht fuer jede Person in der Spalte der Einstellungen - unter Ich, gleich nach der Einfuehrung", () => {
  const none = Object.fromEntries(PERMISSIONS.map(({ key }) => [key, false])) as PermissionSet;
  const all = Object.fromEntries(PERMISSIONS.map(({ key }) => [key, true])) as PermissionSet;
  for (const nav of [navigation("MEMBER", none, 7), navigation("LEADER", all, 1)]) {
    const settings = nav.areas.find((area) => area.key === "einstellungen")!;
    const ich = settings.items.filter((item) => item.group === "Ich").map((item) => item.href);
    assert.deepEqual(ich.slice(-2), ["/profil/einfuehrung", "/hilfe"]);
    const help = settings.items.find((item) => item.href === "/hilfe")!;
    assert.equal(help.label, "Hilfe");
    assert.equal(help.icon, "info");
    assert.equal(activeArea(nav.areas, "/hilfe")?.area.key, "einstellungen");
  }
});
