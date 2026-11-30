/*
 * Szenen zum Modul „Der Haustür-Pitch“ (Leitfaden „Haustür-Pitch Strom“):
 * Ziel und Haltung, der Pitch in fuenf Schritten, das Beispiel an der Tuer.
 * Die Bausteine, Einwaende und roten Linien stehen in pitch-regeln.js.
 *
 * Tom zeigt den Pitch - die Sprecherstimme sagt seine Saetze. Seine
 * Sprechblasen laufen Wort fuer Wort mit (P.speech), oben zeigt eine Leiste
 * die fuenf Schritte samt Sprechzeit (P.steps).
 */
(function () {
  "use strict";

  var E = window.E;
  var K = window.K;
  var C = K.C;
  var ARTS = (window.ARTS = window.ARTS || {});
  var A = (window.A = window.A || {});
  var P = (A.pitch = A.pitch || {});

  P.STEPS = [
    { name: "Einstieg", s: 10 },
    { name: "Thema", s: 20 },
    { name: "Vorteil", s: 12 },
    { name: "Vorwegnahme", s: 6 },
    { name: "Aufforderung", s: 8 },
  ];

  var LEAD_IN = /^(Zum Beispiel|Das kann so klingen|Etwa so|So nicht|So geht’s):\s*/;

  /**
   * Was ab einem Takt gesprochen wird, in Haeppchen fuer Sprechblasen - mit
   * der Zeit jedes Worts (linear ueber die Zeichen seines Satzes). Kurze
   * Saetze ("Moin!") wandern mit dem naechsten in dieselbe Blase.
   */
  P.chunks = function (S, beat, min) {
    var from = S.beat(beat === undefined ? 1 : beat) - 0.05;
    var list = S.sentences.filter(function (s) {
      return s.start >= from;
    });
    var chunks = [];
    var cur = null;
    list.forEach(function (s, i) {
      var orig = s.text;
      var skip = 0;
      if (i === 0) {
        var m = LEAD_IN.exec(orig);
        if (m) skip = m[0].length;
      }
      var words = orig.slice(skip).replace(/[„“"]/g, "").split(/\s+/).filter(Boolean);
      var pos = skip;
      var timed = words.map(function (w) {
        var at = orig.indexOf(w, pos);
        if (at < 0) at = pos;
        pos = at + w.length;
        return { w: w, t: s.start + ((s.end - s.start) * at) / Math.max(1, orig.length) };
      });
      if (!cur || cur.len >= (min || 52)) {
        cur = { words: [], start: s.start, end: s.end, len: 0 };
        chunks.push(cur);
      }
      cur.words = cur.words.concat(timed);
      cur.end = s.end;
      cur.len += orig.length - skip;
    });
    return chunks;
  };

  /**
   * Sprechblasen zu einem gesprochenen Takt: je Haeppchen eine Blase. Ein
   * Wort wird kraeftig, sobald es gesagt ist - vorher steht es blass da,
   * wie auf einem Teleprompter. opts: x, y (Zeiger), w, side, tone, size,
   * beat (Standard 1), until (letzte Blase ausblenden), who (spricht).
   */
  P.speech = function (S, layer, opts) {
    var chunks = P.chunks(S, opts.beat, opts.min);
    var bubbles = [];
    chunks.forEach(function (chunk, i) {
      var html = chunk.words
        .map(function (wd, k) {
          return '<span data-k="' + k + '" style="opacity:.3">' + E.esc(wd.w) + "</span>";
        })
        .join(" ");
      var b = K.bubble(S, layer, { x: opts.x, y: opts.y, w: opts.w || 520, html: html, side: opts.side || "right", tone: opts.tone || "green", size: opts.size || 24 });
      var spans = b.node.querySelectorAll("span[data-k]");
      var first = chunk.words.length ? chunk.words[0].t : chunk.start;
      var last = chunk.words.length ? chunk.words[chunk.words.length - 1].t : chunk.end;
      var shown = -1;
      b.paint = function (st, t) {
        if (t > first - 0.2 && t < last + 0.4) E.frame.moving = true;
        var n = 0;
        while (n < chunk.words.length && chunk.words[n].t <= t) n++;
        if (n !== shown) {
          for (var k = 0; k < spans.length; k++) spans[k].style.opacity = k < n ? "1" : ".3";
          shown = n;
        }
      };
      S.show(b, chunk.start - 0.2, i === 0 ? "pop" : "fade", i === 0 ? undefined : 0.18);
      var next = chunks[i + 1];
      if (next) S.hide(b, next.start - 0.24, 0.14);
      else if (opts.until) S.hide(b, opts.until);
      bubbles.push(b);
    });
    if (opts.who && chunks.length) {
      var a = chunks[0].start;
      opts.who.talk(a, chunks[chunks.length - 1].end - a);
    }
    bubbles.start = chunks.length ? chunks[0].start : S.beat(1);
    bubbles.end = chunks.length ? chunks[chunks.length - 1].end : S.end;
    /** Wann ein Wort im Beispielsatz gesagt wird (erstes Vorkommen). */
    bubbles.at = function (word, fallback) {
      var needle = String(word).toLowerCase();
      for (var c = 0; c < chunks.length; c++) {
        for (var k = 0; k < chunks[c].words.length; k++) {
          if (chunks[c].words[k].w.toLowerCase().indexOf(needle) === 0) return chunks[c].words[k].t;
        }
      }
      return fallback === undefined ? bubbles.start : fallback;
    };
    return bubbles;
  };

  /**
   * Leiste der fuenf Schritte oben im Bild, so breit wie ihre Sprechzeit.
   * Der aktuelle Schritt fuellt sich, solange sein Beispiel gesprochen wird.
   */
  P.steps = function (S, L, active, from, to) {
    var g = E.g(L.top);
    var a = S.actor(g);
    var x = 40;
    var gap = 6;
    var width = 880 - gap * 4;
    var total = 56;
    P.STEPS.forEach(function (st, i) {
      var w = (width * st.s) / total;
      var past = i < active;
      var now = i === active;
      E.svg("rect", { x: x, y: 14, width: w, height: 42, rx: 13, fill: past ? "#8fdcae" : now ? "#e2f6ea" : "#ffffff", opacity: past || now ? 1 : 0.82, filter: "url(#lift)" }, g);
      if (now) {
        var bar = E.svg("rect", { x: x, y: 14, width: 0.1, height: 42, rx: 13, fill: "#3ccf7c" }, g);
        var ba = S.actor(bar, { p: 0 });
        ba.paint = function (s) {
          bar.setAttribute("width", Math.max(0.1, w * E.clamp(s.p)).toFixed(1));
        };
        ba.to("p", 1, from, Math.max(0.5, to - from), "linear");
        E.svg("rect", { x: x, y: 14, width: w, height: 42, rx: 13, fill: "none", stroke: C.greenDeep, "stroke-width": 3 }, g);
        K.txt(g, x + w / 2, 80, "ca. " + st.s + " s", 15, 800, C.greenDeep, "middle");
      }
      var label = K.txt(g, x + w / 2, 41, i + 1 + " " + (w < 100 ? st.name.slice(0, 7) + "." : st.name), w < 100 ? 13 : 16, 800, past ? "#0d5a31" : now ? C.ink : C.inkSoft, "middle");
      label.setAttribute("paint-order", "stroke");
      label.setAttribute("stroke", "rgba(255,255,255,.65)");
      label.setAttribute("stroke-width", "3");
      if (past) K.icon(E.g(g, { transform: "translate(" + (x + w - 16) + " 35)" }), "check", 16, "#0d5a31", 3);
      x += w + gap;
    });
    S.show(a, S.t(0.15), "drop");
    return a;
  };

  /** Tuer-Szene: Strasse, Haus, Tom davor, im Flur eine Kundin (oder ein Kunde). */
  P.door = function (S, L, opts) {
    opts = opts || {};
    K.backdrop(S, L.bg, "street");
    var hx = opts.houseX || 760;
    var house = K.house(S, L.mid, { x: hx, open: opts.open !== false, number: opts.number || "12", names: opts.names, cat: opts.cat });
    var guest = opts.guest === false ? null : K.person(S, house.inside, opts.guest || "kundin", { x: hx, y: 560, scale: 0.94, face: -1, mood: opts.mood || "neutral" });
    var tom = K.person(S, L.chars, "tom", { x: opts.tomX || 440, y: 606, face: 1, mood: opts.tomMood || "happy" });
    return { house: house, guest: guest, tom: tom, hx: hx };
  };

  /** Kleines Zeichen mit Beschriftung, das im Bild auftaucht (Plakette). */
  P.badge = function (S, layer, icon, label, x, y, at, color) {
    var tk = K.token(S, layer, icon, { x: x, y: y, r: 40, color: color });
    S.show(tk, at, "pop");
    if (label) {
      var l = K.label(S, layer, label, { x: x, y: y + 66, tone: "white", size: 18 });
      S.show(l, at + 0.12, "rise");
    }
    return tk;
  };

  /** Stoppuhr mit Zeiger und Beschriftung. */
  P.stopwatch = function (S, layer, x, y, at, label, r) {
    r = r || 46;
    var g = E.g(layer);
    var a = S.actor(g, { x: x, y: y });
    E.svg("circle", { r: r + 8, fill: "#ffffff", filter: "url(#lift)" }, g);
    E.svg("rect", { x: -9, y: -r - 22, width: 18, height: 12, rx: 4, fill: C.ink }, g);
    E.svg("circle", { r: r, fill: "#f3fbf6", stroke: C.greenDeep, "stroke-width": 4 }, g);
    var arc = E.svg("path", { d: "M0 " + -r * 0.72 + "A" + r * 0.72 + " " + r * 0.72 + " 0 0 1 " + (r * 0.72 * Math.sin(1.6)).toFixed(1) + " " + (-r * 0.72 * Math.cos(1.6)).toFixed(1), fill: "none", stroke: "#3ccf7c", "stroke-width": r * 0.3, opacity: 0.6 }, g);
    var hand = E.g(g);
    E.svg("rect", { x: -2.5, y: -r * 0.78, width: 5, height: r * 0.84, rx: 2.5, fill: C.ink }, hand);
    E.svg("circle", { r: 5, fill: C.ink }, g);
    var ha = S.actor(hand, { r: 0 });
    S.show(a, at, "pop");
    S.drawPath(arc, at + 0.2, 0.9, "out");
    ha.to("r", 92, at + 0.2, 0.9, "out");
    if (label) {
      var l = K.label(S, layer, label, { x: x, y: y + r + 34, tone: "green", size: 18 });
      S.show(l, at + 0.4, "rise");
    }
    return a;
  };

  /** Kunde geht in den Flur (zurueck), um etwas zu holen. */
  P.fetch = function (S, guest, t0) {
    guest.turn(1, t0, 0.3);
    guest.root.to("s", 0.86, t0 + 0.3, 0.8, "inOut").to("y", 548, t0 + 0.3, 0.8, "inOut").to("o", 0, t0 + 0.6, 0.5, "out");
    S.sound("steps", t0 + 0.3, 0.35);
  };
  /** ... und kommt mit dem Papier zurueck. */
  P.comeBack = function (S, L, house, guest, t0) {
    guest.root.to("o", 1, t0, 0.3, "out").to("s", 0.94, t0, 0.7, "out").to("y", 560, t0, 0.7, "out");
    var doc = E.g(house.inside);
    var da = S.actor(doc, { x: house.doorX - 54, y: 446, r: -10, o: 0 });
    E.svg("rect", { x: -26, y: -34, width: 52, height: 68, rx: 6, fill: "#ffffff", stroke: "#cfdcd4", "stroke-width": 2 }, doc);
    E.svg("rect", { x: -18, y: -24, width: 14, height: 14, rx: 3, fill: C.green }, doc);
    for (var i = 0; i < 4; i++) E.svg("rect", { x: -18, y: -4 + i * 8, width: 36 - (i % 2) * 10, height: 4, rx: 2, fill: "#d5dfd9" }, doc);
    da.to("o", 1, t0 + 0.2, 0.3);
    guest.arm("R", 42, t0 + 0.1, 0.4);
    S.sound("paper", t0 + 0.3, 0.5);
    return da;
  };

  /* ------------------------------- Titelbild ------------------------------- */

  ARTS["pitch-hero"] = function (S, L) {
    var d = P.door(S, L, { open: true, guest: "kundin", tomX: 300 });
    d.tom.walk(470, S.t(0.2), 1.4);
    var hi = S.t(1.8);
    var b = K.bubble(S, L.front, { x: 500, y: 292, w: 190, text: "Moin!", side: "right", tone: "green", size: 34 });
    S.show(b, hi, "pop");
    d.tom.talk(hi, 0.6).arm("R", -120, hi - 0.1, 0.4).arm("R", -8, hi + 0.9, 0.4, "inOut");
    d.guest.mood("happy", hi + 0.5);
    // Die fuenf Schritte als Leiste, einer nach dem anderen
    var five = S.cue("5 Schritte", 0.35);
    var x = 40;
    P.STEPS.forEach(function (st, i) {
      var w = ((880 - 24) * st.s) / 56;
      var g = E.g(L.top);
      var a = S.actor(g, { x: x + w / 2, y: 35 });
      E.svg("rect", { x: -w / 2, y: -21, width: w, height: 42, rx: 13, fill: i % 2 ? "#3ccf7c" : "#1fb35f", filter: "url(#lift)" }, g);
      K.txt(g, 0, 7, String(i + 1), 18, 900, "#ffffff", "middle");
      S.show(a, five + i * 0.18, "pop");
      x += w + 6;
    });
    // 8 Bausteine fallen zu einer kleinen Mauer
    var eight = S.cue("8 Bausteine", 0.55);
    for (var i = 0; i < 8; i++) {
      var g = E.g(L.top);
      var col = i % 4;
      var row = Math.floor(i / 4);
      var a = S.actor(g, { x: 62 + col * 46 + row * 23, y: 162 - row * 26 });
      E.svg("rect", { x: -21, y: -11, width: 42, height: 22, rx: 5, fill: i % 3 === 0 ? "#128048" : "#1fb35f", stroke: "#0d5a31", "stroke-width": 1.5 }, g);
      S.show(a, eight + i * 0.07, "drop", 0.4);
    }
    var bl = K.label(S, L.top, "8 Bausteine", { x: 132, y: 210, tone: "white", size: 18 });
    S.show(bl, eight + 0.6, "rise");
    P.stopwatch(S, L.top, 120, 330, S.cue("Minute", 0.72), "≈ 1 Minute", 40);
    var q = S.cue("Frage", 0.9);
    var qt = K.token(S, L.top, "question", { x: 280, y: 330, r: 36, color: C.inkSoft });
    S.show(qt, q - 0.3, "pop");
    K.forbid(S, L.top, qt, q);
    var ql = K.label(S, L.top, "keine Frage", { x: 280, y: 410, tone: "white", size: 18 });
    S.show(ql, q + 0.4, "rise");
  };

  /* --------------------------- Lektion 1: Ziel ----------------------------- */

  /** Der Weg wie im Leitfaden: drei Schritte sind Ziel des Pitches, zwei folgen am Tisch. */
  ARTS["pitch-ziel"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var nodes = [
      { icon: "bell", top: "Klingeln", sub: "und Pitch", cue: "klingeln", f: 0.12 },
      { icon: "doc", top: "Jahresbericht", sub: "holen lassen", cue: "Jahresbericht", f: 0.25 },
      { icon: "house", top: "Reinkommen", sub: "und hinsetzen", cue: "reinkommen", f: 0.38 },
      { icon: "board", top: "Präsentation", sub: "am Tisch", cue: "Präsentation", f: 0.6 },
      { icon: "check", top: "Abschluss", sub: "mit Belehrung", cue: "Abschluss", f: 0.75 },
    ];
    var xs = [110, 295, 480, 665, 850];
    var y = 300;
    var line1 = E.svg("path", { d: "M" + xs[0] + " " + y + "H" + xs[2], stroke: C.green, "stroke-width": 10, "stroke-linecap": "round" }, L.mid);
    var line2 = E.svg("path", { d: "M" + xs[2] + " " + y + "H" + xs[4], stroke: "#c9d4ce", "stroke-width": 8, "stroke-linecap": "round", "stroke-dasharray": "2 16" }, L.mid);
    S.drawPath(line1, S.cue("klingeln", 0.12), S.cue("reinkommen", 0.38) - S.cue("klingeln", 0.12) + 0.2, "inOut");
    S.show(S.actor(line2), S.cue("Präsentation", 0.6), "fade");
    nodes.forEach(function (n, i) {
      var goal = i < 3;
      var g = E.g(L.front);
      var a = S.actor(g, { x: xs[i], y: y });
      E.svg("circle", { r: 58, fill: goal ? C.green : "#e4ebe7", filter: "url(#lift)" }, g);
      K.icon(E.g(g), n.icon, 50, goal ? "#ffffff" : "#8b9a92", 2.2);
      K.txt(g, 0, 94, n.top, 22, 800, goal ? C.ink : "#8b9a92", "middle");
      K.txt(g, 0, 120, n.sub, 17, 600, goal ? C.inkSoft : "#a3b0a9", "middle");
      S.show(a, S.cue(n.cue, n.f) - 0.1, "pop");
    });
    // Klammern: Ziel des Pitches / eigener Leitfaden
    var goalAt = S.cue("hinsetzen", 0.45) + 0.3;
    var br = E.svg("path", { d: "M" + (xs[0] - 50) + " 196V176H" + (xs[2] + 50) + "V196", fill: "none", stroke: C.greenDeep, "stroke-width": 4, "stroke-linejoin": "round" }, L.top);
    S.drawPath(br, goalAt, 0.6, "out");
    var gl = K.label(S, L.top, "Ziel dieses Pitches", { x: xs[1], y: 146, tone: "green", size: 22 });
    S.show(gl, goalAt + 0.3, "rise");
    var later = S.cue("eigenen Leitfaden", 0.85);
    var br2 = E.svg("path", { d: "M" + (xs[3] - 50) + " 196V176H" + (xs[4] + 50) + "V196", fill: "none", stroke: "#a3b0a9", "stroke-width": 4, "stroke-dasharray": "3 9", "stroke-linecap": "round" }, L.top);
    S.drawPath(br2, later - 0.2, 0.5, "out");
    var ll = K.label(S, L.top, "Eigener Leitfaden folgt", { x: (xs[3] + xs[4]) / 2, y: 146, tone: "white", size: 19 });
    S.show(ll, later, "rise");
    // Tom laeuft den Weg bis zum Ziel mit
    var tom = K.person(S, L.chars, "tom", { x: xs[0], y: 620, scale: 0.42, face: 1, mood: "happy" });
    S.show(tom.root, S.cue("klingeln", 0.12), "fade");
    tom.walk(xs[1], S.cue("Jahresbericht", 0.25) - 0.4, 0.9);
    tom.walk(xs[2], S.cue("reinkommen", 0.38) - 0.4, 0.9);
  };

  /** Fest fuer alle: Bausteine und rote Linien. Deins: Worte, Ton, Tempo, Humor. */
  ARTS["pitch-leitfaden"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    function card(x, title, tone, at) {
      var g = E.g(L.mid);
      var a = S.actor(g, { x: x, y: 70 });
      E.svg("rect", { width: 400, height: 410, rx: 30, fill: "#ffffff", filter: "url(#soft)" }, g);
      E.svg("rect", { width: 400, height: 64, rx: 30, fill: tone }, g);
      E.svg("rect", { y: 34, width: 400, height: 30, fill: tone }, g);
      K.txt(g, 200, 43, title, 26, 900, "#ffffff", "middle");
      S.show(a, at, "rise");
      return g;
    }
    var fixAt = S.cue("fest", 0.25);
    var own = S.cue("Wortwahl", 0.55);
    var left = card(40, "Fest für alle", C.ink, fixAt - 0.5);
    var right = card(520, "Deins", C.green, own - 0.4);
    // Links: 8 Bausteine fallen in Reihe, darunter die roten Linien
    for (var i = 0; i < 8; i++) {
      var g = E.g(left);
      var a = S.actor(g, { x: 56 + (i % 4) * 96, y: 112 + Math.floor(i / 4) * 52 });
      E.svg("rect", { width: 84, height: 40, rx: 9, fill: i < 4 ? "#1fb35f" : "#128048" }, g);
      K.txt(g, 42, 27, String(i + 1), 18, 900, "#ffffff", "middle");
      S.show(a, fixAt + i * 0.09, "drop", 0.42);
    }
    K.txt(left, 200, 250, "8 Bausteine und ihre Reihenfolge", 18, 800, C.ink, "middle");
    var red = E.g(left);
    var ra = S.actor(red, { x: 0, y: 0 });
    E.svg("rect", { x: 40, y: 290, width: 320, height: 70, rx: 18, fill: "#fff1ef", stroke: "#ffb4ab", "stroke-width": 2 }, red);
    K.icon(E.g(red, { transform: "translate(78 325)" }), "x", 30, C.red, 3);
    K.txt(red, 110, 322, "Rote Linien", 20, 900, "#b3261e");
    K.txt(red, 110, 346, "ohne Ausnahme", 16, 700, "#b3261e");
    S.show(ra, fixAt + 1, "fade");
    // Rechts: verschiedene Begruessungen in eigener Wortwahl
    var greets = ["Moin!", "Hallo!", "Guten Tag!"];
    greets.forEach(function (text, k) {
      var b = K.bubble(S, right, { x: 100 + k * 72, y: 178 + k * 54, w: 170, text: text, side: "right", tone: k === 0 ? "green" : "white", size: 23 });
      S.show(b, own + k * 0.35, "pop");
    });
    ["Wortwahl", "Ton und Tempo", "Humor"].forEach(function (text, k) {
      var g = E.g(right);
      var a = S.actor(g, { x: 40, y: 318 + k * 32 });
      K.icon(E.g(g, { transform: "translate(12 -6)" }), "check", 20, C.greenDeep, 3);
      K.txt(g, 32, 0, text, 20, 800, C.ink);
      S.show(a, S.cue(["Wortwahl", "Tempo", "Humor"][k], 0.55 + k * 0.05), "left");
    });
    var motto = K.label(S, L.top, "Übernimm die Bausteine, nicht die Wörter.", { x: 480, y: 560, tone: "green", size: 26 });
    S.show(motto, S.cue("übernimm", 0.82), "rise");
    S.pulse(motto, S.cue("nicht die Wörter", 0.92) + 0.2, 0.06);
  };

  /** Auswendig aufgesagt merkt jeder - frei gesprochen hoert man zu. */
  ARTS["pitch-auswendig"] = function (S, L) {
    var d = P.door(S, L, { guest: "weber", tomX: 430 });
    var tom = d.tom;
    tom.mood("neutral", S.t(0));
    // Tom liest vom Zettel ab
    var sheet = E.g(L.chars);
    var sa = S.actor(sheet, { x: 470, y: 400, r: -6 });
    E.svg("rect", { x: -34, y: -44, width: 68, height: 88, rx: 6, fill: "#ffffff", stroke: "#cfdcd4", "stroke-width": 2 }, sheet);
    for (var i = 0; i < 6; i++) E.svg("rect", { x: -24, y: -32 + i * 12, width: 48 - (i % 3) * 8, height: 5, rx: 2.5, fill: "#c8d3cd" }, sheet);
    tom.arm("R", -70, S.t(0.2), 0.4);
    tom.look(0.6, S.t(0.3), 0.3);
    var robo = K.bubble(S, L.front, { x: 470, y: 290, w: 330, text: "„… wie auswendig gelernt …“", side: "right", tone: "white", size: 24 });
    S.show(robo, S.t(0.5), "pop");
    d.guest.mood("sad", S.cue("auswendig", 0.3));
    d.guest.look(0.8, S.cue("auswendig", 0.3) + 0.2, 0.4);
    var no = S.cue("auswendig", 0.35) + 0.5;
    K.cross(S, L.top, 840, 120, no, 30);
    // Weg mit dem Zettel - frei reden
    var free = S.cue("eigener Style", 0.75);
    sa.to("x", 120, free - 0.6, 0.6, "in").to("y", 700, free - 0.6, 0.6, "in").to("r", -80, free - 0.6, 0.6, "in");
    S.sound("paper", free - 0.6, 0.5);
    S.hide(robo, free - 0.5);
    tom.arm("R", -8, free - 0.6, 0.3, "inOut");
    tom.look(0, free - 0.3, 0.2);
    tom.mood("happy", free - 0.3);
    var own = K.bubble(S, L.front, { x: 470, y: 290, w: 260, text: "Moin! Ich bin Tom …", side: "right", tone: "green", size: 26 });
    S.show(own, free - 0.1, "pop");
    tom.talk(free, 1.6);
    tom.arm("R", -60, free + 0.1, 0.4);
    d.guest.look(0, free + 0.3, 0.3);
    d.guest.mood("happy", free + 0.5);
    K.check(S, L.top, 840, 120, free + 0.8, 30);
  };

  /** An der Tuer: keine Anbieternamen, kein Wechsel, keine Kuendigung. */
  ARTS["pitch-keine-namen"] = function (S, L) {
    var d = P.door(S, L, { guest: "kundin", tomX: 440 });
    var words = [
      { text: "Stadtwerke", cue: "Stadtwerke", f: 0.25 },
      { text: "Anbieter X", cue: "Anbieternamen", f: 0.12 },
      { text: "Wechsel", cue: "Wechsel", f: 0.5 },
      { text: "Kündigung", cue: "Kündigung", f: 0.62 },
    ];
    words.forEach(function (w, i) {
      var y = 74 + i * 66;
      var chip = K.label(S, L.front, w.text, { x: 170, y: y, tone: "white", size: 22, w: 190 });
      var at = S.cue(w.cue, w.f);
      S.show(chip, at - 0.25, "left");
      var line = E.svg("path", { d: "M" + (170 - 92) + " " + (y + 2) + "H" + (170 + 92), stroke: C.red, "stroke-width": 5, "stroke-linecap": "round" }, L.top);
      S.drawPath(line, at + 0.15, 0.3, "out");
      S.sound("marker", at + 0.15, 0.5);
      chip.to("o", 0.78, at + 0.45, 0.3);
    });
    var risk = S.cue("Risiko", 0.85);
    var think = K.bubble(S, L.front, { x: 730, y: 266, w: 250, text: "Vertrag? Risiko?", side: "left", tone: "white", size: 24 });
    S.show(think, risk - 0.4, "pop");
    d.guest.mood("worried", risk - 0.3);
    d.guest.arm("L", 60, risk - 0.2, 0.4);
    d.tom.mood("neutral", risk);
  };

  /* -------------------------- Lektion 2: 5 Schritte ------------------------ */

  /**
   * Gemeinsamer Aufbau fuer die fuenf Schritte: Tuer offen, Leiste oben,
   * Tom spricht sein Beispiel (Takt 1) in mitlaufenden Blasen.
   */
  P.stepScene = function (S, L, step, opts) {
    opts = opts || {};
    var d = P.door(S, L, { guest: "kundin", tomX: 420, open: opts.open !== false, mood: opts.mood });
    var talk = P.chunks(S, 1);
    var from = talk.length ? talk[0].start : S.beat(1);
    var to = talk.length ? talk[talk.length - 1].end : S.end;
    P.steps(S, L, step, from, to);
    d.guest.look(-0.4, S.t(0.4), 0.4);
    var lines = P.speech(S, L.front, { x: 440, y: 300, w: opts.w || 500, size: opts.size || 24, who: d.tom });
    d.tom.arm("R", -52, from + 0.1, 0.45, "soft");
    d.tom.arm("R", -8, to - 0.2, 0.4, "inOut");
    d.lines = lines;
    return d;
  };

  ARTS["pitch-einstieg"] = function (S, L) {
    var d = P.stepScene(S, L, 0, { open: false });
    // Waehrend die Regel erklaert wird: Tom kommt, klingelt, tritt zurueck - die Tuer geht auf.
    var tom = d.tom;
    tom.root.base.x = 150;
    tom.walk(d.house.bell.x - 76, S.t(0.4), 1.4);
    var ring = S.t(2);
    tom.arm("R", -168, ring - 0.3, 0.3).arm("R", -8, ring + 0.45, 0.35, "inOut");
    d.house.ring(ring);
    tom.root.to("x", 420, ring + 0.8, 0.7, "inOut");
    var open = Math.min(ring + 1.8, d.lines.start - 0.8);
    d.house.open(open);
    d.guest.mood("neutral", open);
    // Im Beispiel: Ausweis zeigen, Postleitzahl, Strom
    var name = d.lines.at("CarlssonSales", d.lines.start + 0.8);
    var card = K.idCard(S, L.front, { x: 160, y: 232, scale: 0.55, r: -6, who: "tom" });
    S.show(card, name - 0.2, "pop");
    var plz = d.lines.at("Postleitzahl", d.lines.start + 1.6);
    var pin = K.pin(S, L.top, 120, 380, C.green, "pin");
    S.show(pin, plz, "drop");
    var pl = K.label(S, L.top, "PLZ 24116", { x: 120, y: 410, tone: "white", size: 18 });
    S.show(pl, plz + 0.1, "rise");
    var bolt = d.lines.at("Strom", d.lines.start + 2.6);
    P.badge(S, L.top, "bolt", null, 260, 380, bolt, "#e08a2b");
    d.guest.nod(d.lines.at("Grundtarif", d.lines.end - 0.8) + 0.2);
  };

  ARTS["pitch-thema"] = function (S, L) {
    var d = P.stepScene(S, L, 1, { w: 540, size: 23 });
    var at = d.lines.at;
    P.badge(S, L.top, "news", "Nachrichten", 130, 160, at("Nachrichten", d.lines.start + 0.5), C.inkSoft);
    P.badge(S, L.top, "tag", "Grundtarif", 130, 300, at("Grundtarif", d.lines.start + 3), "#e08a2b");
    var eco = at("Ökostrom", d.lines.end - 2);
    P.badge(S, L.top, "leaf", "100 % erneuerbar", 130, 440, eco, C.greenDeep);
    d.guest.mood("happy", at("kostenlos", eco - 0.5));
    d.guest.nod(at("kostenlos", eco - 0.5) + 0.2);
  };

  ARTS["pitch-vorteil"] = function (S, L) {
    var d = P.stepScene(S, L, 2);
    var at = d.lines.at;
    d.guest.mood("happy", at("Geile", d.lines.start + 0.6) + 0.3);
    var glow = at("leuchtet", d.lines.start + 1.4);
    [{ x: 100, tag: "teuer" }, { x: 250, tag: "günstig" }].forEach(function (b, i) {
      var g = E.g(L.top);
      var a = S.actor(g, { x: b.x, y: 190 });
      E.svg("circle", { r: 46, fill: "#fff3c4", opacity: 0.9, filter: "url(#glow)" }, g);
      K.icon(E.g(g), "bulb", 58, "#c98a00", 2.2);
      var l = K.label(S, g, b.tag, { x: 0, y: 84, tone: i ? "green" : "white", size: 18 });
      l.base.o = 1;
      S.show(a, glow + i * 0.2, "pop");
    });
    var eq = K.txt(L.top, 175, 202, "=", 44, 900, C.greenDeep, "middle");
    S.show(S.actor(eq), glow + 0.5, "fade");
    var plug = at("Steckdose", d.lines.start + 3);
    P.badge(S, L.top, "plug", "gleiche Steckdose", 175, 380, plug, C.greenDeep);
  };

  ARTS["pitch-vorwegnahme"] = function (S, L) {
    var d = P.stepScene(S, L, 3);
    var at = d.lines.at;
    var hard = at("kompliziert", d.lines.start + 0.8);
    var cloud = K.bubble(S, L.top, { x: 150, y: 200, w: 230, text: "Kompliziert?", side: "right", tone: "white", size: 24 });
    S.show(cloud, hard - 0.6, "pop");
    cloud.to("s", 1.3, hard + 0.25, 0.15, "out").to("o", 0, hard + 0.3, 0.12, "linear");
    S.sound("pop", hard + 0.3, 0.6);
    K.sparkle(S, L.top, 200, 160, hard + 0.3, 70, C.green);
    P.stopwatch(S, L.top, 150, 330, at("fünf", d.lines.start + 1.6), "keine 5 Minuten", 42);
    d.guest.mood("happy", at("Papierkram", d.lines.end - 0.8));
  };

  ARTS["pitch-aufforderung"] = function (S, L) {
    var d = P.stepScene(S, L, 4);
    var at = d.lines.at;
    var doc = at("Jahresbericht", d.lines.start + 1);
    P.badge(S, L.top, "doc", "Jahresbericht", 130, 200, doc, C.greenDeep);
    d.guest.nod(doc + 0.4);
    P.fetch(S, d.guest, Math.min(d.lines.end + 0.1, S.end - 0.9));
  };

  /** Mit dem Papier zurueck: Tom schlaegt vor, sich hinzusetzen - hinein erst auf Einladung. */
  ARTS["pitch-hinsetzen"] = function (S, L) {
    var d = P.door(S, L, { guest: "kundin", tomX: 420, mood: "happy" });
    d.guest.root.base.o = 0;
    d.guest.root.base.s = 0.86;
    d.guest.root.base.y = 548;
    var back = S.cue("zurück", 0.12);
    P.comeBack(S, L, d.house, d.guest, back);
    var rule = K.label(S, L.top, "Hinein nur auf Einladung", { x: 230, y: 70, tone: "ink", size: 22 });
    S.show(rule, S.cue("hereinbittet", 0.7), "drop");
    var talk = P.chunks(S, 1);
    var yes = talk.length ? talk[talk.length - 1].end - 0.1 : S.end - 1;
    var lines = P.speech(S, L.front, { x: 440, y: 300, w: 440, size: 25, who: d.tom, until: yes - 0.15 });
    d.tom.arm("R", -40, lines.start, 0.4, "soft").arm("R", -8, lines.end, 0.4, "inOut");
    var ok = K.bubble(S, L.front, { x: 720, y: 270, w: 250, text: "Gern, kommen Sie rein!", side: "left", tone: "white", size: 22 });
    S.show(ok, yes, "pop");
    d.guest.talk(yes, 0.9);
    d.guest.arm("L", 70, yes, 0.4);
    d.tom.walk(560, yes + 0.5, 0.9);
    K.check(S, L.top, 330, 150, yes + 0.3, 28);
  };

  /** "Welcher Bericht?" - der Brief mit dem Jahresverbrauch, nicht der Abschlagsplan. */
  ARTS["pitch-bericht"] = function (S, L) {
    var d = P.door(S, L, { guest: "kundin", tomX: 420, mood: "surprised" });
    var q = S.cue("Welcher Bericht", 0.08);
    var ask = K.bubble(S, L.front, { x: 720, y: 270, w: 230, text: "Welcher Bericht?", side: "left", tone: "white", size: 24 });
    S.show(ask, q - 0.1, "pop");
    d.guest.talk(q, 1);
    S.hide(ask, S.beat(1) - 0.3);
    var good = K.paper(S, L.top, { x: 150, y: 220, w: 210, h: 250, title: "Jahresabrechnung", titleSize: 15, r: -5, fields: [{ label: "Jahresverbrauch", value: "3.214 kWh" }, { label: "Zeitraum", value: "01.01.–31.12." }] });
    S.show(good, S.cue("Jahresverbrauch", 0.4), "rise");
    var hl = E.svg("rect", { x: -92, y: -54, width: 184, height: 60, rx: 10, fill: "none", stroke: C.green, "stroke-width": 5 }, good.node);
    S.drawPath(hl, S.cue("Jahresverbrauch", 0.4) + 0.4, 0.5, "out");
    var bad = K.paper(S, L.top, { x: 150, y: 470, w: 190, h: 150, title: "Abschlagsplan", titleSize: 15, r: 4, lines: 2 });
    var plan = S.cue("Abschlagsplan", 0.85);
    S.show(bad, plan - 0.4, "rise");
    K.cross(S, L.top, 225, 420, plan, 22);
    var lines = P.speech(S, L.front, { x: 440, y: 300, w: 420, size: 26, who: d.tom });
    K.check(S, L.top, 240, 110, lines.start + 0.6, 24);
    d.guest.mood("happy", lines.end - 0.3);
    d.guest.nod(lines.end - 0.1);
  };

  /** Keine Fragen, kein "Entschuldigung": das laedt zum Nein ein - Tuer zu. */
  ARTS["pitch-keine-frage"] = function (S, L) {
    var d = P.door(S, L, { guest: "weber", tomX: 430, mood: "neutral" });
    d.tom.mood("worried", S.t(0));
    d.tom.arm("L", 20, S.t(0.2), 0.4);
    var sorry = S.cue("Entschuldigung", 0.1);
    var b1 = K.bubble(S, L.front, { x: 450, y: 296, w: 360, text: "„Entschuldigung, dass ich störe …“", side: "right", tone: "red", size: 24 });
    S.show(b1, sorry - 0.2, "pop");
    d.tom.talk(sorry, 1.4);
    var time = S.cue("kurz Zeit", 0.35);
    S.hide(b1, time - 0.3);
    var b2 = K.bubble(S, L.front, { x: 450, y: 296, w: 330, text: "„Hätten Sie kurz Zeit?“", side: "right", tone: "red", size: 26 });
    S.show(b2, time - 0.2, "pop");
    d.tom.talk(time, 1.2);
    var big = S.cue("großen Sache", 0.6);
    d.guest.mood("angry", big);
    var no = S.cue("Nein", 0.85);
    S.hide(b2, no - 0.4);
    var nein = K.bubble(S, L.front, { x: 720, y: 270, w: 200, text: "Nein, danke.", side: "left", tone: "white", size: 26 });
    S.show(nein, no - 0.3, "pop");
    d.guest.talk(no - 0.2, 0.8);
    d.house.close(no + 0.4, 0.6);
    S.hide(nein, no + 0.6);
    d.tom.mood("sad", no + 0.6);
    var st = K.stamp(S, L.top, "LÄDT ZUM NEIN EIN", { x: 300, y: 120, size: 28, r: -7 });
    S.stamp(st, no + 0.2, null);
  };

  /* ------------------------------ Beispiel -------------------------------- */

  ARTS["dialog-pitch"] = function (S, L, ctx) {
    A.dialog(S, L, ctx, { who: "kundin", vp: "tom", guestWrong: "angry" });
  };
})();
