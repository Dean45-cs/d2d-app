/* Bilder zu Modul 4: Vertrag & Widerruf. */
(function () {
  "use strict";

  var E = window.E;
  var K = window.K;
  var A = window.A;
  var C = K.C;
  var ARTS = window.ARTS;

  /** Karte mit Zeilen (Tarif, Anbieter ...). Rueckgabe: Akteur mit .rows[] (Akteure). */
  function card(S, layer, x, y, w, title, rows, opts) {
    opts = opts || {};
    var g = E.g(layer);
    var a = S.actor(g, { x: x, y: y, r: opts.r || 0 });
    var h = 96 + rows.length * 66;
    E.svg("rect", { x: -w / 2, y: -h / 2, width: w, height: h, rx: 28, fill: "#ffffff", filter: "url(#soft)" }, g);
    E.svg("circle", { cx: -w / 2 + 50, cy: -h / 2 + 48, r: 24, fill: opts.color || C.green }, g);
    K.icon(E.g(g, { transform: "translate(" + (-w / 2 + 50) + " " + (-h / 2 + 48) + ")" }), opts.icon || "bolt", 28, "#ffffff", 2.4);
    K.txt(g, -w / 2 + 90, -h / 2 + 57, title, 26, 900, C.ink);
    a.rows = rows.map(function (r, i) {
      var rg = E.g(g);
      var ra = S.actor(rg, { x: 0, y: -h / 2 + 110 + i * 66 });
      var hl = E.svg("rect", { x: -w / 2 + 18, y: -26, width: w - 36, height: 52, rx: 14, fill: r.muted ? "#f3f5f4" : "#eef8f2" }, rg);
      K.txt(rg, -w / 2 + 36, 8, r.label, 20, 700, r.muted ? "#9aa7a0" : C.inkSoft);
      K.txt(rg, w / 2 - 36, 9, r.value, 22, 900, r.muted ? "#9aa7a0" : C.ink, "end");
      ra.hl = hl;
      return ra;
    });
    return a;
  }

  /** Briefumschlag. */
  function envelope(S, layer, x, y, label) {
    var g = E.g(layer);
    var a = S.actor(g, { x: x, y: y });
    E.svg("rect", { x: -70, y: -46, width: 140, height: 92, rx: 12, fill: "#ffffff", filter: "url(#lift)" }, g);
    E.svg("path", { d: "M-70 -40L0 10L70 -40", fill: "none", stroke: "#c9d3ce", "stroke-width": 4 }, g);
    if (label) K.txt(g, 0, 34, label, 15, 800, C.inkSoft, "middle");
    return a;
  }

  ARTS["vertrag-hero"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var paper = K.paper(S, L.mid, { x: 400, y: 330, w: 360, h: 460, title: "Auftrag", fields: [{ label: "Tarif", value: "Strom Fix 24" }, { label: "Arbeitspreis", value: "32,9 ct/kWh" }], lines: 3, sign: true, r: -3 });
    S.show(paper, S.t(0.2), "rise");
    K.sign(S, paper, S.t(1.6), 1.2);
    var cal = K.dayPage(S, L.front, { x: 740, y: 250, w: 220, h: 230, head: "Widerruf", big: "14", bigSize: 96, sub: "Tage", color: C.green, r: 6 });
    S.show(cal, S.t(2.6), "drop");
  };

  /** Arbeitspreis und Grundpreis nennen - nicht nur den Abschlag. */
  ARTS["vertrag-preise"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var c = card(S, L.mid, 520, 320, 560, "Tarif „Strom Fix 24“", [
      { label: "Arbeitspreis", value: "32,9 ct/kWh" },
      { label: "Grundpreis", value: "12,50 €/Monat" },
      { label: "Abschlag", value: "89 €/Monat", muted: true },
    ]);
    S.show(c, S.t(0.2), "rise");
    var lena = K.person(S, L.chars, "lena", { x: 120, y: 640, scale: 0.8, face: 1, mood: "happy" });
    S.show(lena.root, S.t(0.3), "rise");
    [["Arbeitspreis", 0.15], ["Grundpreis", 0.45]].forEach(function (k, i) {
      var at = S.cue(k[0], k[1]);
      c.rows[i].hl.setAttribute("fill", "#eef8f2");
      S.pulse(c.rows[i], at, 0.06);
      K.check(S, L.top, 830, 320 - 147 + 110 + i * 66, at + 0.1, 20);
    });
    lena.arm("R", -70, S.cue("Arbeitspreis", 0.15) - 0.2, 0.4);
    var ab = S.cue("Abschlag", 0.85);
    var note = K.label(S, L.top, "nicht nur der Abschlag!", { x: 520, y: 560, tone: "red", size: 22 });
    S.show(note, ab, "pop");
  };

  /** Laufzeit, Kuendigungsfrist, Preisgarantie - und was sie nicht umfasst. */
  ARTS["vertrag-garantie"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var tl = E.g(L.mid);
    var ta = S.actor(tl, { x: 110, y: 150 });
    E.svg("rect", { width: 740, height: 34, rx: 17, fill: "#e3ece6" }, tl);
    var fillG = E.g(tl);
    E.svg("rect", { width: 740, height: 34, rx: 17, fill: C.green }, fillG);
    var fill = S.actor(fillG, { sx: 0 });
    K.txt(tl, 0, -18, "Laufzeit: 24 Monate", 22, 900, C.ink);
    var end = E.g(tl);
    var ea = S.actor(end, { x: 680, y: 17, o: 0 });
    E.svg("rect", { x: -2, y: -34, width: 4, height: 68, fill: C.red }, end);
    K.txt(end, 0, 64, "Kündigungsfrist: 1 Monat", 18, 800, C.red, "middle");
    S.show(ta, S.t(0.2), "rise");
    fill.to("sx", 1, S.cue("Laufzeit", 0.05), 1.2, "inOut");
    ea.to("o", 1, S.cue("Kündigungsfrist", 0.2), 0.3);
    var sh = E.g(L.mid);
    var sa = S.actor(sh, { x: 360, y: 430 });
    E.svg("path", { d: "M0 -150L-150 -100V0c0 90 60 140 150 170 90-30 150-80 150-170V-100z", fill: "#e7f5ec", stroke: C.green, "stroke-width": 8 }, sh);
    K.txt(sh, 0, -84, "Preisgarantie", 24, 900, C.greenDeep, "middle");
    var pieces = [["Energiepreis", -40], ["Netzentgelt", 30]];
    pieces.forEach(function (p) {
      var pg = E.g(sh);
      E.svg("rect", { x: -100, y: p[1] - 24, width: 200, height: 48, rx: 14, fill: "#ffffff" }, pg);
      K.txt(pg, 0, p[1] + 7, p[0], 19, 800, C.ink, "middle");
    });
    S.show(sa, S.cue("Preisgarantie", 0.4), "pop");
    var ex = E.g(L.front);
    var xa = S.actor(ex, { x: 720, y: 420 });
    E.svg("rect", { x: -120, y: -34, width: 240, height: 68, rx: 16, fill: "#fff1df", stroke: C.amber, "stroke-width": 3 }, ex);
    K.txt(ex, 0, 8, "Steuern & Abgaben", 21, 900, "#9a5b00", "middle");
    var out = S.cue("Steuern", 0.75);
    S.show(xa, out - 0.2, "right");
    var lbl = K.label(S, L.top, "oft ausgenommen", { x: 720, y: 520, tone: "white", size: 18 });
    S.show(lbl, out + 0.3, "pop");
  };

  /** Bonus: erst nach zwoelf Monaten - die Uhr laeuft, dann geht das Geschenk auf. */
  ARTS["vertrag-bonus"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var cx = 480;
    var cy = 330;
    var dots = [];
    for (var i = 0; i < 12; i++) {
      var ang = (i / 12) * Math.PI * 2 - Math.PI / 2;
      var g = E.g(L.mid);
      S.actor(g, { x: cx + Math.cos(ang) * 220, y: cy + Math.sin(ang) * 220 });
      E.svg("circle", { r: 26, fill: "#e3ece6" }, g);
      var on = E.svg("circle", { r: 26, fill: C.green }, g);
      var oa = S.actor(on, { o: 0 });
      K.txt(g, 0, 7, String(i + 1), 18, 900, C.ink, "middle");
      dots.push(oa);
    }
    var gift = E.g(L.mid);
    var ga = S.actor(gift, { x: cx, y: cy + 20 });
    E.svg("rect", { x: -90, y: -60, width: 180, height: 130, rx: 16, fill: "#e5483d" }, gift);
    E.svg("rect", { x: -14, y: -60, width: 28, height: 130, fill: "#ffd257" }, gift);
    var lid = E.g(gift);
    E.svg("rect", { x: -104, y: -100, width: 208, height: 46, rx: 14, fill: "#f05a4f" }, lid);
    E.svg("rect", { x: -14, y: -100, width: 28, height: 46, fill: "#ffd257" }, lid);
    E.svg("path", { d: "M0 -100c-20-40-62-40-56-10 4 18 56 10 56 10zM0 -100c20-40 62-40 56-10-4 18-56 10-56 10z", fill: "#ffd257" }, lid);
    var la = S.actor(lid, {});
    S.show(ga, S.t(0.3), "pop");
    var from = S.cue("Bonus", 0.1);
    var to = S.cue("zwölf Monaten", 0.7);
    for (var k = 0; k < 12; k++) dots[k].to("o", 1, from + ((to - from) * k) / 12, 0.2);
    var open = to + 0.2;
    la.set({ y: -70, r: -24, x: -40 }, open, 0.5, "back");
    K.sparkle(S, L.front, cx, cy - 60, open + 0.2, 150, C.amber);
    var bonus = K.label(S, L.top, "100 € Bonus", { x: cx, y: cy + 150, tone: "green", size: 28 });
    S.show(bonus, open + 0.3, "pop");
    S.sound("chime", open, 0.6);
  };

  ARTS["vertrag-vergleich"] = function (S, L, ctx) {
    ARTS["ehrlich-verbrauch"](S, L, ctx);
  };

  /** 14 Tage Widerruf - ohne Gruende. */
  ARTS["vertrag-widerruf"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var days = [];
    for (var i = 0; i < 14; i++) {
      var g = E.g(L.mid);
      var a = S.actor(g, { x: 170 + (i % 7) * 104, y: 210 + Math.floor(i / 7) * 120 });
      E.svg("rect", { x: -44, y: -44, width: 88, height: 96, rx: 18, fill: "#ffffff", filter: "url(#lift)" }, g);
      var on = E.svg("rect", { x: -44, y: -44, width: 88, height: 96, rx: 18, fill: C.green }, g);
      var oa = S.actor(on, { o: 0 });
      K.txt(g, 0, 16, String(i + 1), 34, 900, C.ink, "middle");
      S.show(a, S.t(0.2 + i * 0.04), "pop");
      days.push(oa);
    }
    var from = S.cue("14 Tagen", 0.2);
    for (var k = 0; k < 14; k++) days[k].to("o", 0.9, from + k * 0.12, 0.15);
    var big = K.label(S, L.top, "14 Tage Widerrufsrecht", { x: 480, y: 470, tone: "green", size: 30 });
    S.show(big, from + 1.8, "pop");
    var no = K.label(S, L.top, "ohne Angabe von Gründen", { x: 480, y: 550, tone: "white", size: 22 });
    S.show(no, S.cue("Gründen", 0.85), "rise");
  };

  /** Vor der Unterschrift: Belehrung und Formular uebergeben - auf Papier oder per E-Mail. */
  ARTS["vertrag-belehrung"] = function (S, L, ctx) {
    K.backdrop(S, L.bg, ctx.red ? "red" : "street");
    var house = ctx.red ? null : K.house(S, L.mid, { x: 800, open: true });
    var guest = house ? K.person(S, house.inside, "kundin", { x: 800, y: 560, scale: 0.94, face: -1 }) : null;
    var lena = K.person(S, L.chars, "lena", { x: ctx.red ? 260 : 420, y: 606, face: 1, mood: "happy" });
    var p1 = K.paper(S, L.front, { x: 260, y: 230, w: 200, h: 240, title: "Widerrufs-belehrung", titleSize: 15, lines: 6, r: -6, fold: false });
    var p2 = K.paper(S, L.front, { x: 330, y: 260, w: 200, h: 240, title: "Widerrufs-formular", titleSize: 15, lines: 5, r: 5, fold: false });
    var give = S.cue("aushändigen", 0.45);
    S.show(p1, S.cue("belehren", 0.25), "drop");
    S.show(p2, S.cue("Widerrufsformular", 0.4), "drop");
    lena.arm("R", -70, give - 0.3, 0.4);
    if (guest) {
      p1.set({ x: 620, y: 300, r: -2 }, give, 0.8, "inOut");
      p2.set({ x: 680, y: 330, r: 4 }, give + 0.15, 0.8, "inOut");
      guest.arm("L", 50, give + 0.6, 0.4);
      guest.mood("happy", give + 0.8);
    }
    var first = K.label(S, L.top, "vor der Unterschrift", { x: ctx.red ? 600 : 300, y: 80, tone: "green", size: 22 });
    S.show(first, S.cue("Vor der Unterschrift", 0.1), "pop");
    var mail = envelope(S, L.top, ctx.red ? 760 : 160, 470, "per E-Mail");
    var em = S.cue("E-Mail", 0.85);
    S.show(mail, em - 0.3, "pop");
    K.check(S, L.top, ctx.red ? 830 : 230, 420, em + 0.2, 22);
  };

  /** Fehlt die Belehrung: aus 14 Tagen werden ueber 12 Monate. */
  ARTS["vertrag-frist"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var g = E.g(L.mid);
    var a = S.actor(g, { x: 100, y: 300 });
    E.svg("rect", { width: 760, height: 60, rx: 30, fill: "#e3ece6" }, g);
    var shortG = E.g(g);
    E.svg("rect", { width: 760, height: 60, rx: 30, fill: C.green }, shortG);
    var shortA = S.actor(shortG, { sx: 0 });
    var longG = E.g(g);
    E.svg("rect", { width: 760, height: 60, rx: 30, fill: C.red }, longG);
    var longA = S.actor(longG, { sx: 0 });
    S.show(a, S.t(0.2), "rise");
    shortA.to("sx", 0.06, S.t(0.6), 0.6);
    var l1 = K.label(S, L.top, "14 Tage", { x: 140, y: 230, tone: "green", size: 22 });
    S.show(l1, S.t(0.8), "pop");
    var miss = S.cue("Fehlt", 0.05);
    var warn = K.token(S, L.top, "warning", { x: 480, y: 140, r: 48, color: C.red });
    S.show(warn, miss + 0.2, "pop");
    var ext = S.cue("zwölf Monate", 0.6);
    longA.to("sx", 1, ext - 0.3, 1.6, "inOut");
    var l2 = K.label(S, L.top, "12 Monate + 14 Tage", { x: 700, y: 430, tone: "red", size: 26 });
    S.show(l2, ext + 1.1, "pop");
    var counter = K.txt(L.top, 480, 560, "", 44, 900, C.red, "middle");
    S.count(counter, 14, 379, ext - 0.3, 1.6, function (v) {
      return Math.round(v) + " Tage";
    });
  };

  /** Widerrufsrecht kleinreden? Nie. */
  ARTS["vertrag-kleinreden"] = function (S, L) {
    K.backdrop(S, L.bg, "street");
    var house = K.house(S, L.mid, { x: 800, open: true });
    var guest = K.person(S, house.inside, "kundin", { x: 800, y: 560, scale: 0.94, face: -1 });
    var lena = K.person(S, L.chars, "lena", { x: 440, y: 606, face: 1 });
    var say = S.cue("Formsache", 0.35);
    var b = K.bubble(S, L.front, { x: 470, y: 236, w: 330, text: "„Ach, das ist nur Formsache.“", side: "right", tone: "red" });
    S.show(b, say - 0.4, "pop");
    lena.talk(say - 0.3, 1.2);
    guest.mood("worried", say + 0.4);
    var st = K.stamp(S, L.top, "NIE", { x: 560, y: 120, size: 44 });
    S.stamp(st, say + 0.6, b);
    var adv = S.cue("abraten", 0.8);
    var b2 = K.bubble(S, L.front, { x: 470, y: 236, w: 330, text: "„Widerrufen? Lassen Sie das lieber.“", side: "right", tone: "red" });
    S.hide(b, adv - 0.6);
    S.hide(st, adv - 0.6);
    S.show(b2, adv - 0.4, "pop");
    var st2 = K.stamp(S, L.top, "NIE", { x: 560, y: 120, size: 44 });
    S.stamp(st2, adv + 0.4, b2);
  };

  /** Abschrift oder Bestaetigung: Kopie fuer den Kunden, auf Papier oder per E-Mail. */
  ARTS["vertrag-abschrift"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var orig = K.paper(S, L.mid, { x: 330, y: 330, w: 300, h: 400, title: "Auftrag", lines: 7, sign: true, r: -3 });
    S.show(orig, S.t(0.2), "rise");
    orig.sigPath.setAttribute("stroke-dashoffset", "0");
    var copy = K.paper(S, L.mid, { x: 330, y: 330, w: 300, h: 400, title: "Abschrift", lines: 7, sign: true, r: -3 });
    copy.sigPath.setAttribute("stroke-dashoffset", "0");
    copy.base.o = 0;
    var at = S.cue("Abschrift", 0.3);
    copy.to("o", 1, at, 0.2).set({ x: 620, y: 350, r: 5 }, at, 0.9, "back");
    S.sound("paper", at, 0.6);
    var lbl = K.label(S, L.top, "für den Kunden", { x: 620, y: 110, tone: "green", size: 22 });
    S.show(lbl, at + 0.6, "pop");
    var mail = envelope(S, L.top, 820, 520, "per E-Mail");
    var em = S.cue("E-Mail", 0.85);
    S.show(mail, em - 0.3, "pop");
    mail.set({ x: 860, y: 470 }, em + 0.2, 0.6, "inOut");
  };

  /** Textform: ein muendliches "Abgemacht" reicht nicht. */
  ARTS["vertrag-textform"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var b = K.bubble(S, L.mid, { x: 250, y: 300, w: 300, text: "„Abgemacht, per Handschlag!“", side: "right", tone: "red", size: 28 });
    var say = S.cue("mündliche", 0.6);
    S.show(b, S.f(0.2), "pop");
    var st = K.stamp(S, L.top, "REICHT NICHT", { x: 330, y: 190, size: 30 });
    S.stamp(st, say + 0.3, b);
    var paper = K.paper(S, L.mid, { x: 690, y: 330, w: 320, h: 420, title: "Vertrag", lines: 8, sign: true });
    S.show(paper, S.cue("Textform", 0.3), "rise");
    var tf = K.label(S, L.top, "Textform", { x: 690, y: 110, tone: "green", size: 26 });
    S.show(tf, S.cue("Textform", 0.35) + 0.4, "pop");
    K.check(S, L.top, 830, 140, S.cue("Textform", 0.35) + 0.6, 26);
  };

  /** Kuendigung macht der neue Anbieter - auf Laufzeit und Frist achten. */
  ARTS["vertrag-kuendigung"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var oldC = card(S, L.mid, 230, 230, 330, "Alter Anbieter", [{ label: "Laufzeit bis", value: "31.03." }], { color: "#8b9a92" });
    var newC = card(S, L.mid, 730, 230, 330, "Neuer Anbieter", [{ label: "Lieferbeginn", value: "01.04." }]);
    S.show(oldC, S.t(0.2), "pop");
    S.show(newC, S.t(0.4), "pop");
    var env = envelope(S, L.front, 730, 250, "Kündigung");
    var go = S.cue("übernimmt", 0.3);
    S.show(env, go - 0.4, "pop");
    env.set({ x: 230, y: 250 }, go, 1, "inOut");
    S.sound("whoosh", go, 0.6);
    var tl = E.g(L.mid);
    var ta = S.actor(tl, { x: 110, y: 480 });
    E.svg("rect", { width: 740, height: 12, rx: 6, fill: "#dfe8e2" }, tl);
    var m1 = E.g(tl, { transform: "translate(370 6)" });
    E.svg("circle", { r: 16, fill: "#8b9a92" }, m1);
    K.txt(m1, 0, 48, "31.03. Vertragsende", 18, 800, C.inkSoft, "middle");
    var m2 = E.g(tl, { transform: "translate(420 6)" });
    E.svg("circle", { r: 16, fill: C.green }, m2);
    K.txt(m2, 0, -28, "01.04. Lieferbeginn", 18, 800, C.greenDeep, "middle");
    S.show(ta, S.cue("Laufzeit", 0.6), "rise");
    K.check(S, L.top, 530, 420, S.cue("Lieferbeginn", 0.9), 24);
  };

  /** Kein Ausfall: das Licht bleibt an - notfalls liefert der Grundversorger. */
  ARTS["vertrag-versorgung"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var house = E.g(L.mid);
    var ha = S.actor(house, { x: 700, y: 420 });
    E.svg("path", { d: "M-150 -40L0 -170L150 -40V140H-150Z", fill: "#f6e9d4", filter: "url(#soft)" }, house);
    E.svg("path", { d: "M-170 -30L0 -190L170 -30", fill: "none", stroke: "#c96f4a", "stroke-width": 22, "stroke-linejoin": "round", "stroke-linecap": "round" }, house);
    var win = E.svg("rect", { x: -60, y: -20, width: 120, height: 100, rx: 12, fill: "#ffd76a" }, house);
    var glow = E.svg("circle", { cx: 0, cy: 30, r: 90, fill: "#ffe7a8", opacity: 0.6, filter: "url(#glow)" }, house);
    house.insertBefore(glow, win);
    S.show(ha, S.t(0.2), "pop");
    function source(y, label, color, icon) {
      var g = E.g(L.mid);
      var a = S.actor(g, { x: 170, y: y });
      E.svg("rect", { x: -120, y: -40, width: 240, height: 80, rx: 20, fill: "#ffffff", filter: "url(#lift)" }, g);
      E.svg("circle", { cx: -80, cy: 0, r: 22, fill: color }, g);
      K.icon(E.g(g, { transform: "translate(-80 0)" }), icon, 26, "#fff", 2.4);
      K.txt(g, -48, 7, label, 19, 800, C.ink);
      return a;
    }
    var oldS = source(170, "Alter Anbieter", "#8b9a92", "bolt");
    var newS = source(320, "Neuer Anbieter", C.green, "bolt");
    var base = source(470, "Grundversorger", "#e08a2b", "shield");
    S.show(oldS, S.t(0.3), "pop");
    S.show(newS, S.t(0.5), "pop");
    function line(y, color, at) {
      var p = E.svg("path", { d: "M290 " + y + "C420 " + y + " 450 420 560 420", fill: "none", stroke: color, "stroke-width": 8, "stroke-linecap": "round" }, L.mid);
      return S.drawPath(p, at, 0.6, "inOut");
    }
    var l1 = line(170, "#8b9a92", S.t(0.6));
    var sw = S.cue("Wechsel", 0.3);
    l1.to("o", 0, sw, 0.3);
    line(320, C.green, sw + 0.2);
    var oops = S.cue("Klappt etwas nicht", 0.6);
    S.show(base, oops - 0.2, "pop");
    line(470, "#e08a2b", oops);
    var keep = K.label(S, L.top, "Licht bleibt an", { x: 700, y: 120, tone: "green", size: 24 });
    S.show(keep, oops + 0.6, "pop");
    K.check(S, L.top, 840, 120, oops + 0.8, 24);
  };

  ARTS["vertrag-bargeld"] = function (S, L, ctx) {
    A.nogo(S, L, ctx, [
      { icon: "cash", label: "Bargeld", cue: "Bargeld" },
      { icon: "card", label: "Bankkarte", cue: "Bankkarten" },
      { icon: "keypad", label: "PIN & TAN", cue: "PINs" },
    ]);
  };

  ARTS["dialog-vertrag"] = function (S, L, ctx) {
    A.dialog(S, L, ctx, { who: "kundin", guestWrong: "worried" });
  };
})();
