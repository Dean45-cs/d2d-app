/*
 * Zeichenkasten, Teil 2: Dinge - Handy mit App, Papier mit Unterschrift,
 * Ausweise, Kalender, Uhr, Karte, Balken.
 */
(function () {
  "use strict";

  var E = window.E;
  var K = window.K;
  var C = K.C;

  function txt(parent, x, y, text, size, weight, color, anchor) {
    var t = E.svg("text", { x: x, y: y, "font-family": "Inter", "font-size": size, "font-weight": weight || 600, fill: color || C.ink, "text-anchor": anchor || "start" }, parent);
    t.textContent = text;
    return t;
  }
  K.txt = txt;

  /* --------------------------------- Handy -------------------------------- */

  /**
   * Handy (300 x 610), Mitte bei x,y. Rueckgabe: { a: Akteur, screen: Gruppe
   * (0..270 x 0..560, abgeschnitten), header(title) }.
   */
  K.phone = function (S, layer, opts) {
    opts = opts || {};
    var g = E.g(layer);
    var a = S.actor(g, { x: opts.x || 480, y: opts.y || 320, s: opts.scale || 1, r: opts.r || 0 });
    var W = 300;
    var H = 610;
    var body = E.g(g, { transform: "translate(" + -W / 2 + " " + -H / 2 + ")" });
    E.svg("rect", { width: W, height: H, rx: 46, fill: "#10161b", filter: "url(#soft)" }, body);
    E.svg("rect", { x: 4, y: 4, width: W - 8, height: H - 8, rx: 42, fill: "none", stroke: "#3a444d", "stroke-width": 2 }, body);
    var clip = K.id("ph");
    var cp = E.svg("clipPath", { id: clip }, body);
    E.svg("rect", { x: 15, y: 15, width: W - 30, height: H - 30, rx: 34 }, cp);
    var screen = E.g(body, { "clip-path": "url(#" + clip + ")" });
    var inner = E.g(screen, { transform: "translate(15 15)" });
    E.svg("rect", { width: W - 30, height: H - 30, fill: opts.dark ? "#0f1714" : "#f4f7f5" }, inner);
    // Statuszeile
    txt(inner, 26, 34, "10:24", 15, 700, opts.dark ? "#fff" : C.ink);
    E.svg("rect", { x: 98, y: 14, width: 74, height: 24, rx: 12, fill: "#10161b" }, inner);
    E.draw(inner, '<rect x="214" y="22" width="24" height="12" rx="3" fill="none" stroke="' + (opts.dark ? "#fff" : C.ink) + '" stroke-width="1.6"/><rect x="216.5" y="24.5" width="16" height="7" rx="1.5" fill="' + (opts.dark ? "#fff" : C.ink) + '"/><rect x="239" y="25.5" width="2" height="5" rx="1" fill="' + (opts.dark ? "#fff" : C.ink) + '"/>');
    var content = E.g(inner, { transform: "translate(0 54)" });
    return {
      a: a,
      screen: content,
      w: W - 30,
      h: H - 30 - 54,
      header: function (title, sub) {
        txt(content, 20, 34, title, 26, 800, C.ink);
        if (sub) txt(content, 20, 58, sub, 14, 600, C.inkSoft);
      },
    };
  };

  /** Zeile einer Liste im Handy (Tuerliste, Kontakte). */
  K.phoneRow = function (S, parent, y, opts) {
    var g = E.g(parent);
    var a = S.actor(g, { x: 12, y: y });
    E.svg("rect", { width: 246, height: 58, rx: 14, fill: "#ffffff" }, g);
    E.svg("circle", { cx: 30, cy: 29, r: 17, fill: opts.dot || "#e7f5ec" }, g);
    txt(g, 30, 35, opts.num || "", 15, 800, C.greenDeep, "middle");
    txt(g, 58, 26, opts.title || "", 15, 700, C.ink);
    txt(g, 58, 45, opts.sub || "", 12, 600, C.inkSoft);
    var chip = E.g(g, { transform: "translate(196 29)" });
    var chipA = S.actor(chip, { o: opts.chip ? 1 : 0 });
    var bg = E.svg("rect", { x: -40, y: -13, width: 80, height: 26, rx: 13, fill: opts.chipColor || "#e7f5ec" }, chip);
    var ct = txt(chip, 0, 5, opts.chip || "", 12, 800, opts.chipText || C.greenDeep, "middle");
    a.chip = chipA;
    a.setChip = function (text, color, textColor) {
      ct.textContent = text;
      bg.setAttribute("fill", color);
      ct.setAttribute("fill", textColor);
    };
    return a;
  };

  /* ------------------------------- Chat-Blase ------------------------------ */

  /** Nachricht im Handy-Chat. side: "me" (rechts, gruen) oder "them". */
  K.chatMsg = function (S, parent, y, text, side, opts) {
    opts = opts || {};
    var g = E.g(parent);
    var me = side === "me";
    var w = opts.w || 190;
    var a = S.actor(g, { x: me ? 270 - 14 - w : 14, y: y });
    var t = E.text(g, 0, 0, w, 200, E.esc(text), "font:600 14px/1.3 Inter,sans-serif;color:" + (me ? "#0b3a20" : C.ink) + ";padding:10px 12px;background:" + (me ? "#cff5dc" : "#ffffff") + ";border-radius:16px;box-sizing:border-box;width:" + w + "px");
    var h = t.div.getBoundingClientRect().height || 44;
    t.fo.setAttribute("height", h + 2);
    a.h = h;
    return a;
  };

  /* --------------------------------- Papier ------------------------------- */

  /**
   * Blatt Papier. opts: x, y (Mitte), w, h, title, lines (Anzahl), fields
   * ([{label, value}]), sign (Unterschriftszeile). Rueckgabe: Akteur mit
   * .sigPath (Unterschrift, zum Zeichnen), .titleNode, .fieldRows.
   */
  K.paper = function (S, layer, opts) {
    opts = opts || {};
    var w = opts.w || 330;
    var h = opts.h || 430;
    var g = E.g(layer);
    var a = S.actor(g, { x: opts.x || 480, y: opts.y || 320, r: opts.r || 0 });
    var p = E.g(g, { transform: "translate(" + -w / 2 + " " + -h / 2 + ")" });
    E.svg("rect", { width: w, height: h, rx: 14, fill: "#ffffff", filter: "url(#soft)" }, p);
    if (opts.fold !== false) E.svg("path", { d: "M" + (w - 46) + " 0h32a14 14 0 0 1 14 14v32z", fill: "#e9efeb" }, p);
    var head = E.g(p);
    var titleNode = null;
    if (opts.title) {
      E.svg("rect", { x: 24, y: 26, width: 30, height: 30, rx: 8, fill: opts.accent || C.green }, head);
      titleNode = txt(head, 66, 49, opts.title, opts.titleSize || 24, 800, C.ink);
    }
    var y = opts.title ? 86 : 30;
    var rows = [];
    (opts.fields || []).forEach(function (f) {
      var row = E.g(p);
      var ra = S.actor(row, { x: 0, y: y });
      txt(row, 24, 0, f.label, 12, 700, C.inkSoft);
      E.svg("rect", { x: 24, y: 8, width: w - 48, height: 30, rx: 8, fill: f.muted ? "#f1f3f2" : "#f3f9f5", stroke: "#dbe8e0" }, row);
      ra.value = txt(row, 36, 29, f.value || "", 15, 700, f.muted ? "#9aa7a0" : C.ink);
      rows.push(ra);
      y += 56;
    });
    for (var i = 0; i < (opts.lines || 0); i++) {
      var lw = (w - 48) * (0.6 + 0.4 * E.rand(i + 7));
      E.svg("rect", { x: 24, y: y + i * 22, width: lw, height: 8, rx: 4, fill: "#e3e9e5" }, p);
    }
    if (opts.sign) {
      var sy = h - 70;
      E.svg("path", { d: "M24 " + sy + "h" + (w - 48), stroke: "#9aa7a0", "stroke-width": 2 }, p);
      txt(p, 24, sy + 20, opts.signLabel || "Unterschrift", 12, 700, C.inkSoft);
      var sig = E.svg(
        "path",
        {
          d: "M40 " + (sy - 8) + "c10-28 20-34 22-18s-10 22 0 16 14-30 24-26-6 26 4 24 18-22 26-20 0 18 10 16 16-14 24-14",
          fill: "none",
          stroke: opts.signColor || "#1b4fb8",
          "stroke-width": 3.4,
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
        },
        p,
      );
      sig.setAttribute("stroke-dasharray", "600");
      sig.setAttribute("stroke-dashoffset", "600");
      a.sigPath = sig;
      a.sigY = sy;
    }
    a.titleNode = titleNode;
    a.rows = rows;
    a.w = w;
    a.h = h;
    a.inner = p;
    return a;
  };

  /** Unterschrift zeichnen. */
  K.sign = function (S, paper, t0, dur) {
    var a = S.drawPath(paper.sigPath, t0, dur || 1.1, "inOut");
    S.sound("scribble", t0, 0.7);
    return a;
  };

  /* -------------------------------- Ausweis -------------------------------- */

  /** Ausweiskarte (Firmenausweis oder Reisegewerbekarte). */
  K.idCard = function (S, layer, opts) {
    opts = opts || {};
    var g = E.g(layer);
    var a = S.actor(g, { x: opts.x || 480, y: opts.y || 320, r: opts.r || 0, s: opts.scale || 1 });
    var w = 340;
    var h = 214;
    var c = E.g(g, { transform: "translate(" + -w / 2 + " " + -h / 2 + ")" });
    var accent = opts.accent || C.green;
    E.svg("rect", { width: w, height: h, rx: 22, fill: "#ffffff", filter: "url(#soft)" }, c);
    E.svg("path", { d: "M0 22a22 22 0 0 1 22-22h296a22 22 0 0 1 22 22v34H0z", fill: accent }, c);
    txt(c, 22, 37, opts.header || "CarlssonSales", 18, 800, "#ffffff");
    if (opts.logo !== false) {
      E.draw(c, '<g transform="translate(300 28) scale(0.32)" fill="#fff"><path d="M32 0A32 32 0 1 0 64 32h-12A20 20 0 1 1 32 12z"/><circle cx="50" cy="13" r="7"/></g>');
    }
    // Foto - Lena oder Tom
    var tom = opts.who === "tom";
    E.svg("rect", { x: 22, y: 72, width: 96, height: 118, rx: 14, fill: "#e7f5ec" }, c);
    E.draw(
      c,
      tom
        ? '<circle cx="70" cy="118" r="26" fill="#d9a07a"/><path d="M43 114c0-24 12-35 27-35s27 11 27 35c-6-9-15-13-27-13s-21 4-27 13z" fill="#1e1e22"/><path d="M34 190c4-26 18-38 36-38s32 12 36 38z" fill="#2e9e8e"/>'
        : '<circle cx="70" cy="118" r="26" fill="#f2c6a6"/><path d="M40 120c0-30 14-44 30-44s30 14 30 44c-8-14-18-20-30-20s-22 6-30 20z" fill="#3a2621"/><path d="M34 190c4-26 18-38 36-38s32 12 36 38z" fill="#1aa75c"/>',
    );
    txt(c, 136, 98, opts.name || (tom ? "Tom Becker" : "Lena Schmidt"), 22, 800, C.ink);
    txt(c, 136, 122, opts.role || (tom ? "Vertriebspartner" : "Vertriebspartnerin"), 14, 600, C.inkSoft);
    txt(c, 136, 142, opts.role2 || "Strom & Gas", 14, 600, C.inkSoft);
    if (opts.qr !== false) {
      var qr = "";
      for (var i = 0; i < 7; i++) for (var j = 0; j < 7; j++) if (E.rand(i * 7 + j + 3) > 0.45 || (i < 2 && j < 2) || (i > 4 && j < 2) || (i < 2 && j > 4)) qr += '<rect x="' + (262 + j * 9) + '" y="' + (126 + i * 9) + '" width="8" height="8" rx="1.5"/>';
      E.draw(c, qr, { fill: C.ink });
    }
    E.svg("rect", { x: 136, y: 160, width: 110, height: 8, rx: 4, fill: "#e3e9e5" }, c);
    E.svg("rect", { x: 136, y: 176, width: 80, height: 8, rx: 4, fill: "#e3e9e5" }, c);
    a.w = w;
    a.h = h;
    return a;
  };

  /* ------------------------------- Kalender -------------------------------- */

  /** Wochenleiste Mo-So. Rueckgabe: Akteur mit .days[] (Akteure) und .cross(i, t0), .mark(i, t0). */
  K.week = function (S, layer, opts) {
    opts = opts || {};
    var g = E.g(layer);
    var a = S.actor(g, { x: opts.x || 480, y: opts.y || 200 });
    var names = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
    var size = opts.size || 104;
    var gap = 14;
    var total = names.length * size + (names.length - 1) * gap;
    a.days = names.map(function (name, i) {
      var d = E.g(g);
      var da = S.actor(d, { x: -total / 2 + i * (size + gap) + size / 2, y: 0 });
      var box = E.svg("rect", { x: -size / 2, y: -size / 2, width: size, height: size + 14, rx: 20, fill: "#ffffff", filter: "url(#lift)" }, d);
      E.svg("rect", { x: -size / 2, y: -size / 2, width: size, height: 30, rx: 20, fill: i === 6 ? "#ffd9d5" : "#dff3e6" }, d);
      E.svg("rect", { x: -size / 2, y: -size / 2 + 16, width: size, height: 14, fill: i === 6 ? "#ffd9d5" : "#dff3e6" }, d);
      txt(d, 0, -size / 2 + 22, name.toUpperCase(), 14, 800, i === 6 ? C.red : C.greenDeep, "middle");
      txt(d, 0, 30, String(10 + i), 40, 800, C.ink, "middle");
      da.box = box;
      return da;
    });
    a.size = size;
    return a;
  };

  /** Kalenderblatt (ein Tag). */
  K.dayPage = function (S, layer, opts) {
    var g = E.g(layer);
    var a = S.actor(g, { x: opts.x || 480, y: opts.y || 300, r: opts.r || 0 });
    var w = opts.w || 260;
    var h = opts.h || 280;
    E.svg("rect", { x: -w / 2, y: -h / 2, width: w, height: h, rx: 26, fill: "#ffffff", filter: "url(#soft)" }, g);
    E.svg("path", { d: "M" + -w / 2 + " " + (-h / 2 + 26) + "a26 26 0 0 1 26-26h" + (w - 52) + "a26 26 0 0 1 26 26v40h" + -w + "z", fill: opts.color || C.red }, g);
    txt(g, 0, -h / 2 + 46, (opts.head || "").toUpperCase(), 22, 800, "#ffffff", "middle");
    txt(g, 0, 40, opts.big || "", opts.bigSize || 110, 900, C.ink, "middle");
    if (opts.sub) txt(g, 0, h / 2 - 30, opts.sub, 22, 700, C.inkSoft, "middle");
    E.draw(g, '<circle cx="' + (-w / 2 + 50) + '" cy="' + (-h / 2 - 4) + '" r="9" fill="#5c6a63"/><circle cx="' + (w / 2 - 50) + '" cy="' + (-h / 2 - 4) + '" r="9" fill="#5c6a63"/>');
    return a;
  };

  /* --------------------------------- Uhr ---------------------------------- */

  /** Uhr mit Zeigern; .arc(fromH, toH, t0) zeichnet einen Bereich. */
  K.clock = function (S, layer, opts) {
    opts = opts || {};
    var g = E.g(layer);
    var a = S.actor(g, { x: opts.x || 480, y: opts.y || 320, s: opts.scale || 1 });
    var R = 130;
    E.svg("circle", { r: R + 16, fill: "#ffffff", filter: "url(#soft)" }, g);
    E.svg("circle", { r: R, fill: "#f6fbf8", stroke: "#dbe8e0", "stroke-width": 3 }, g);
    var arcs = E.g(g);
    for (var i = 0; i < 12; i++) {
      var ang = (i / 12) * Math.PI * 2;
      var x1 = Math.sin(ang) * (R - 10);
      var y1 = -Math.cos(ang) * (R - 10);
      var x2 = Math.sin(ang) * (R - (i % 3 === 0 ? 30 : 20));
      var y2 = -Math.cos(ang) * (R - (i % 3 === 0 ? 30 : 20));
      E.svg("path", { d: "M" + x1.toFixed(1) + " " + y1.toFixed(1) + "L" + x2.toFixed(1) + " " + y2.toFixed(1), stroke: C.inkSoft, "stroke-width": i % 3 === 0 ? 5 : 3, "stroke-linecap": "round" }, g);
    }
    var hourG = E.g(g);
    E.svg("rect", { x: -5, y: -70, width: 10, height: 80, rx: 5, fill: C.ink }, hourG);
    var minG = E.g(g);
    E.svg("rect", { x: -3.5, y: -104, width: 7, height: 114, rx: 3.5, fill: C.greenDeep }, minG);
    E.svg("circle", { r: 10, fill: C.ink }, g);
    a.hour = S.actor(hourG, { r: (opts.hour || 10) * 30 });
    a.minute = S.actor(minG, { r: 0 });
    a.arc = function (fromH, toH, t0, color) {
      var r = R - 44;
      var a0 = (fromH % 12) / 12 * Math.PI * 2;
      var span = ((toH - fromH) / 12) * Math.PI * 2;
      var a1 = a0 + span;
      var large = span > Math.PI ? 1 : 0;
      var d = "M" + (Math.sin(a0) * r).toFixed(1) + " " + (-Math.cos(a0) * r).toFixed(1) + "A" + r + " " + r + " 0 " + large + " 1 " + (Math.sin(a1) * r).toFixed(1) + " " + (-Math.cos(a1) * r).toFixed(1);
      var p = E.svg("path", { d: d, fill: "none", stroke: color || C.green, "stroke-width": 30, "stroke-linecap": "round", opacity: 0.85 }, arcs);
      S.drawPath(p, t0, 1.2, "inOut");
    };
    return a;
  };

  /* ---------------------------------- Karte ------------------------------- */

  /** Stadtplan mit eigenem Gebiet (gruen) und dem einer Kollegin (grau). */
  K.map = function (S, layer, opts) {
    opts = opts || {};
    var g = E.g(layer);
    var a = S.actor(g, { x: opts.x || 0, y: opts.y || 0 });
    E.svg("rect", { width: 960, height: 640, fill: "#eef3ea" }, g);
    var streets =
      '<g stroke="#ffffff" stroke-width="26" stroke-linecap="round" fill="none">' +
      '<path d="M-20 170C220 150 420 220 980 190"/><path d="M-20 430C260 470 520 380 980 430"/><path d="M180 -20C210 200 160 420 230 660"/><path d="M520 -20C470 220 560 420 510 660"/><path d="M780 -20C800 240 740 420 820 660"/></g>' +
      '<g stroke="#dfe6dc" stroke-width="10" stroke-linecap="round" fill="none"><path d="M-20 300C200 290 300 330 600 300"/><path d="M640 300C760 310 860 280 980 300"/></g>';
    E.draw(g, streets);
    var blocks = "";
    for (var i = 0; i < 26; i++) {
      var bx = 40 + (i % 9) * 104 + E.rand(i) * 20;
      var by = 50 + Math.floor(i / 9) * 210 + E.rand(i + 30) * 40;
      blocks += '<rect x="' + bx + '" y="' + by + '" width="' + (36 + E.rand(i + 9) * 22) + '" height="' + (26 + E.rand(i + 19) * 18) + '" rx="6"/>';
    }
    E.draw(g, blocks, { fill: "#dde5d8" });
    var mine = E.svg("path", { d: "M120 110L470 90L505 330L440 520L140 500L95 300Z", fill: "#1fb35f", "fill-opacity": 0.2, stroke: "#1fb35f", "stroke-width": 6, "stroke-linejoin": "round" }, g);
    var other = E.svg("path", { d: "M545 100L860 120L880 520L520 530L560 330Z", fill: "#8b9a92", "fill-opacity": 0.18, stroke: "#8b9a92", "stroke-width": 6, "stroke-dasharray": "14 12", "stroke-linejoin": "round" }, g);
    a.mine = S.actor(mine);
    a.other = S.actor(other);
    return a;
  };

  /** Stecknadel (Ort) mit Gesicht oder Zeichen. */
  K.pin = function (S, layer, x, y, color, inner) {
    var g = E.g(layer);
    var a = S.actor(g, { x: x, y: y });
    E.svg("path", { d: "M0 0C-8 -14 -30 -30 -30 -54a30 30 0 0 1 60 0C30 -30 8 -14 0 0z", fill: color || C.green, filter: "url(#lift)" }, g);
    E.svg("circle", { cx: 0, cy: -54, r: 19, fill: "#ffffff" }, g);
    if (inner) K.icon(E.g(g, { transform: "translate(0 -54)" }), inner, 24, color || C.green, 2.4);
    return a;
  };

  /* --------------------------------- Balken ------------------------------- */

  /** Saeulen mit Beschriftung; values in [0..1]. Rueckgabe: Akteur mit .bars[]. */
  K.bars = function (S, layer, opts) {
    var g = E.g(layer);
    var a = S.actor(g, { x: opts.x || 200, y: opts.y || 500 });
    var bw = opts.width || 120;
    var gap = opts.gap || 70;
    var max = opts.height || 300;
    a.bars = opts.items.map(function (item, i) {
      var bg = E.g(g, { transform: "translate(" + i * (bw + gap) + " 0)" });
      var stack = E.g(bg);
      var sa = S.actor(stack, { sy: 0 });
      var y = 0;
      item.parts.forEach(function (part) {
        var hh = part.value * max;
        E.svg("rect", { x: 0, y: -y - hh, width: bw, height: hh, rx: 12, fill: part.color }, stack);
        if (part.label) {
          E.text(stack, 0, -y - hh / 2 - 16, bw, 34, E.esc(part.label), "font:800 15px/1.1 Inter,sans-serif;color:" + (part.labelColor || "#fff") + ";text-align:center");
        }
        y += hh;
      });
      txt(bg, bw / 2, 34, item.label, 20, 800, C.ink, "middle");
      if (item.value) {
        var vg = E.g(bg);
        var va = S.actor(vg, { x: bw / 2, y: -y - 22, o: 0 });
        txt(vg, 0, 0, item.value, 26, 900, item.valueColor || C.ink, "middle");
        sa.valueA = va;
      }
      return sa;
    });
    return a;
  };
})();
