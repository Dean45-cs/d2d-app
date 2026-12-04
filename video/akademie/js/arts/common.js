/*
 * Gemeinsame Bilder und Vorlagen: Ersatzbild, Verbotsreihe (nogo), Comic
 * fuer die Beispiele (dialog), Quiz am Ende, Titelbilder der roten Linien.
 *
 * Ein Bild ist eine Funktion (S, L, ctx): S = Szene (Zeiten, Wort-Cues,
 * Akteure), L = Ebenen der Bildflaeche (bg, mid, chars, front, top),
 * ctx = { visual, video, red }.
 */
(function () {
  "use strict";

  var E = window.E;
  var K = window.K;
  var C = K.C;
  var ARTS = (window.ARTS = window.ARTS || {});
  var A = (window.A = window.A || {});

  /** Text in Anfuehrungszeichen herausziehen (fuer Sprechblasen). */
  A.quote = function (text) {
    var m = /„([^“]+)“/.exec(text || "");
    return m ? m[1] : null;
  };

  /** Ersatz, falls ein Bild fehlt: ruhige Flaeche mit einem Zeichen. */
  ARTS.fallback = function (S, L, ctx) {
    K.backdrop(S, L.bg, ctx.red ? "red" : "plain", L.w, L.h);
    var icon = { do: "check", dont: "x", info: "i" }[ctx.visual.rule] || "star";
    var t = K.token(S, L.mid, icon, { x: L.w / 2, y: L.h / 2, r: 110 });
    S.show(t, S.t(0.4), "pop");
  };

  /**
   * Verbotsreihe: Lena links, rechts Plaketten mit Dingen, die nicht gehen -
   * jede bekommt ihr Verbotszeichen, wenn das Wort faellt.
   * items: [{ icon, label, cue }]
   */
  A.nogo = function (S, L, ctx, items, opts) {
    opts = opts || {};
    K.backdrop(S, L.bg, ctx.red ? "red" : "plain", L.w, L.h);
    var lena = K.person(S, L.chars, "lena", { x: 170, y: 600, scale: 0.92, face: 1 });
    S.show(lena.root, S.t(0.2), "rise");
    var n = items.length;
    var span = 600;
    var x0 = 600 - ((n - 1) * span) / (n > 2 ? n - 1 : 2) / 2;
    var step = n > 1 ? Math.min(220, span / (n - 1)) : 0;
    var start = 610 - ((n - 1) * step) / 2;
    items.forEach(function (item, i) {
      var tk = K.token(S, L.mid, item.icon, { x: start + i * step, y: opts.y || 280, r: opts.r || 74, label: item.label });
      S.show(tk, S.t(0.4 + i * 0.15), "pop");
      var at = S.cue(item.cue || item.label, 0.2 + (0.6 * (i + 0.5)) / n);
      K.forbid(S, L.front, tk, at);
      lena.head.to("r", -7, at + 0.3, 0.14, "out").to("r", 7, at + 0.44, 0.16, "inOut").to("r", 0, at + 0.6, 0.2, "inOut");
    });
    if (opts.extra) opts.extra(S, L, lena);
    lena.mood("neutral", S.t(0));
    lena.arm("L", 30, S.f(0.1), 0.5, "soft");
    return { lena: lena, x0: x0 };
  };

  /* --------------------------- Comic: Beispiel ---------------------------- */

  /**
   * Beispiel an der Tuer als Comic (breite Flaeche 1720 x 640):
   *  Absatz 0: die Lage (Tuer geht auf, Kunde sagt etwas)
   *  Absatz 1: "So nicht" - Lenas Blase rot, Stempel, Kunde verstimmt
   *  Absatz 2: "So geht's" - Lenas Blase gruen, Haken, Kunde zufrieden
   * cfg: { who, vp (Berater, Standard "lena"), situationAction (statt Sprechblase),
   *        wrongAction, rightAction, leave (Lena geht am Ende), shout (Kunde schimpft) }
   */
  A.dialog = function (S, L, ctx, cfg) {
    var v = ctx.visual;
    cfg = cfg || {};
    K.backdrop(S, L.bg, "street", L.w, L.h);
    var house = K.house(S, L.mid, { x: 1250, number: cfg.number || "7", names: cfg.names || ["Weber", "Yilmaz", "Krause"], mailbox: false });
    var guest = K.person(S, house.inside, cfg.who || "kundin", { x: 1250, y: 560, scale: 0.94, face: -1 });
    guest.root.base.o = 0;
    var lena = K.person(S, L.chars, cfg.vp || "lena", { x: 420, y: 606, face: 1 });
    var b0 = S.beat(0);
    var b1 = S.beat(1);
    var b2 = S.beat(2);
    var end = S.end;

    // Lage: Lena kommt, klingelt (links der Tuer), tritt zurueck, die Tuer geht auf.
    var bellX = house.bell.x;
    lena.walk(bellX - 76, S.t(0.05), 1.5);
    var ringAt = Math.max(S.t(1.6), Math.min(b0 + 0.4, S.t(2.2)));
    lena.arm("R", -168, ringAt - 0.3, 0.35);
    lena.arm("R", -8, ringAt + 0.45, 0.4, "inOut");
    house.ring(ringAt);
    lena.root.to("x", 880, ringAt + 0.6, 0.6, "inOut");
    house.open(ringAt + 0.6);
    guest.root.to("o", 1, ringAt + 0.75, 0.3);
    var saidAt = ringAt + 1.3;
    var q0 = A.quote(v.situation);
    var guestBubble = null;
    if (q0) {
      guestBubble = K.bubble(S, L.front, { x: 1205, y: 238, w: 470, text: q0, side: "left" });
      S.show(guestBubble, Math.max(saidAt, S.cue(q0.split(" ")[0], 0.4)), "pop");
      guest.talk(Math.max(saidAt, S.cue(q0.split(" ")[0], 0.4)), 1.6);
      if (cfg.shout) {
        guest.mood("angry", saidAt);
        guest.arm("R", 120, saidAt, 0.4);
        S.shake(guestBubble, saidAt + 0.3, 0.4, 5);
      }
      S.hide(guestBubble, b1 - 0.3);
    } else {
      var cap = K.label(S, L.front, cfg.situationAction || v.situation, { x: 860, y: 70, tone: "white", size: 24, w: cfg.situationW });
      S.show(cap, S.t(0.4), "drop");
      S.hide(cap, b1 - 0.3);
    }
    guest.mood(cfg.guestMood || "neutral", ringAt + 0.8);

    // So nicht
    var chipNo = K.label(S, L.top, "So nicht", { x: 140, y: 64, tone: "red", size: 24 });
    S.show(chipNo, b1 - 0.1, "pop");
    S.hide(chipNo, b2 - 0.3);
    var q1 = A.quote(v.wrong);
    var wrong = q1
      ? K.bubble(S, L.front, { x: 930, y: 250, w: 560, text: q1, tone: "red", side: "left" })
      : K.label(S, L.front, cfg.wrongAction || v.wrong, { x: 860, y: 150, tone: "red", size: 24, w: cfg.wrongW });
    S.show(wrong, b1 + 0.1, q1 ? "pop" : "drop");
    if (q1) lena.talk(b1 + 0.15, Math.min(2.4, b2 - b1 - 0.8));
    if (cfg.wrongMood) lena.mood(cfg.wrongMood, b1);
    if (cfg.wrongArm) lena.arm("R", cfg.wrongArm, b1 + 0.1, 0.4);
    var stampNo = K.stamp(S, L.top, "SO NICHT", { x: q1 ? 700 : 860, y: q1 ? 150 : 150, size: 40, r: -10 });
    S.stamp(stampNo, Math.min(b1 + 1.6, b2 - 1.2), wrong);
    guest.mood(cfg.guestWrong || "angry", b1 + 0.9);
    S.hide(wrong, b2 - 0.3);
    S.hide(stampNo, b2 - 0.3);
    lena.mood("neutral", b2 - 0.2);
    if (cfg.wrongArm) lena.arm("R", -8, b2 - 0.3, 0.3, "inOut");

    // So geht's
    var chipYes = K.label(S, L.top, "So geht’s", { x: 150, y: 64, tone: "green", size: 24 });
    S.show(chipYes, b2 - 0.1, "pop");
    var q2 = A.quote(v.right);
    var right = q2
      ? K.bubble(S, L.front, { x: 930, y: 250, w: 600, text: q2, tone: "green", side: "left", size: q2.length > 150 ? 22 : 25 })
      : K.label(S, L.front, cfg.rightAction || v.right, { x: 860, y: 150, tone: "green", size: 24, w: cfg.rightW });
    S.show(right, b2 + 0.1, q2 ? "pop" : "drop");
    if (q2) lena.talk(b2 + 0.15, Math.min(3.4, end - b2 - 1));
    lena.mood("happy", b2 + 0.1);
    if (cfg.rightArm !== false) lena.arm("R", cfg.rightArm || -60, b2 + 0.2, 0.45);
    guest.mood("happy", b2 + 1.2);
    guest.nod(b2 + 1.4);
    K.check(S, L.top, q2 ? 1570 : 1420, q2 ? 70 : 150, Math.max(b2 + 1.6, S.end - 1.6), 40);
    if (cfg.leave) {
      lena.arm("R", -8, end - 1.6, 0.3, "inOut");
      lena.turn(-1, end - 1.4, 0.3);
      lena.walk(300, end - 1.2, 1.2);
    }
    return { lena: lena, guest: guest, house: house };
  };

  /* --------------------------- Quiz am Ende -------------------------------- */

  ARTS.quiz = function (S, L) {
    K.backdrop(S, L.bg, "plain", L.w, L.h);
    var ph = K.phone(S, L.mid, { x: 620, y: 330, scale: 0.98, r: -4 });
    S.show(ph.a, S.t(0.2), "rise");
    var scr = ph.screen;
    K.txt(scr, 20, 34, "Quiz", 26, 800, C.ink);
    K.txt(scr, 20, 58, "Frage 3 von 6", 14, 700, C.inkSoft);
    var bar = E.g(scr, { transform: "translate(20 72)" });
    E.svg("rect", { width: 230, height: 8, rx: 4, fill: "#dfe8e2" }, bar);
    var fillG = E.g(bar);
    E.svg("rect", { width: 230, height: 8, rx: 4, fill: C.green }, fillG);
    var fill = S.actor(fillG, { sx: 0.33 });
    fill.to("sx", 0.5, S.f(0.45), 0.6);
    E.text(scr, 18, 96, 236, 120, "Wie stellst du dich an der Tür richtig vor?", "font:800 19px/1.3 Inter,sans-serif;color:" + C.ink);
    var opts = ["„Entschuldigung, dass ich störe …“", "Vorname, CarlssonSales und Anliegen – mit Ausweis", "Erst nach der Stromrechnung fragen"];
    var rows = opts.map(function (o, i) {
      var g = E.g(scr);
      var a = S.actor(g, { x: 18, y: 196 + i * 86 });
      var bg = E.svg("rect", { width: 234, height: 72, rx: 16, fill: "#ffffff", stroke: "#dfe8e2", "stroke-width": 2 }, g);
      E.text(g, 14, 10, 206, 60, E.esc(o), "font:600 15px/1.3 Inter,sans-serif;color:" + C.ink);
      a.bg = bg;
      S.show(a, S.t(0.6 + i * 0.12), "rise");
      return a;
    });
    var pick = S.f(0.35);
    var finger = E.g(L.top);
    E.draw(finger, '<circle r="26" fill="#ffffff" fill-opacity="0.55" stroke="#13261c" stroke-width="3"/>');
    var fa = S.actor(finger, { x: 860, y: 600, o: 0 });
    fa.to("o", 1, pick - 0.8, 0.3).set({ x: 640, y: 360 }, pick - 0.8, 0.7, "inOut");
    fa.to("s", 0.8, pick - 0.05, 0.1).to("s", 1, pick + 0.08, 0.2);
    fa.to("o", 0, pick + 0.8, 0.3);
    rows[1].paint = function (st, t) {
      var on = t >= pick;
      rows[1].bg.setAttribute("fill", on ? "#d9f5e3" : "#ffffff");
      rows[1].bg.setAttribute("stroke", on ? C.green : "#dfe8e2");
    };
    S.sound("tap", pick, 0.8);
    K.check(S, L.top, 790, 360, pick + 0.25, 30);
    var badge = K.label(S, L.top, "Bestanden", { x: 300, y: 160, tone: "green", size: 34 });
    S.show(badge, S.f(0.75), "pop");
    K.sparkle(S, L.top, 300, 160, S.f(0.75) + 0.2, 120, C.green);
    var trophy = K.token(S, L.mid, "star", { x: 250, y: 420, r: 78, color: C.amber });
    S.show(trophy, S.f(0.8), "pop");
  };

  /* ----------------------- Titel der roten Linien ------------------------- */

  ARTS["redlines-hero"] = function (S, L) {
    K.backdrop(S, L.bg, "red", L.w, L.h);
    var icons = ["badge", "house", "people", "pen", "clockFast", "doc", "calendar", "phone", "chat", "cash"];
    var center = E.g(L.mid);
    var ca = S.actor(center, { x: 480, y: 320 });
    E.svg("circle", { r: 120, fill: "#ffffff", filter: "url(#soft)" }, center);
    E.svg("circle", { r: 92, fill: "none", stroke: C.red, "stroke-width": 18 }, center);
    E.svg("path", { d: "M-62 -62L62 62", stroke: C.red, "stroke-width": 18, "stroke-linecap": "round" }, center);
    S.show(ca, S.t(0.3), "pop");
    icons.forEach(function (name, i) {
      var ang = (i / icons.length) * Math.PI * 2 - Math.PI / 2;
      var tk = K.token(S, L.mid, name, { x: 480 + Math.cos(ang) * 230, y: 320 + Math.sin(ang) * 230, r: 38, color: C.red });
      S.show(tk, S.t(0.6 + i * 0.12), "pop");
      S.live(tk, function (at, st) {
        var a2 = ang + at * 0.12;
        st.x = 480 + Math.cos(a2) * 230;
        st.y = 320 + Math.sin(a2) * 230;
      });
    });
  };

  ARTS["redlines-outro"] = function (S, L) {
    K.backdrop(S, L.bg, "red", L.w, L.h);
    var lena = K.person(S, L.chars, "lena", { x: 300, y: 600, face: 1 });
    S.show(lena.root, S.t(0.2), "rise");
    lena.mood("happy", S.t(0.3));
    lena.arm("R", -150, S.f(0.2), 0.5);
    var shield = K.token(S, L.mid, "shield", { x: 640, y: 300, r: 120, color: C.red });
    S.show(shield, S.t(0.5), "pop");
    var ok = K.label(S, L.top, "Keine Ausnahmen", { x: 640, y: 500, tone: "red", size: 30 });
    S.show(ok, S.f(0.3), "pop");
  };
})();
