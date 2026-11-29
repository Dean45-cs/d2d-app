/* Bilder zu Modul 3: Grenzen an der Tuer. */
(function () {
  "use strict";

  var E = window.E;
  var K = window.K;
  var A = window.A;
  var C = K.C;
  var ARTS = window.ARTS;

  /** Mehrfamilienhaus mit Klingelbrett und Glastuer (fuer Schild am Eingang). */
  function apartment(S, layer, x, sign) {
    var g = E.g(layer);
    var wins = "";
    for (var r = 0; r < 4; r++)
      for (var c = 0; c < 4; c++) {
        if (r === 3 && (c === 1 || c === 2)) continue;
        var wx = x - 330 + c * 170;
        var wy = 30 + r * 120;
        wins += '<rect x="' + wx + '" y="' + wy + '" width="110" height="80" rx="8" fill="' + (E.rand(r * 4 + c) > 0.6 ? "#ffe3a3" : "#cfe7f2") + '"/><rect x="' + (wx - 6) + '" y="' + (wy + 78) + '" width="122" height="10" rx="4" fill="#d6c4a6"/>';
      }
    g.innerHTML =
      '<rect x="' + (x - 380) + '" y="-20" width="760" height="580" fill="#e9dcc8"/>' + wins +
      '<rect x="' + (x - 90) + '" y="380" width="180" height="180" rx="8" fill="#d6c4a6"/>' +
      '<rect x="' + (x - 76) + '" y="394" width="152" height="166" rx="6" fill="#9fc7d9"/><path d="M' + x + ' 394V560" stroke="#7aa9bf" stroke-width="6"/>' +
      '<rect x="' + (x + 104) + '" y="410" width="54" height="96" rx="8" fill="#4a5258"/>';
    for (var n = 0; n < 6; n++) E.svg("rect", { x: x + 112, y: 420 + n * 14, width: 38, height: 9, rx: 2, fill: "#d9dde0" }, g);
    if (sign) {
      var sg = E.g(g, { transform: "translate(" + (x - 210) + " 440)" });
      E.svg("rect", { x: -100, y: -52, width: 200, height: 104, rx: 12, fill: "#ffffff", stroke: C.red, "stroke-width": 5 }, sg);
      E.text(sg, -92, -46, 184, 94, E.esc(sign), "font:900 19px/1.2 Inter,sans-serif;color:#b3261e;text-align:center;height:92px;display:flex;align-items:center;justify-content:center;text-transform:uppercase");
    }
    return g;
  }

  /** Halbrunde Anzeige mit Nadel (Druck). */
  function gauge(S, layer, x, y) {
    var g = E.g(layer);
    var a = S.actor(g, { x: x, y: y });
    var R = 170;
    function arc(a0, a1, color) {
      var p0 = [Math.cos(a0) * R, Math.sin(a0) * R];
      var p1 = [Math.cos(a1) * R, Math.sin(a1) * R];
      E.svg("path", { d: "M" + p0[0].toFixed(1) + " " + p0[1].toFixed(1) + "A" + R + " " + R + " 0 0 1 " + p1[0].toFixed(1) + " " + p1[1].toFixed(1), fill: "none", stroke: color, "stroke-width": 44 }, g);
    }
    E.svg("path", { d: "M" + (-R - 40) + " 0A" + (R + 40) + " " + (R + 40) + " 0 0 1 " + (R + 40) + " 0Z", fill: "#ffffff", filter: "url(#soft)" }, g);
    arc(Math.PI, Math.PI * 1.45, C.green);
    arc(Math.PI * 1.45, Math.PI * 1.7, C.amber);
    arc(Math.PI * 1.7, Math.PI * 2, C.red);
    var ng = E.g(g);
    E.svg("path", { d: "M-8 0L0 -150L8 0Z", fill: C.ink }, ng);
    E.svg("circle", { r: 18, fill: C.ink }, g);
    a.needle = S.actor(ng, { r: -70 });
    return a;
  }

  ARTS["grenzen-hero"] = function (S, L) {
    K.backdrop(S, L.bg, "street");
    K.house(S, L.mid, { x: 760, sign: "Keine Vertreter" });
    var lena = K.person(S, L.chars, "lena", { x: -100, y: 606, face: 1 });
    lena.walk(460, S.t(0.2), 1.8);
    lena.look(0.6, S.t(2.1));
    var stop = S.t(2.4);
    var sign = K.label(S, L.top, "Keine Vertreter", { x: 760, y: 170, tone: "red", size: 22 });
    S.show(sign, stop, "pop");
    lena.nod(stop + 0.4);
    lena.mood("happy", stop + 0.6);
    lena.turn(-1, stop + 1, 0.3);
    lena.walk(-120, stop + 1.3, 2);
  };

  /** Einwand einmal aufgreifen - ein klares Nein freundlich beenden. */
  ARTS["grenzen-einwand"] = function (S, L) {
    K.backdrop(S, L.bg, "street");
    var house = K.house(S, L.mid, { x: 780, open: true });
    var guest = K.person(S, house.inside, "weber", { x: 780, y: 560, scale: 0.94, face: -1 });
    var lena = K.person(S, L.chars, "lena", { x: 450, y: 606, face: 1 });
    var t1 = S.cue("keine Zeit", 0.12);
    var b1 = K.bubble(S, L.front, { x: 740, y: 236, w: 330, text: "Ich habe gerade keine Zeit.", side: "left" });
    S.show(b1, t1 - 0.3, "pop");
    guest.talk(t1 - 0.2, 1.2);
    var once = K.label(S, L.top, "1× nachfragen: okay", { x: 250, y: 90, tone: "green", size: 22 });
    S.show(once, S.cue("einmal", 0.3), "pop");
    lena.talk(S.cue("einmal", 0.3), 1.2);
    S.hide(b1, S.cue("Ich will nicht", 0.55) - 0.3);
    var t2 = S.cue("Ich will nicht", 0.55);
    var b2 = K.bubble(S, L.front, { x: 740, y: 236, w: 290, text: "Ich will nicht.", side: "left", tone: "red" });
    S.show(b2, t2 - 0.2, "pop");
    guest.mood("angry", t2);
    guest.talk(t2 - 0.1, 0.9);
    var bye = S.cue("freundlich", 0.85);
    var b3 = K.bubble(S, L.front, { x: 470, y: 236, w: 290, text: "Schönen Tag noch!", side: "right", tone: "green" });
    S.show(b3, bye - 0.4, "pop");
    lena.mood("happy", bye - 0.4);
    lena.arm("R", -150, bye - 0.3, 0.4);
    lena.armR.to("r", -125, bye + 0.1, 0.2, "inOut").to("r", -150, bye + 0.3, 0.2, "inOut");
    S.hide(once, bye - 0.2);
    K.check(S, L.top, 250, 90, bye, 30);
  };

  /** Kein Druck: die Nadel darf nicht in den roten Bereich. */
  ARTS["grenzen-druck"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var gg = gauge(S, L.mid, 480, 420);
    S.show(gg, S.t(0.2), "rise");
    var words = [
      { text: "bedrängen", cue: "bedrängen", f: 0.25 },
      { text: "laut werden", cue: "laut", f: 0.45 },
      { text: "nachbohren", cue: "nachbohren", f: 0.65 },
    ];
    var start = S.cue("Kein Druck", 0.05);
    gg.needle.to("r", 70, start + 0.2, 1.4, "inOut");
    words.forEach(function (w, i) {
      var chip = K.label(S, L.front, w.text, { x: 220 + i * 260, y: 90, tone: "white", size: 22 });
      var at = S.cue(w.cue, w.f);
      S.show(chip, at - 0.2, "pop");
      K.cross(S, L.top, 220 + i * 260 + chip.w / 2, 70, at + 0.2, 18);
    });
    var st = K.stamp(S, L.top, "KEIN DRUCK", { x: 480, y: 250, size: 40 });
    S.stamp(st, S.cue("abgelehnt", 0.82), gg);
    gg.needle.to("r", -60, S.cue("abgelehnt", 0.85) + 0.4, 1, "back");
  };

  /** Erfundene Fristen: Countdown und "Morgen teurer" - durchgestrichen. */
  ARTS["grenzen-fristen"] = function (S, L, ctx) {
    K.backdrop(S, L.bg, ctx.red ? "red" : "plain");
    function banner(y, title, at) {
      var g = E.g(L.mid);
      var a = S.actor(g, { x: 480, y: y, r: -3 });
      E.svg("rect", { x: -300, y: -70, width: 600, height: 140, rx: 26, fill: "#ffffff", filter: "url(#soft)" }, g);
      E.svg("rect", { x: -300, y: -70, width: 140, height: 140, rx: 26, fill: C.red }, g);
      K.icon(E.g(g, { transform: "translate(-230 0)" }), "clockFast", 70, "#ffffff", 2.2);
      a.title = K.txt(g, -130, 14, title, 36, 900, C.ink);
      S.show(a, at, "pop");
      return a;
    }
    var t1 = S.cue("nur heute", 0.2);
    var b1 = banner(180, "Nur heute!", t1 - 0.3);
    var timer = K.txt(b1.node, 140, 14, "", 30, 900, C.red);
    S.count(timer, 59, 41, t1 - 0.2, 2.2, function (v) {
      return "00:" + String(Math.round(v)).padStart(2, "0");
    });
    var t2 = S.cue("Morgen steigen", 0.6);
    var b2 = banner(420, "Morgen teurer!", t2 - 0.3);
    var s1 = K.stamp(S, L.top, "ERFUNDEN", { x: 600, y: 130, size: 34 });
    S.stamp(s1, t1 + 0.8, b1);
    var s2 = K.stamp(S, L.top, "ERFUNDEN", { x: 600, y: 370, size: 34 });
    S.stamp(s2, t2 + 0.9, b2);
  };

  /** "Kommen Sie nicht wieder": in der App sperren - gilt fuers Team. */
  ARTS["grenzen-sperren"] = function (S, L) {
    K.backdrop(S, L.bg, "street");
    var house = K.house(S, L.mid, { x: 300, open: true, number: "9" });
    var guest = K.person(S, house.inside, "angry", { x: 300, y: 560, scale: 0.94, face: 1, mood: "angry" });
    var said = S.cue("Kommen Sie nicht wieder", 0.1);
    var b = K.bubble(S, L.front, { x: 340, y: 236, w: 340, text: "Kommen Sie nicht wieder!", side: "right", tone: "red" });
    S.show(b, said - 0.3, "pop");
    guest.talk(said - 0.2, 1.3);
    var ph = K.phone(S, L.front, { x: 720, y: 360, scale: 0.82, r: 4 });
    var at = S.cue("gesperrt", 0.45);
    S.show(ph.a, at - 0.8, "rise");
    ph.header("Bahnhofstraße 9");
    var row = K.phoneRow(S, ph.screen, 70, { num: "9", title: "Weber", sub: "heute 11:02", chip: "Gesperrt", chipColor: "#ffe1dd", chipText: C.red });
    row.chip.base.o = 0;
    row.chip.to("o", 1, at, 0.2);
    S.pulse(row.chip, at, 0.2);
    S.sound("lock", at, 0.8);
    var lock = K.token(S, L.top, "lock", { x: 890, y: 470, r: 40, color: C.red });
    S.show(lock, at + 0.2, "pop");
    var team = S.cue("Kollege", 0.8);
    var tom = K.token(S, L.top, "person", { x: 890, y: 250, r: 40, label: "Tom" });
    S.show(tom, team - 0.2, "pop");
    K.arrow(S, L.top, 830, 420, 880, 310, team, { bend: -20, width: 4, dur: 0.4 });
    var l2 = K.token(S, L.top, "lock", { x: 920, y: 220, r: 18, color: C.red });
    S.show(l2, team + 0.4, "pop");
  };

  /** Schild "Keine Vertreter": nicht klingeln. */
  ARTS["grenzen-schild"] = function (S, L) {
    K.backdrop(S, L.bg, "street");
    var house = K.house(S, L.mid, { x: 760, sign: "Keine Vertreter" });
    var lena = K.person(S, L.chars, "lena", { x: 300, y: 606, face: 1 });
    lena.walk(house.bell.x - 110, S.t(0.2), 1.4);
    var read = S.cue("Keine Vertreter", 0.2);
    var zoom = K.label(S, L.top, "Keine Vertreter", { x: 760, y: 140, tone: "red", size: 26 });
    S.show(zoom, read, "pop");
    lena.look(0.8, read);
    lena.arm("R", -120, read + 0.4, 0.4);
    var stop = S.cue("klingelst du nicht", 0.8);
    lena.arm("R", -8, stop - 0.2, 0.4, "inOut");
    K.cross(S, L.top, house.bell.x, house.bell.y - 50, stop - 0.3, 24);
    lena.nod(stop);
    lena.turn(-1, stop + 0.4, 0.3);
    lena.walk(120, stop + 0.6, 1.6);
  };

  /** "Bitte keine Werbung" am Briefkasten: der sichere Weg - weitergehen. */
  ARTS["grenzen-werbung"] = function (S, L) {
    K.backdrop(S, L.bg, "street");
    K.house(S, L.mid, { x: 620, mailbox: true, sticker: "Bitte keine Werbung" });
    var lena = K.person(S, L.chars, "lena", { x: 200, y: 606, face: 1 });
    lena.walk(590, S.t(0.2), 1.6);
    var read = S.cue("Bitte keine Werbung", 0.25);
    var zoom = K.label(S, L.top, "Bitte keine Werbung", { x: 790, y: 300, tone: "red", size: 22 });
    S.show(zoom, read, "pop");
    lena.look(0.9, read);
    var safe = S.cue("sichere Weg", 0.75);
    lena.mood("happy", safe - 0.3);
    lena.nod(safe - 0.2);
    K.check(S, L.top, 790, 220, safe, 28);
    lena.turn(-1, safe + 0.3, 0.3);
    lena.walk(60, safe + 0.5, 1.6);
  };

  /** Schild am Mehrfamilienhaus: nicht ins Treppenhaus. */
  ARTS["grenzen-mfh"] = function (S, L) {
    K.backdrop(S, L.bg, "street");
    apartment(S, L.mid, 560, "Zutritt für Vertreter verboten");
    var lena = K.person(S, L.chars, "lena", { x: 120, y: 606, face: 1 });
    lena.walk(380, S.t(0.2), 1.4);
    var read = S.cue("Schild", 0.2);
    lena.look(-0.3, read);
    var stop = S.cue("Treppenhaus", 0.7);
    var door = E.g(L.front);
    var da = S.actor(door, { x: 560, y: 470 });
    E.svg("rect", { x: -76, y: -76, width: 152, height: 166, rx: 6, fill: "none", stroke: C.red, "stroke-width": 8 }, door);
    S.show(da, stop - 0.4, "fade");
    K.cross(S, L.top, 560, 470, stop - 0.2, 40);
    var st = K.stamp(S, L.top, "§ 123 StGB", { x: 720, y: 140, size: 34 });
    S.stamp(st, S.f(0.9), null);
    lena.nod(stop + 0.2);
  };

  /** Gesperrte Tueren bleiben zu - fuer alle. */
  ARTS["grenzen-gesperrt"] = function (S, L) {
    K.backdrop(S, L.bg, "street");
    var row = E.g(L.mid);
    var colors = ["#f6e9d4", "#e5eef7", "#f7e3e0"];
    var doors = ["#2f7152", "#3d6fd6", "#9b4d3c"];
    for (var i = 0; i < 3; i++) {
      var x = 160 + i * 320;
      row.innerHTML +=
        '<rect x="' + (x - 150) + '" y="190" width="300" height="370" fill="' + colors[i] + '"/>' +
        '<path d="M' + (x - 170) + " 200L" + x + " 110L" + (x + 170) + ' 200Z" fill="#c96f4a"/>' +
        '<rect x="' + (x - 48) + '" y="370" width="96" height="190" rx="6" fill="' + doors[i] + '"/>' +
        '<rect x="' + (x - 110) + '" y="240" width="80" height="70" rx="8" fill="#cfe7f2"/><rect x="' + (x + 30) + '" y="240" width="80" height="70" rx="8" fill="#cfe7f2"/>' +
        '<text x="' + x + '" y="356" text-anchor="middle" font-family="Inter" font-weight="800" font-size="20" fill="#13261c">' + (5 + i * 2) + "</text>";
    }
    var lockT = K.token(S, L.front, "lock", { x: 480, y: 440, r: 44, color: C.red });
    var at = S.cue("Gesperrte", 0.1);
    S.show(lockT, at, "pop");
    var tape = E.g(L.front);
    var ta = S.actor(tape, { x: 480, y: 470, r: -18, sx: 0 });
    E.svg("rect", { x: -90, y: -12, width: 180, height: 24, fill: C.red, opacity: 0.85 }, tape);
    ta.to("sx", 1, at + 0.3, 0.4, "out");
    var lena = K.person(S, L.chars, "lena", { x: -80, y: 610, face: 1, scale: 0.85 });
    var tom = K.person(S, L.chars, "tom", { x: -260, y: 616, face: 1, scale: 0.85 });
    lena.walk(780, S.t(0.4), 3.2);
    tom.walk(640, S.t(0.9), 3.2);
    var all = S.cue("für alle", 0.85);
    K.check(S, L.top, 780, 130, all, 30);
    lena.mood("happy", all);
    tom.mood("happy", all);
  };

  /** Minderjaehrig? Kein Vertrag - im Zweifel nach dem Ausweis fragen. */
  ARTS["grenzen-minderjaehrig"] = function (S, L) {
    K.backdrop(S, L.bg, "street");
    var house = K.house(S, L.mid, { x: 780, open: true });
    var teen = K.person(S, house.inside, "teen", { x: 780, y: 560, scale: 0.88, face: -1, mood: "happy" });
    var lena = K.person(S, L.chars, "lena", { x: 460, y: 606, face: 1 });
    var age = K.label(S, L.top, "16", { x: 900, y: 230, tone: "ink", size: 40 });
    S.show(age, S.cue("Minderjährigen", 0.15), "pop");
    var ask = S.cue("Alter", 0.5);
    var b = K.bubble(S, L.front, { x: 480, y: 236, w: 330, text: "Darf ich fragen, wie alt du bist?", side: "right" });
    S.show(b, ask - 0.3, "pop");
    lena.talk(ask - 0.2, 1.4);
    var id = K.token(S, L.top, "badge", { x: 120, y: 120, r: 46 });
    S.show(id, S.cue("Ausweis", 0.8), "pop");
    var paper = K.paper(S, L.front, { x: 190, y: 400, w: 220, h: 280, title: "Vertrag", titleSize: 18, lines: 5, r: -6 });
    S.show(paper, S.t(0.6), "rise");
    var no = S.cue("Keine Verträge", 0.08) + 0.5;
    K.cross(S, L.top, 270, 300, no, 34);
    teen.mood("surprised", ask + 0.6);
  };

  /** Verwirrt, krank, betrunken, ueberfordert: kein Vertrag. */
  ARTS["grenzen-ueberfordert"] = function (S, L, ctx) {
    K.backdrop(S, L.bg, ctx.red ? "red" : "street");
    var house = ctx.red ? null : K.house(S, L.mid, { x: 780, open: true });
    var guest = K.person(S, house ? house.inside : L.chars, "mueller", { x: ctx.red ? 640 : 780, y: ctx.red ? 610 : 560, scale: 0.94, face: -1, mood: "worried" });
    for (var i = 0; i < 3; i++) {
      var q = E.g(L.front);
      var qa = S.actor(q, { x: (ctx.red ? 640 : 780) - 40 + i * 40, y: 200 });
      K.txt(q, 0, 0, "?", 46 - i * 6, 900, C.amber, "middle");
      S.show(qa, S.t(0.5 + i * 0.3), "pop");
      (function (a, k) {
        S.live(a, function (at, st) {
          st.y = 200 - k * 30 + Math.sin(at * 2 + k) * 10;
          st.r = Math.sin(at * 1.5 + k) * 12;
        });
      })(qa, i);
    }
    var tags = [
      { icon: "question", label: "verwirrt", cue: "verwirrt" },
      { icon: "warning", label: "krank", cue: "krank" },
      { icon: "bottle", label: "betrunken", cue: "betrunken" },
      { icon: "clockFast", label: "überfordert", cue: "überfordert" },
    ];
    tags.forEach(function (t, k) {
      var tk = K.token(S, L.mid, t.icon, { x: 110 + (k % 2) * 170, y: 140 + Math.floor(k / 2) * 190, r: 48, label: t.label, color: "#b5651d" });
      S.show(tk, S.cue(t.cue, 0.15 + k * 0.15), "pop");
    });
    var paper = K.paper(S, L.front, { x: 440, y: 420, w: 200, h: 250, title: "Vertrag", titleSize: 16, lines: 4, r: 5 });
    S.show(paper, S.f(0.65), "rise");
    K.cross(S, L.top, 500, 320, S.f(0.8), 34);
    guest.look(-0.8, S.t(0.6), 0.4).look(0.6, S.t(1.6), 0.5).look(-0.3, S.t(2.8), 0.5);
    guest.arm("R", 150, S.f(0.35), 0.5).arm("R", -8, S.f(0.55), 0.5, "inOut");
  };

  /** Sprachbarriere: nicht abschliessen - mit Uebersetzung wiederkommen. */
  ARTS["grenzen-sprache"] = function (S, L) {
    K.backdrop(S, L.bg, "street");
    var house = K.house(S, L.mid, { x: 780, open: true });
    var guest = K.person(S, house.inside, "kundin", { x: 780, y: 560, scale: 0.94, face: -1, mood: "worried" });
    var lena = K.person(S, L.chars, "lena", { x: 450, y: 606, face: 1 });
    var b = K.bubble(S, L.front, { x: 740, y: 236, w: 180, html: '<span style="font-size:44px;font-weight:900">? ? ?</span>', side: "left" });
    S.show(b, S.cue("Deutsch", 0.15), "pop");
    var globe = K.token(S, L.top, "globe", { x: 560, y: 110, r: 44 });
    S.show(globe, S.cue("Deutsch", 0.2) + 0.3, "pop");
    var paper = K.paper(S, L.front, { x: 160, y: 380, w: 200, h: 250, title: "Vertrag", titleSize: 16, lines: 4, r: -5 });
    S.show(paper, S.f(0.3), "rise");
    K.cross(S, L.top, 220, 290, S.cue("schließt du nicht ab", 0.45), 32);
    var later = S.cue("wiederzukommen", 0.75);
    var cal = K.token(S, L.top, "calendar", { x: 140, y: 110, r: 46 });
    S.show(cal, later, "pop");
    var tr = K.token(S, L.top, "people", { x: 260, y: 110, r: 46 });
    S.show(tr, S.cue("übersetzen", 0.9), "pop");
    K.check(S, L.top, 300, 70, S.cue("übersetzen", 0.92) + 0.3, 20);
    lena.mood("happy", later);
    guest.mood("happy", later + 0.6);
  };

  /** Nur der Vertragspartner unterschreibt - der, auf den der Zaehler laeuft. */
  ARTS["grenzen-vertragspartner"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var paper = K.paper(S, L.mid, { x: 330, y: 330, w: 360, h: 470, title: "Auftrag", fields: [{ label: "Vertragspartner", value: "Ahmet Yilmaz" }, { label: "Lieferstelle", value: "Bahnhofstr. 12" }], lines: 3, sign: true, signLabel: "Unterschrift Ahmet Yilmaz" });
    S.show(paper, S.t(0.2), "rise");
    var meter = E.g(L.mid);
    var ma = S.actor(meter, { x: 740, y: 260 });
    E.svg("rect", { x: -110, y: -130, width: 220, height: 260, rx: 24, fill: "#ffffff", filter: "url(#soft)" }, meter);
    E.svg("rect", { x: -80, y: -96, width: 160, height: 56, rx: 10, fill: "#13261c" }, meter);
    K.txt(meter, 0, -58, "03214", 32, 800, "#5ad08a", "middle");
    K.icon(E.g(meter, { transform: "translate(0 20)" }), "bolt", 56, C.amber, 2.4);
    K.txt(meter, 0, 100, "Zähler: A. Yilmaz", 16, 800, C.ink, "middle");
    var who = S.cue("Vertragspartner", 0.3);
    S.show(ma, who - 0.4, "pop");
    K.arrow(S, L.front, 640, 340, 470, 230, who + 0.3, { bend: 60 });
    K.sign(S, paper, S.cue("Strom oder Gas", 0.75), 1.1);
    K.check(S, L.top, 520, 520, S.f(0.95), 30);
  };

  /** Nie fuer andere unterschreiben, nie Daten erfinden (§ 267 StGB). */
  ARTS["grenzen-faelschung"] = function (S, L, ctx) {
    K.backdrop(S, L.bg, ctx.red ? "red" : "plain");
    var paper = K.paper(S, L.mid, { x: 380, y: 330, w: 380, h: 470, title: "Auftrag", fields: [{ label: "Name", value: "Ahmet Yilmaz" }, { label: "Geburtsdatum", value: "" }, { label: "IBAN", value: "" }], sign: true, signLabel: "Unterschrift Kunde" });
    S.show(paper, S.t(0.2), "rise");
    var forge = S.cue("unterschreiben", 0.15);
    K.sign(S, paper, forge, 1);
    var pen = E.g(L.front);
    var pa = S.actor(pen, { x: 260, y: 520, r: 30, o: 0 });
    K.icon(pen, "pen", 90, C.ink, 2);
    pa.to("o", 1, forge - 0.2, 0.2).to("x", 380, forge, 1, "inOut").to("o", 0, forge + 1.1, 0.2);
    var st = K.stamp(S, L.top, "§ 267 StGB", { x: 650, y: 470, size: 34 });
    S.stamp(st, forge + 1.1, paper);
    var invent = S.cue("erfinden", 0.6);
    var fake = paper.rows[1].value;
    S.type(fake, "12.03.1971 ?", invent - 0.2, 0.6);
    K.cross(S, L.top, 600, 220, invent + 0.6, 26);
    var fake2 = paper.rows[2].value;
    S.type(fake2, "DE12 3456 …?", invent + 0.2, 0.6);
    K.cross(S, L.top, 600, 276, invent + 0.9, 26);
  };

  ARTS["dialog-grenzen"] = function (S, L, ctx) {
    A.dialog(S, L, ctx, { who: "teen", guestWrong: "surprised" });
  };
})();
