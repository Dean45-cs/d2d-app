/* Bilder zu Modul 5: Datenschutz & Kontakt. */
(function () {
  "use strict";

  var E = window.E;
  var K = window.K;
  var A = window.A;
  var C = K.C;
  var ARTS = window.ARTS;

  /** Datenkarte eines Kunden (fuer Chat, Loeschen ...). */
  function dataCard(S, layer, x, y, r) {
    var g = E.g(layer);
    var a = S.actor(g, { x: x, y: y, r: r || 0 });
    E.svg("rect", { x: -120, y: -70, width: 240, height: 140, rx: 20, fill: "#ffffff", filter: "url(#lift)" }, g);
    E.svg("circle", { cx: -78, cy: -26, r: 22, fill: "#e7f5ec" }, g);
    K.icon(E.g(g, { transform: "translate(-78 -26)" }), "person", 26, C.greenDeep, 2.2);
    K.txt(g, -46, -30, "A. Yilmaz", 18, 900, C.ink);
    K.txt(g, -46, -8, "Bahnhofstr. 12", 13, 700, C.inkSoft);
    E.svg("rect", { x: -100, y: 16, width: 200, height: 10, rx: 5, fill: "#e3e9e5" }, g);
    E.svg("rect", { x: -100, y: 36, width: 140, height: 10, rx: 5, fill: "#e3e9e5" }, g);
    return a;
  }

  /** Auto von der Seite, mit Unterlagen auf dem Sitz. */
  function car(S, layer, x, y) {
    var g = E.g(layer);
    var a = S.actor(g, { x: x, y: y });
    g.innerHTML =
      '<path d="M-200 0v-60c0-20 14-30 34-34l60-12 40-46c10-12 22-16 38-16h96c16 0 28 6 36 18l36 44 40 8c20 4 28 18 28 34v64z" fill="#3d7be0"/>' +
      '<path d="M-90 -110l34-38c8-8 16-12 28-12h52v50zM34 -110v-50h56c10 0 18 4 24 12l30 38z" fill="#cfe7f2"/>' +
      '<rect x="-20" y="-100" width="60" height="26" rx="4" fill="#ffffff" transform="rotate(-8 10 -87)"/><rect x="-12" y="-96" width="40" height="4" rx="2" fill="#c9d3ce" transform="rotate(-8 10 -87)"/>' +
      '<circle cx="-120" cy="0" r="40" fill="#1d232b"/><circle cx="-120" cy="0" r="18" fill="#9aa3a8"/><circle cx="130" cy="0" r="40" fill="#1d232b"/><circle cx="130" cy="0" r="18" fill="#9aa3a8"/>' +
      '<rect x="178" y="-50" width="18" height="12" rx="4" fill="#ffd257"/>';
    return a;
  }

  ARTS["daten-hero"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var ph = K.phone(S, L.mid, { x: 480, y: 330, scale: 0.95 });
    S.show(ph.a, S.t(0.2), "rise");
    var lock = E.g(ph.screen, { transform: "translate(135 180)" });
    E.svg("circle", { r: 70, fill: "#e7f5ec" }, lock);
    K.icon(lock, "lock", 80, C.greenDeep, 2);
    K.txt(ph.screen, 135, 300, "Kundendaten", 22, 900, C.ink, "middle");
    K.txt(ph.screen, 135, 328, "geschützt", 18, 700, C.inkSoft, "middle");
    var shield = K.token(S, L.front, "shield", { x: 700, y: 170, r: 64 });
    S.show(shield, S.t(1.2), "pop");
    var card1 = dataCard(S, L.front, 220, 200, -8);
    S.show(card1, S.t(1.6), "left");
    K.check(S, L.top, 760, 110, S.t(2.4), 26);
  };

  /** Nur noetige Daten: fuenf Felder ja, der Rest nein. */
  ARTS["daten-noetig"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var need = [
      { label: "Name", value: "Ahmet Yilmaz", cue: "Name" },
      { label: "Anschrift", value: "Bahnhofstr. 12", cue: "Anschrift" },
      { label: "Zählernummer", value: "1EMH 0032 14", cue: "Zählernummer" },
      { label: "Verbrauch", value: "3.214 kWh", cue: "Verbrauch" },
      { label: "Bankverbindung", value: "DE12 •••• 3456", cue: "Bankverbindung" },
    ];
    var paper = K.paper(S, L.mid, { x: 330, y: 330, w: 380, h: 470, title: "Auftrag", fields: need });
    S.show(paper, S.t(0.2), "rise");
    need.forEach(function (f, i) {
      K.check(S, L.top, 545, 330 - 235 + 86 + i * 56 + 23, S.cue(f.cue, 0.2 + i * 0.15), 18);
    });
    var extra = ["Hobbys", "Arbeitgeber", "Geburtsdaten aller"];
    extra.forEach(function (t, i) {
      var chip = K.label(S, L.front, t, { x: 760, y: 180 + i * 110, tone: "white", size: 20 });
      S.show(chip, S.t(0.6 + i * 0.2), "pop");
      K.cross(S, L.top, 760 + chip.w / 2 - 6, 160 + i * 110, S.f(0.9) + i * 0.15, 18);
      chip.to("o", 0.4, S.f(0.9) + i * 0.15 + 0.2, 0.3);
    });
  };

  /** Kundendaten nie in private Chats - und nie als Screenshot. */
  ARTS["daten-chats"] = function (S, L, ctx) {
    K.backdrop(S, L.bg, ctx.red ? "red" : "plain");
    var ph = K.phone(S, L.mid, { x: 620, y: 330, scale: 0.98 });
    S.show(ph.a, S.t(0.2), "rise");
    ph.header("Team-Gruppe", "privater Chat · 8 Mitglieder");
    var m1 = K.chatMsg(S, ph.screen, 90, "Wer hat heute Glück? :)", "them");
    var m2 = K.chatMsg(S, ph.screen, 160, "Gleich geht’s los!", "me");
    S.show(m1, S.t(0.5), "rise");
    S.show(m2, S.t(0.8), "rise");
    var card = dataCard(S, L.front, 200, 300, -6);
    S.show(card, S.t(0.4), "left");
    var drag = S.cue("private Chats", 0.2);
    card.set({ x: 600, y: 360, r: 0, s: 0.8 }, drag, 1, "inOut");
    K.cross(S, L.top, 600, 360, drag + 1, 44);
    card.set({ x: 200, y: 300, r: -6, s: 1 }, drag + 1.8, 0.8, "inOut");
    var shot = S.cue("Screenshot", 0.8);
    var flash = E.g(ph.screen);
    E.svg("rect", { x: 0, y: -60, width: 270, height: 600, fill: "#ffffff" }, flash);
    var fa = S.actor(flash, { o: 0 });
    fa.to("o", 0.9, shot, 0.06, "linear").to("o", 0, shot + 0.1, 0.4);
    S.sound("shutter", shot, 0.7);
    var cam = K.token(S, L.top, "camera", { x: 830, y: 130, r: 44 });
    S.show(cam, shot - 0.2, "pop");
    K.forbid(S, L.top, cam, shot + 0.2);
  };

  /** Code-Sperre an, keine Unterlagen im Auto. */
  ARTS["daten-sperren"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var ph = K.phone(S, L.mid, { x: 230, y: 320, scale: 0.85, dark: true });
    S.show(ph.a, S.t(0.2), "rise");
    var lockG = E.g(ph.screen, { transform: "translate(135 110)" });
    K.icon(lockG, "lock", 60, "#ffffff", 2);
    K.txt(ph.screen, 135, 190, "Code eingeben", 18, 800, "#ffffff", "middle");
    var code = S.cue("Code", 0.2);
    for (var i = 0; i < 6; i++) {
      var dg = E.g(ph.screen, { transform: "translate(" + (60 + i * 30) + " 230)" });
      E.svg("circle", { r: 9, fill: "none", stroke: "#ffffff", "stroke-width": 2.5 }, dg);
      var fill = E.svg("circle", { r: 9, fill: "#ffffff" }, dg);
      var fa = S.actor(fill, { o: 0 });
      fa.to("o", 1, code + i * 0.16, 0.08, "linear");
      S.sound("tap", code + i * 0.16, 0.25);
    }
    K.check(S, L.top, 330, 140, code + 1.2, 24);
    var auto = car(S, L.mid, 680, 480);
    var at = S.cue("Auto", 0.75);
    S.show(auto, S.cue("Papierunterlagen", 0.6) - 0.4, "right");
    K.cross(S, L.top, 690, 330, at, 32);
  };

  ARTS["daten-fotos"] = function (S, L, ctx) {
    A.nogo(S, L, ctx, [
      { icon: "badge", label: "Ausweis", cue: "Ausweisen" },
      { icon: "doc", label: "Rechnung", cue: "Rechnungen" },
      { icon: "card", label: "Bankkarte", cue: "Bankkarten" },
    ], {
      extra: function (S2, L2) {
        var cam = K.token(S2, L2.top, "camera", { x: 170, y: 150, r: 40 });
        S2.show(cam, S2.t(0.5), "pop");
        S2.shake(cam, S2.f(0.3), 0.3, 4);
        S2.sound("shutter", S2.f(0.3), 0.5);
      },
    });
  };

  /** Kein Werbeanruf ohne Einwilligung. */
  ARTS["daten-anruf"] = function (S, L, ctx) {
    K.backdrop(S, L.bg, ctx.red ? "red" : "plain");
    var ph = K.phone(S, L.mid, { x: 380, y: 330, scale: 0.95, dark: true });
    S.show(ph.a, S.t(0.2), "rise");
    K.txt(ph.screen, 135, 70, "Eingehender Anruf", 16, 700, "#9fb3a8", "middle");
    K.txt(ph.screen, 135, 110, "Angebot Strom", 26, 900, "#ffffff", "middle");
    var ava = E.g(ph.screen, { transform: "translate(135 220)" });
    E.svg("circle", { r: 54, fill: "#2b3a33" }, ava);
    K.icon(ava, "phone", 50, "#ffffff", 2);
    var ring = S.f(0.15);
    S.shake(ph.a, ring, 1.6, 6);
    S.sound("ring", ring, 0.7);
    var btn1 = E.g(ph.screen, { transform: "translate(70 420)" });
    E.svg("circle", { r: 32, fill: C.red }, btn1);
    var btn2 = E.g(ph.screen, { transform: "translate(200 420)" });
    E.svg("circle", { r: 32, fill: C.green }, btn2);
    var ok = E.g(L.mid);
    var oa = S.actor(ok, { x: 730, y: 300 });
    E.svg("rect", { x: -150, y: -60, width: 300, height: 120, rx: 22, fill: "#ffffff", filter: "url(#soft)" }, ok);
    E.svg("rect", { x: -124, y: -22, width: 44, height: 44, rx: 10, fill: "none", stroke: C.inkSoft, "stroke-width": 3 }, ok);
    K.txt(ok, -66, 8, "Einwilligung?", 24, 900, C.ink);
    var at = S.cue("Einwilligung", 0.6);
    S.show(oa, at - 0.4, "pop");
    K.cross(S, L.top, 628, 300, at + 0.2, 22);
    ph.a.r = 190;
    K.forbid(S, L.top, ph.a, at + 0.6);
  };

  /** Einwilligung festhalten: Haken, Datum, ab ins Archiv. */
  ARTS["daten-einwilligung"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var paper = K.paper(S, L.mid, { x: 330, y: 300, w: 380, h: 400, title: "Einwilligung", fields: [{ label: "Datum", value: "" }], lines: 2, sign: true });
    S.show(paper, S.t(0.2), "rise");
    var box = E.g(paper.inner, { transform: "translate(24 210)" });
    E.svg("rect", { width: 34, height: 34, rx: 8, fill: "#ffffff", stroke: C.green, "stroke-width": 3 }, box);
    K.txt(box, 48, 24, "Ja, Sie dürfen mich anrufen.", 17, 800, C.ink);
    var tick = E.svg("path", { d: "M7 18l7 7 14-16", fill: "none", stroke: C.green, "stroke-width": 4.5, "stroke-linecap": "round", "stroke-linejoin": "round" }, box);
    var at = S.cue("Einwilligung", 0.15);
    S.drawPath(tick, at, 0.4, "out");
    S.sound("check", at + 0.2, 0.6);
    S.type(paper.rows[0].value, "28.11.2026, 14:32", S.cue("dokumentiert", 0.35), 0.9);
    K.sign(S, paper, S.cue("dokumentiert", 0.4) + 0.6, 0.9);
    var arch = E.g(L.mid);
    var aa = S.actor(arch, { x: 760, y: 470 });
    E.svg("rect", { x: -110, y: -80, width: 220, height: 160, rx: 18, fill: "#c99a5b" }, arch);
    E.svg("rect", { x: -124, y: -100, width: 248, height: 36, rx: 10, fill: "#b5884c" }, arch);
    K.txt(arch, 0, 20, "Archiv", 26, 900, "#5b3d16", "middle");
    var keep = S.cue("aufbewahrt", 0.55);
    S.show(aa, keep - 0.5, "pop");
    paper.set({ x: 760, y: 420, s: 0.3, r: 8 }, keep, 0.9, "inOut");
    paper.to("o", 0, keep + 0.8, 0.2);
    var boss = K.person(S, L.chars, "boss", { x: 560, y: 660, scale: 0.7, face: -1, mood: "happy" });
    S.show(boss.root, S.cue("Leitung", 0.85) - 0.3, "rise");
    var info = K.bubble(S, L.front, { x: 560, y: 410, w: 230, text: "So läuft das bei uns.", side: "right" });
    S.show(info, S.cue("Leitung", 0.85), "pop");
    boss.talk(S.cue("Leitung", 0.85), 1.2);
  };

  ARTS["daten-werbung"] = function (S, L, ctx) {
    A.nogo(S, L, ctx, [
      { icon: "mail", label: "E-Mail", cue: "E-Mail" },
      { icon: "sms", label: "SMS", cue: "SMS" },
      { icon: "chat", label: "WhatsApp", cue: "WhatsApp" },
    ]);
  };

  /** Erst fragen, dann per WhatsApp bestaetigen. */
  ARTS["daten-whatsapp"] = function (S, L) {
    K.backdrop(S, L.bg, "street");
    var house = K.house(S, L.mid, { x: 800, open: true });
    var guest = K.person(S, house.inside, "kundin", { x: 800, y: 560, scale: 0.94, face: -1 });
    var lena = K.person(S, L.chars, "lena", { x: 420, y: 606, face: 1, mood: "happy" });
    var ask = S.cue("Darf ich", 0.4);
    var b = K.bubble(S, L.front, { x: 400, y: 236, w: 300, text: "Darf ich Ihnen den Termin per WhatsApp schicken?", side: "right", tone: "green" });
    S.show(b, ask - 0.2, "pop");
    lena.talk(ask - 0.1, 2.2);
    var yes = Math.min(S.speechEnd + 0.2, ask + 2.4);
    var b2 = K.bubble(S, L.front, { x: 790, y: 150, w: 150, text: "Gern!", side: "left" });
    S.show(b2, yes, "pop");
    guest.mood("happy", yes);
    guest.talk(yes, 0.6);
    var ph = K.phone(S, L.top, { x: 160, y: 380, scale: 0.55, r: -6 });
    S.show(ph.a, yes + 0.4, "rise");
    ph.header("Kundin");
    var msg = K.chatMsg(S, ph.screen, 70, "Ihr Termin: Do, 18:00 Uhr. Bis dann!", "me", { w: 200 });
    S.show(msg, yes + 0.8, "rise");
    S.sound("message", yes + 0.8, 0.6);
  };

  /** Loeschen gewuenscht: sofort an die Leitung - die Daten verschwinden. */
  ARTS["daten-loeschen"] = function (S, L) {
    K.backdrop(S, L.bg, "plain");
    var guest = K.person(S, L.chars, "weber", { x: 150, y: 640, scale: 0.85, face: 1 });
    S.show(guest.root, S.t(0.2), "rise");
    var b = K.bubble(S, L.front, { x: 170, y: 300, w: 330, text: "Bitte löschen Sie meine Daten.", side: "right" });
    var said = S.cue("gelöscht", 0.35);
    S.show(b, said - 0.5, "pop");
    guest.talk(said - 0.4, 1.2);
    var card = dataCard(S, L.mid, 480, 400);
    S.show(card, S.t(0.5), "pop");
    var boss = K.token(S, L.mid, "person", { x: 780, y: 180, r: 56, label: "Leitung" });
    var send = S.cue("Leitung", 0.75);
    S.show(boss, send - 0.4, "pop");
    K.arrow(S, L.front, 560, 340, 720, 220, send, { bend: -40 });
    var bin = K.token(S, L.mid, "trash", { x: 780, y: 470, r: 56 });
    S.show(bin, send + 0.4, "pop");
    card.set({ x: 780, y: 470, s: 0.2, r: 20 }, send + 0.9, 0.7, "in");
    card.to("o", 0, send + 1.5, 0.2);
    S.sound("trash", send + 1.5, 0.6);
    K.check(S, L.top, 840, 130, send + 1.8, 24);
  };

  ARTS["dialog-datenschutz"] = function (S, L, ctx) {
    A.dialog(S, L, ctx, {
      who: "kundin",
      situationAction: "Für den Termin: Handynummer notiert",
      wrongAction: "3 Wochen später: Anruf mit neuem Angebot",
      guestWrong: "angry",
    });
  };
})();
