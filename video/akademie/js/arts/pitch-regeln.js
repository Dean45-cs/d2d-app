/*
 * Szenen zum Modul „Der Haustür-Pitch“, Teil 2: die acht Bausteine samt
 * Faustregel, die Einwaende als kurze Wortwechsel an der Tuer und die roten
 * Linien beim Pitch. Die gemeinsamen Helfer (A.pitch) stehen in pitch.js.
 */
(function () {
  "use strict";

  var E = window.E;
  var K = window.K;
  var C = K.C;
  var ARTS = (window.ARTS = window.ARTS || {});
  var A = (window.A = window.A || {});
  var P = (A.pitch = A.pitch || {});

  /**
   * Zitat-Karten oben: die Stellen aus dem Pitch, um die es geht. Jede wird
   * angestrichen wie mit dem Textmarker, sobald sie faellt.
   * items: [{ text, cue, f }]
   */
  P.phrases = function (S, L, items, opts) {
    opts = opts || {};
    var size = opts.size || 24;
    var widths = items.map(function (it) {
      return (it.text.length + 2) * size * 0.53 + 40;
    });
    var rows = [[]];
    var rowW = [0];
    items.forEach(function (it, i) {
      var r = rows.length - 1;
      if (rowW[r] + widths[i] > 900 && rows[r].length) {
        rows.push([]);
        rowW.push(0);
        r++;
      }
      rows[r].push(i);
      rowW[r] += widths[i] + (rows[r].length > 1 ? 16 : 0);
    });
    var cards = [];
    rows.forEach(function (row, r) {
      var x = 480 - rowW[r] / 2;
      row.forEach(function (i) {
        var it = items[i];
        var w = widths[i];
        var g = E.g(L.top);
        var a = S.actor(g, { x: x + w / 2, y: (opts.y || 64) + r * (size * 2 + 30) });
        E.svg("rect", { x: -w / 2, y: -size - 6, width: w, height: size * 2 + 12, rx: 18, fill: "#ffffff", filter: "url(#lift)" }, g);
        var mark = E.svg("rect", { x: -w / 2 + 14, y: -size * 0.72, width: 0.1, height: size * 1.4, rx: 6, fill: "#b8efcc" }, g);
        var ma = S.actor(mark, { p: 0 });
        ma.paint = function (st) {
          mark.setAttribute("width", Math.max(0.1, (w - 28) * E.clamp(st.p)).toFixed(1));
        };
        K.txt(g, 0, size * 0.36, "„" + it.text + "“", size, 800, C.ink, "middle");
        var at = S.cue(it.cue || it.text, it.f === undefined ? 0.5 : it.f);
        S.show(a, Math.max(S.t(0.2), at - 1.2), "drop");
        ma.to("p", 1, at, 0.45, "inOut");
        S.sound("marker", at, 0.45);
        cards.push(a);
        x += w + 16;
      });
    });
    return cards;
  };

  /** Wort-Plakette: Zeichen links, Begriff rechts. */
  P.word = function (S, layer, icon, text, x, y, at, tone, size) {
    size = size || 24;
    var k = size / 24;
    var w = text.length * size * 0.55 + 96 * k;
    var g = E.g(layer);
    var a = S.actor(g, { x: x, y: y });
    var dark = tone === "green";
    E.svg("rect", { x: -w / 2, y: -38 * k, width: w, height: 76 * k, rx: 38 * k, fill: dark ? C.green : "#ffffff", filter: "url(#lift)" }, g);
    E.svg("circle", { cx: -w / 2 + 40 * k, cy: 0, r: 26 * k, fill: dark ? "#ffffff" : "#e7f5ec" }, g);
    K.icon(E.g(g, { transform: "translate(" + (-w / 2 + 40 * k) + " 0)" }), icon, 30 * k, C.greenDeep, 2.4);
    K.txt(g, -w / 2 + 78 * k, size / 3, text, size, 800, dark ? "#ffffff" : C.ink);
    S.show(a, at, "pop");
    a.w = w;
    return a;
  };

  /** Kleines Haus fuer die Strasse (Social Proof). */
  function cottage(S, layer, x, y, i) {
    var g = E.g(layer);
    var a = S.actor(g, { x: x, y: y });
    var roofs = ["#e08a6b", "#d9a066", "#c98f74", "#b9826b"];
    E.svg("path", { d: "M-54 -38L0 -86L54 -38Z", fill: roofs[i % roofs.length] }, g);
    E.svg("rect", { x: -46, y: -40, width: 92, height: 92, rx: 6, fill: i % 2 ? "#f6e9d4" : "#efe2cc" }, g);
    E.svg("rect", { x: -34, y: -22, width: 26, height: 24, rx: 4, fill: "#cfe7f2" }, g);
    E.svg("rect", { x: 8, y: -22, width: 26, height: 24, rx: 4, fill: "#cfe7f2" }, g);
    var light = E.g(g);
    E.svg("rect", { x: -34, y: -22, width: 26, height: 24, rx: 4, fill: "#ffd45e" }, light);
    E.svg("rect", { x: 8, y: -22, width: 26, height: 24, rx: 4, fill: "#ffd45e" }, light);
    E.svg("circle", { cx: 0, cy: -10, r: 40, fill: "#ffe7a8", opacity: 0.35, filter: "url(#glow)" }, light);
    E.svg("rect", { x: -11, y: 14, width: 22, height: 38, rx: 3, fill: "#2f7152" }, g);
    a.light = S.actor(light, { o: 0 });
    return a;
  }

  /* --------------------------- Lektion 3: Bausteine ------------------------- */

  /** Social Proof: nicht nur diese Tuer - die ganze Strasse, die ganze Postleitzahl. */
  ARTS["pitch-b-social"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    P.phrases(S, L, [
      { text: "in der ganzen Postleitzahl", cue: "ganzen Postleitzahl", f: 0.6 },
      { text: "einmal alle … gemeinschaftlich", cue: "gemeinschaftlich", f: 0.85 },
    ], { size: 22 });
    var one = S.cue("dieser Kunde", 0.2);
    var all = S.cue("Nachbarschaft", 0.42);
    for (var i = 0; i < 7; i++) {
      var h = cottage(S, L.mid, 90 + i * 130, 420, i);
      S.show(h, S.t(0.25 + i * 0.07), "rise");
      h.light.to("o", 1, i === 3 ? one : all + Math.abs(i - 3) * 0.14, 0.3);
      if (i !== 3) S.sound("tap", all + Math.abs(i - 3) * 0.14, 0.35);
    }
    var ring = E.g(L.top);
    var ra = S.actor(ring, { x: 480, y: 410 });
    E.svg("rect", { x: -452, y: -112, width: 904, height: 196, rx: 46, fill: "none", stroke: C.greenDeep, "stroke-width": 5, "stroke-dasharray": "16 11" }, ring);
    S.show(ra, S.cue("ganzen Postleitzahl", 0.6) - 0.1, "fade", 0.6);
    var plz = K.label(S, L.top, "PLZ 24116", { x: 480, y: 298, tone: "green", size: 22 });
    S.show(plz, S.cue("ganzen Postleitzahl", 0.6) + 0.3, "pop");
    var guest = K.person(S, L.chars, "kundin", { x: 480, y: 626, scale: 0.46, face: 1, mood: "neutral" });
    S.show(guest.root, one - 0.3, "rise");
    guest.mood("happy", all + 0.4);
  };

  /** Wiederholtes Thema: Strompreise stehen jedes Jahr in der Zeitung - nichts Neues. */
  ARTS["pitch-b-thema"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    P.phrases(S, L, [{ text: "jedes Jahr wieder Thema", cue: "jedes Jahr", f: 0.75 }]);
    var start = S.cue("öfter", 0.35);
    ["2024", "2025", "2026"].forEach(function (year, i) {
      var x = 230 + i * 250;
      var paper = K.paper(S, L.mid, { x: x, y: 350, w: 220, h: 270, title: "Strompreise", titleSize: 22, lines: 7, r: -5 + i * 5, fold: false, accent: i === 2 ? C.green : "#8b9a92" });
      S.show(paper, start + i * 0.4, "drop");
      S.sound("paper", start + i * 0.4, 0.5);
      var tag = K.label(S, L.front, year, { x: x, y: 192 + Math.abs(i - 1) * 8, tone: i === 2 ? "green" : "white", size: 20 });
      S.show(tag, start + i * 0.4 + 0.25, "pop");
    });
    var newAt = S.cue("Neuem", 0.6);
    var neu = K.label(S, L.top, "etwas Neues?", { x: 200, y: 572, tone: "white", size: 22 });
    S.show(neu, newAt - 0.3, "rise");
    K.cross(S, L.top, 316, 572, newAt + 0.1, 22);
    var known = K.label(S, L.top, "kennt jeder", { x: 700, y: 572, tone: "green", size: 22 });
    S.show(known, newAt + 0.4, "rise");
    K.check(S, L.top, 800, 572, newAt + 0.7, 22);
  };

  /** Positiv gepraegte Begriffe: Woerter, die die Medien gut besetzt haben. */
  ARTS["pitch-b-begriffe"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var media = S.cue("Medien", 0.3);
    var mega = K.token(S, L.mid, "megaphone", { x: 170, y: 320, r: 84, label: "Medien" });
    S.show(mega, media - 0.4, "pop");
    for (var i = 0; i < 3; i++) {
      var ray = E.svg("path", { d: "M" + (270 + i * 18) + " " + (250 + i * 70) + "q16 -2 30 -8", stroke: C.green, "stroke-width": 6, "stroke-linecap": "round", fill: "none" }, L.mid);
      S.drawPath(ray, media + i * 0.12, 0.3, "out");
    }
    var eco = S.cue("Ökostrom", 0.6);
    var w1 = P.word(S, L.front, "leaf", "Ökostrom aus 100 % erneuerbaren Energien", 600, 240, eco - 0.2, "green", 20);
    K.sparkle(S, L.top, 590 + w1.w * 0.4, 210, eco + 0.3, 60, C.green);
    var free = S.cue("kostenlos", 0.85);
    P.word(S, L.front, "tag", "kostenlos", 620, 410, free - 0.2);
    K.sparkle(S, L.top, 700, 380, free + 0.3, 50, C.amber);
    K.arrow(S, L.mid, 260, 300, 380, 250, eco - 0.4, { bend: -30 });
    K.arrow(S, L.mid, 260, 350, 470, 410, free - 0.5, { bend: 30 });
    var note = K.label(S, L.top, "Nur, was stimmt – und konkret.", { x: 590, y: 560, tone: "soft", size: 20 });
    S.show(note, free + 0.6, "rise");
  };

  /** Selbstverstaendlich: Wer unsicher fragt, laedt zum Nein ein. Wer normal spricht, wird gehoert. */
  ARTS["pitch-b-normal"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    P.phrases(S, L, [
      { text: "Betrifft jeden hier", cue: "Betrifft", f: 0.6 },
      { text: "So, und wir stellen hier einmal alle … um", cue: "stellen hier", f: 0.82 },
    ], { size: 20 });
    var unsure = K.person(S, L.chars, "tom", { x: 230, y: 616, scale: 0.78, face: 1, mood: "worried" });
    var sure = K.person(S, L.chars, "tom", { x: 710, y: 616, scale: 0.78, face: -1, mood: "happy", seed: 9 });
    S.show(unsure.root, S.t(0.2), "rise");
    S.show(sure.root, S.t(0.4), "rise");
    var q = K.bubble(S, L.front, { x: 250, y: 362, w: 250, text: "„Ähm … wär das vielleicht was?“", side: "right", tone: "red", size: 21 });
    S.show(q, S.t(0.7), "pop");
    unsure.talk(S.t(0.8), 1.4);
    unsure.arm("L", 30, S.t(0.6), 0.4).arm("R", -30, S.t(0.6), 0.4);
    // Schweisstropfen
    for (var i = 0; i < 2; i++) {
      var drop = E.svg("path", { d: "M0 -8C3 -3 5 0 5 3a5 5 0 0 1-10 0c0-3 2-6 5-11z", fill: "#7cc4ff" }, L.top);
      var da = S.actor(drop, { x: 270 + i * 22, y: 410, o: 0 });
      (function (a, k) {
        S.live(a, function (at, st) {
          var p = (at * 0.7 + k * 0.5) % 1;
          st.y = 400 + p * 40;
          st.o = Math.sin(p * Math.PI) * 0.9;
        });
      })(da, i);
      da.to("o", 1, S.t(0.8), 0.2);
    }
    var normal = S.cue("normaler", 0.35);
    K.cross(S, L.top, 120, 250, normal, 26);
    var b = K.bubble(S, L.front, { x: 690, y: 362, w: 250, text: "„Betrifft jeden hier.“", side: "left", tone: "green", size: 24 });
    var said = S.cue("Betrifft", 0.6);
    S.show(b, said - 0.3, "pop");
    sure.talk(said - 0.2, 1.1);
    sure.arm("L", 50, said - 0.2, 0.4);
    K.check(S, L.top, 860, 250, said + 0.5, 26);
  };

  /** Ergaenzt: Selbstverstaendlich heisst nicht Pflicht - Mitmachen ist freiwillig. */
  ARTS["pitch-freiwillig"] = function (S, L) {
    var d = P.door(S, L, { guest: "kundin", tomX: 420, mood: "neutral" });
    var must = S.cue("Pflicht", 0.2);
    var wrong = K.bubble(S, L.front, { x: 440, y: 300, w: 360, text: "„Das müssen jetzt alle machen.“", side: "right", tone: "red", size: 24 });
    S.show(wrong, must - 0.3, "pop");
    d.tom.talk(must - 0.2, 1.2);
    var x1 = K.cross(S, L.top, 790, 160, must + 0.5, 26);
    d.guest.mood("worried", must + 0.2);
    var free = S.cue("freiwillig", 0.4);
    S.hide(wrong, free - 0.5);
    S.hide(x1, free - 0.5);
    var banner = K.label(S, L.top, "Mitmachen ist freiwillig", { x: 480, y: 70, tone: "green", size: 28 });
    S.show(banner, free - 0.2, "drop");
    d.guest.mood("neutral", free);
    var clear = S.cue("klar bleiben", 0.6);
    [{ text: "Ja, gern", tone: "green", x: 250 }, { text: "Nein, danke", tone: "white", x: 250 }].forEach(function (c, i) {
      var chip = K.label(S, L.front, c.text, { x: c.x - 70, y: 220 + i * 90, tone: c.tone, size: 24, w: 190 });
      S.show(chip, clear + i * 0.25, "left");
      K.check(S, L.top, c.x + 50, 220 + i * 90, clear + 0.3 + i * 0.25, 20);
    });
    d.guest.mood("happy", clear + 0.5);
    var never = S.cue("umstellen", 0.9);
    d.tom.nod(never);
  };

  /** Hauptvorteil: zwei Lampen, gleich hell - nur der Preis ist anders. */
  ARTS["pitch-b-vorteil"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var one = S.cue("genau ein", 0.15);
    var badge = K.label(S, L.top, "genau 1 Vorteil", { x: 480, y: 70, tone: "green", size: 26 });
    S.show(badge, one, "drop");
    var light = S.cue("Strom", 0.55);
    [{ x: 270, tag: "teurer Tarif", tone: "white" }, { x: 690, tag: "günstiger Tarif", tone: "green" }].forEach(function (b, i) {
      var g = E.g(L.mid);
      var a = S.actor(g, { x: b.x, y: 300 });
      var halo = E.svg("circle", { r: 120, fill: "#fff1b8", opacity: 0.9, filter: "url(#glow)" }, g);
      E.svg("circle", { r: 78, fill: "#ffffff", filter: "url(#lift)" }, g);
      K.icon(E.g(g), "bulb", 96, "#c98a00", 2);
      var ha = S.actor(halo, { o: 0 });
      ha.to("o", 1, light + 0.2, 0.6);
      S.live(ha, function (at, st) {
        st.s = 1 + Math.sin(at * 2.2) * 0.02;
      });
      S.show(a, light - 0.4 + i * 0.15, "pop");
      var tag = K.label(S, L.front, b.tag, { x: b.x, y: 450, tone: b.tone, size: 24 });
      S.show(tag, light + 0.4 + i * 0.2, "rise");
    });
    var eq = K.txt(L.top, 480, 318, "=", 70, 900, C.greenDeep, "middle");
    S.show(S.actor(eq), light + 0.5, "fade");
    var price = S.cue("Preis", 0.85);
    var euro = K.token(S, L.top, "euro", { x: 690, y: 548, r: 34, color: C.greenDeep });
    S.show(euro, price, "pop");
    S.pulse(euro, price + 0.5, 0.15);
  };

  /** Einwandvorwegnahme: der eine Gedanke "kompliziert" - weg, bevor er kommt. */
  ARTS["pitch-b-einwand"] = function (S, L) {
    var d = P.door(S, L, { guest: "kundin", tomX: 420, mood: "worried" });
    var top = S.cue("häufigste", 0.25);
    var cloud = K.bubble(S, L.front, { x: 730, y: 266, w: 260, text: "Bestimmt kompliziert …", side: "left", tone: "white", size: 24 });
    S.show(cloud, top - 0.4, "pop");
    var later = ["teuer?", "Vertrag?"];
    later.forEach(function (text, i) {
      var c = K.label(S, L.mid, text, { x: 120, y: 160 + i * 80, tone: "white", size: 20 });
      S.show(c, top + 0.3 + i * 0.2, "fade");
      c.to("o", 0.45, top + 0.9, 0.3);
    });
    var lt = K.label(S, L.mid, "kommt später", { x: 120, y: 330, tone: "soft", size: 16 });
    S.show(lt, top + 1, "fade");
    var one = S.cue("höchstens einer", 0.55);
    var chip = K.label(S, L.front, "„null kompliziert“", { x: 470, y: 120, tone: "green", size: 26 });
    S.show(chip, one - 0.2, "pop");
    d.tom.talk(one - 0.1, 1.2);
    cloud.to("s", 1.25, one + 0.5, 0.12, "out").to("o", 0, one + 0.55, 0.12, "linear");
    S.sound("pop", one + 0.55, 0.6);
    K.sparkle(S, L.top, 640, 200, one + 0.55, 80, C.green);
    d.guest.mood("happy", one + 0.6);
    var max = K.label(S, L.top, "höchstens 1", { x: 330, y: 196, tone: "ink", size: 20 });
    S.show(max, one + 0.2, "rise");
  };

  /** Zeitrahmen: keine fuenf Minuten - konkret, realistisch, und es muss halten. */
  ARTS["pitch-b-zeit"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    P.phrases(S, L, [{ text: "keine fünf Minuten", cue: "keine fünf", f: 0.8 }], { size: 26 });
    var at = S.cue("konkret", 0.25);
    P.stopwatch(S, L.mid, 300, 340, at, null, 120);
    var five = S.cue("keine fünf", 0.8);
    var big = K.label(S, L.top, "< 5 Min.", { x: 300, y: 540, tone: "green", size: 30 });
    S.show(big, five - 0.1, "pop");
    var small = S.cue("klein", 0.55);
    // Kleiner Schritt: von der Tuer an den Tisch
    var steps = ["Tür", "Bericht", "Tisch"];
    steps.forEach(function (text, i) {
      var c = K.label(S, L.front, text, { x: 640, y: 210 + i * 110, tone: i === 2 ? "green" : "white", size: 22, w: 160 });
      S.show(c, small + i * 0.25, "left");
      if (i < 2) {
        K.arrow(S, L.front, 640, 236 + i * 110, 640, 290 + i * 110, small + i * 0.25 + 0.1, { bend: 0, width: 5, dur: 0.3 });
      }
    });
    var hold = K.label(S, L.top, "muss halten", { x: 820, y: 540, tone: "ink", size: 20 });
    S.show(hold, five + 0.5, "rise");
  };

  /** Handlungsaufforderung: Der Kunde holt den Bericht - und ist damit beteiligt. */
  ARTS["pitch-b-aufforderung"] = function (S, L) {
    var d = P.door(S, L, { guest: "kundin", tomX: 420, mood: "happy" });
    P.phrases(S, L, [{ text: "den letzten Jahresbericht vom Grundversorger holen", cue: "Jahresbericht", f: 0.85 }], { size: 20 });
    var act = S.cue("tut etwas", 0.2);
    P.fetch(S, d.guest, act);
    var back = S.cue("beteiligt", 0.5);
    P.comeBack(S, L, d.house, d.guest, back);
    var lbl = K.label(S, L.top, "beteiligt", { x: 200, y: 260, tone: "green", size: 26 });
    S.show(lbl, back + 0.5, "pop");
    K.check(S, L.top, 300, 260, back + 0.8, 22);
    d.tom.nod(back + 0.7);
  };

  /** Faustregel: Grund fuer ein Ja = Vorteil; nimmt einen Grund fuer ein Nein = Vorwegnahme (genau eine). */
  ARTS["pitch-faustregel"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    function box(x, y, w, h, text, fill, color, size, at) {
      var g = E.g(L.mid);
      var a = S.actor(g, { x: x, y: y });
      E.svg("rect", { x: -w / 2, y: -h / 2, width: w, height: h, rx: 18, fill: fill, filter: "url(#lift)", stroke: fill === "#ffffff" ? "#d6e6dc" : "none", "stroke-width": 2 }, g);
      E.text(g, -w / 2 + 12, -h / 2, w - 24, h, E.esc(text), "font:800 " + size + "px/1.2 Inter,sans-serif;color:" + color + ";display:flex;align-items:center;justify-content:center;text-align:center;height:" + h + "px");
      S.show(a, at, "pop");
      return a;
    }
    var start = S.t(0.4);
    box(140, 320, 200, 110, "Ein Satz im Pitch", "#ffffff", C.ink, 24, start);
    var yes = S.cue("Ja", 0.25);
    var no = S.cue("Nein", 0.55);
    box(480, 170, 280, 100, "Gibt er einen Grund für ein Ja?", "#ffffff", C.ink, 21, yes - 0.3);
    box(480, 470, 280, 100, "Nimmt er einen Grund für ein Nein?", "#ffffff", C.ink, 21, no - 0.3);
    K.arrow(S, L.front, 245, 300, 335, 185, yes - 0.6, { bend: -20 });
    K.arrow(S, L.front, 245, 340, 335, 455, no - 0.6, { bend: 20 });
    var adv = S.cue("Vorteil", 0.35);
    box(810, 170, 220, 90, "Vorteil", C.green, "#ffffff", 28, adv);
    K.arrow(S, L.front, 625, 170, 690, 170, adv - 0.3, { bend: 0, dur: 0.3 });
    var pre = S.cue("Vorwegnahme", 0.7);
    box(810, 470, 220, 110, "Vorwegnahme – genau eine", C.ink, "#ffffff", 24, pre);
    K.arrow(S, L.front, 625, 470, 690, 470, pre - 0.3, { bend: 0, dur: 0.3 });
    var one = S.cue("genau eine", 0.9);
    var lbl = K.label(S, L.top, "1", { x: 920, y: 405, tone: "red", size: 24, w: 52 });
    S.show(lbl, one, "pop");
  };

  /** Warum nur eine Vorwegnahme: zu perfekt wirkt ueberredet - und Ueberredete widerrufen. */
  ARTS["pitch-nur-eine"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var tom = K.person(S, L.chars, "tom", { x: 190, y: 610, scale: 0.82, face: 1, mood: "happy" });
    S.show(tom.root, S.t(0.2), "rise");
    var chips = ["„null kompliziert“", "„kein Risiko“", "„nichts zu verlieren“"];
    var many = S.cue("Mehrere", 0.12);
    chips.forEach(function (text, i) {
      var c = K.label(S, L.front, text, { x: 230, y: 80 + i * 66, tone: "white", size: 22 });
      S.show(c, many + i * 0.2, "pop");
    });
    var perfect = S.cue("perfekt", 0.25);
    K.sparkle(S, L.top, 200, 240, perfect, 90, C.amber);
    var st = K.stamp(S, L.top, "ZU PERFEKT", { x: 240, y: 170, size: 32, r: -8 });
    S.stamp(st, perfect + 0.2, null);
    // Rechts: ueberredet -> Widerruf -> Storno / ueberzeugt -> bleibt
    function flow(y, items, tone, at) {
      items.forEach(function (text, i) {
        var c = K.label(S, L.mid, text, { x: 510 + i * 160, y: y, tone: tone[i], size: 20, w: 140 });
        S.show(c, at + i * 0.35, "left");
        if (i) {
          K.arrow(S, L.mid, 510 + (i - 1) * 160 + 72, y, 510 + i * 160 - 74, y, at + i * 0.35 - 0.15, { bend: 0, width: 4, dur: 0.25, color: tone[i] === "red" ? C.red : C.greenDeep });
        }
      });
    }
    var talked = S.cue("überredet", 0.6);
    flow(370, ["überredet", "Widerruf", "Storno"], ["white", "white", "red"], talked - 0.3);
    var convinced = S.cue("überzeugt", 0.55);
    flow(500, ["überzeugt", "bleibt", "Kunde"], ["white", "white", "green"], convinced - 0.2);
    K.check(S, L.top, 905, 500, convinced + 1, 22);
    K.cross(S, L.top, 905, 370, S.cue("Storno", 0.9), 22);
  };

  /* --------------------------- Lektion 4: Einwaende ------------------------- */

  /**
   * Ein Einwand an der Tuer: Der Kunde sagt ihn, wenn die Stimme ihn nennt
   * (Takt 0); Tom antwortet ruhig als Aussage (Takt 1, mitlaufende Blase).
   * opts: say (Einwand), cue, f, guest, mood, after, arm, extra(d, lines)
   */
  P.objection = function (S, L, opts) {
    var d = P.door(S, L, { guest: opts.guest || "weber", tomX: 420, mood: opts.mood || "neutral" });
    var at = S.cue(opts.cue || opts.say, opts.f === undefined ? 0.15 : opts.f);
    var q = K.bubble(S, L.front, { x: d.hx - 40, y: 272, w: opts.w || 300, text: "„" + opts.say + "“", side: "left", tone: "white", size: 25 });
    S.show(q, at - 0.25, "pop");
    d.guest.talk(at - 0.1, 1.2);
    if (opts.arm) d.guest.arm("L", opts.arm, at - 0.1, 0.4);
    var talk = P.chunks(S, 1);
    var from = talk.length ? talk[0].start : S.beat(1);
    S.hide(q, from - 0.35);
    if (opts.arm) d.guest.arm("L", 12, from, 0.5, "inOut");
    var lines = P.speech(S, L.front, { x: 440, y: 300, w: opts.answerW || 470, size: 24, who: d.tom });
    d.tom.arm("R", -50, from + 0.1, 0.45, "soft").arm("R", -8, lines.end - 0.2, 0.4, "inOut");
    d.guest.mood(opts.after || "happy", lines.end - 0.7);
    d.guest.nod(lines.end - 0.5);
    d.lines = lines;
    if (opts.extra) opts.extra(d, lines);
    return d;
  };

  /** Nie mit "Warum?" - sonst sucht der Kunde Gruende. Ein klares Nein beendet das Gespraech. */
  ARTS["pitch-warum"] = function (S, L) {
    var d = P.door(S, L, { guest: "weber", tomX: 420, mood: "neutral" });
    var why = S.cue("Warum", 0.1);
    var b = K.bubble(S, L.front, { x: 440, y: 300, w: 200, text: "„Warum?“", side: "right", tone: "red", size: 28 });
    S.show(b, why - 0.2, "pop");
    d.tom.talk(why - 0.1, 0.7);
    var x1 = K.cross(S, L.top, 600, 170, why + 0.5, 24);
    var reasons = S.cue("Gründe", 0.35);
    S.hide(b, reasons - 0.4);
    S.hide(x1, reasons - 0.4);
    ["keine Zeit", "kein Interesse", "zu kompliziert"].forEach(function (text, i) {
      var c = K.label(S, L.front, text, { x: 760 + (i - 1) * 40, y: 100 + i * 62, tone: "white", size: 21 });
      S.show(c, reasons + i * 0.25, "pop");
      S.hide(c, S.cue("klares Nein", 0.7) - 0.4);
    });
    d.guest.mood("angry", reasons + 0.2);
    var no = S.cue("klares Nein", 0.7);
    var nb = K.bubble(S, L.front, { x: d.hx - 40, y: 272, w: 210, text: "„Nein, danke.“", side: "left", tone: "white", size: 25 });
    S.show(nb, no - 0.2, "pop");
    d.guest.talk(no - 0.1, 0.8);
    var bye = K.bubble(S, L.front, { x: 440, y: 300, w: 300, text: "„Alles klar – schönen Tag noch!“", side: "right", tone: "green", size: 23 });
    S.hide(nb, no + 0.5);
    S.show(bye, no + 0.5, "pop");
    d.tom.talk(no + 0.55, 0.9);
    d.guest.mood("neutral", no + 0.7);
    d.tom.turn(-1, no + 1.1, 0.3);
    d.tom.walk(170, no + 1.2, 1.3);
    S.hide(bye, no + 1.4);
    K.check(S, L.top, 230, 140, no + 0.9, 24);
  };

  ARTS["pitch-e-tuer"] = function (S, L) {
    P.objection(S, L, {
      say: "Ich mach nix an der Tür.",
      cue: "Ich mach nix",
      guest: "weber",
      mood: "angry",
      arm: 70,
      w: 320,
      extra: function (d, lines) {
        P.stopwatch(S, L.top, 150, 220, lines.at("fünf", lines.end - 1.2), "keine 5 Minuten", 44);
      },
    });
  };

  ARTS["pitch-e-zufrieden"] = function (S, L) {
    P.objection(S, L, {
      say: "Ich bin zufrieden.",
      cue: "Ich bin zufrieden",
      guest: "mueller",
      mood: "happy",
      after: "happy",
      w: 280,
      extra: function (d, lines) {
        var at = lines.at("zufrieden", lines.start + 1.5);
        P.badge(S, L.top, "smile", "zufrieden", 140, 140, at, C.greenDeep);
        var both = lines.at("gleichzeitig", lines.end - 0.6);
        P.badge(S, L.top, "euro", "zu viel zahlen?", 140, 330, lines.at("viel", both - 0.6), C.red);
        var amp = K.txt(L.top, 140, 262, "+", 40, 900, C.inkSoft, "middle");
        S.show(S.actor(amp), both - 0.2, "fade");
      },
    });
  };

  ARTS["pitch-e-lohnt"] = function (S, L) {
    P.objection(S, L, {
      say: "Lohnt sich doch eh nicht.",
      cue: "Lohnt sich",
      guest: "kundin",
      mood: "sad",
      w: 330,
      extra: function (d, lines) {
        var at = lines.at("schwarz", lines.end - 1);
        var paper = K.paper(S, L.top, { x: 160, y: 240, w: 230, h: 270, title: "Ihr Vergleich", titleSize: 18, r: -4, fold: false });
        S.show(paper, lines.at("Verbrauch", at - 1.2), "rise");
        [{ h: 150, c: "#c9d4ce", t: "Grundtarif" }, { h: 100, c: C.green, t: "neu" }].forEach(function (b, i) {
          var bar = E.svg("rect", { x: -70 + i * 80, y: 100 - b.h, width: 56, height: b.h, rx: 8, fill: b.c }, paper.node);
          var ba = S.actor(bar, { sy: 1 });
          ba.base.o = 0;
          ba.to("o", 1, at + i * 0.2, 0.3);
          K.txt(paper.node, -42 + i * 80, 122, b.t, 13, 800, C.inkSoft, "middle");
        });
      },
    });
  };

  ARTS["pitch-e-pleite"] = function (S, L) {
    P.objection(S, L, {
      say: "Und wenn der Anbieter pleitegeht?",
      cue: "pleitegeht",
      guest: "kundin",
      mood: "worried",
      w: 340,
      extra: function (d, lines) {
        var light = lines.at("Licht", lines.start + 0.3);
        var g = E.g(L.top);
        var a = S.actor(g, { x: 150, y: 190 });
        E.svg("circle", { r: 88, fill: "#fff1b8", opacity: 0.9, filter: "url(#glow)" }, g);
        E.svg("circle", { r: 54, fill: "#ffffff", filter: "url(#lift)" }, g);
        K.icon(E.g(g), "bulb", 64, "#c98a00", 2.2);
        S.show(a, light - 0.2, "pop");
        var on = K.label(S, L.top, "Licht bleibt an", { x: 150, y: 300, tone: "green", size: 20 });
        S.show(on, light + 0.3, "rise");
        var gv = lines.at("Grundversorger", lines.end - 1.4);
        var lbl = K.label(S, L.top, "Grundversorger springt ein", { x: 190, y: 380, tone: "white", size: 18 });
        S.show(lbl, gv, "rise");
      },
    });
  };

  ARTS["pitch-e-unterlagen"] = function (S, L) {
    var d = P.objection(S, L, {
      say: "Meine Unterlagen zeig ich nicht.",
      cue: "Unterlagen",
      guest: "mueller",
      mood: "angry",
      w: 340,
      extra: function (dd, lines) {
        var hand = lines.at("Hand", lines.start + 1.5);
        var lbl = K.label(S, L.top, "bleibt in Ihrer Hand", { x: 170, y: 200, tone: "white", size: 20 });
        S.show(lbl, hand, "pop");
        var ok = lines.at("Okay", lines.end - 0.8);
        var okl = K.label(S, L.top, "nur mit Ihrem Okay", { x: 170, y: 290, tone: "green", size: 20 });
        S.show(okl, ok, "pop");
        K.check(S, L.top, 290, 290, ok + 0.3, 20);
      },
    });
    // Das Papier haelt sie die ganze Zeit fest in der Hand.
    var doc = E.g(d.house.inside);
    var da = S.actor(doc, { x: d.hx - 50, y: 450, r: -8 });
    E.svg("rect", { x: -26, y: -34, width: 52, height: 68, rx: 6, fill: "#ffffff", stroke: "#cfdcd4", "stroke-width": 2 }, doc);
    E.svg("rect", { x: -18, y: -24, width: 14, height: 14, rx: 3, fill: C.green }, doc);
    for (var i = 0; i < 4; i++) E.svg("rect", { x: -18, y: -4 + i * 8, width: 36 - (i % 2) * 10, height: 4, rx: 2, fill: "#d5dfd9" }, doc);
    d.guest.arm("R", 42, S.t(0.1), 0.4);
    S.show(da, S.t(0.2), "fade");
  };

  ARTS["pitch-e-stadtwerke"] = function (S, L) {
    P.objection(S, L, {
      say: "Sind Sie von den Stadtwerken?",
      cue: "Stadtwerken",
      guest: "kundin",
      mood: "surprised",
      w: 320,
      extra: function (d, lines) {
        var no = lines.at("Nein", lines.start + 0.2);
        var lbl = K.label(S, L.top, "Klares Nein", { x: 160, y: 140, tone: "green", size: 28 });
        S.show(lbl, no, "pop");
        var card = K.idCard(S, L.top, { x: 170, y: 300, scale: 0.52, r: -5, who: "tom" });
        S.show(card, lines.at("Vertriebspartner", no + 0.8), "pop");
      },
    });
  };

  /* --------------------------- Lektion 5: rote Linien ----------------------- */

  /** Immer sagen, wer ihr seid: Vorname, CarlssonSales, Ausweis, Reisegewerbekarte. */
  ARTS["pitch-wer"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var tom = K.person(S, L.chars, "tom", { x: 230, y: 616, scale: 0.92, face: 1, mood: "happy" });
    S.show(tom.root, S.t(0.2), "rise");
    var name = S.cue("Vorname", 0.25);
    var b = K.bubble(S, L.front, { x: 250, y: 318, w: 330, text: "„Tom von CarlssonSales.“", side: "right", tone: "green", size: 26 });
    S.show(b, name - 0.2, "pop");
    tom.talk(name - 0.1, 1.3);
    var id = S.cue("Ausweis", 0.5);
    var card = K.idCard(S, L.front, { x: 690, y: 190, scale: 0.62, r: 4, who: "tom" });
    S.show(card, id - 0.2, "pop");
    tom.arm("R", -100, id - 0.3, 0.4).arm("R", -8, id + 1.2, 0.4, "inOut");
    K.check(S, L.top, 860, 110, id + 0.4, 24);
    var rk = S.cue("Reisegewerbekarte", 0.8);
    var paper = K.paper(S, L.front, { x: 700, y: 450, w: 300, h: 190, title: "Reisegewerbekarte", titleSize: 20, lines: 3, r: -3, fold: false });
    S.show(paper, rk - 0.2, "rise");
    K.check(S, L.top, 860, 370, rk + 0.4, 24);
  };

  /** Nie als jemand anderes auftreten - auch nicht "wegen des Zaehlers". */
  ARTS["pitch-maske"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var tom = K.person(S, L.chars, "tom", { x: 150, y: 616, scale: 0.9, face: 1, mood: "neutral" });
    S.show(tom.root, S.t(0.2), "rise");
    var roles = [
      { icon: "house", label: "Stadtwerke", cue: "Stadtwerke", x: 470, y: 130 },
      { icon: "plug", label: "Netzbetreiber", cue: "Netzbetreiber", x: 760, y: 130 },
      { icon: "people", label: "Verbraucher\u00adzentrale", cue: "Verbraucherzentrale", x: 470, y: 330 },
      { icon: "eye", label: "„wegen des Zählers“", cue: "Zählers", x: 760, y: 330 },
    ];
    roles.forEach(function (r, i) {
      var tk = K.token(S, L.mid, r.icon, { x: r.x, y: r.y, r: 58, label: r.label });
      S.show(tk, S.t(0.4 + i * 0.12), "pop");
      var at = S.cue(r.cue, 0.15 + i * 0.12);
      K.forbid(S, L.front, tk, at);
      tom.head.to("r", -7, at + 0.3, 0.14, "out").to("r", 7, at + 0.44, 0.16, "inOut").to("r", 0, at + 0.6, 0.2, "inOut");
    });
    var masche = S.cue("Masche", 0.85);
    var warn = K.label(S, L.top, "Genau davor warnt die Verbraucherzentrale.", { x: 615, y: 545, tone: "red", size: 21 });
    S.show(warn, masche - 0.2, "rise");
  };

  /** Erkennbar bleiben, dass ihr etwas anbietet - keine "neutrale Beratung". */
  ARTS["pitch-erkennbar"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var tom = K.person(S, L.chars, "tom", { x: 480, y: 616, scale: 0.74, face: 1, mood: "happy" });
    S.show(tom.root, S.t(0.2), "rise");
    function sign(x, title, sub, tone, at) {
      var g = E.g(L.mid);
      var a = S.actor(g, { x: x, y: 190, r: tone === "red" ? -3 : 3 });
      E.svg("rect", { x: -150, y: -80, width: 300, height: 160, rx: 22, fill: "#ffffff", stroke: tone === "red" ? "#ffb4ab" : "#9fe0b8", "stroke-width": 4, filter: "url(#lift)" }, g);
      E.svg("rect", { x: -150, y: -80, width: 300, height: 46, rx: 22, fill: tone === "red" ? "#fff1ef" : "#effbf3" }, g);
      K.txt(g, 0, -48, sub, 16, 800, tone === "red" ? "#b3261e" : C.greenDeep, "middle");
      E.text(g, -134, -26, 268, 100, E.esc(title), "font:900 26px/1.15 Inter,sans-serif;color:" + C.ink + ";text-align:center;height:96px;display:flex;align-items:center;justify-content:center");
      S.show(a, at, "pop");
      return a;
    }
    var offer = S.cue("anbietet", 0.3);
    sign(700, "Angebot von CarlssonSales", "Vertriebspartner", "green", offer - 0.3);
    K.check(S, L.top, 840, 110, offer + 0.3, 24);
    var neutral = S.cue("neutrale Beratung", 0.8);
    sign(220, "Neutrale Beratung", "so nicht", "red", neutral - 0.5);
    K.cross(S, L.top, 360, 110, neutral + 0.2, 24);
    var wechsel = S.cue("Wechsel", 0.5);
    var ok = K.label(S, L.top, "„Wechsel“ nicht sagen? okay", { x: 480, y: 340, tone: "soft", size: 20 });
    S.show(ok, wechsel, "rise");
    tom.look(-0.6, neutral, 0.3);
    tom.look(0.6, offer, 0.3);
  };

  /** Keine Namen von Nachbarn - Kundendaten bleiben bei uns. */
  ARTS["pitch-nachbarn"] = function (S, L) {
    var d = P.door(S, L, { guest: "kundin", tomX: 420, names: ["Yilmaz", "Krause", "Weber"] });
    var said = S.cue("Nie erzählen", 0.3);
    var b = K.bubble(S, L.front, { x: 440, y: 300, w: 380, text: "„Frau Yilmaz von oben hat auch schon …“", side: "right", tone: "red", size: 23 });
    S.show(b, said - 0.3, "pop");
    d.tom.talk(said - 0.2, 1.6);
    var x1 = K.cross(S, L.top, 830, 150, said + 0.7, 26);
    d.guest.mood("surprised", said + 0.5);
    var data = S.cue("Kundendaten", 0.7);
    S.hide(b, data - 0.4);
    S.hide(x1, data - 0.4);
    var lock = K.token(S, L.top, "lockData", { x: 150, y: 220, r: 54, label: "Kundendaten", color: C.greenDeep });
    S.show(lock, data - 0.2, "pop");
    var stay = K.label(S, L.top, "bleiben bei uns", { x: 150, y: 370, tone: "green", size: 20 });
    S.show(stay, S.cue("bleiben bei uns", 0.9), "rise");
    // Die Klingelschilder werden unkenntlich
    var blur = E.svg("rect", { x: d.house.bell.x - 37, y: 270, width: 48, height: 90, rx: 8, fill: "#e8ece9" }, L.mid);
    var ba = S.actor(blur, { o: 0 });
    ba.to("o", 0.92, data, 0.4);
    d.guest.mood("happy", data + 0.6);
  };

  /** Nur sagen, was stimmt: Postleitzahl, fuenf Minuten - und lohnt es sich nicht, ehrlich gehen. */
  ARTS["pitch-stimmt"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var tom = K.person(S, L.chars, "tom", { x: 160, y: 616, scale: 0.84, face: 1, mood: "happy" });
    S.show(tom.root, S.t(0.2), "rise");
    var card = E.g(L.mid);
    var ca = S.actor(card, { x: 330, y: 70 });
    E.svg("rect", { width: 590, height: 470, rx: 30, fill: "#ffffff", filter: "url(#soft)" }, card);
    S.show(ca, S.t(0.3), "rise");
    var rows = [
      { icon: "pin", title: "Postleitzahl", sub: "nur, wo ihr wirklich seid", cue: "Postleitzahl", f: 0.2 },
      { icon: "clock", title: "„Keine fünf Minuten“", sub: "muss halten", cue: "fünf Minuten", f: 0.45 },
      { icon: "door", title: "Lohnt sich nicht?", sub: "ehrlich sagen und gehen", cue: "Lohnt", f: 0.75 },
    ];
    rows.forEach(function (row, i) {
      var g = E.g(card);
      var a = S.actor(g, { x: 34, y: 50 + i * 140 });
      E.svg("circle", { cx: 40, cy: 40, r: 40, fill: "#e7f5ec" }, g);
      K.icon(E.g(g, { transform: "translate(40 40)" }), row.icon, 44, C.greenDeep, 2.2);
      K.txt(g, 104, 34, row.title, 28, 900, C.ink);
      K.txt(g, 104, 66, row.sub, 20, 700, C.inkSoft);
      var at = S.cue(row.cue, row.f);
      S.show(a, at - 0.2, "left");
      K.check(S, L.top, 330 + 540, 70 + 90 + i * 140, at + 0.4, 22);
    });
    var go = S.cue("geht", 0.9);
    tom.turn(-1, go, 0.3);
    tom.walk(-120, go + 0.2, 1.6);
  };

  /** Oekostrom nur konkret: "aus 100 Prozent erneuerbaren Energien" - und nur, wenn der Tarif das ist. */
  ARTS["pitch-oeko"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var date = S.cue("27. September", 0.25);
    var cal = K.dayPage(S, L.mid, { x: 170, y: 250, w: 230, h: 250, head: "September 2026", big: "27", bigSize: 96, sub: "seit diesem Tag", color: C.greenDeep });
    S.show(cal, date - 0.2, "drop");
    var general = S.cue("allgemeine", 0.4);
    var w1 = P.word(S, L.front, "leaf", "Ökostrom", 560, 170, general - 0.2);
    K.cross(S, L.top, 560 + w1.w / 2 + 6, 150, general + 0.6, 24);
    var concrete = S.cue("100 Prozent", 0.65);
    var w2 = P.word(S, L.front, "leaf", "aus 100 % erneuerbaren Energien", 560, 330, concrete - 0.3, "green", 22);
    K.check(S, L.top, 560 + w2.w * 0.45 + 10, 300, concrete + 0.4, 24);
    var only = S.cue("wenn der Tarif", 0.9);
    var note = K.label(S, L.top, "nur, wenn der Tarif das ist", { x: 560, y: 470, tone: "ink", size: 22 });
    S.show(note, only - 0.2, "rise");
  };

  /** Kein Druck, keine falsche Eile - und wer gehen soll, geht. */
  ARTS["pitch-druck"] = function (S, L) {
    var d = P.door(S, L, { guest: "angry", tomX: 420, mood: "neutral" });
    var rush = S.cue("nur heute", 0.2);
    var chip = K.label(S, L.front, "„Nur heute!“", { x: 170, y: 130, tone: "red", size: 28 });
    S.show(chip, rush - 0.3, "pop");
    var st = K.stamp(S, L.top, "NIE", { x: 190, y: 220, size: 40, r: -10 });
    S.stamp(st, rush + 0.4, chip);
    var leave = S.cue("bittet zu gehen", 0.5);
    var b = K.bubble(S, L.front, { x: d.hx - 40, y: 272, w: 240, text: "„Bitte gehen Sie.“", side: "left", tone: "white", size: 25 });
    S.show(b, leave - 0.2, "pop");
    d.guest.talk(leave - 0.1, 1);
    d.guest.mood("angry", leave - 0.1);
    d.guest.arm("L", 100, leave, 0.4);
    var go = S.cue("geht ihr", 0.65);
    d.tom.nod(go - 0.3);
    d.tom.turn(-1, go, 0.3);
    d.tom.walk(-140, go + 0.2, 2);
    S.hide(b, go + 0.8);
    var list = S.cue("Schwarzen Liste", 0.9);
    var bl = K.label(S, L.top, "Schwarze Liste des UWG", { x: 480, y: 560, tone: "ink", size: 22 });
    S.show(bl, list - 0.2, "rise");
  };

  /** Nie laestern, nichts erfinden. */
  ARTS["pitch-laestern"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var tom = K.person(S, L.chars, "tom", { x: 180, y: 616, scale: 0.86, face: 1, mood: "angry" });
    S.show(tom.root, S.t(0.2), "rise");
    var items = [
      { text: "„Die Stadtwerke zocken Sie ab!“", cue: "herziehen", f: 0.3, y: 130 },
      { text: "„Sie sparen sicher 30 Prozent!“", cue: "Prozente", f: 0.6, y: 290 },
      { text: "„Die Preise steigen bald sowieso.“", cue: "Preiserhöhungen", f: 0.85, y: 450 },
    ];
    items.forEach(function (it) {
      var b = K.bubble(S, L.front, { x: 330, y: it.y + 60, w: 520, text: it.text, side: "right", tone: "red", size: 25 });
      var at = S.cue(it.cue, it.f);
      S.show(b, at - 0.5, "pop");
      tom.talk(at - 0.4, 1);
      var line = E.svg("path", { d: "M300 " + (it.y + 10) + "H840", stroke: C.red, "stroke-width": 6, "stroke-linecap": "round" }, L.top);
      S.drawPath(line, at + 0.2, 0.3, "out");
      S.sound("marker", at + 0.2, 0.5);
      K.cross(S, L.top, 880, it.y + 4, at + 0.4, 22);
      b.to("o", 0.55, at + 0.6, 0.3);
    });
    tom.mood("neutral", S.f(0.95));
  };

  /** Am Tisch, vor der Unterschrift: Anbieter, Widerruf, Textform - Fotos nur mit Einwilligung. */
  ARTS["pitch-tisch"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    // Tisch
    E.svg("rect", { x: 60, y: 430, width: 840, height: 26, rx: 13, fill: "#b07d52" }, L.mid);
    E.svg("rect", { x: 110, y: 456, width: 22, height: 150, rx: 8, fill: "#8d6240" }, L.mid);
    E.svg("rect", { x: 828, y: 456, width: 22, height: 150, rx: 8, fill: "#8d6240" }, L.mid);
    var contract = K.paper(S, L.front, { x: 260, y: 270, w: 300, h: 330, title: "Auftrag", titleSize: 22, r: -3, fields: [{ label: "Anbieter", value: "Stromanbieter …" }, { label: "Tarif", value: "Ökostrom Fix" }], lines: 3, sign: true, signLabel: "Unterschrift Kunde" });
    S.show(contract, S.t(0.4), "rise");
    var prov = S.cue("Anbieter", 0.15);
    var hl = E.svg("rect", { x: -138, y: -94, width: 276, height: 58, rx: 10, fill: "none", stroke: C.green, "stroke-width": 5 }, contract.node);
    S.drawPath(hl, prov, 0.5, "out");
    K.check(S, L.top, 420, 150, prov + 0.4, 22);
    var wid = S.cue("Widerrufsrecht", 0.35);
    var form = K.paper(S, L.front, { x: 560, y: 290, w: 220, h: 260, title: "Widerruf", titleSize: 20, r: 4, lines: 5 });
    S.show(form, wid - 0.4, "rise");
    var days = K.label(S, L.top, "14 Tage", { x: 560, y: 360, tone: "green", size: 24 });
    S.show(days, wid + 0.2, "pop");
    var text = S.cue("Textform", 0.55);
    var tf = K.label(S, L.top, "in Textform", { x: 260, y: 470, tone: "ink", size: 20 });
    S.show(tf, text, "pop");
    var photo = S.cue("Einwilligung", 0.75);
    var cam = K.token(S, L.top, "camera", { x: 800, y: 230, r: 50, label: "nur mit Okay" });
    S.show(cam, photo - 0.3, "pop");
    K.check(S, L.top, 845, 185, photo + 0.4, 18);
    var priv = S.cue("privaten Handy", 0.92);
    var ph = K.token(S, L.top, "phone", { x: 800, y: 470, r: 44, label: "privates Handy", color: C.inkSoft });
    S.show(ph, priv - 0.4, "pop");
    K.forbid(S, L.top, ph, priv);
    K.sign(S, contract, S.end - 1.4, 0.9);
  };
})();
