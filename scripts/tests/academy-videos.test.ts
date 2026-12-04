import assert from "node:assert/strict";
import { test } from "node:test";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { ACADEMY_MODULES, RED_LINES } from "../../src/lib/academy/content";
import { RED_LINES_VIDEO, academyVideo, videoLength } from "../../src/lib/academy/videos";
import { NARRATION } from "../../video/akademie/narration";
import { PLACEHOLDERS, buildVideoScripts, fillPlaceholders, scriptHash, type VideoScript } from "../../video/akademie/script";
import { captionChunks, sentences, speakable } from "../../video/akademie/speech";

const scripts = buildVideoScripts();
const spoken = (script: VideoScript) => script.scenes.flatMap((scene) => scene.beats).join(" ");
test("Drehbuch: jedes Video sagt alles, was im Modul steht (oder erklärt es, siehe Sprechtext)", () => {
  assert.deepEqual(
    scripts.map((script) => script.id),
    [RED_LINES_VIDEO, ...ACADEMY_MODULES.map((mod) => mod.id)],
  );
  for (const mod of ACADEMY_MODULES) {
    const script = scripts.find((entry) => entry.id === mod.id)!;
    // Kapitel: Einstieg, jede Lektion, das Wichtigste.
    assert.deepEqual(
      script.scenes.filter((scene) => scene.chapter).map((scene) => scene.chapter),
      ["Einstieg", ...mod.lessons.map((lesson) => lesson.title), "Das Wichtigste"],
    );
    // Mit eigenem Sprechtext (narration.ts) zeigt das Bild die Kernaussage und
    // die Stimme erklaert - den vollen Text hat die App unter dem Video. Das
    // prueft der Test "Sprechtext" unten.
    if (NARRATION[mod.id]) continue;
    const text = spoken(script);
    for (const lesson of mod.lessons) {
      assert.ok(text.includes(lesson.title), `${mod.id}: Lektion „${lesson.title}“ fehlt`);
      assert.ok(text.includes(lesson.text), `${mod.id}: Einleitung zu „${lesson.title}“ fehlt`);
      for (const rule of lesson.rules) {
        assert.ok(text.includes(rule.text), `${mod.id}: Regel fehlt: ${rule.text}`);
        // Beispielsaetze spricht das Video mit - die Platzhalter mit Beispielwerten.
        if (rule.quote) assert.ok(text.includes(fillPlaceholders(rule.quote)), `${mod.id}: Beispielsatz fehlt: ${rule.quote}`);
      }
      if (lesson.example) {
        for (const part of [lesson.example.situation, lesson.example.wrong, lesson.example.right]) {
          assert.ok(text.includes(fillPlaceholders(part)), `${mod.id}: Beispiel fehlt: ${part}`);
        }
      }
    }
    for (const point of mod.keyPoints) assert.ok(text.includes(point), `${mod.id}: Kurzfassung fehlt: ${point}`);
  }
  const red = spoken(scripts.find((script) => script.id === RED_LINES_VIDEO)!);
  for (const line of RED_LINES) assert.ok(red.includes(line.text), `rote Linie fehlt: ${line.text}`);
});

test("Sprechtext: zu jeder Szene eine Kernaussage im Bild und eine Erklärung, kein Vorlesen", () => {
  for (const [id, narration] of Object.entries(NARRATION)) {
    const mod = ACADEMY_MODULES.find((entry) => entry.id === id);
    assert.ok(mod, `narration.ts: Modul ${id} gibt es nicht`);
    const script = scripts.find((entry) => entry.id === id)!;
    assert.equal(script.pace, "brisk");
    const rules = mod.lessons.flatMap((lesson) => lesson.rules);
    const arts = new Set(rules.map((rule) => rule.art));
    for (const art of Object.keys(narration.rules)) assert.ok(arts.has(art), `${id}: Sprechtext zu unbekanntem Bild ${art}`);
    for (const rule of rules) {
      const line = narration.rules[rule.art ?? ""];
      assert.ok(line, `${id}: kein Sprechtext zu ${rule.art}`);
      assert.ok(line.show.length < rule.text.length, `${id}: ${rule.art} – Kernaussage nicht kürzer als der Text`);
      assert.notEqual(line.say, rule.text, `${id}: ${rule.art} liest nur vor`);
      assert.ok(!line.say.includes(rule.text), `${id}: ${rule.art} liest nur vor`);
      // Im Bild steht die Kernaussage.
      assert.ok(script.scenes.some((scene) => scene.visual.kind === "rule" && scene.visual.art === rule.art && scene.visual.text === line.show));
    }
    assert.equal(narration.lessons.length, mod.lessons.length, `${id}: je Lektion ein Eintrag`);
    mod.lessons.forEach((lesson, index) => {
      assert.ok(narration.lessons[index].say[0].startsWith(lesson.title), `${id}: Lektion ${index + 1} heißt ${lesson.title}`);
      assert.ok(narration.lessons[index].show.length <= lesson.text.length, `${id}: Lektion ${index + 1} – Kernaussage zu lang`);
    });
    assert.equal(narration.keyPoints.length, mod.keyPoints.length, `${id}: je Punkt der Kurzfassung ein Satz`);
    // Kurze Kurzfassung, danach der Abspann mit Logo.
    for (const point of narration.keyPoints) assert.ok(point.split(/\s+/).length <= 5, `${id}: Kurzfassung zu lang: ${point}`);
    assert.equal(script.scenes.at(-1)?.visual.kind, "logo", `${id}: endet nicht mit dem Logo`);
    // Beispielsaetze spricht Tom ganz - das ist der Pitch selbst. Die Beispiele an der Tuer auch.
    const text = spoken(script);
    for (const rule of rules) {
      if (rule.quote) assert.ok(text.includes(fillPlaceholders(rule.quote)), `${id}: Beispielsatz nicht gesprochen: ${rule.quote}`);
    }
    for (const lesson of mod.lessons) {
      if (!lesson.example) continue;
      for (const part of [lesson.example.wrong, lesson.example.right]) {
        assert.ok(text.includes(fillPlaceholders(part)), `${id}: Beispiel fehlt: ${part}`);
      }
    }
  }
});

