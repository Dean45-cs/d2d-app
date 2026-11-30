/*
 * Zeichenkasten der Akademie-Videos: Figuren, Haus und Tuer, Himmel,
 * Sprechblasen, Symbole, Stempel, Haken - alles Vektor, alles animierbar.
 *
 * Bildflaeche (panel): 960 x 640, Boden bei y = 560. Figuren stehen mit den
 * Fuessen auf (0, 0) ihrer Gruppe und sind gut 300 hoch.
 */
(function () {
  "use strict";

  var E = window.E;
  var K = (window.K = {});

  /* -------------------------------- Farben -------------------------------- */

  K.C = {
    ink: "#13261c",
    inkSoft: "#4a5d52",
    paper: "#ffffff",
    mint: "#e7f5ec",
    green: "#1fb35f",
    greenDeep: "#128048",
    greenLight: "#c9f0d8",
    red: "#e5483d",
    redLight: "#ffd9d5",
    amber: "#f3b23c",
    blue: "#3d7be0",
    sky1: "#cfeee0",
    sky2: "#eef9f2",
    ground: "#d8d0c2",
    grass: "#9fd7a8",
  };
  var C = K.C;

  /* --------------------------------- Zeichen ------------------------------ */

  // 24er-Raster, Strich - wie die Zeichen der App.
  var ICONS = {
    check: '<path d="m4.75 12.75 4.5 4.5L19.25 6.75"/>',
    x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    i: '<path d="M12 10.5v7"/><circle cx="12" cy="6.4" r="1.25" fill="currentColor" stroke="none"/>',
    person: '<circle cx="12" cy="8" r="3.5"/><path d="M4.75 20c.7-3.6 3.6-6 7.25-6s6.55 2.4 7.25 6"/>',
    people:
      '<circle cx="9" cy="8.5" r="3"/><path d="M3 19.5c.6-3 2.9-5 6-5s5.4 2 6 5"/><circle cx="16.5" cy="7.5" r="2.5"/><path d="M15.5 13.2c3 .1 4.9 2 5.5 4.8"/>',
    cigarette:
      '<path d="M2.5 13.5h13v3.5h-13z"/><path d="M15.5 13.5h4v3.5h-4"/><path d="M17.5 10.5c0-1.6 1.6-1.6 1.6-3.2s-1.6-1.6-1.6-3.2"/><path d="M20.8 10.5c0-1.4 1.2-1.6 1.2-3"/>',
    burger:
      '<path d="M4 10.5c0-3.6 3.6-6 8-6s8 2.4 8 6z"/><path d="M3.5 13.5c1.3 0 1.3 1 2.6 1s1.3-1 2.6-1 1.3 1 2.6 1 1.3-1 2.6-1 1.3 1 2.6 1 1.3-1 2.6-1"/><path d="M4.5 16.5h15v1.2a2.3 2.3 0 0 1-2.3 2.3H6.8a2.3 2.3 0 0 1-2.3-2.3z"/>',
    gum: '<circle cx="12" cy="10.5" r="6.5"/><path d="M9.5 8.5a3 3 0 0 1 2.5-1.6"/><path d="M9 19.5h6"/><path d="M12 17v2.5"/>',
    bottle:
      '<path d="M10 2.75h4v4.5l2 3.25v10a1.75 1.75 0 0 1-1.75 1.75h-4.5A1.75 1.75 0 0 1 8 20.5v-10l2-3.25z"/><path d="M8 13.5h8"/>',
    pill: '<rect x="2.5" y="8.25" width="19" height="7.5" rx="3.75"/><path d="M12 8.25v7.5"/>',
    gift: '<rect x="4" y="10" width="16" height="10.5" rx="1.5"/><path d="M3 7h18v3H3z"/><path d="M12 7v13.5"/><path d="M12 7c-.8-2.6-4.6-3.6-4.6-1.3S12 7 12 7zM12 7c.8-2.6 4.6-3.6 4.6-1.3S12 7 12 7z"/>',
    ticket: '<path d="M3 7h18v3.2a1.8 1.8 0 0 0 0 3.6V17H3v-3.2a1.8 1.8 0 0 0 0-3.6z"/><path d="M14.5 7.5v1.5M14.5 11.25v1.5M14.5 15v1.5"/>',
    cash: '<rect x="2.5" y="6.5" width="19" height="11" rx="1.5"/><circle cx="12" cy="12" r="2.6"/><path d="M5.5 9.5v5M18.5 9.5v5"/>',
    card: '<rect x="2.5" y="5.5" width="19" height="13" rx="2"/><path d="M2.5 9.5h19"/><path d="M6 14.5h4.5"/>',
    keypad:
      '<rect x="5" y="2.5" width="14" height="19" rx="2.5"/><circle cx="9" cy="8" r=".9" fill="currentColor" stroke="none"/><circle cx="12" cy="8" r=".9" fill="currentColor" stroke="none"/><circle cx="15" cy="8" r=".9" fill="currentColor" stroke="none"/><circle cx="9" cy="11.5" r=".9" fill="currentColor" stroke="none"/><circle cx="12" cy="11.5" r=".9" fill="currentColor" stroke="none"/><circle cx="15" cy="11.5" r=".9" fill="currentColor" stroke="none"/><circle cx="9" cy="15" r=".9" fill="currentColor" stroke="none"/><circle cx="12" cy="15" r=".9" fill="currentColor" stroke="none"/><circle cx="15" cy="15" r=".9" fill="currentColor" stroke="none"/><circle cx="12" cy="18.5" r=".9" fill="currentColor" stroke="none"/>',
    camera: '<path d="M4 8h3l1.5-2.2h7L17 8h3a1 1 0 0 1 1 1v9.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.2" r="3.6"/>',
    video: '<rect x="2.5" y="6.5" width="13" height="11" rx="2"/><path d="m15.5 10.5 6-3v9l-6-3"/>',
    mail: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="m3.5 7 8.5 6.5L20.5 7"/>',
    sms: '<path d="M4 4.5h16a1 1 0 0 1 1 1v9.5a1 1 0 0 1-1 1H9.5L5 19.5V16H4a1 1 0 0 1-1-1V5.5a1 1 0 0 1 1-1z"/><path d="M7.5 8.5h9M7.5 11.75h6"/>',
    chat: '<path d="M5 18.5 3.5 21l.7-4A8 8 0 1 1 7.5 19.3"/><path d="M8.5 11h7M8.5 14h4"/>',
    phone:
      '<path d="M6.6 3.5h2.9l1.5 4-2 1.6a10.5 10.5 0 0 0 5.9 5.9l1.6-2 4 1.5v2.9a2 2 0 0 1-2 2A16.5 16.5 0 0 1 4.6 5.5a2 2 0 0 1 2-2z"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/><circle cx="12" cy="15.5" r="1.2" fill="currentColor" stroke="none"/>',
    shield: '<path d="M12 3.25 5 6v5.5c0 4.3 2.95 7.85 7 9.25 4.05-1.4 7-4.95 7-9.25V6l-7-2.75Z"/><path d="m9 12 2.1 2.1L15 10.2"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/>',
    clock: '<circle cx="12" cy="12" r="8.75"/><path d="M12 7.25V12l3.2 2"/>',
    house: '<path d="M4 11 12 4l8 7v9.5H4z"/><path d="M10 20.5v-5.5h4v5.5"/>',
    bolt: '<path d="M13 2.5 5.5 13.5H11l-1 8 7.5-11H12z"/>',
    flame:
      '<path d="M12 21.25c-3.9 0-6.5-2.6-6.5-6.2 0-3.4 2.6-5.2 3.6-8.3 2 1.6 2.2 3.4 2.2 3.4s1.8-1 1.8-4.4c3.3 2 5.4 5.7 5.4 9.3 0 3.6-2.6 6.2-6.5 6.2z"/>',
    euro: '<circle cx="12" cy="12" r="8.75"/><path d="M15 8.7a4.4 4.4 0 1 0 0 6.6M7.5 10.75h6M7.5 13.25h6"/>',
    doc: '<path d="M6.5 2.75h7.5l4 4v14.5H6.5z"/><path d="M14 2.75v4h4M9 11h6M9 14h6M9 17h4"/>',
    pen: '<path d="M4 20h4.25L19.4 8.85a2.12 2.12 0 0 0-3-3L5.25 17v3"/><path d="m14.75 7.5 3 3"/>',
    trash: '<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13.5h9l1-13.5"/>',
    send: '<path d="M3 11.5 21 3l-6.5 18-3-7.5z"/><path d="M11.5 13.5 21 3"/>',
    warning: '<path d="M12 4 21 19.5H3z"/><path d="M12 10v4.5"/><circle cx="12" cy="17" r=".9" fill="currentColor" stroke="none"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    question:
      '<circle cx="12" cy="12" r="8.75"/><path d="M9.6 9.6a2.45 2.45 0 1 1 3.5 2.2c-.7.35-1.1.9-1.1 1.7v.4"/><circle cx="12" cy="16.9" r=".95" fill="currentColor" stroke="none"/>',
    globe:
      '<circle cx="12" cy="12" r="8.75"/><path d="M3.5 12h17M12 3.25c2.4 2.5 3.4 5.5 3.4 8.75s-1 6.25-3.4 8.75c-2.4-2.5-3.4-5.5-3.4-8.75S9.6 5.75 12 3.25z"/>',
    battery: '<rect x="2.5" y="7.5" width="17" height="9" rx="2"/><path d="M21.5 10.5v3"/>',
    archive: '<rect x="3" y="4.5" width="18" height="4.5" rx="1"/><path d="M4.5 9v10.5h15V9M10 12.5h4"/>',
    tag: '<path d="M3.5 12.5v-8h8l9 9-8 8z"/><circle cx="8" cy="8.5" r="1.4"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20Z"/>',
    star: '<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8z"/>',
    megaphone: '<path d="M3.5 10v4h3l9 5V5l-9 5z"/><path d="M6.5 14v4.5h3V15.6"/><path d="M19 9.5a3 3 0 0 1 0 5"/>',
    scale: '<path d="M12 3.5v17M7 20.5h10M4.5 7.5h15"/><path d="M4.5 7.5 2 13.5a2.6 2.6 0 0 0 5 0zM19.5 7.5 17 13.5a2.6 2.6 0 0 0 5 0z"/>',
    map: '<path d="M3.5 6.5 9 4l6 2.5L20.5 4v13.5L15 20l-6-2.5L3.5 20z"/><path d="M9 4v13.5M15 6.5V20"/>',
    pin: '<path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
    badge: '<rect x="4.5" y="6.5" width="15" height="14" rx="2"/><path d="M9.5 3.5h5v4h-5z"/><circle cx="12" cy="12" r="2.2"/><path d="M8.5 17.5c.6-1.7 1.9-2.6 3.5-2.6s2.9.9 3.5 2.6"/>',
    bell: '<path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 1.5h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    smile: '<circle cx="12" cy="12" r="8.75"/><path d="M8.5 14.2c.9 1.3 2.1 2 3.5 2s2.6-.7 3.5-2"/><circle cx="9.3" cy="10" r=".9" fill="currentColor" stroke="none"/><circle cx="14.7" cy="10" r=".9" fill="currentColor" stroke="none"/>',
    clockFast: '<circle cx="13" cy="12.5" r="7.75"/><path d="M13 8.5v4l2.5 1.6M2.5 8.5h3M1.5 12.5h3M2.5 16.5h3"/>',
    refresh: '<path d="M20 11.5a8 8 0 0 0-14.5-4.2L4 9"/><path d="M4 4.5V9h4.5M4 12.5a8 8 0 0 0 14.5 4.2L20 15"/><path d="M20 19.5V15h-4.5"/>',
    plug: '<path d="M9 3v5M15 3v5M6.5 8h11v3.5a5.5 5.5 0 0 1-11 0zM12 17v4"/>',
    board: '<rect x="3.5" y="4" width="17" height="11.5" rx="1.5"/><path d="M12 15.5v4.5M8 20h8M7 12l3-3 2.5 2.5L17 7"/>',
    door: '<path d="M5.5 21V4.75A1.75 1.75 0 0 1 7.25 3h9.5a1.75 1.75 0 0 1 1.75 1.75V21"/><path d="M3.5 21h17"/><circle cx="15" cy="12.5" r="1.1" fill="currentColor" stroke="none"/>',
    leaf: '<path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15"/><path d="M5 19c3-4 6-7 10-9"/>',
    news: '<rect x="3.5" y="5" width="13.5" height="14.5" rx="1.5"/><path d="M17 8.5h2.25a1.25 1.25 0 0 1 1.25 1.25V17.5a2 2 0 0 1-4 0M6.5 8.5h7M6.5 12h7M6.5 15.5h4.5"/>',
    lockData: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3M12 14.5v2.5"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3.5a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2V17h5v-.5c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3.5z"/>',
  };
  K.ICONS = ICONS;

  /** Zeichen als SVG-Gruppe: Mitte bei (0,0), Groesse size. */
  K.icon = function (parent, name, size, color, width) {
    var s = size / 24;
    return E.draw(parent, ICONS[name] || ICONS.question, {
      transform: "translate(" + -size / 2 + " " + -size / 2 + ") scale(" + s + ")",
      fill: "none",
      stroke: color || C.ink,
      "stroke-width": width || 1.9,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
    });
  };

  /* -------------------------------- Hilfen -------------------------------- */

  var uid = 0;
  K.id = function (prefix) {
    uid += 1;
    return (prefix || "k") + uid;
  };

  /** Weicher Schatten als Filter - einmal je Bildflaeche. */
  K.defs = function (svg) {
    var defs = E.svg("defs", null, svg);
    defs.innerHTML =
      '<filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#0b3320" flood-opacity="0.18"/></filter>' +
      '<filter id="lift" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#0b3320" flood-opacity="0.22"/></filter>' +
      '<filter id="glow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="14"/></filter>' +
      '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe8d4"/><stop offset="1" stop-color="#eef9f3"/></linearGradient>' +
      '<linearGradient id="plain" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef8f2"/><stop offset="1" stop-color="#d9f0e3"/></linearGradient>' +
      '<linearGradient id="warm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd59a"/><stop offset="1" stop-color="#f3a75c"/></linearGradient>' +
      '<linearGradient id="redwash" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1ef"/><stop offset="1" stop-color="#ffdcd7"/></linearGradient>';
    return defs;
  };

  /* ----------------------------- Hintergruende ---------------------------- */

  /**
   * "street": Himmel, Wolken (ziehen langsam), Sonne, Haeuser in der Ferne,
   * Gehweg und Gras. "plain": ruhige Flaeche mit schwebenden Punkten
   * (fuer Dinge wie Handy, Vertrag, Kalender). "red": wie plain, rot getoent.
   */
  K.backdrop = function (S, layer, kind, w, h) {
    w = w || 960;
    h = h || 640;
    if (kind === "street") {
      E.svg("rect", { width: w, height: h, fill: "url(#sky)" }, layer);
      var sun = E.g(layer, { transform: "translate(" + (w - 150) + " 110)" });
      E.svg("circle", { r: 70, fill: "#fff6d8", opacity: 0.9 }, sun);
      E.svg("circle", { r: 46, fill: "#ffe6a3" }, sun);
      for (var i = 0; i < 3; i++) {
        var cloud = E.g(layer);
        var cx = (i * 0.37 + 0.12) * w;
        var cy = 70 + i * 42;
        cloud.innerHTML =
          '<g fill="#ffffff" opacity="0.92"><ellipse cx="0" cy="0" rx="58" ry="22"/><circle cx="-24" cy="-12" r="22"/><circle cx="12" cy="-20" r="28"/><circle cx="38" cy="-6" r="18"/></g>';
        var c = S.actor(cloud, { x: cx, y: cy, s: 0.8 + i * 0.15 });
        (function (start, speed) {
          S.live(c, function (at, st) {
            st.x = ((start + at * speed + 80) % (w + 200)) - 80;
          });
        })(cx, 6 + i * 3);
      }
      // Haeuser in der Ferne
      var far = E.g(layer, { opacity: 0.55 });
      var skyline = "";
      for (var j = 0; j < 9; j++) {
        var bw = 70 + E.rand(j + 3) * 60;
        var bh = 60 + E.rand(j + 11) * 70;
        var bx = j * 115 - 20;
        skyline +=
          '<rect x="' + bx + '" y="' + (470 - bh) + '" width="' + bw + '" height="' + bh + '" rx="6" fill="#a9d9c0"/>' +
          '<path d="M' + (bx - 6) + " " + (470 - bh) + " L" + (bx + bw / 2) + " " + (470 - bh - 34) + " L" + (bx + bw + 6) + " " + (470 - bh) + 'Z" fill="#94cdb0"/>';
      }
      far.innerHTML = skyline;
      // Voegel ziehen langsam ueber den Himmel, mit Fluegelschlag.
      for (var bi = 0; bi < 2; bi++) {
        var bird = E.g(layer);
        var wing = E.svg("path", { d: "M-12 0q6 -8 12 0q6 -8 12 0", fill: "none", stroke: "#4a6b5c", "stroke-width": 2.6, "stroke-linecap": "round" }, bird);
        var ba = S.actor(bird, { x: 0, y: 150 + bi * 36, s: 1 - bi * 0.25 });
        (function (path, a, speed, phase) {
          S.live(a, function (at, st) {
            st.x = ((at * speed + phase) % (w + 160)) - 80;
            st.y += Math.sin(at * 0.9 + phase) * 6;
            var flap = Math.sin(at * 9 + phase) > 0;
            path.setAttribute("d", flap ? "M-12 0q6 -8 12 0q6 -8 12 0" : "M-12 -4q6 6 12 4q6 -2 12 -4");
          });
        })(wing, ba, 22 + bi * 6, 260 + bi * 340);
      }
      E.svg("rect", { y: 470, width: w, height: 30, fill: C.grass }, layer);
      var flowers = "";
      for (var fi = 0; fi < Math.round(w / 60); fi++) {
        var fx = fi * 60 + E.rand(fi + 70) * 30;
        var col = ["#ffd257", "#ff8fa3", "#ffffff", "#b39ddb"][fi % 4];
        flowers += '<path d="M' + fx + ' 498v-14" stroke="#5aa36b" stroke-width="2"/><circle cx="' + fx + '" cy="482" r="4.5" fill="' + col + '"/>';
      }
      E.draw(layer, flowers);
      E.svg("rect", { y: 500, width: w, height: h - 500, fill: C.ground }, layer);
      var stones = "";
      for (var k = 0; k < 12; k++) stones += '<rect x="' + (k * 86 - 10) + '" y="' + 516 + '" width="78" height="3" rx="1.5" fill="#c9bfae"/>';
      for (var m = 0; m < 12; m++) stones += '<rect x="' + (m * 86 + 30) + '" y="' + 586 + '" width="78" height="3" rx="1.5" fill="#c9bfae"/>';
      E.draw(layer, stones);
      return;
    }
    E.svg("rect", { width: w, height: h, fill: kind === "red" ? "url(#redwash)" : "url(#plain)" }, layer);
    // feines Punktraster
    var dots = "";
    for (var y = 30; y < h; y += 40) for (var x = 30 + ((y / 40) % 2) * 20; x < w; x += 40) dots += '<circle cx="' + x + '" cy="' + y + '" r="1.6"/>';
    E.draw(layer, dots, { fill: kind === "red" ? "#f2b7b0" : "#b9e2c9", opacity: 0.55 });
    for (var n = 0; n < 9; n++) {
      var dot = E.g(layer);
      E.svg("circle", { r: 4 + E.rand(n) * 6, fill: kind === "red" ? "#ffb4ab" : "#9fe0b8", opacity: 0.5 }, dot);
      var d = S.actor(dot, { x: E.rand(n + 20) * w, y: E.rand(n + 40) * h });
      (function (bx, by, seed) {
        S.live(d, function (at, st) {
          st.x = bx + Math.sin(at * 0.35 + seed * 6) * 14;
          st.y = by + Math.cos(at * 0.28 + seed * 4) * 12;
        });
      })(d.base.x, d.base.y, E.rand(n + 60));
    }
  };

  /* ---------------------------------- Haus -------------------------------- */

  /**
   * Hausfront mit Tuer. opts: x (Mitte der Tuer), wall, door, number,
   * names (Klingelschilder), sign (Schild an der Tuer), mailbox, sticker,
   * cat, open (Tuer am Anfang offen).
   * Rueckgabe: { inside: Ebene fuer die Person im Flur, leaf: Tuerblatt,
   *   ring(t0), open(t0), close(t0), bellX, bellY }
   */
  K.house = function (S, layer, opts) {
    opts = opts || {};
    var dx = opts.x === undefined ? 640 : opts.x;
    var wall = opts.wall || "#f6e9d4";
    var trim = opts.trim || "#e6d2b2";
    var doorColor = opts.door || "#2f7152";
    var top = 236;
    var dw = 128;
    var dh = 560 - top;
    var g = E.g(layer);
    // Wand
    E.svg("rect", { x: dx - 360, y: -20, width: 1400, height: 580, fill: wall }, g);
    E.svg("rect", { x: dx - 360, y: 530, width: 1400, height: 30, fill: trim }, g);
    // Ziegel-Andeutung
    var bricks = "";
    for (var r = 0; r < 6; r++)
      for (var c = 0; c < 9; c++)
        if (E.rand(r * 9 + c) > 0.62)
          bricks += '<rect x="' + (dx - 340 + c * 150 + (r % 2) * 60) + '" y="' + (40 + r * 80) + '" width="54" height="16" rx="4"/>';
    E.draw(g, bricks, { fill: "#000", opacity: 0.035 });
    // Fenster links mit Vorhang, Pflanze, Katze
    var win = E.g(g, { transform: "translate(" + (dx - 380) + " 170)" });
    win.innerHTML =
      '<rect x="-8" y="-8" width="196" height="196" rx="16" fill="' + trim + '"/>' +
      '<rect width="180" height="180" rx="10" fill="#cfe7f2"/>' +
      '<rect width="180" height="180" rx="10" fill="url(#warm)" opacity="0.35"/>' +
      '<path d="M0 0h52c-6 60 8 120 -8 180H0z" fill="#f0d7a3"/><path d="M180 0h-52c6 60 -8 120 8 180h44z" fill="#f0d7a3"/>' +
      '<path d="M90 0v180M0 90h180" stroke="#ffffff" stroke-width="6" opacity="0.8"/>' +
      '<rect x="-14" y="176" width="208" height="14" rx="6" fill="' + trim + '"/>' +
      '<g transform="translate(140 176)"><path d="M-16 0h32l-4 -26h-24z" fill="#c8693f"/><path d="M0 -26c-14 -18 -18 -34 -6 -44 4 14 6 26 6 44z" fill="#3fa365"/><path d="M0 -26c10 -20 22 -28 30 -26 -4 16 -16 22 -30 26z" fill="#4fb873"/><path d="M0 -26c-18 -8 -30 -4 -34 2 12 6 24 4 34 -2z" fill="#38915a"/></g>';
    if (opts.cat !== false) {
      var cat = E.g(win, { transform: "translate(52 176)" });
      cat.innerHTML =
        '<path d="M-22 0c0-24 8-38 22-38s22 14 22 38z" fill="#3b3b44"/>' +
        '<circle cx="0" cy="-44" r="16" fill="#3b3b44"/><path d="M-14 -54l3-14 9 9zM14 -54l-3-14-9 9z" fill="#3b3b44"/>' +
        '<circle cx="-6" cy="-45" r="2.6" fill="#f5d36b"/><circle cx="6" cy="-45" r="2.6" fill="#f5d36b"/>';
      var tail = E.draw(cat, '<path d="M20 -4c18 -2 22 -22 12 -30" fill="none" stroke="#3b3b44" stroke-width="7" stroke-linecap="round"/>');
      var tailA = S.actor(tail);
      S.live(tailA, function (at, st) {
        st.r = Math.sin(at * 1.7) * 7;
      });
    }
    // Lampe ueber der Tuer
    var lamp = E.g(g, { transform: "translate(" + (dx + 96) + " 210)" });
    lamp.innerHTML =
      '<circle r="46" fill="#ffe7a8" opacity="0.45" filter="url(#glow)"/><rect x="-4" y="-34" width="8" height="20" rx="3" fill="#3a3f44"/><path d="M-14 -14h28l-6 26h-16z" fill="#3a3f44"/><rect x="-8" y="-10" width="16" height="18" rx="4" fill="#ffe08a"/>';
    // Rahmen und Flur
    E.svg("rect", { x: dx - dw / 2 - 16, y: top - 16, width: dw + 32, height: dh + 16, rx: 10, fill: trim }, g);
    var inside = E.g(g);
    E.svg("rect", { x: dx - dw / 2, y: top, width: dw, height: dh, fill: "url(#warm)" }, inside);
    E.draw(
      inside,
      '<rect x="' + (dx - 40) + '" y="' + (top + 40) + '" width="40" height="30" rx="3" fill="#c9844e" opacity="0.7"/>' +
        '<rect x="' + (dx - dw / 2) + '" y="' + (560 - 40) + '" width="' + dw + '" height="40" fill="#b96d3a" opacity="0.35"/>',
    );
    // Tuerblatt (dreht an der linken Kante nach innen - hinter die Person im Flur)
    var leafG = E.g(g);
    var leafInner = E.g(leafG);
    leafInner.innerHTML =
      '<rect width="' + dw + '" height="' + dh + '" rx="6" fill="' + doorColor + '"/>' +
      '<rect x="16" y="20" width="' + (dw - 32) + '" height="70" rx="8" fill="#bfe1f0" opacity="0.85"/>' +
      '<rect x="16" y="110" width="' + (dw - 32) + '" height="86" rx="8" fill="#000" opacity="0.12"/>' +
      '<rect x="16" y="214" width="' + (dw - 32) + '" height="86" rx="8" fill="#000" opacity="0.12"/>' +
      '<circle cx="' + (dw - 20) + '" cy="' + dh * 0.55 + '" r="7" fill="#e8c46a"/>' +
      '<rect width="' + dw + '" height="' + dh + '" rx="6" fill="#000" opacity="0" class="shade"/>';
    var leaf = S.actor(leafG, { x: dx - dw / 2, y: top, sx: 1 });
    var person = E.g(g); // Platz fuer die Person im Flur
    var personA = S.actor(person);
    var shade = leafInner.querySelector(".shade");
    leaf.paint = function (st) {
      shade.setAttribute("opacity", ((1 - st.sx) * 0.35).toFixed(3));
    };
    // Schild an der Tuer
    if (opts.sign) {
      var sign = E.g(leafInner, { transform: "translate(" + dw / 2 + " 150)" });
      E.svg("rect", { x: -56, y: -26, width: 112, height: 52, rx: 8, fill: "#fff7e6", stroke: "#c0392b", "stroke-width": 3 }, sign);
      E.text(sign, -52, -22, 104, 48, E.esc(opts.sign), "font:800 15px/1.15 Inter,sans-serif;color:#b3261e;text-align:center;display:flex;align-items:center;justify-content:center;height:44px;text-transform:uppercase;letter-spacing:.02em");
    }
    // Dasselbe Tuerblatt noch einmal vor dem Flur: Solange die Tuer nicht
    // ganz offen ist, verdeckt es die Person dahinter - beim Oeffnen kommt
    // sie Stueck fuer Stueck zum Vorschein, beim Schliessen verschwindet sie
    // dahinter. In den letzten Grad Oeffnung blendet es aus (dann gilt das
    // hintere Blatt, das am Rand hinter der Person steht).
    var frontG = leafG.cloneNode(true);
    g.appendChild(frontG);
    var frontShade = frontG.querySelector(".shade");
    var front = S.actor(frontG, { x: dx - dw / 2, y: top });
    front.fx.push(function (st, t) {
      st.sx = leaf.get("sx", t);
      st.o = E.clamp((st.sx - 0.16) / 0.12);
    });
    front.paint = function (st) {
      frontShade.setAttribute("opacity", ((1 - st.sx) * 0.35).toFixed(3));
    };
    // Hausnummer und Klingel
    var plateX = dx - dw / 2 - 52;
    var plate = E.g(g, { transform: "translate(" + plateX + " 300)" });
    plate.innerHTML =
      '<rect x="-24" y="-80" width="48" height="38" rx="8" fill="#2c3e35"/>' +
      '<text x="0" y="-52" text-anchor="middle" font-family="Inter" font-weight="800" font-size="22" fill="#fff">' + E.esc(opts.number || "12") + "</text>" +
      '<rect x="-22" y="-26" width="44" height="' + 28 * (opts.names || ["Weber", "Yilmaz", "Krause"]).length + '" rx="7" fill="#d9dde0"/>';
    var names = opts.names || ["Weber", "Yilmaz", "Krause"];
    var bells = [];
    names.forEach(function (name, n) {
      var row = E.g(plate, { transform: "translate(0 " + (-12 + n * 28) + ")" });
      E.svg("rect", { x: -18, y: -9, width: 24, height: 18, rx: 3, fill: "#ffffff" }, row);
      E.svg("text", { x: -6, y: 4, "text-anchor": "middle", "font-family": "Inter", "font-size": 7.5, "font-weight": 700, fill: "#4a5d52" }, row).textContent = name;
      var btn = E.g(row, { transform: "translate(13 0)" });
      E.svg("circle", { r: 5.5, fill: "#9aa3a8" }, btn);
      var glow = E.svg("circle", { r: 5.5, fill: "#ffd257" }, btn);
      var ga = S.actor(glow, { o: 0 });
      bells.push({ glow: ga, x: plateX + 13, y: 300 - 12 + n * 28 });
    });
    // Briefkasten
    if (opts.mailbox) {
      var mb = E.g(g, { transform: "translate(" + (dx + 170) + " 400)" });
      mb.innerHTML =
        '<rect x="-46" y="-34" width="92" height="68" rx="10" fill="#d4a52c"/><rect x="-30" y="-18" width="60" height="8" rx="4" fill="#5b4510"/>' +
        '<rect x="-4" y="34" width="8" height="126" fill="#6b5d4f"/>';
      if (opts.sticker) {
        E.svg("rect", { x: -38, y: 2, width: 76, height: 24, rx: 4, fill: "#ffffff" }, mb);
        E.text(mb, -38, 2, 76, 24, E.esc(opts.sticker), "font:800 8.5px/1.1 Inter,sans-serif;color:#b3261e;text-align:center;height:24px;display:flex;align-items:center;justify-content:center");
      }
    }
    // Fussmatte
    E.draw(
      g,
      '<rect x="' + (dx - 84) + '" y="562" width="168" height="18" rx="6" fill="#8a6a4a"/><text x="' + dx + '" y="575" text-anchor="middle" font-family="Inter" font-weight="800" font-size="10" fill="#e8d6bd" letter-spacing="1.5">WILLKOMMEN</text>',
    );

    var api = {
      group: g,
      inside: person,
      leaf: leaf,
      doorX: dx,
      doorTop: top,
      bell: bells[opts.ring === undefined ? 0 : opts.ring],
      /** Klingeln: Knopf leuchtet, Schallwellen, Ton. */
      ring: function (t0) {
        var b = api.bell;
        b.glow.to("o", 1, t0, 0.08, "linear").to("o", 0, t0 + 0.9, 0.4);
        for (var w2 = 0; w2 < 3; w2++) {
          var wave = E.svg("circle", { cx: b.x, cy: b.y, r: 10, fill: "none", stroke: "#f3b23c", "stroke-width": 3 }, layer);
          var wa = S.actor(E.g(layer), { o: 0 });
          wa.node.appendChild(wave);
          (function (a, delay) {
            a.base.s = 1;
            a.node.setAttribute("transform-origin", b.x + " " + b.y);
            a.to("o", 1, t0 + delay, 0.05, "linear").to("o", 0, t0 + delay + 0.1, 0.7, "out");
            a.fx.push(function (st, t) {
              var p = E.clamp((t - t0 - delay) / 0.8);
              wave.setAttribute("r", (10 + p * 46).toFixed(1));
            });
          })(wa, w2 * 0.22);
        }
        S.sound("bell", t0, 0.8);
      },
      open: function (t0, dur) {
        personA.to("o", 1, t0, 0);
        leaf.to("sx", 0.16, t0, dur || 0.9, "inOut");
        S.sound("door", t0, 0.7);
      },
      /** Tuer zu: wer im Flur steht, verschwindet dahinter (auch Arme, die ueber den Rahmen ragen). */
      close: function (t0, dur) {
        dur = dur || 0.7;
        leaf.to("sx", 1, t0, dur, "in");
        personA.to("o", 0, t0 + dur * 0.7, dur * 0.3, "linear");
        S.sound("doorClose", t0 + dur - 0.05, 0.8);
      },
    };
    if (opts.open) leaf.base.sx = 0.16;
    return api;
  };

  /* --------------------------------- Figuren ------------------------------ */

  var PEOPLE = {
    // Lena: die Beraterin - gruene Jacke, Ausweis am Band, Pferdeschwanz.
    lena: { skin: "#f2c6a6", shade: "#e2ad8b", hair: "#3a2621", style: "pony", top: "#1aa75c", topShade: "#138b4a", shirt: "#ffffff", pants: "#263241", shoes: "#151b22", badge: true },
    weber: { skin: "#e6b08b", shade: "#d39a74", hair: "#5a4636", style: "short", beard: true, top: "#3d6fd6", topShade: "#2f59b0", shirt: "#dfe8f5", pants: "#3b3f47", shoes: "#2b2b2b" },
    mueller: { skin: "#f0c9ad", shade: "#e0b394", hair: "#d5d8dc", style: "bun", glasses: true, top: "#8c5cc7", topShade: "#7349a8", shirt: "#f2e9fb", pants: "#4b4f5a", shoes: "#3a3a3a" },
    kundin: { skin: "#8d5b3e", shade: "#7a4c32", hair: "#24170f", style: "curly", top: "#e3a72c", topShade: "#c78d1a", shirt: "#fff4d6", pants: "#2f3b52", shoes: "#2a2a2a" },
    teen: { skin: "#f4cfb2", shade: "#e6b896", hair: "#7a4b2a", style: "cap", top: "#ff7a3c", topShade: "#e0602a", shirt: "#ffe2d2", pants: "#3a4a63", shoes: "#f2f2f2" },
    angry: { skin: "#e9b896", shade: "#d9a37f", hair: "#2e2e2e", style: "short", stubble: true, top: "#c4473b", topShade: "#a33a30", shirt: "#f3d2ce", pants: "#2f343d", shoes: "#2a2a2a" },
    officer: { skin: "#c98f68", shade: "#b77c56", hair: "#2a1d16", style: "officer", top: "#263d63", topShade: "#1c2f4e", shirt: "#d7e2f3", pants: "#1f2d48", shoes: "#111111" },
    boss: { skin: "#eec3a3", shade: "#ddad8b", hair: "#6b4a2f", style: "short", glasses: true, top: "#2b2f38", topShade: "#20242c", shirt: "#dfe7ef", pants: "#2b2f38", shoes: "#111111" },
    tom: { skin: "#d9a07a", shade: "#c78c66", hair: "#1e1e22", style: "short", top: "#2e9e8e", topShade: "#237e72", shirt: "#e2f5f2", pants: "#2c3340", shoes: "#1a1a1a", badge: true },
  };
  K.PEOPLE = PEOPLE;

  var MOODS = { neutral: 0, happy: 1, sad: 2, angry: 3, surprised: 4, worried: 5 };

  /**
   * Eine Figur. opts: x, y, scale, face (1 = schaut nach rechts, -1 = links), seed.
   * Rueckgabe P mit Akteuren und Handlungen:
   *   P.walk(x, t0, dur)   laufen (Beine, Arme, Wippen)
   *   P.arm("R"|"L", Winkel, t0, dur, ease)   Arm heben (0 = haengt)
   *   P.mood(name, t0)     Gesicht: neutral, happy, sad, angry, surprised, worried
   *   P.talk(t0, dur)      Mund bewegt sich
   *   P.look(-1..1, t0)    Blick zur Seite
   *   P.turn(face, t0)     umdrehen
   */
  K.person = function (S, layer, who, opts) {
    opts = opts || {};
    var L = typeof who === "string" ? PEOPLE[who] : who;
    var seed = opts.seed === undefined ? (typeof who === "string" ? who.length * 1.7 : 3) : opts.seed;
    var root = E.g(layer);
    var P = { look: L };
    P.root = S.actor(root, { x: opts.x || 0, y: opts.y || 560, s: opts.scale || 1, sx: opts.face || 1 });
    // Schatten
    E.svg("ellipse", { cx: 0, cy: 2, rx: 58, ry: 11, fill: "#0b3320", opacity: 0.16 }, root);
    var bodyG = E.g(root);
    P.body = S.actor(bodyG);

    function leg(x) {
      var g = E.g(bodyG);
      E.svg("rect", { x: -15, y: -4, width: 30, height: 124, rx: 14, fill: L.pants }, g);
      E.svg("path", { d: "M-16 112h26c10 0 16 6 16 12H-16z", fill: L.shoes }, g);
      return S.actor(g, { x: x, y: -120 });
    }
    P.legL = leg(-18);
    P.legR = leg(18);

    // Rumpf
    E.svg("path", { d: "M-54 -228Q-60 -150 -48 -104L48 -104Q60 -150 54 -228Q0 -250 -54 -228Z", fill: L.top }, bodyG);
    E.svg("path", { d: "M8 -236Q50 -232 54 -228Q60 -150 48 -104L22 -104Q36 -170 8 -236Z", fill: L.topShade, opacity: 0.55 }, bodyG);
    E.svg("path", { d: "M-16 -240L0 -206L16 -240Z", fill: L.shirt }, bodyG);
    E.svg("path", { d: "M0 -206V-110", stroke: L.topShade, "stroke-width": 3 }, bodyG);
    E.svg("path", { d: "M-40 -150h22M18 -150h22", stroke: L.topShade, "stroke-width": 3, "stroke-linecap": "round", opacity: 0.8 }, bodyG);
    if (L.badge) {
      E.svg("path", { d: "M-16 -238Q-6 -200 4 -188M16 -238Q12 -205 6 -188", stroke: "#30d158", "stroke-width": 4, fill: "none" }, bodyG);
      var card = E.g(bodyG, { transform: "translate(5 -186) rotate(-4)" });
      card.innerHTML =
        '<rect x="-17" y="0" width="34" height="44" rx="4" fill="#ffffff"/><rect x="-17" y="0" width="34" height="11" rx="4" fill="#1fb35f"/>' +
        '<circle cx="0" cy="22" r="6" fill="#f2c6a6"/><rect x="-11" y="31" width="22" height="3" rx="1.5" fill="#9aa7a0"/><rect x="-8" y="36" width="16" height="3" rx="1.5" fill="#c4cdc8"/>';
      P.badge = card;
    }

    // Kopf
    var headG = E.g(bodyG);
    P.head = S.actor(headG, { x: 0, y: -246 });
    E.svg("rect", { x: -12, y: -14, width: 24, height: 22, rx: 6, fill: L.shade }, headG);
    var hairBack = E.g(headG);
    if (L.style === "pony") {
      var pony = E.g(hairBack);
      pony.innerHTML = '<path d="M30 -78c26 6 34 34 26 62-4 14-14 24-22 26 6-20 8-46-4-70z" fill="' + L.hair + '"/>';
      P.pony = S.actor(pony, { x: 0, y: 0 });
      S.live(P.pony, function (at, st) {
        st.r = Math.sin(at * 2.2 + seed) * 3;
      });
      E.svg("circle", { cx: 0, cy: -58, r: 48, fill: L.hair }, hairBack);
    } else if (L.style === "curly") {
      var curls = "";
      for (var ci = 0; ci < 10; ci++) {
        var ang = (ci / 10) * Math.PI * 2;
        curls += '<circle cx="' + (Math.cos(ang) * 44).toFixed(1) + '" cy="' + (-58 + Math.sin(ang) * 40).toFixed(1) + '" r="20"/>';
      }
      E.draw(hairBack, curls, { fill: L.hair });
    } else if (L.style === "bun") {
      E.svg("circle", { cx: 0, cy: -112, r: 20, fill: L.hair }, hairBack);
      E.svg("circle", { cx: 0, cy: -60, r: 47, fill: L.hair }, hairBack);
    }
    E.svg("circle", { cx: -42, cy: -54, r: 9, fill: L.shade }, headG);
    E.svg("circle", { cx: 42, cy: -54, r: 9, fill: L.shade }, headG);
    E.svg("circle", { cx: 0, cy: -56, r: 44, fill: L.skin }, headG);

    // Gesicht (verschiebt sich mit dem Blick)
    var faceG = E.g(headG);
    P.face = S.actor(faceG, { look: 0, m: 0, talk: 0, brow: 0 });
    var eyesG = E.g(faceG, { transform: "translate(0 -58)" });
    var eyeL = E.g(eyesG);
    E.svg("ellipse", { cx: -15, cy: 0, rx: 5.5, ry: 6.5, fill: "#2b2622" }, eyeL);
    E.svg("circle", { cx: -13.5, cy: -2, r: 1.6, fill: "#ffffff" }, eyeL);
    E.svg("ellipse", { cx: 15, cy: 0, rx: 5.5, ry: 6.5, fill: "#2b2622" }, eyeL);
    E.svg("circle", { cx: 16.5, cy: -2, r: 1.6, fill: "#ffffff" }, eyeL);
    P.eyes = S.actor(eyeL, { x: 0, y: 0 });
    var blinkEvery = 3.1 + E.rand(seed) * 1.6;
    var blinkPhase = E.rand(seed + 5) * blinkEvery;
    S.live(P.eyes, function (at, st) {
      var since = (at + blinkPhase) % blinkEvery;
      if (since < 0.14) st.sy = 0.12;
    });
    var browL = E.svg("path", { d: "M-23 -72q8 -5 16 -1", stroke: L.hair === "#d5d8dc" ? "#8d8f93" : L.hair, "stroke-width": 3.6, fill: "none", "stroke-linecap": "round" }, faceG);
    var browR = E.svg("path", { d: "M7 -73q8 -4 16 1", stroke: L.hair === "#d5d8dc" ? "#8d8f93" : L.hair, "stroke-width": 3.6, fill: "none", "stroke-linecap": "round" }, faceG);
    E.svg("path", { d: "M-2 -50q4 6 0 9", stroke: L.shade, "stroke-width": 2.6, fill: "none", "stroke-linecap": "round" }, faceG);
    E.svg("circle", { cx: -24, cy: -40, r: 6.5, fill: "#ff8f8f", opacity: 0.28 }, faceG);
    E.svg("circle", { cx: 24, cy: -40, r: 6.5, fill: "#ff8f8f", opacity: 0.28 }, faceG);
    var mouths = [
      E.svg("path", { d: "M-9 -32h18", stroke: "#6d3b2f", "stroke-width": 3.4, "stroke-linecap": "round", fill: "none" }, faceG),
      E.svg("path", { d: "M-12 -35q12 12 24 0", stroke: "#6d3b2f", "stroke-width": 3.4, "stroke-linecap": "round", fill: "#fff", "fill-opacity": 0.0 }, faceG),
      E.svg("path", { d: "M-11 -28q11 -9 22 0", stroke: "#6d3b2f", "stroke-width": 3.4, "stroke-linecap": "round", fill: "none" }, faceG),
      E.svg("path", { d: "M-11 -30q11 -6 22 0", stroke: "#6d3b2f", "stroke-width": 3.8, "stroke-linecap": "round", fill: "none" }, faceG),
      E.svg("ellipse", { cx: 0, cy: -32, rx: 6, ry: 7.5, fill: "#6d3b2f" }, faceG),
      E.svg("path", { d: "M-10 -30q5 -4 10 0t10 0", stroke: "#6d3b2f", "stroke-width": 3.2, "stroke-linecap": "round", fill: "none" }, faceG),
    ];
    var talkMouth = E.svg("ellipse", { cx: 0, cy: -32, rx: 8, ry: 6, fill: "#6d3b2f" }, faceG);
    var lastFace = "";
    P.face.paint = function (st) {
      var m = Math.round(st.m);
      var open = E.clamp(st.talk);
      var key = m + "|" + open.toFixed(2) + "|" + st.look.toFixed(2);
      if (key === lastFace) return;
      lastFace = key;
      for (var i = 0; i < mouths.length; i++) mouths[i].style.display = i === m && open < 0.15 ? "" : "none";
      talkMouth.style.display = open >= 0.15 ? "" : "none";
      talkMouth.setAttribute("ry", (2 + open * 7).toFixed(2));
      var b = [0, -4, 10, -14, -8, 12][m] || 0; // Brauen: Winkel innen
      browL.setAttribute("transform", "rotate(" + -b + " -15 -72)" + (m === 4 ? " translate(0 -4)" : ""));
      browR.setAttribute("transform", "rotate(" + b + " 15 -72)" + (m === 4 ? " translate(0 -4)" : ""));
    };
    P.face.fx.push(function (st) {
      st.x = st.look * 9;
    });

    // Haare vorn, Extras
    if (L.style === "pony") {
      E.svg("path", { d: "M-44 -60c0-34 20-50 44-50s44 16 44 50c-14-18-38-26-60-20-12 4-22 10-28 20z", fill: L.hair }, headG);
    } else if (L.style === "short") {
      E.svg("path", { d: "M-45 -58c-2-32 18-52 45-52s47 20 45 52c-6-14-22-24-44-24s-38 10-46 24z", fill: L.hair }, headG);
    } else if (L.style === "curly") {
      E.svg("path", { d: "M-40 -70c6-26 22-40 40-40s34 14 40 40c-14-10-26-14-40-14s-26 4-40 14z", fill: L.hair }, headG);
    } else if (L.style === "bun") {
      E.svg("path", { d: "M-44 -56c0-34 20-54 44-54s44 20 44 54c-10-20-26-28-44-28s-34 8-44 28z", fill: L.hair }, headG);
    } else if (L.style === "cap") {
      E.svg("path", { d: "M-46 -66c0-30 20-48 46-48s46 18 46 48z", fill: "#2d5fb8" }, headG);
      E.svg("path", { d: "M30 -70h40c4 0 6 6 0 8h-44z", fill: "#244c95" }, headG);
      E.svg("path", { d: "M-44 -62c-4 10-4 18-2 24M44 -62c4 10 4 18 2 24", stroke: L.hair, "stroke-width": 8, "stroke-linecap": "round" }, headG);
    } else if (L.style === "officer") {
      E.svg("path", { d: "M-46 -74c0-24 20-38 46-38s46 14 46 38z", fill: "#1c2f4e" }, headG);
      E.svg("rect", { x: -50, y: -78, width: 100, height: 12, rx: 6, fill: "#14223a" }, headG);
      E.svg("path", { d: "M-8 -100h16l-8 12z", fill: "#e8c46a" }, headG);
    }
    if (L.beard) E.svg("path", { d: "M-34 -46c4 26 18 36 34 36s30-10 34-36c-8 10-20 14-34 14s-26-4-34-14z", fill: L.hair, opacity: 0.95 }, headG);
    if (L.stubble) E.svg("path", { d: "M-32 -44c4 22 16 32 32 32s28-10 32-32c-8 8-18 12-32 12s-24-4-32-12z", fill: L.hair, opacity: 0.25 }, headG);
    if (L.glasses) {
      var gl = E.g(faceG);
      gl.innerHTML =
        '<circle cx="-15" cy="-58" r="11" fill="#ffffff" fill-opacity="0.18" stroke="#2b2b2b" stroke-width="2.6"/><circle cx="15" cy="-58" r="11" fill="#ffffff" fill-opacity="0.18" stroke="#2b2b2b" stroke-width="2.6"/><path d="M-4 -58h8" stroke="#2b2b2b" stroke-width="2.6"/>';
    }
    if (opts.sunglasses) {
      var sg = E.g(headG);
      sg.innerHTML =
        '<path d="M-30 -66h24c0 12-4 18-12 18s-12-6-12-18zM6 -66h24c0 12-4 18-12 18s-12-6-12-18z" fill="#16191d"/><path d="M-6 -62h12" stroke="#16191d" stroke-width="3"/><path d="M-26 -62l8 0" stroke="#ffffff" stroke-width="2" opacity="0.4"/>';
      P.sunglasses = S.actor(sg);
    }
    if (opts.headphones) {
      var hp = E.g(headG);
      hp.innerHTML =
        '<path d="M-48 -54c0-44 22-64 48-64s48 20 48 64" fill="none" stroke="#2b2f36" stroke-width="8" stroke-linecap="round"/><rect x="-60" y="-70" width="20" height="34" rx="9" fill="#e5483d"/><rect x="40" y="-70" width="20" height="34" rx="9" fill="#e5483d"/>';
      P.headphones = S.actor(hp);
    }

    // Arme (vor dem Rumpf)
    function arm(x, sign) {
      var g = E.g(bodyG);
      E.svg("rect", { x: -13, y: -8, width: 26, height: 116, rx: 13, fill: L.top }, g);
      E.svg("rect", { x: -13, y: 80, width: 26, height: 22, rx: 8, fill: L.topShade, opacity: 0.5 }, g);
      var hand = E.g(g, { transform: "translate(0 112)" });
      E.svg("circle", { r: 15, fill: L.skin }, hand);
      var a = S.actor(g, { x: x, y: -222, r: sign * 8 });
      a.hand = hand;
      return a;
    }
    P.armL = arm(-58, 1);
    P.armR = arm(58, -1);

    // Wippen beim Atmen; Laufen setzt Beine und Arme in Gang.
    var walks = [];
    var talks = [];
    S.live(P.body, function (at, st) {
      st.y += Math.sin(at * 1.7 + seed) * 1.3;
    });
    P.body.fx.push(function (st, t) {
      for (var i = 0; i < walks.length; i++) {
        var w = walks[i];
        if (t > w.t0 && t < w.t1) st.y -= Math.abs(Math.sin((t - w.t0) * 7)) * 5;
      }
    });
    function swing(a, sign) {
      a.fx.push(function (st, t) {
        for (var i = 0; i < walks.length; i++) {
          var w = walks[i];
          if (t > w.t0 && t < w.t1) {
            var fade = Math.min(1, (t - w.t0) / 0.2, (w.t1 - t) / 0.2);
            st.r += Math.sin((t - w.t0) * 7) * 24 * sign * fade;
          }
        }
      });
    }
    swing(P.legL, 1);
    swing(P.legR, -1);
    swing(P.armL, -0.5);
    swing(P.armR, 0.5);
    P.face.fx.push(function (st, t) {
      for (var i = 0; i < talks.length; i++) {
        var k = talks[i];
        if (t > k.t0 && t < k.t1) {
          var x = (t - k.t0) * 13;
          st.talk = Math.max(st.talk, 0.25 + 0.75 * Math.abs(Math.sin(x) * Math.sin(x * 0.37 + 1)));
        }
      }
    });

    P.walk = function (x, t0, dur) {
      P.root.to("x", x, t0, dur, "inOut");
      walks.push({ t0: t0, t1: t0 + dur });
      S.sound("steps", t0, 0.5);
      return P;
    };
    P.arm = function (side, angle, t0, dur, ease) {
      (side === "L" ? P.armL : P.armR).to("r", angle, t0, dur || 0.5, ease || "back");
      return P;
    };
    P.mood = function (name, t0) {
      P.face.to("m", MOODS[name] || 0, t0, 0);
      return P;
    };
    P.talk = function (t0, dur) {
      talks.push({ t0: t0, t1: t0 + dur });
      return P;
    };
    P.look = function (dir, t0, dur) {
      P.face.to("look", dir, t0, dur || 0.3, "inOut");
      return P;
    };
    P.turn = function (face, t0, dur) {
      P.root.to("sx", face, t0, dur || 0.35, "inOut");
      return P;
    };
    P.nod = function (t0) {
      P.head.to("r", 6, t0, 0.18, "out").to("r", 0, t0 + 0.18, 0.3, "inOut");
      return P;
    };
    if (opts.mood) P.face.base.m = MOODS[opts.mood] || 0;
    return P;
  };

  /* ------------------------------ Sprechblase ----------------------------- */

  /**
   * Sprechblase. opts: x, y (Spitze des Zeigers), w, text, side ("left" =
   * Blase links vom Zeiger), tone ("white", "red", "green", "ink"), size.
   * Die Blase waechst aus dem Zeiger.
   */
  K.bubble = function (S, layer, opts) {
    var tone = {
      white: ["#ffffff", C.ink, "#d6e6dc"],
      red: ["#fff1ef", "#b3261e", "#ffb4ab"],
      green: ["#effbf3", "#0f6b3a", "#9fe0b8"],
      ink: ["#13261c", "#ffffff", "#13261c"],
    }[opts.tone || "white"];
    var g = E.g(layer);
    var a = S.actor(g, { x: opts.x, y: opts.y });
    var w = opts.w || 320;
    var size = opts.size || 26;
    var t = E.text(
      g,
      0,
      0,
      w,
      400,
      opts.html || E.esc(opts.text),
      "font:600 " + size + "px/1.28 Inter,sans-serif;color:" + tone[1] + ";padding:18px 22px;background:" + tone[0] +
        ";border:3px solid " + tone[2] + ";border-radius:26px;box-sizing:border-box;width:" + w + "px",
    );
    var h = t.div.getBoundingClientRect().height || 90;
    var left = opts.side === "left";
    var bx = left ? -w + 40 : -40;
    var by = -h - 26;
    t.fo.setAttribute("x", bx);
    t.fo.setAttribute("y", by);
    t.fo.setAttribute("height", h + 4);
    var tail = E.svg(
      "path",
      {
        d: left ? "M-8 -30 L0 0 L-34 -30 Z" : "M8 -30 L0 0 L34 -30 Z",
        fill: tone[0],
        stroke: tone[2],
        "stroke-width": 3,
        "stroke-linejoin": "round",
      },
      g,
    );
    // Naht zwischen Zeiger und Blase verdecken
    E.svg("rect", { x: left ? -36 : 4, y: -33, width: 34, height: 8, fill: tone[0] }, g);
    g.insertBefore(tail, g.firstChild);
    a.h = h;
    a.w = w;
    a.box = { x: bx, y: by, w: w, h: h };
    return a;
  };

  /* --------------------------- Marken und Zeichen ------------------------- */

  /** Runde Plakette mit Zeichen und Beschriftung. */
  K.token = function (S, layer, icon, opts) {
    opts = opts || {};
    var g = E.g(layer);
    var a = S.actor(g, { x: opts.x || 0, y: opts.y || 0 });
    var r = opts.r || 64;
    E.svg("circle", { r: r, fill: opts.fill || "#ffffff", filter: "url(#lift)" }, g);
    var ic = E.g(g);
    K.icon(ic, icon, r * 1.1, opts.color || C.greenDeep, 1.8);
    if (opts.label) {
      E.text(g, -110, r + 12, 220, 70, E.esc(opts.label), "font:700 22px/1.2 Inter,sans-serif;color:" + C.ink + ";text-align:center");
    }
    a.icon = ic;
    a.r = r;
    return a;
  };

  /** Rotes Verbot ueber einer Plakette: Kreis und Balken zeichnen sich. */
  K.forbid = function (S, layer, target, t0) {
    var g = E.g(layer);
    var a = S.actor(g, { x: target.base.x, y: target.base.y });
    var r = (target.r || 64) + 8;
    var ring = E.svg("path", { d: "M0 " + -r + "A" + r + " " + r + " 0 1 1 -0.1 " + -r, fill: "none", stroke: C.red, "stroke-width": 11 }, g);
    var bar = E.svg("path", { d: "M" + -r * 0.7 + " " + -r * 0.7 + "L" + r * 0.7 + " " + r * 0.7, stroke: C.red, "stroke-width": 11, "stroke-linecap": "round" }, g);
    S.drawPath(ring, t0, 0.35, "out");
    S.drawPath(bar, t0 + 0.28, 0.22, "out");
    S.sound("forbid", t0 + 0.3, 0.8);
    if (target.icon) {
      var ic = S.actor(target.icon, {});
      ic.base.o = 1;
      ic.to("o", 0.35, t0 + 0.3, 0.3);
    }
    S.shake(target, t0 + 0.45, 0.3, 5);
    return a;
  };

  /** Gruener Haken im Kreis - zeichnet sich, mit kleinem Funkeln. */
  K.check = function (S, layer, x, y, t0, size) {
    size = size || 44;
    var g = E.g(layer);
    var a = S.actor(g, { x: x, y: y });
    E.svg("circle", { r: size, fill: C.green, filter: "url(#lift)" }, g);
    var path = E.svg(
      "path",
      { d: "M" + -size * 0.42 + " " + size * 0.02 + "l" + size * 0.3 + " " + size * 0.3 + "l" + size * 0.55 + " " + -size * 0.6, stroke: "#fff", "stroke-width": size * 0.2, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" },
      g,
    );
    S.show(a, t0, "pop");
    S.drawPath(path, t0 + 0.15, 0.35, "out");
    S.sound("check", t0 + 0.2, 0.9);
    K.sparkle(S, layer, x, y, t0 + 0.3, size * 1.5, C.green);
    return a;
  };

  /** Rotes Kreuz im Kreis. */
  K.cross = function (S, layer, x, y, t0, size) {
    size = size || 44;
    var g = E.g(layer);
    var a = S.actor(g, { x: x, y: y });
    E.svg("circle", { r: size, fill: C.red, filter: "url(#lift)" }, g);
    var d = size * 0.36;
    var p1 = E.svg("path", { d: "M" + -d + " " + -d + "L" + d + " " + d, stroke: "#fff", "stroke-width": size * 0.2, "stroke-linecap": "round" }, g);
    var p2 = E.svg("path", { d: "M" + d + " " + -d + "L" + -d + " " + d, stroke: "#fff", "stroke-width": size * 0.2, "stroke-linecap": "round" }, g);
    S.show(a, t0, "pop");
    S.drawPath(p1, t0 + 0.12, 0.18, "out");
    S.drawPath(p2, t0 + 0.26, 0.18, "out");
    S.sound("wrong", t0 + 0.15, 0.8);
    return a;
  };

  /** Funkeln: kurze Striche fliegen auseinander. */
  K.sparkle = function (S, layer, x, y, t0, radius, color) {
    for (var i = 0; i < 8; i++) {
      var ang = (i / 8) * Math.PI * 2 + 0.3;
      var g = E.g(layer);
      E.svg("path", { d: "M0 0h14", stroke: color || C.amber, "stroke-width": 4, "stroke-linecap": "round" }, g);
      var a = S.actor(g, { x: x, y: y, r: (ang * 180) / Math.PI, o: 0 });
      (function (actor, angle) {
        actor.fx.push(function (st, t) {
          var p = E.clamp((t - t0) / 0.5);
          if (p <= 0 || p >= 1) return;
          E.frame.moving = true;
          var d = radius * (0.7 + 0.5 * E.ease.out(p));
          st.x = x + Math.cos(angle) * d;
          st.y = y + Math.sin(angle) * d;
          st.o = 1 - p;
        });
      })(a, ang);
    }
  };

  /** Stempel mit Rahmen, schraeg. */
  K.stamp = function (S, layer, text, opts) {
    opts = opts || {};
    var color = opts.tone === "green" ? C.greenDeep : C.red;
    var g = E.g(layer);
    var a = S.actor(g, { x: opts.x || 0, y: opts.y || 0, r: opts.r === undefined ? -9 : opts.r });
    var size = opts.size || 34;
    var w = opts.w || text.length * size * 0.66 + 44;
    var h = size + 30;
    E.svg("rect", { x: -w / 2, y: -h / 2, width: w, height: h, rx: 12, fill: "#ffffff", "fill-opacity": 0.82, stroke: color, "stroke-width": 6 }, g);
    E.svg("rect", { x: -w / 2 + 8, y: -h / 2 + 8, width: w - 16, height: h - 16, rx: 7, fill: "none", stroke: color, "stroke-width": 2, opacity: 0.6 }, g);
    var tx = E.svg("text", { x: 0, y: size * 0.36, "text-anchor": "middle", "font-family": "Inter", "font-weight": 900, "font-size": size, fill: color, "letter-spacing": 1.5 }, g);
    tx.textContent = text;
    return a;
  };

  /** Kleines Schild mit Text (Beschriftung im Bild). */
  K.label = function (S, layer, text, opts) {
    opts = opts || {};
    var g = E.g(layer);
    var a = S.actor(g, { x: opts.x || 0, y: opts.y || 0 });
    var size = opts.size || 22;
    var w = opts.w || text.length * size * 0.58 + 36;
    var tone = { ink: [C.ink, "#fff"], green: [C.green, "#fff"], red: [C.red, "#fff"], white: ["#fff", C.ink], soft: ["#e7f5ec", C.greenDeep] }[opts.tone || "ink"];
    E.svg("rect", { x: -w / 2, y: -size, width: w, height: size * 2, rx: size, fill: tone[0], filter: opts.flat ? null : "url(#lift)" }, g);
    var tx = E.svg("text", { x: 0, y: size * 0.36, "text-anchor": "middle", "font-family": "Inter", "font-weight": 800, "font-size": size, fill: tone[1] }, g);
    tx.textContent = text;
    a.w = w;
    return a;
  };

  /** Pfeil, der sich zeichnet (Bogen von a nach b). */
  K.arrow = function (S, layer, x1, y1, x2, y2, t0, opts) {
    opts = opts || {};
    var bend = opts.bend === undefined ? -60 : opts.bend;
    var mx = (x1 + x2) / 2;
    var my = (y1 + y2) / 2 + bend;
    var color = opts.color || C.greenDeep;
    var path = E.svg("path", { d: "M" + x1 + " " + y1 + "Q" + mx + " " + my + " " + x2 + " " + y2, fill: "none", stroke: color, "stroke-width": opts.width || 6, "stroke-linecap": "round", "stroke-dasharray": opts.dashed ? "1 14" : null }, layer);
    var ang = (Math.atan2(y2 - my, x2 - mx) * 180) / Math.PI;
    var head = E.g(layer);
    E.svg("path", { d: "M-16 -11L2 0L-16 11", fill: "none", stroke: color, "stroke-width": opts.width || 6, "stroke-linecap": "round", "stroke-linejoin": "round" }, head);
    var ha = S.actor(head, { x: x2, y: y2, r: ang, o: 0 });
    if (!opts.dashed) S.drawPath(path, t0, opts.dur || 0.6, "inOut");
    else S.show(S.actor(path), t0, "fade");
    ha.to("o", 1, t0 + (opts.dur || 0.6) - 0.1, 0.12, "linear");
    S.sound("whoosh", t0, 0.4);
    return ha;
  };
})();
