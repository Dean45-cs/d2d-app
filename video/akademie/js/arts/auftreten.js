/* Bilder zu Modul 1: Auftreten & erster Eindruck. */
(function () {
  "use strict";

  var E = window.E;
  var K = window.K;
  var A = window.A;
  var C = K.C;
  var ARTS = window.ARTS;

  /** Titel: Lena kommt die Strasse entlang, richtet den Ausweis, winkt. */
  ARTS["auftreten-hero"] = function (S, L) {
    K.backdrop(S, L.bg, "street");
    K.house(S, L.mid, { x: 720, number: "12" });
    var lena = K.person(S, L.chars, "lena", { x: -120, y: 606, face: 1 });
    lena.walk(420, S.t(0.2), 2.2);
    lena.look(1, S.t(0.2));
    lena.look(-0.2, S.t(2.5));
    lena.mood("happy", S.t(2.4));
    lena.arm("L", -40, S.t(2.6), 0.5);
    lena.arm("L", 8, S.t(3.4), 0.5, "inOut");
    lena.arm("R", -150, S.t(3.8), 0.5);
    lena.armR.to("r", -125, S.t(4.3), 0.25, "inOut").to("r", -150, S.t(4.55), 0.25, "inOut").to("r", -125, S.t(4.8), 0.25, "inOut").to("r", -8, S.t(5.2), 0.5, "inOut");
    var hi = K.bubble(S, L.front, { x: 470, y: 230, w: 190, text: "Hallo!", side: "right", size: 30 });
    S.show(hi, S.t(3.9), "pop");
    S.hide(hi, S.t(5.8));
  };

  /** Ausweis: Lena zeigt ihn - er fliegt gross ins Bild. */
  ARTS["auftreten-badge"] = function (S, L) {
    K.backdrop(S, L.bg, "street");
    K.house(S, L.mid, { x: 760 });
    var lena = K.person(S, L.chars, "lena", { x: 330, y: 606, face: 1 });
    S.show(lena.root, S.t(0.1), "fade");
    var at = S.cue("Firmenausweis", 0.15);
    lena.arm("R", -100, at - 0.1, 0.45);
    lena.mood("happy", at);
    var card = K.idCard(S, L.front, { x: 410, y: 420, scale: 0.12, r: -10 });
    card.base.o = 0;
    card.to("o", 1, at + 0.1, 0.15, "linear").set({ x: 590, y: 250, s: 0.92, r: -3 }, at + 0.1, 0.8, "back");
    S.sound("whoosh", at + 0.1, 0.6);
    var show = S.cue("zeig", 0.5);
    S.pulse(card, show, 0.06);
    K.sparkle(S, L.front, 590, 250, show + 0.1, 210, C.amber);
    K.check(S, L.top, 760, 160, S.cue("fragen", 0.85), 40);
  };

  /** Vorstellen: Name, Firma, Anliegen - Zeile fuer Zeile in der Blase. */
  ARTS["auftreten-vorstellen"] = function (S, L) {
    K.backdrop(S, L.bg, "street");
    var house = K.house(S, L.mid, { x: 760, open: true });
    var guest = K.person(S, house.inside, "weber", { x: 760, y: 560, scale: 0.94, face: -1 });
    var lena = K.person(S, L.chars, "lena", { x: 380, y: 606, face: 1 });
    lena.mood("happy", S.t(0));
    lena.talk(S.speechStart, S.speechEnd - S.speechStart - 0.3);
    var box = E.g(L.front);
    var ba = S.actor(box, { x: 150, y: 22 });
    E.svg("rect", { width: 440, height: 240, rx: 30, fill: "#ffffff", filter: "url(#soft)" }, box);
    E.svg("path", { d: "M200 238L236 272L262 238Z", fill: "#ffffff" }, box);
    S.show(ba, S.t(0.3), "pop");
    var rows = [
      { icon: "person", text: "Lena", cue: "Vornamen", f: 0.2 },
      { icon: "badge", text: "CarlssonSales", cue: "CarlssonSales", f: 0.4 },
      { icon: "bolt", text: "„wegen Strom“", cue: "wegen Strom", f: 0.65 },
    ];
    rows.forEach(function (row, i) {
      var g = E.g(box);
      var ra = S.actor(g, { x: 30, y: 40 + i * 70 });
      E.svg("circle", { cx: 26, cy: 22, r: 26, fill: "#e7f5ec" }, g);
      K.icon(E.g(g, { transform: "translate(26 22)" }), row.icon, 30, C.greenDeep, 2.2);
      if (row.extra) {
        E.svg("circle", { cx: 80, cy: 22, r: 26, fill: "#fff1df" }, g);
        K.icon(E.g(g, { transform: "translate(80 22)" }), row.extra, 30, "#d9822b", 2.2);
      }
      K.txt(g, row.extra ? 122 : 68, 32, row.text, 30, 800, C.ink);
      S.show(ra, S.cue(row.cue, row.f), "left");
    });
    guest.mood("happy", S.cue("wegen Strom", 0.7));
    guest.nod(S.cue("wegen Strom", 0.7) + 0.3);
    // Den vollen Namen zeigt der Ausweis.
    var id = S.cue("Ausweis", 0.88);
    var card = K.idCard(S, L.front, { x: 812, y: 118, scale: 0.5, r: 6 });
    S.show(card, id - 0.2, "pop");
    lena.arm("R", -100, id - 0.3, 0.4).arm("R", -8, id + 1, 0.4, "inOut");
  };

  /** Auftreten: Sonnenbrille ab, Kopfhoerer raus, Handy weg - Liste hakt sich ab. */
  ARTS["auftreten-outfit"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var lena = K.person(S, L.chars, "lena", { x: 290, y: 640, scale: 1.3, face: 1, sunglasses: true, headphones: true });
    var hand = E.g(lena.armR.hand);
    E.draw(hand, '<rect x="-14" y="-6" width="28" height="48" rx="6" fill="#12181d"/><rect x="-10" y="-2" width="20" height="38" rx="4" fill="#5ad08a"/>');
    var phone = S.actor(hand);
    lena.armR.base.r = -42;
    var items = [
      { text: "Ordentliche Kleidung", cue: "Ordentliche", f: 0.05 },
      { text: "Sonnenbrille ab", cue: "Sonnenbrille", f: 0.4 },
      { text: "Kopfhörer raus", cue: "Kopfhörer", f: 0.6 },
      { text: "Handy in die Tasche", cue: "Handy", f: 0.8 },
    ];
    var times = items.map(function (it) {
      return S.cue(it.cue, it.f);
    });
    items.forEach(function (it, i) {
      var g = E.g(L.front);
      var a = S.actor(g, { x: 560, y: 150 + i * 100 });
      E.svg("rect", { x: 0, y: -36, width: 360, height: 72, rx: 22, fill: "#ffffff", filter: "url(#lift)" }, g);
      K.txt(g, 78, 9, it.text, 24, 800, C.ink);
      S.show(a, S.t(0.3 + i * 0.12), "right");
      K.check(S, L.top, 596, 150 + i * 100, times[i], 24);
    });
    K.sparkle(S, L.top, 300, 380, times[0] + 0.1, 120, C.green);
    lena.sunglasses.set({ y: -70, r: -25, o: 0 }, times[1], 0.6, "inOut");
    lena.headphones.set({ y: -90, o: 0 }, times[2], 0.6, "inOut");
    lena.arm("R", -8, times[3], 0.5, "inOut");
    phone.set({ o: 0, y: 30 }, times[3] + 0.1, 0.4);
    lena.mood("happy", times[3] + 0.4);
    S.sound("swoosh", times[1], 0.5);
    S.sound("swoosh", times[2], 0.5);
  };

  ARTS["auftreten-nogo-food"] = function (S, L, ctx) {
    A.nogo(S, L, ctx, [
      { icon: "cigarette", label: "Rauchen", cue: "rauchen" },
      { icon: "burger", label: "Essen", cue: "essen" },
      { icon: "gum", label: "Kaugummi", cue: "Kaugummi" },
    ]);
  };

  ARTS["auftreten-nogo-alcohol"] = function (S, L, ctx) {
    A.nogo(S, L, ctx, [
      { icon: "bottle", label: "Alkohol", cue: "Alkohol" },
      { icon: "pill", label: "Drogen", cue: "Drogen" },
    ], {
      y: 240,
      extra: function (S2, L2) {
        var z = K.label(S2, L2.top, "0,0 ‰", { x: 610, y: 470, tone: "red", size: 44 });
        S2.show(z, S2.cue("null Toleranz", 0.8), "pop");
      },
    });
  };

  /** Klingeln, dann einen Schritt zurueck: eine Armlaenge Abstand. */
  ARTS["auftreten-abstand"] = function (S, L) {
    K.backdrop(S, L.bg, "street");
    var house = K.house(S, L.mid, { x: 780 });
    var lena = K.person(S, L.chars, "lena", { x: 420, y: 606, face: 1 });
    var bellX = house.bell.x;
    lena.walk(bellX - 76, S.t(0.1), 1.1);
    var ring = Math.max(S.t(1.3), S.cue("Klingeln", 0.1));
    lena.arm("R", -168, ring - 0.35, 0.35);
    house.ring(ring);
    lena.arm("R", -8, ring + 0.5, 0.35, "inOut");
    var back = Math.max(ring + 0.8, S.cue("zurücktreten", 0.4));
    lena.root.to("x", bellX - 250, back, 0.7, "inOut");
    var x1 = bellX - 250 + 74;
    var x2 = 780 - 64;
    var line = E.g(L.front);
    var la = S.actor(line, { x: 0, y: 0, o: 0 });
    E.draw(line, '<path d="M' + x1 + ' 470H' + x2 + '" stroke="#13261c" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round"/><path d="M' + x1 + ' 454v32M' + x2 + ' 454v32" stroke="#13261c" stroke-width="4" stroke-linecap="round"/>');
    var arm = S.cue("Armlänge", 0.75);
    la.to("o", 1, arm, 0.4);
    var lbl = K.label(S, L.top, "1 Armlänge", { x: (x1 + x2) / 2, y: 430, tone: "ink", size: 22 });
    S.show(lbl, arm + 0.1, "pop");
    house.open(arm + 0.5);
    lena.mood("happy", arm + 0.2);
  };

  /** Hinein nur auf Einladung - und wenn es sich sicher anfuehlt. */
  ARTS["auftreten-einladung"] = function (S, L) {
    K.backdrop(S, L.bg, "street");
    var house = K.house(S, L.mid, { x: 720, open: true });
    var guest = K.person(S, house.inside, "mueller", { x: 720, y: 560, scale: 0.94, face: -1, mood: "happy" });
    var lena = K.person(S, L.chars, "lena", { x: 450, y: 606, face: 1 });
    var inv = S.cue("hereingebeten", 0.35);
    var b = K.bubble(S, L.front, { x: 690, y: 236, w: 300, text: "Kommen Sie doch rein!", side: "left" });
    S.show(b, inv - 0.2, "pop");
    guest.talk(inv - 0.1, 1.2);
    guest.arm("L", 60, inv, 0.4).arm("L", 20, inv + 0.6, 0.3, "inOut").arm("L", 60, inv + 0.9, 0.3, "inOut");
    var glow = E.g(L.front);
    var ga = S.actor(glow, { o: 0 });
    E.svg("rect", { x: 650, y: 552, width: 140, height: 12, rx: 6, fill: C.green }, glow);
    ga.to("o", 1, inv + 0.3, 0.3).to("o", 0.4, inv + 1.2, 0.6);
    var safe = S.cue("sicher", 0.75);
    var heart = K.token(S, L.front, "shield", { x: 300, y: 180, r: 46 });
    S.show(heart, safe - 0.2, "pop");
    K.check(S, L.top, 336, 140, safe + 0.1, 22);
    lena.mood("happy", safe);
    lena.walk(540, safe + 0.4, 0.9);
    lena.arm("R", -60, safe + 1.3, 0.4);
    S.hide(b, safe);
  };

  /** Fuss in der Tuer? Nie. */
  ARTS["auftreten-fuss"] = function (S, L) {
    K.backdrop(S, L.bg, "street");
    var house = K.house(S, L.mid, { x: 720 });
    house.leaf.base.sx = 0.55;
    var lena = K.person(S, L.chars, "lena", { x: 560, y: 606, face: 1 });
    var foot = S.cue("Fuß", 0.15);
    lena.legR.to("r", -38, foot, 0.4, "out");
    lena.body.to("x", 8, foot, 0.4);
    var cross = K.cross(S, L.top, 700, 470, foot + 0.4, 46);
    var stamp = K.stamp(S, L.top, "NIE", { x: 560, y: 170, size: 46 });
    S.stamp(stamp, foot + 0.7, null);
    var back = S.cue("ungefragt", 0.65);
    lena.legR.to("r", 0, back, 0.4, "inOut");
    lena.body.to("x", 0, back, 0.4);
    lena.root.to("x", 470, back + 0.2, 0.6, "inOut");
    S.hide(cross, back + 0.2);
    K.check(S, L.top, 560, 170, back + 0.8, 36);
    S.hide(stamp, back + 0.6);
    house.close(back + 0.4, 0.6);
    lena.mood("happy", back + 0.8);
  };

  /** Bitte gehen Sie: Lena geht sofort - sonst ist es Hausfriedensbruch. */
  ARTS["auftreten-gehen"] = function (S, L) {
    K.backdrop(S, L.bg, "street");
    var house = K.house(S, L.mid, { x: 740, open: true });
    var guest = K.person(S, house.inside, "angry", { x: 740, y: 560, scale: 0.94, face: -1, mood: "angry" });
    var lena = K.person(S, L.chars, "lena", { x: 520, y: 606, face: 1 });
    var ask = S.cue("gebeten", 0.15);
    var b = K.bubble(S, L.front, { x: 700, y: 236, w: 290, text: "Bitte gehen Sie.", side: "left", tone: "red" });
    S.show(b, ask - 0.2, "pop");
    guest.talk(ask - 0.1, 1);
    guest.arm("L", 100, ask, 0.4);
    var go = S.cue("gehst du sofort", 0.35);
    lena.nod(go - 0.4);
    lena.turn(-1, go, 0.3);
    lena.walk(-140, go + 0.2, 2.2);
    guest.arm("L", 12, go + 0.8, 0.45, "inOut");
    house.close(go + 1.4, 0.7);
    S.hide(b, go + 1.2);
    var law = S.cue("Hausfriedensbruch", 0.8);
    var st = K.stamp(S, L.top, "§ 123 StGB", { x: 470, y: 200, size: 40 });
    S.stamp(st, law, null);
  };

  /** Klingelzeiten: Mo-Sa leuchten, die Uhr zeigt 10 bis 20 Uhr. */
  ARTS["auftreten-zeiten"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var week = K.week(S, L.mid, { x: 480, y: 120, size: 96 });
    week.days.forEach(function (d, i) {
      S.show(d, S.t(0.3 + i * 0.07), "pop");
    });
    var from = S.cue("Montag", 0.2);
    var to = S.cue("Samstag", 0.35);
    week.days.forEach(function (d, i) {
      if (i < 6) {
        var at = from + ((to - from) * i) / 5;
        var mark = E.g(d.node);
        E.svg("rect", { x: -48, y: -48, width: 96, height: 110, rx: 20, fill: "none", stroke: C.green, "stroke-width": 6 }, mark);
        var ma = S.actor(mark, { o: 0 });
        ma.to("o", 1, at, 0.2);
        S.pulse(d, at, 0.1);
      } else {
        d.to("o", 0.35, to + 0.2, 0.4);
      }
    });
    var clock = K.clock(S, L.mid, { x: 480, y: 420, scale: 0.95, hour: 10 });
    S.show(clock, S.t(0.6), "pop");
    var span = S.cue("10", 0.55);
    var end = S.cue("20 Uhr", 0.85);
    clock.arc(10, 20, span);
    clock.hour.to("r", 20 * 30, span, Math.max(1.2, end - span + 0.4), "inOut");
    clock.minute.to("r", 10 * 360, span, Math.max(1.2, end - span + 0.4), "inOut");
    var l1 = K.label(S, L.top, "10 Uhr", { x: 230, y: 420, tone: "soft", size: 26 });
    var l2 = K.label(S, L.top, "20 Uhr", { x: 730, y: 420, tone: "soft", size: 26 });
    S.show(l1, span, "pop");
    S.show(l2, end, "pop");
  };

  /** Sonn- und Feiertage: kein Klingeln. */
  ARTS["auftreten-sonntag"] = function (S, L, ctx) {
    K.backdrop(S, L.bg, ctx.red ? "red" : "plain");
    var p1 = K.dayPage(S, L.mid, { x: 360, y: 330, r: -6, head: "Sonntag", big: "7", sub: "Ruhetag" });
    var p2 = K.dayPage(S, L.mid, { x: 610, y: 320, r: 5, head: "Feiertag", big: "1.5.", bigSize: 84, sub: "Tag der Arbeit", color: "#e08a2b" });
    S.show(p1, S.cue("Sonn", 0.15), "drop");
    S.show(p2, S.cue("Feiertagen", 0.35), "drop");
    var zz = E.g(L.front);
    var za = S.actor(zz, { x: 760, y: 140 });
    K.txt(zz, 0, 0, "z", 40, 900, C.inkSoft);
    K.txt(zz, 26, -26, "z", 30, 900, C.inkSoft);
    K.txt(zz, 46, -46, "z", 22, 900, C.inkSoft);
    S.show(za, S.cue("Feiertagen", 0.4) + 0.4, "fade");
    S.live(za, function (at, st) {
      st.y = 140 + Math.sin(at * 1.6) * 8;
    });
    var st = K.stamp(S, L.top, "KEIN TÜRGESCHÄFT", { x: 480, y: 470, size: 36, r: -6 });
    S.stamp(st, S.cue("geworben", 0.75), null);
  };

  /** Eigenes Gebiet: gruen; das der Kollegin bleibt tabu. */
  ARTS["auftreten-gebiet"] = function (S, L) {
    var map = K.map(S, L.bg);
    var mine = S.cue("zugeteilten", 0.2);
    map.mine.base.o = 0.4;
    map.mine.to("o", 1, mine, 0.4);
    S.pulse(map.mine, mine, 0.02);
    var you = K.pin(S, L.front, 300, 330, C.green, "person");
    S.show(you, S.t(0.4), "drop");
    var l1 = K.label(S, L.top, "Dein Gebiet", { x: 300, y: 120, tone: "green", size: 24 });
    S.show(l1, mine + 0.2, "pop");
    var other = S.cue("fremde", 0.6);
    var tom = K.pin(S, L.front, 720, 330, "#8b9a92", "person");
    S.show(tom, other - 0.3, "drop");
    var l2 = K.label(S, L.top, "Gebiet von Tom", { x: 720, y: 120, tone: "white", size: 22 });
    S.show(l2, other, "pop");
    you.to("x", 470, other + 0.5, 0.6, "inOut").to("x", 330, other + 1.15, 0.5, "back");
    K.cross(S, L.top, 510, 260, other + 0.9, 28);
  };

  /** Jede Tuer in die App: die Liste fuellt sich, eine Sperre gilt fuers Team. */
  ARTS["auftreten-app"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var ph = K.phone(S, L.mid, { x: 360, y: 330, scale: 0.98 });
    S.show(ph.a, S.t(0.2), "rise");
    ph.header("Bahnhofstraße", "Innenstadt Nord · 12 Türen");
    var rows = [
      { num: "1", title: "Nicht da", sub: "heute 10:12", chip: "Nicht da", chipColor: "#eef1ef", chipText: C.inkSoft },
      { num: "3", title: "Gespräch", sub: "heute 10:18", chip: "Gespräch", chipColor: "#e7f0ff", chipText: "#1d5fd1" },
      { num: "5", title: "Termin", sub: "Do 18:00", chip: "Termin", chipColor: "#e7f5ec", chipText: C.greenDeep },
      { num: "7", title: "Bitte nicht wiederkommen", sub: "heute 10:31", chip: "Gesperrt", chipColor: "#ffe1dd", chipText: C.red },
    ];
    var first = S.cue("Trag jede", 0.1);
    var lock = S.cue("Sperren", 0.65);
    rows.forEach(function (r, i) {
      var row = K.phoneRow(S, ph.screen, 80 + i * 70, { num: r.num, title: r.title, sub: r.sub, chip: r.chip, chipColor: r.chipColor, chipText: r.chipText });
      row.chip.base.o = 0;
      var at = i < 3 ? first + i * 0.5 : lock;
      S.show(row, S.t(0.5 + i * 0.1), "rise");
      row.chip.to("o", 1, at, 0.25);
      S.pulse(row.chip, at, 0.15);
      S.sound("tap", at, 0.5);
    });
    var team = S.cue("ganze Team", 0.85);
    ["tom", "kundin", "weber"].forEach(function (who, i) {
      var t = K.token(S, L.front, "person", { x: 760, y: 170 + i * 150, r: 50 });
      S.show(t, team - 0.3 + i * 0.1, "pop");
      K.arrow(S, L.front, 520, 330, 700, 170 + i * 150, team + i * 0.12, { bend: -30, width: 5, dur: 0.45 });
      var lk = K.token(S, L.top, "lock", { x: 800, y: 140 + i * 150, r: 20, color: C.red });
      S.show(lk, team + 0.45 + i * 0.12, "pop");
    });
  };

  /** Papiere: Ausweis und Reisegewerbekarte - auf Verlangen vorzeigen. */
  ARTS["auftreten-papiere"] = function (S, L) {
    K.backdrop(S, L.bg, "street");
    var lena = K.person(S, L.chars, "lena", { x: 220, y: 606, face: 1 });
    var officer = K.person(S, L.chars, "officer", { x: 1100, y: 606, face: -1 });
    var cards = S.cue("Reisegewerbekarte", 0.2);
    var c1 = K.idCard(S, L.front, { x: 420, y: 200, scale: 0.62, r: -8 });
    var c2 = K.idCard(S, L.front, { x: 470, y: 330, scale: 0.62, r: 4, accent: "#3d6fd6", header: "Reisegewerbekarte", role: "Zweitschrift", role2: "der Firma", logo: false });
    S.show(c1, S.t(0.6), "pop");
    S.show(c2, cards, "pop");
    var police = S.cue("Polizei", 0.45);
    officer.walk(780, police - 0.6, 1.2);
    lena.arm("R", -70, police + 0.6, 0.4);
    lena.mood("happy", police + 0.6);
    c1.set({ x: 600, y: 230, r: -4 }, police + 0.7, 0.6, "inOut");
    c2.set({ x: 640, y: 350, r: 2 }, police + 0.8, 0.6, "inOut");
    officer.nod(police + 1.6);
    officer.mood("happy", police + 1.6);
    K.check(S, L.top, 760, 120, S.cue("Leitung", 0.75), 36);
    var never = K.label(S, L.top, "Ohne Papiere? Nicht losgehen.", { x: 480, y: 590, tone: "ink", size: 22 });
    S.show(never, S.cue("ohne gültige", 0.9), "rise");
  };

  /** Beispiel: die Tuer geht auf - so nicht, so geht's. */
  ARTS["dialog-auftreten"] = function (S, L, ctx) {
    A.dialog(S, L, ctx, { who: "weber", situationAction: "Die Tür geht auf …", guestWrong: "worried" });
  };
})();