test("Drehbuch: Beispielsätze in Anführungszeichen, nur bekannte Platzhalter", () => {
  const texts: string[] = [];
  for (const mod of ACADEMY_MODULES) {
    for (const lesson of mod.lessons) {
      for (const rule of lesson.rules) {
        if (!rule.quote) continue;
        assert.match(rule.quote, /^„[^„“]+“$/, `${mod.id}: Beispielsatz nicht in „…“: ${rule.quote}`);
        texts.push(rule.quote);
      }
      if (lesson.example) texts.push(lesson.example.situation, lesson.example.wrong, lesson.example.right);
    }
    for (const step of mod.practice?.steps ?? []) texts.push(step.line);
  }
  for (const text of texts) {
    for (const [, key] of text.matchAll(/\[([^\]]+)\]/g)) assert.ok(key in PLACEHOLDERS, `unbekannter Platzhalter [${key}] in: ${text}`);
  }
  assert.equal(fillPlaceholders("„Moin! [Name] von CarlssonSales, Postleitzahl [PLZ].“"), "„Moin! Tom von CarlssonSales, Postleitzahl 24116.“");
});

test("Drehbuch: der Fingerabdruck folgt dem Inhalt", () => {
  const [first] = scripts;
  const changed: VideoScript = { ...first, scenes: [{ ...first.scenes[0], beats: ["Anders."] }, ...first.scenes.slice(1)] };
  assert.notEqual(scriptHash(changed), scriptHash(first));
  assert.equal(scriptHash(buildVideoScripts()[0]), scriptHash(first));
});

test("Videos: zu jedem Modul und den roten Linien ein aktuelles Video mit Untertiteln", () => {
  for (const script of scripts) {
    const video = academyVideo(script.id);
    assert.ok(video, `Video fehlt: ${script.id} – npm run akademie:videos -- ${script.id}`);
    assert.equal(
      video.script,
      scriptHash(script),
      `Video veraltet: ${script.id} – Inhalt geändert, neu rendern mit npm run akademie:videos -- ${script.id}`,
    );
    for (const file of [video.src, video.poster, video.captions]) {
      assert.ok(existsSync(path.join("public", file)), `Datei fehlt: public${file}`);
    }
    const vtt = readFileSync(path.join("public", video.captions), "utf8");
    assert.ok(vtt.startsWith("WEBVTT"), video.captions);
    assert.ok(video.duration > 30 && video.duration < 900, `${script.id}: ${video.duration} s`);
    assert.equal(video.chapters[0]?.t, 0);
    for (let i = 1; i < video.chapters.length; i++) assert.ok(video.chapters[i].t > video.chapters[i - 1].t);
    assert.deepEqual(
      video.chapters.map((chapter) => chapter.title),
      script.scenes.filter((scene) => scene.chapter).map((scene) => scene.chapter),
    );
  }
  assert.equal(academyVideo("gibt-es-nicht"), null);
  assert.equal(videoLength(193.2), "3:13");
  assert.equal(videoLength(59.6), "1:00");
});

