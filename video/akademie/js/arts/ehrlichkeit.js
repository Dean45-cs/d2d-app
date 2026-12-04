/* Bilder zu Modul 2: Ehrlich verkaufen. */
(function () {
  "use strict";

  var E = window.E;
  var K = window.K;
  var A = window.A;
  var C = K.C;
  var ARTS = window.ARTS;

  /** Titel: Lena sagt, wer sie ist - Ausweis und Haken. */
  ARTS["ehrlich-hero"] = function (S, L) {
    K.backdrop(S, L.bg, "street");
    K.house(S, L.mid, { x: 780, open: true });
    var lena = K.person(S, L.chars, "lena", { x: 330, y: 606, face: 1, mood: "happy" });
    S.show(lena.root, S.t(0.1), "fade");
    var b = K.bubble(S, L.front, { x: 330, y: 236, w: 300, text: "Ich bin von CarlssonSales.", side: "right", tone: "green" });
    S.show(b, S.t(1.2), "pop");
    lena.talk(S.t(1.2), 1.6);
    var card = K.idCard(S, L.front, { x: 790, y: 130, scale: 0.46, r: 6 });
    S.show(card, S.t(2.4), "pop");
    K.check(S, L.top, 890, 70, S.t(3), 26);
  };

  /** Nie als Stadtwerke & Co. auftreten - nur der echte Ausweis zaehlt. */
  ARTS["ehrlich-identitaet"] = function (S, L, ctx) {
    K.backdrop(S, L.bg, ctx.red ? "red" : "plain");
    var roles = [
      { icon: "house", label: "Stadtwerke", cue: "Stadtwerke" },
      { icon: "bolt", label: "Grundversorger", cue: "Grundversorger" },
      { icon: "plug", label: "Netzbetreiber", cue: "Netzbetreiber" },
      { icon: "eye", label: "Zählerableser", cue: "Zählerableser" },
      { icon: "people", label: "Verbraucher\u00adzentrale", cue: "Verbraucherzentrale" },
      { icon: "shield", label: "Behörde", cue: "Behörde" },
    ];
    roles.forEach(function (r, i) {
      var tk = K.token(S, L.mid, r.icon, { x: 470 + (i % 3) * 170, y: 110 + Math.floor(i / 3) * 190, r: 52, label: r.label });
      S.show(tk, S.t(0.3 + i * 0.1), "pop");
      K.forbid(S, L.front, tk, S.cue(r.cue, 0.1 + i * 0.1));
    });
    var lena = K.person(S, L.chars, "lena", { x: 170, y: 640, scale: 0.85, face: 1 });
    S.show(lena.root, S.t(0.2), "rise");
    var hint = S.cue("Zählers", 0.6);
    var b = K.bubble(S, L.front, { x: 220, y: 380, w: 220, text: "„Ich komme wegen Ihres Zählers …“", side: "right", tone: "red", size: 21 });
    S.show(b, hint - 0.4, "pop");
    K.cross(S, L.top, 166, 258, hint + 0.4, 24);
    var card = K.idCard(S, L.front, { x: 760, y: 530, scale: 0.5, r: -4 });
    var real = S.f(0.9);
    S.show(card, real, "pop");
    K.check(S, L.top, 860, 478, real + 0.4, 26);
  };

  /** Wer du bist und von wem der Tarif ist: Lena - CarlssonSales - Anbieter. */
  ARTS["ehrlich-partner"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var lena = K.person(S, L.chars, "lena", { x: 140, y: 600, scale: 0.8, face: 1, mood: "happy" });
    S.show(lena.root, S.t(0.1), "rise");
    function node(x, y, icon, title, sub, color, at) {
      var g = E.g(L.mid);
      var a = S.actor(g, { x: x, y: y });
      E.svg("rect", { x: -130, y: -90, width: 260, height: 180, rx: 28, fill: "#ffffff", filter: "url(#soft)" }, g);
      E.svg("circle", { cx: 0, cy: -34, r: 32, fill: color }, g);
      K.icon(E.g(g, { transform: "translate(0 -34)" }), icon, 34, "#ffffff", 2.4);
      K.txt(g, 0, 26, title, 24, 800, C.ink, "middle");
      K.txt(g, 0, 54, sub, 16, 700, C.inkSoft, "middle");
      S.show(a, at, "pop");
      return a;
    }
    var t1 = S.cue("CarlssonSales", 0.3);
    var t2 = S.cue("Anbieter", 0.75);
    node(400, 220, "badge", "CarlssonSales", "Vertriebspartner", C.green, t1);
    K.arrow(S, L.front, 400, 320, 690, 330, t2 - 0.5, { bend: 70 });
    var lbl = K.label(S, L.top, "am Tisch, vor der Unterschrift", { x: 545, y: 430, tone: "white", size: 18 });
    S.show(lbl, t2 - 0.2, "rise");
    node(730, 220, "bolt", "Anbieter", "nennst du am Tisch", "#e08a2b", t2);
    K.check(S, L.top, 860, 120, t2 + 0.6, 30);
    var door = S.cue("an der Tür", 0.9);
    var no = K.label(S, L.top, "An der Tür: keine Anbieternamen", { x: 560, y: 540, tone: "red", size: 20 });
    S.show(no, door - 0.2, "rise");
  };

  /** Erfundene Pflichten: Stempel "FALSCH". */
  ARTS["ehrlich-pflicht"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var claims = [
      { text: "„Der Wechsel ist Pflicht!“", cue: "Pflicht", y: 130 },
      { text: "„Ihr Vertrag läuft automatisch aus!“", cue: "automatisch", y: 300 },
      { text: "„Ohne Unterschrift kein Strom mehr!“", cue: "unterschreiben", y: 470 },
    ];
    claims.forEach(function (c, i) {
      var b = K.bubble(S, L.mid, { x: 140 + i * 30, y: c.y + 70, w: 520, text: c.text, side: "right", tone: "red", size: 28 });
      var at = S.cue(c.cue, 0.15 + i * 0.3);
      S.show(b, at - 0.5, "pop");
      var st = K.stamp(S, L.front, "FALSCH", { x: 560 + i * 30, y: c.y + 20, size: 34, r: -12 });
      S.stamp(st, at + 0.3, b);
    });
    var bulb = K.token(S, L.mid, "bulb", { x: 830, y: 320, r: 70, color: "#d9a21b" });
    S.show(bulb, S.f(0.9), "pop");
    K.check(S, L.top, 880, 260, S.f(0.95), 26);
  };

  /** Echter Verbrauch: von der Abrechnung in den Tarifvergleich. */
  ARTS["ehrlich-verbrauch"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var bill = K.paper(S, L.mid, { x: 250, y: 330, w: 300, h: 380, title: "Jahresabrechnung", titleSize: 20, fields: [{ label: "Zeitraum", value: "01.01. – 31.12." }, { label: "Verbrauch", value: "3.214 kWh" }, { label: "Kosten", value: "1.180 €", muted: true }], lines: 2, r: -4 });
    S.show(bill, S.t(0.2), "rise");
    var hl = E.g(bill.inner);
    E.svg("rect", { x: 20, y: 136, width: 260, height: 46, rx: 10, fill: "#ffe066", opacity: 0.55 }, hl);
    var ha = S.actor(hl, { sx: 0 });
    var mark = S.cue("Jahresverbrauch", 0.25);
    ha.to("sx", 1, mark, 0.5, "out");
    S.sound("marker", mark, 0.6);
    var ph = K.phone(S, L.mid, { x: 700, y: 330, scale: 0.92, r: 3 });
    S.show(ph.a, S.cue("Tarifvergleich", 0.6) - 0.6, "rise");
    ph.header("Tarifvergleich", "Verbrauch eintragen");
    var field = E.g(ph.screen, { transform: "translate(20 84)" });
    E.svg("rect", { width: 230, height: 52, rx: 14, fill: "#ffffff", stroke: C.green, "stroke-width": 2 }, field);
    var typed = K.txt(field, 16, 34, "", 22, 800, C.ink);
    var tt = S.cue("Tarifvergleich", 0.7);
    S.type(typed, "3.214 kWh", tt, 0.8);
    K.arrow(S, L.front, 390, 300, 560, 250, tt - 0.4, { bend: -50 });
    var bars = K.bars(S, ph.screen, { x: 40, y: 380, width: 70, gap: 50, height: 170, items: [{ label: "Jetzt", parts: [{ value: 0.9, color: "#c9d3ce" }] }, { label: "Neu", parts: [{ value: 0.72, color: C.green }] }] });
    bars.bars.forEach(function (b, i) {
      b.to("sy", 1, tt + 0.9 + i * 0.2, 0.6, "back");
    });
  };

  /** Ersparnis nur, wenn sie sicher ist - Bonus und Garantie mit Bedingungen. */
  ARTS["ehrlich-bonus"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var bars = K.bars(S, L.mid, {
      x: 150,
      y: 540,
      width: 140,
      gap: 90,
      height: 360,
      items: [
        { label: "1. Jahr", parts: [{ value: 0.3, color: C.green, label: "40 €" }, { value: 0.7, color: C.amber, label: "100 € Bonus" }], value: "140 €" },
        { label: "2. Jahr", parts: [{ value: 0.3, color: C.green, label: "40 €" }], value: "40 €" },
      ],
    });
    bars.bars.forEach(function (b, i) {
      b.to("sy", 1, S.t(0.4 + i * 0.3), 0.7, "back");
      if (b.valueA) b.valueA.to("o", 1, S.t(1 + i * 0.3), 0.3);
    });
    var b1 = K.bubble(S, L.front, { x: 560, y: 220, w: 330, text: "„Sie sparen jedes Jahr 140 €!“", side: "right", tone: "red" });
    var at = S.cue("nicht sicher", 0.3);
    S.show(b1, at - 0.5, "pop");
    var st = K.stamp(S, L.top, "FALSCH", { x: 720, y: 120, size: 32 });
    S.stamp(st, at + 0.3, b1);
    var note = E.g(L.front);
    var na = S.actor(note, { x: 720, y: 430, r: 3 });
    E.svg("rect", { x: -170, y: -110, width: 340, height: 220, rx: 14, fill: "#fff7c2", filter: "url(#soft)" }, note);
    K.txt(note, -146, -66, "Bedingungen", 24, 900, C.ink);
    K.txt(note, -146, -24, "Bonus: einmalig, nach 12 Monaten", 17, 700, C.ink);
    K.txt(note, -146, 8, "Preisgarantie: ohne Steuern", 17, 700, C.ink);
    K.txt(note, -146, 40, "und Abgaben", 17, 700, C.ink);
    var cond = S.cue("Bedingungen", 0.8);
    S.show(na, cond - 0.3, "drop");
    K.check(S, L.top, 870, 330, cond + 0.4, 28);
  };

  /** Ueber andere Anbieter: keine Geruechte - ehrliche Zahlen. */
  ARTS["ehrlich-konkurrenz"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var lena = K.person(S, L.chars, "lena", { x: 170, y: 620, scale: 0.9, face: 1 });
    S.show(lena.root, S.t(0.1), "rise");
    var bad = K.bubble(S, L.front, { x: 230, y: 230, w: 400, text: "„Die anderen sind doch alle Abzocker!“", side: "right", tone: "red" });
    var at = S.cue("Unwahres", 0.25);
    S.show(bad, at - 0.4, "pop");
    lena.talk(at - 0.4, 1.2);
    lena.mood("angry", at - 0.4);
    var st = K.stamp(S, L.top, "UNFAIR", { x: 520, y: 120, size: 34 });
    S.stamp(st, S.cue("Abwertendes", 0.45), bad);
    S.hide(bad, S.f(0.65));
    S.hide(st, S.f(0.65));
    lena.mood("happy", S.f(0.62));
    var card = E.g(L.mid);
    var ca = S.actor(card, { x: 620, y: 360 });
    E.svg("rect", { x: -220, y: -130, width: 440, height: 260, rx: 26, fill: "#ffffff", filter: "url(#soft)" }, card);
    K.txt(card, -190, -80, "Ehrlicher Vergleich", 24, 900, C.ink);
    K.txt(card, -190, -30, "Ihr Tarif", 20, 700, C.inkSoft);
    K.txt(card, 190, -30, "1.180 € / Jahr", 22, 800, C.ink, "end");
    K.txt(card, -190, 16, "Neuer Tarif", 20, 700, C.inkSoft);
    K.txt(card, 190, 16, "1.050 € / Jahr", 22, 800, C.greenDeep, "end");
    E.svg("path", { d: "M-190 44H190", stroke: "#e3e9e5", "stroke-width": 2 }, card);
    K.txt(card, -190, 86, "Ersparnis", 20, 800, C.ink);
    K.txt(card, 190, 86, "130 €", 26, 900, C.greenDeep, "end");
    S.show(ca, S.f(0.7), "rise");
    K.check(S, L.top, 820, 230, S.f(0.85), 28);
  };

  ARTS["ehrlich-geschenke"] = function (S, L, ctx) {
    A.nogo(S, L, ctx, [
      { icon: "gift", label: "Geschenke", cue: "Geschenke" },
      { icon: "ticket", label: "Gutscheine", cue: "Gutscheine" },
      { icon: "euro", label: "Prämien", cue: "Prämien" },
    ]);
  };

  /** Nicht gewusst? "Das klaere ich" - und spaeter wirklich anrufen. */
  ARTS["ehrlich-klaeren"] = function (S, L) {
    K.backdrop(S, L.bg, "street");
    var house = K.house(S, L.mid, { x: 780, open: true });
    var guest = K.person(S, house.inside, "weber", { x: 780, y: 560, scale: 0.94, face: -1 });
    var lena = K.person(S, L.chars, "lena", { x: 450, y: 606, face: 1 });
    var q = K.bubble(S, L.front, { x: 740, y: 236, w: 250, text: "Und Klausel 7?", side: "left" });
    S.show(q, S.t(0.4), "pop");
    guest.talk(S.t(0.4), 1);
    var say = S.cue("kläre", 0.3);
    var b = K.bubble(S, L.front, { x: 470, y: 236, w: 330, text: "„Das kläre ich und melde mich.“", side: "right", tone: "green" });
    S.show(b, say - 0.2, "pop");
    lena.talk(say - 0.2, 1.6);
    lena.mood("happy", say);
    guest.mood("happy", say + 1.2);
    S.hide(q, say);
    var later = S.cue("tu es", 0.8);
    var clock = K.token(S, L.top, "clockFast", { x: 130, y: 110, r: 50 });
    S.show(clock, later - 0.8, "pop");
    var lbl = K.label(S, L.top, "Später: Rückruf", { x: 290, y: 110, tone: "white", size: 20 });
    S.show(lbl, later - 0.6, "pop");
    var ph = K.token(S, L.top, "phone", { x: 130, y: 240, r: 44 });
    S.show(ph, later - 0.3, "pop");
    S.shake(ph, later, 0.8, 6);
    S.sound("ring", later, 0.6);
    K.check(S, L.top, 180, 200, later + 0.6, 22);
  };

  /** Nachteile offen nennen: die Waage bleibt im Gleichgewicht. */
  ARTS["ehrlich-nachteile"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var g = E.g(L.mid);
    var ga = S.actor(g, { x: 480, y: 360 });
    E.svg("path", { d: "M-14 0L14 0L40 200H-40Z", fill: "#5c6a63" }, g);
    E.svg("rect", { x: -90, y: 196, width: 180, height: 18, rx: 9, fill: "#4a5d52" }, g);
    var beamG = E.g(g);
    var beam = S.actor(beamG, { r: 0 });
    E.svg("rect", { x: -300, y: -10, width: 600, height: 20, rx: 10, fill: C.ink }, beamG);
    E.svg("circle", { r: 18, fill: C.amber }, beamG);
    function pan(x, title, color) {
      var pg = E.g(beamG, { transform: "translate(" + x + " 0)" });
      E.svg("path", { d: "M0 0L-70 110M0 0L70 110", stroke: "#8a9a91", "stroke-width": 4 }, pg);
      var hang = E.g(pg, { transform: "translate(0 110)" });
      E.svg("path", { d: "M-110 0h220l-24 40h-172z", fill: color }, hang);
      K.txt(hang, 0, 74, title, 22, 900, C.ink, "middle");
      return hang;
    }
    var left = pan(-260, "Vorteile", C.green);
    var right = pan(260, "Nachteile", "#e08a2b");
    S.show(ga, S.t(0.2), "rise");
    var items = [
      { side: left, x: -260, text: "130 € sparen", cue: "Vorteile", f: 0.15 },
      { side: right, x: 260, text: "24 Monate Laufzeit", cue: "Laufzeit", f: 0.55 },
      { side: right, x: 260, text: "Bonus nach 1 Jahr", cue: "Bonus", f: 0.8 },
    ];
    var tilt = 0;
    items.forEach(function (it, i) {
      var chip = K.label(S, L.front, it.text, { x: 480 + it.x, y: 300 - (i === 2 ? 60 : 0), tone: it.side === left ? "green" : "white", size: 20 });
      var at = S.cue(it.cue, it.f);
      S.show(chip, at, "drop");
      tilt += it.side === left ? -7 : 7;
      beam.to("r", tilt * 0.6, at + 0.2, 0.6, "back");
    });
    beam.to("r", 0, S.f(0.95), 0.8, "inOut");
    K.check(S, L.top, 480, 120, S.f(0.97), 32);
  };

  /** Getarnte Unterschrift: der Aufkleber faellt, darunter steht "Auftrag". */
  ARTS["ehrlich-unterschrift"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var paper = K.paper(S, L.mid, { x: 400, y: 330, w: 380, h: 470, title: "Auftrag", lines: 6, sign: true });
    S.show(paper, S.t(0.2), "rise");
    var labels = [
      { text: "Besuchsbestätigung", cue: "Besuchsbestätigung", f: 0.15 },
      { text: "Infoanforderung", cue: "Infoanforderung", f: 0.3 },
      { text: "Umfrage", cue: "Umfrage", f: 0.42 },
    ];
    labels.forEach(function (l, i) {
      var g = E.g(L.front);
      var a = S.actor(g, { x: 400, y: 160, r: -3 + i * 2 });
      E.svg("rect", { x: -170, y: -34, width: 340, height: 68, rx: 10, fill: "#ffe8a3", filter: "url(#lift)" }, g);
      K.txt(g, 0, 10, l.text, 26, 900, "#7a5a00", "middle");
      var at = S.cue(l.cue, l.f);
      var fall = i === 2 ? S.cue("ist ein Auftrag", 0.6) : at + 1.2;
      S.show(a, at, "drop");
      var x = K.cross(S, L.top, 590, 160, at + 0.3, 24);
      S.hide(x, fall - 0.1, 0.2);
      a.set({ y: 760, r: 40 + i * 10 }, fall, 0.7, "in");
    });
    var reveal = S.cue("ist ein Auftrag", 0.62);
    S.pulse(paper, reveal + 0.5, 0.05);
    K.check(S, L.top, 640, 110, reveal + 0.6, 30);
    K.sign(S, paper, S.cue("genannt", 0.85), 1);
  };

  ARTS["dialog-ehrlichkeit"] = function (S, L, ctx) {
    A.dialog(S, L, ctx, { who: "kundin", guestWrong: "worried" });
  };
})();
