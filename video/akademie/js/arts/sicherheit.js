/* Bilder zu Modul 6: Sicherheit & Konflikte. */
(function () {
  "use strict";

  var E = window.E;
  var K = window.K;
  var A = window.A;
  var C = K.C;
  var ARTS = window.ARTS;

  /** Hund hinter dem Gartenzaun: bellt, Schwanz wedelt. */
  function dog(S, layer, x, y) {
    var g = E.g(layer);
    var a = S.actor(g, { x: x, y: y });
    var tail = E.g(g, { transform: "translate(70 -60)" });
    var tailIn = E.g(tail);
    E.svg("path", { d: "M0 0c20-10 30-34 24-54", fill: "none", stroke: "#8a5a2b", "stroke-width": 12, "stroke-linecap": "round" }, tailIn);
    var ta = S.actor(tailIn);
    S.live(ta, function (at, st) {
      st.r = Math.sin(at * 9) * 16;
    });
    E.draw(
      g,
      '<ellipse cx="0" cy="-56" rx="86" ry="44" fill="#a8723c"/>' +
        '<rect x="-70" y="-30" width="22" height="34" rx="9" fill="#8a5a2b"/><rect x="-36" y="-30" width="22" height="34" rx="9" fill="#a8723c"/><rect x="30" y="-30" width="22" height="34" rx="9" fill="#8a5a2b"/><rect x="58" y="-30" width="22" height="34" rx="9" fill="#a8723c"/>',
    );
    var head = E.g(g, { transform: "translate(-86 -96)" });
    var hIn = E.g(head);
    E.draw(
      hIn,
      '<ellipse cx="0" cy="0" rx="44" ry="38" fill="#b9814a"/><ellipse cx="-34" cy="14" rx="26" ry="18" fill="#d9a46a"/><circle cx="-56" cy="8" r="8" fill="#2b2622"/>' +
        '<path d="M14 -30c10-26 30-26 34-8-6 12-20 16-34 8z" fill="#6e4520"/><circle cx="-8" cy="-8" r="6" fill="#2b2622"/><circle cx="-6" cy="-10" r="2" fill="#fff"/>',
    );
    var jaw = E.g(hIn, { transform: "translate(-40 26)" });
    E.svg("path", { d: "M-12 0h26c-2 10-10 14-26 8z", fill: "#7a3b2b" }, jaw);
    var ja = S.actor(jaw, { x: -40, y: 26 });
    a.head = S.actor(hIn);
    a.jaw = ja;
    a.bark = function (t0, n) {
      for (var i = 0; i < n; i++) {
        var tb = t0 + i * 0.45;
        ja.to("r", 24, tb, 0.08, "out").to("r", 0, tb + 0.12, 0.12, "inOut");
        a.head.to("y", -6, tb, 0.08, "out").to("y", 0, tb + 0.12, 0.15, "inOut");
        S.sound("bark", tb, 0.7);
        var w = K.label(S, layer, "WUFF!", { x: x - 150 - i * 14, y: y - 190 - i * 30, tone: "red", size: 20 });
        S.show(w, tb, "pop");
        S.hide(w, tb + 0.4, 0.2);
      }
    };
    return a;
  }

  ARTS["sicher-hero"] = function (S, L) {
    K.backdrop(S, L.bg, "street");
    var lena = K.person(S, L.chars, "lena", { x: 330, y: 606, face: 1, mood: "happy" });
    S.show(lena.root, S.t(0.1), "fade");
    var shield = K.token(S, L.mid, "shield", { x: 680, y: 260, r: 120 });
    S.show(shield, S.t(0.8), "pop");
    var heart = K.token(S, L.front, "heart", { x: 800, y: 140, r: 46, color: C.red });
    S.show(heart, S.t(1.4), "pop");
    lena.arm("R", -150, S.t(1.8), 0.5);
    lena.armR.to("r", -125, S.t(2.3), 0.25, "inOut").to("r", -150, S.t(2.55), 0.25, "inOut").to("r", -8, S.t(3), 0.5, "inOut");
  };

  /** Unwohl? Freundlich verabschieden und gehen. */
  ARTS["sicher-unwohl"] = function (S, L) {
    K.backdrop(S, L.bg, "street");
    var house = K.house(S, L.mid, { x: 780, open: true, door: "#4a3a3a" });
    // Dunkler Flur hinter dem Bewohner - er selbst bleibt in seinen Farben.
    E.svg("rect", { x: 716, y: 236, width: 128, height: 324, fill: "#1b1410", opacity: 0.35 }, house.inside);
    var guest = K.person(S, house.inside, "angry", { x: 780, y: 560, scale: 0.98, face: -1, mood: "angry" });
    var lena = K.person(S, L.chars, "lena", { x: 480, y: 606, face: 1 });
    var uneasy = S.cue("unwohl", 0.15);
    lena.mood("worried", uneasy);
    var meter = K.label(S, L.top, "Bauchgefühl: nicht gut", { x: 260, y: 90, tone: "red", size: 22 });
    S.show(meter, uneasy + 0.2, "pop");
    guest.talk(S.t(0.4), 1.6).arm("L", 110, S.t(0.5), 0.4).arm("L", 70, S.t(1.0), 0.3, "inOut").arm("L", 110, S.t(1.4), 0.3, "inOut");
    guest.arm("L", 12, uneasy + 0.6, 0.5, "inOut");
    var bye = S.cue("verabschiede", 0.45);
    var b = K.bubble(S, L.front, { x: 500, y: 236, w: 290, text: "Ich gehe dann. Tschüss!", side: "right", tone: "green" });
    S.show(b, bye - 0.2, "pop");
    lena.talk(bye - 0.1, 1);
    var go = S.cue("geh", 0.65);
    lena.turn(-1, go, 0.3);
    lena.walk(-140, go + 0.2, 2.2);
    S.hide(b, go + 0.6);
    K.check(S, L.top, 260, 170, go + 0.8, 26);
  };

  /** Hund im Garten: nicht aufs Grundstueck. */
  ARTS["sicher-hund"] = function (S, L) {
    K.backdrop(S, L.bg, "street");
    K.house(S, L.mid, { x: 840 });
    var fence = E.g(L.mid);
    var pick = "";
    for (var i = 0; i < 16; i++) if (i < 6 || i > 8) pick += '<path d="M' + (430 + i * 34) + ' 600V460l12-16 12 16V600z" fill="#f2f2f2"/>';
    fence.innerHTML =
      pick +
      '<rect x="420" y="490" width="560" height="14" rx="6" fill="#e2e2e2"/><rect x="420" y="560" width="560" height="14" rx="6" fill="#e2e2e2"/>' +
      '<rect x="634" y="460" width="96" height="140" rx="6" fill="none" stroke="#9aa3a8" stroke-width="8"/><path d="M634 530H730M682 460V600" stroke="#9aa3a8" stroke-width="5"/>';
    var d = dog(S, L.mid, 830, 596);
    var lena = K.person(S, L.chars, "lena", { x: 120, y: 620, face: 1 });
    lena.walk(470, S.t(0.2), 1.4);
    var dogAt = S.cue("Hund", 0.25);
    d.bark(dogAt, 3);
    lena.mood("surprised", dogAt + 0.2);
    lena.root.to("x", 430, dogAt + 0.3, 0.3, "out");
    K.cross(S, L.top, 682, 420, dogAt + 0.8, 32);
    var flat = S.cue("Wohnung", 0.8);
    var lbl = K.label(S, L.top, "Unsicher? Nicht hinein.", { x: 300, y: 110, tone: "ink", size: 22 });
    S.show(lbl, flat, "pop");
    lena.mood("neutral", flat);
  };

  /** Akku voll, Leitung erreichbar, Energiesparmodus an. */
  ARTS["sicher-akku"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var ph = K.phone(S, L.mid, { x: 330, y: 330, scale: 0.98 });
    S.show(ph.a, S.t(0.2), "rise");
    ph.header("Einstellungen");
    var bat = E.g(ph.screen, { transform: "translate(40 90)" });
    E.svg("rect", { width: 170, height: 76, rx: 16, fill: "none", stroke: C.ink, "stroke-width": 5 }, bat);
    E.svg("rect", { x: 172, y: 24, width: 12, height: 28, rx: 4, fill: C.ink }, bat);
    var lvl = E.g(bat, { transform: "translate(10 10)" });
    E.svg("rect", { width: 150, height: 56, rx: 9, fill: C.green }, lvl);
    var la = S.actor(lvl, { x: 10, y: 10, sx: 0.2 });
    var pct = K.txt(ph.screen, 135, 210, "", 30, 900, C.ink, "middle");
    var charge = S.cue("geladen", 0.15);
    la.to("sx", 1, charge, 1.5, "inOut");
    S.count(pct, 20, 100, charge, 1.5, function (v) {
      return Math.round(v) + " %";
    });
    var sw = E.g(ph.screen, { transform: "translate(18 260)" });
    E.svg("rect", { width: 234, height: 64, rx: 16, fill: "#ffffff" }, sw);
    K.txt(sw, 16, 39, "Energiesparmodus", 17, 800, C.ink);
    var track = E.svg("rect", { x: 170, y: 18, width: 50, height: 30, rx: 15, fill: "#c9d3ce" }, sw);
    var knobG = E.g(sw);
    E.svg("circle", { cx: 186, cy: 33, r: 12, fill: "#ffffff" }, knobG);
    var knob = S.actor(knobG, {});
    var save = S.cue("Energiesparmodus", 0.75);
    knob.to("x", 20, save, 0.3, "back");
    var ta = S.actor(track, {});
    ta.paint = function (st, t) {
      track.setAttribute("fill", t >= save ? C.green : "#c9d3ce");
    };
    S.sound("tap", save, 0.6);
    var boss = K.token(S, L.mid, "person", { x: 740, y: 260, r: 64, label: "Leitung" });
    var reach = S.cue("erreichbar", 0.45);
    S.show(boss, reach - 0.3, "pop");
    var call = K.token(S, L.top, "phone", { x: 820, y: 190, r: 28 });
    S.show(call, reach, "pop");
    K.check(S, L.top, 790, 400, S.f(0.95), 26);
  };

  /** Notruf: 112 und 110. */
  ARTS["sicher-notfall"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var ph = K.phone(S, L.mid, { x: 330, y: 330, scale: 0.98 });
    S.show(ph.a, S.t(0.2), "rise");
    var num = K.txt(ph.screen, 135, 70, "", 46, 900, C.ink, "middle");
    var keys = "123456789*0#";
    for (var i = 0; i < 12; i++) {
      var kg = E.g(ph.screen, { transform: "translate(" + (55 + (i % 3) * 80) + " " + (140 + Math.floor(i / 3) * 76) + ")" });
      E.svg("circle", { r: 30, fill: "#e8efeb" }, kg);
      K.txt(kg, 0, 10, keys[i], 26, 800, C.ink, "middle");
    }
    var t112 = S.cue("112", 0.15);
    S.type(num, "112", t112, 0.6);
    for (var k = 0; k < 3; k++) S.sound("tap", t112 + k * 0.2, 0.4);
    var r1 = K.label(S, L.top, "112 · Rettung & Feuerwehr", { x: 700, y: 220, tone: "red", size: 22 });
    S.show(r1, t112 + 0.5, "pop");
    var t110 = S.cue("110", 0.65);
    var num2 = K.txt(ph.screen, 135, 70, "", 46, 900, C.ink, "middle");
    num.style.display = "";
    var hideFirst = S.actor(num, {});
    hideFirst.to("o", 0, t110 - 0.1, 0.1);
    S.type(num2, "110", t110, 0.6);
    var r2 = K.label(S, L.top, "110 · Polizei", { x: 700, y: 360, tone: "ink", size: 22 });
    S.show(r2, t110 + 0.5, "pop");
  };

  /** Ruhig bleiben: rote Zacken gegen eine ruhige Antwort. */
  ARTS["sicher-ruhig"] = function (S, L) {
    K.backdrop(S, L.bg, "street");
    var house = K.house(S, L.mid, { x: 800, open: true });
    var guest = K.person(S, house.inside, "angry", { x: 800, y: 560, scale: 0.96, face: -1, mood: "angry" });
    var lena = K.person(S, L.chars, "lena", { x: 450, y: 606, face: 1 });
    var shout = K.bubble(S, L.front, { x: 760, y: 236, w: 260, html: '<span style="font-size:34px;font-weight:900">!#@%&?!</span>', side: "left", tone: "red" });
    S.show(shout, S.t(0.5), "pop");
    guest.talk(S.t(0.5), 2.2);
    guest.arm("L", 110, S.t(0.6), 0.3);
    S.shake(shout, S.t(0.8), 1.2, 6);
    var calm = S.cue("Ruhig", 0.15);
    lena.mood("neutral", calm);
    lena.nod(calm + 0.5);
    var tag = S.cue("Schönen Tag", 0.75);
    var b = K.bubble(S, L.front, { x: 470, y: 236, w: 290, text: "Schönen Tag noch!", side: "right", tone: "green" });
    S.show(b, tag - 0.2, "pop");
    lena.mood("happy", tag);
    lena.talk(tag, 1);
    S.hide(shout, tag + 0.4);
    guest.mood("neutral", tag + 0.6);
    guest.arm("L", 8, tag + 0.6, 0.4, "inOut");
    K.check(S, L.top, 250, 120, tag + 0.8, 28);
  };

  /** Nie laut werden, nie drohen. */
  ARTS["sicher-laut"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var lena = K.person(S, L.chars, "lena", { x: 240, y: 620, scale: 0.95, face: 1, mood: "angry" });
    S.show(lena.root, S.t(0.2), "rise");
    var b = K.bubble(S, L.front, { x: 280, y: 270, w: 300, html: '<span style="font-size:30px;font-weight:900">„Passen Sie bloß auf!“</span>', side: "right", tone: "red" });
    var at = S.cue("drohen", 0.3);
    S.show(b, at - 0.4, "pop");
    lena.talk(at - 0.3, 1.2);
    lena.arm("R", -120, at - 0.3, 0.3);
    var st = K.stamp(S, L.top, "NIE", { x: 520, y: 140, size: 48 });
    S.stamp(st, at + 0.4, b);
    var mega = K.token(S, L.mid, "megaphone", { x: 740, y: 330, r: 80 });
    S.show(mega, S.t(0.6), "pop");
    K.forbid(S, L.front, mega, S.cue("laut werden", 0.6));
    lena.mood("neutral", S.f(0.85));
    lena.arm("R", -8, S.f(0.85), 0.4, "inOut");
  };

  ARTS["sicher-fotos"] = function (S, L, ctx) {
    A.nogo(S, L, ctx, [
      { icon: "camera", label: "Fotos", cue: "Fotos" },
      { icon: "video", label: "Videos", cue: "Videos" },
      { icon: "heart", label: "Soziale Medien", cue: "sozialen Medien" },
    ]);
  };

  /** Polizei oder Ordnungsamt: freundlich, Papiere zeigen, Leitung informieren. */
  ARTS["sicher-polizei"] = function (S, L) {
    K.backdrop(S, L.bg, "street");
    var lena = K.person(S, L.chars, "lena", { x: 260, y: 606, face: 1, mood: "happy" });
    var officer = K.person(S, L.chars, "officer", { x: 1100, y: 606, face: -1 });
    officer.walk(700, S.t(0.2), 1.6);
    var papers = S.cue("Papiere", 0.35);
    var card = K.idCard(S, L.front, { x: 330, y: 420, scale: 0.12 });
    card.base.o = 0;
    card.to("o", 1, papers, 0.1).set({ x: 480, y: 250, s: 0.6, r: -4 }, papers, 0.7, "back");
    lena.arm("R", -90, papers - 0.1, 0.4);
    officer.nod(papers + 1);
    officer.mood("happy", papers + 1.1);
    var calm = S.cue("sachlich", 0.6);
    lena.talk(calm, 1.2);
    var inform = S.cue("Leitung", 0.85);
    var ph = K.phone(S, L.top, { x: 820, y: 210, scale: 0.42, r: 6 });
    S.show(ph.a, inform - 0.3, "rise");
    var msg = K.chatMsg(S, ph.screen, 30, "Kurz Kontrolle durchs Ordnungsamt – alles in Ordnung.", "me", { w: 220 });
    S.show(msg, inform, "rise");
    S.sound("message", inform, 0.5);
  };

  /** Beschwerde: zuhoeren, ernst nehmen, Kontakt zur Leitung geben. */
  ARTS["sicher-beschwerde"] = function (S, L) {
    K.backdrop(S, L.bg, "street");
    var house = K.house(S, L.mid, { x: 800, open: true });
    var guest = K.person(S, house.inside, "weber", { x: 800, y: 560, scale: 0.94, face: -1, mood: "angry" });
    var lena = K.person(S, L.chars, "lena", { x: 450, y: 606, face: 1 });
    var b = K.bubble(S, L.front, { x: 760, y: 236, w: 300, text: "Ich bin sehr unzufrieden!", side: "left", tone: "red" });
    S.show(b, S.t(0.4), "pop");
    guest.talk(S.t(0.4), 1.4);
    var listen = S.cue("Zuhören", 0.1);
    lena.nod(listen + 0.3);
    lena.nod(listen + 1);
    var ear = K.token(S, L.top, "smile", { x: 200, y: 110, r: 40 });
    S.show(ear, listen + 0.2, "pop");
    var give = S.cue("Leitung", 0.45);
    var c = K.label(S, L.front, "Leitung: 0151 234 56 78", { x: 640, y: 120, tone: "white", size: 20 });
    S.show(c, give, "pop");
    lena.arm("R", -70, give - 0.2, 0.4);
    guest.mood("neutral", give + 0.6);
    var prom = S.cue("versprechen", 0.85);
    var p = K.bubble(S, L.front, { x: 470, y: 236, w: 300, text: "„Ich regle das sofort!“", side: "right", tone: "red" });
    S.show(p, prom - 0.4, "pop");
    K.cross(S, L.top, 760, 100, prom + 0.2, 22);
    S.hide(b, prom - 0.6);
  };

  /** Vorfall? Noch heute der Leitung melden. */
  ARTS["sicher-melden"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var day = K.dayPage(S, L.mid, { x: 180, y: 300, w: 220, h: 240, head: "Heute", big: "28", bigSize: 90, sub: "November", color: C.green });
    S.show(day, S.t(0.2), "drop");
    var items = [
      { icon: "megaphone", label: "Streit", cue: "Streit" },
      { icon: "warning", label: "Drohung", cue: "Drohungen" },
      { icon: "plug", label: "Unfall", cue: "Unfälle" },
      { icon: "shield", label: "Polizei", cue: "Polizeikontakt" },
      { icon: "chat", label: "Beschwerde", cue: "Beschwerden" },
    ];
    items.forEach(function (it, i) {
      var tk = K.token(S, L.mid, it.icon, { x: 420 + (i % 3) * 150, y: 160 + Math.floor(i / 3) * 190, r: 46, label: it.label });
      S.show(tk, S.cue(it.cue, 0.3 + i * 0.12), "pop");
    });
    var boss = K.token(S, L.mid, "person", { x: 850, y: 470, r: 54, label: "Leitung" });
    S.show(boss, S.f(0.85), "pop");
    var plane = E.g(L.top);
    var pa = S.actor(plane, { x: 560, y: 520, o: 0, r: -20 });
    K.icon(plane, "send", 60, C.greenDeep, 2.2);
    var go = S.f(0.9);
    pa.to("o", 1, go, 0.1).set({ x: 800, y: 440, r: 0 }, go, 0.8, "inOut").to("o", 0, go + 0.9, 0.2);
    S.sound("whoosh", go, 0.6);
    K.check(S, L.top, 890, 420, go + 1, 22);
  };

  /** Beschwerde ueber einen Kollegen: nicht verteidigen - aufnehmen, weitergeben. */
  ARTS["sicher-kollege"] = function (S, L) {
    K.backdrop(S, L.bg, "street");
    var house = K.house(S, L.mid, { x: 800, open: true });
    var guest = K.person(S, house.inside, "kundin", { x: 800, y: 560, scale: 0.94, face: -1, mood: "angry" });
    var lena = K.person(S, L.chars, "lena", { x: 440, y: 606, face: 1 });
    var b = K.bubble(S, L.front, { x: 760, y: 236, w: 330, text: "Ihr Kollege hat mich angelogen!", side: "left", tone: "red" });
    S.show(b, S.cue("Kollege", 0.15) - 0.2, "pop");
    guest.talk(S.cue("Kollege", 0.15), 1.4);
    var def = S.cue("verteidigen", 0.45);
    var d = K.bubble(S, L.front, { x: 460, y: 236, w: 260, text: "„Das stimmt nicht!“", side: "right", tone: "red" });
    S.show(d, def - 0.3, "pop");
    K.cross(S, L.top, 640, 110, def + 0.2, 22);
    S.hide(d, def + 0.9);
    var note = S.cue("aufnehmen", 0.65);
    var pad = K.paper(S, L.front, { x: 200, y: 300, w: 180, h: 220, title: "Notiz", titleSize: 16, lines: 5, r: -6, fold: false });
    S.show(pad, note - 0.2, "rise");
    lena.nod(note);
    var boss = K.token(S, L.top, "person", { x: 160, y: 110, r: 40, label: "Leitung" });
    var send = S.cue("Leitung", 0.88);
    S.show(boss, send - 0.2, "pop");
    K.arrow(S, L.top, 230, 220, 190, 140, send, { bend: -30, width: 4, dur: 0.4 });
    guest.mood("neutral", send + 0.4);
  };

  /** Probleme nicht unter den Teppich kehren. */
  ARTS["sicher-vertuschen"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var rug = E.g(L.mid);
    E.svg("ellipse", { cx: 360, cy: 470, rx: 260, ry: 60, fill: "#c44f3c" }, rug);
    E.svg("ellipse", { cx: 360, cy: 470, rx: 220, ry: 42, fill: "none", stroke: "#f2c36b", "stroke-width": 6, "stroke-dasharray": "14 10" }, rug);
    var lump = E.g(L.mid);
    var la = S.actor(lump, { x: 360, y: 450, sy: 0 });
    E.svg("path", { d: "M-70 0c10-40 40-56 70-56s60 16 70 56z", fill: "#c44f3c" }, lump);
    var box = E.g(L.mid);
    var ba = S.actor(box, { x: 200, y: 420 });
    E.svg("rect", { x: -50, y: -50, width: 100, height: 100, rx: 14, fill: "#f3b23c" }, box);
    K.txt(box, 0, 16, "!", 54, 900, "#ffffff", "middle");
    S.show(ba, S.t(0.3), "pop");
    var hide = S.cue("vertuschen", 0.2);
    ba.set({ x: 360, y: 470, s: 0.5, o: 0 }, hide, 0.6, "in");
    la.to("sy", 1, hide + 0.5, 0.3, "back");
    var broom = E.g(L.front);
    var bra = S.actor(broom, { x: 120, y: 430, r: 30, o: 0 });
    E.svg("rect", { x: -6, y: -170, width: 12, height: 170, rx: 6, fill: "#8a5a2b" }, broom);
    E.svg("path", { d: "M-40 0h80l-10 50h-60z", fill: "#e0b55a" }, broom);
    bra.to("o", 1, hide - 0.3, 0.2).to("x", 260, hide, 0.6, "inOut").to("o", 0, hide + 0.8, 0.3);
    var st = K.stamp(S, L.top, "NIE", { x: 360, y: 300, size: 46 });
    S.stamp(st, hide + 0.9, null);
    var open = S.cue("Fehler passieren", 0.6);
    var table = E.g(L.mid);
    var tb = S.actor(table, { x: 720, y: 470 });
    E.svg("rect", { x: -140, y: -16, width: 280, height: 24, rx: 10, fill: "#8a6a4a" }, table);
    E.svg("rect", { x: -120, y: 8, width: 18, height: 90, rx: 6, fill: "#6e5238" }, table);
    E.svg("rect", { x: 102, y: 8, width: 18, height: 90, rx: 6, fill: "#6e5238" }, table);
    S.show(tb, open - 0.3, "rise");
    var box2 = E.g(L.front);
    var b2 = S.actor(box2, { x: 720, y: 404 });
    E.svg("rect", { x: -50, y: -50, width: 100, height: 100, rx: 14, fill: "#f3b23c" }, box2);
    K.txt(box2, 0, 16, "!", 54, 900, "#ffffff", "middle");
    S.show(b2, open, "drop");
    var talk = K.label(S, L.top, "offen ansprechen", { x: 720, y: 280, tone: "green", size: 22 });
    S.show(talk, open + 0.4, "pop");
    K.check(S, L.top, 830, 230, open + 0.7, 24);
  };

  ARTS["dialog-sicherheit"] = function (S, L, ctx) {
    A.dialog(S, L, ctx, { who: "angry", shout: true, guestMood: "angry", guestWrong: "angry", wrongMood: "angry", wrongArm: -120, rightArm: false, leave: true });
  };
})();