test("Bilder: jede Szene hat ihr eigenes animiertes Bild auf der Bühne", () => {
  const stage = path.join("video", "akademie");
  const html = readFileSync(path.join(stage, "stage.html"), "utf8");
  const files = readdirSync(path.join(stage, "js", "arts")).filter((file) => file.endsWith(".js"));
  // common.js zuerst - die Module bauen auf ihm auf (wie in stage.html).
  files.sort((a, b) => Number(b === "common.js") - Number(a === "common.js") || a.localeCompare(b));
  const window: { ARTS?: Record<string, unknown> } & Record<string, unknown> = { E: {}, K: { C: {} } };
  const sandbox = vm.createContext({ window });
  for (const file of files) {
    assert.ok(html.includes(`src="js/arts/${file}"`), `stage.html lädt js/arts/${file} nicht`);
    vm.runInContext(readFileSync(path.join(stage, "js", "arts", file), "utf8"), sandbox, { filename: file });
  }
  const arts = window.ARTS ?? {};
  for (const script of scripts) {
    for (const [index, scene] of script.scenes.entries()) {
      const { visual } = scene;
      if (!("art" in visual)) continue;
      const where = `${script.id}, Szene ${index + 1} (${visual.kind})`;
      assert.ok(visual.art, `${where}: kein Bild zugeordnet (art fehlt im Inhalt)`);
      assert.notEqual(visual.art, "fallback", `${where}: nur das Ersatzbild`);
      assert.equal(typeof arts[visual.art], "function", `${where}: Bild „${visual.art}“ gibt es nicht`);
    }
  }
});

test("Sprache: Abkürzungen, Zahlen und Fremdwörter so, wie man sie sagt", () => {
  assert.equal(speakable("Mo–Sa von 10–20 Uhr"), "Montag bis Samstag von 10 bis 20 Uhr");
  assert.equal(speakable("etwa 1.180 € im Jahr, 80 %"), "etwa 1180 Euro im Jahr, 80 Prozent");
  assert.equal(speakable("Im Notfall: 112 oder 110."), "Im Notfall: eins eins zwei oder eins eins null.");
  assert.equal(speakable("Auftreten & erster Eindruck"), "Auftreten und erster Eindruck");
  assert.equal(speakable("„Nein danke“ – und weiter."), "Nein danke, und weiter.");
  // Lautschrift: das Satzzeichen danach gehoert in die Klammer, sonst fehlt die Pause.
  assert.equal(speakable("von CarlssonSales – hier"), "von [[kˈaɾlsɔn sˈeɪls,]] hier");
  assert.equal(speakable("per WhatsApp?"), "per [[vˈɔtsɛp?]]");
  assert.equal(speakable("in der App, auf dem Tablet"), "in der Äpp, auf dem Täblet");
  assert.equal(speakable("z. B. PINs und TANs"), "zum Beispiel Pins und Tans");
  assert.equal(
    speakable("Arbeitspreis (Cent pro kWh) nennen – nicht nur den Abschlag."),
    "Arbeitspreis, Cent pro Kilowattstunde, nennen, nicht nur den Abschlag.",
  );
  assert.equal(speakable("nie kleinreden („nur Formsache“) und"), "nie kleinreden, nur Formsache, und");
});

test("Sprache: Pitch - Gruß, Postleitzahl, Datum, Auslassung", () => {
  assert.equal(speakable("Moin! Tom"), "[[mˈɔɪn!]] Tom");
  assert.equal(speakable("in der ganzen Postleitzahl 24116 unterwegs"), "in der ganzen Postleitzahl 2 4 1 1 6 unterwegs");
  assert.equal(speakable("Seit dem 27. September 2026 gilt"), "Seit dem siebenundzwanzigsten September 2026 gilt");
  assert.equal(speakable("Der 3. Oktober ist frei."), "Der dritte Oktober ist frei.");
  assert.equal(speakable("„einmal alle … gemeinschaftlich“"), "einmal alle, gemeinschaftlich");
  assert.equal(speakable("dann sieht man's besser."), "dann sieht [[mˈans]] besser.");
  // Der Punkt nach dem Tag beendet keinen Satz.
  assert.deepEqual(sentences("Seit dem 27. September 2026 gilt das. Darum immer konkret."), [
    "Seit dem 27. September 2026 gilt das.",
    "Darum immer konkret.",
  ]);
});

test("Sprache: Sätze und Untertitel", () => {
  assert.deepEqual(sentences("Erster Satz. Zweiter Satz! Dritter?"), ["Erster Satz.", "Zweiter Satz!", "Dritter?"]);
  // "z. B." beendet keinen Satz.
  assert.deepEqual(sentences("Etwa z. B. Name und Anschrift. Mehr nicht."), ["Etwa z. B. Name und Anschrift.", "Mehr nicht."]);
  // Ein Zitat ueber zwei Saetze: jeder Untertitel bekommt seine Anfuehrungszeichen.
  assert.deepEqual(sentences("So geht’s: „Hier ist mein Ausweis. Ich bin von nebenan.“"), [
    "So geht’s: „Hier ist mein Ausweis.“",
    "„Ich bin von nebenan.“",
  ]);
  const long = "Ein gepflegtes Auftreten und eine klare Vorstellung schaffen Vertrauen – und schützen dich und die Firma vor Missverständnissen.";
  const chunks = captionChunks(long);
  assert.equal(chunks.join(" "), long);
  assert.ok(chunks.every((chunk) => chunk.length <= 84));
  assert.ok(chunks[1].startsWith("– und"), chunks.join(" | "));
  assert.deepEqual(captionChunks("Kurz."), ["Kurz."]);
});
