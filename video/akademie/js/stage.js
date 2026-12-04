/*
 * Buehne der Akademie-Videos.
 *
 *   V.load(timeline)  baut alle Szenen auf (Zeiten aus render.ts - die
 *                     Sprache bestimmt den Takt).
 *   V.seek(t)         stellt jedes Element so, wie es in Sekunde t aussieht.
 *                     Gibt { moving, key } zurueck: steht alles still, ist
 *                     das Bild dasselbe wie beim letzten gleichen key.
 *   V.sounds()        Geraeusche (pop, Stempel, Klingel ...) mit Zeit - fuer
 *                     die Tonspur.
 *
 * Jede Szene hat eine Bildflaeche (Illustration aus js/arts) und Text.
 */
(function () {
  "use strict";

  var E = window.E;
  var K = window.K;
  var ARTS = window.ARTS;

  var ENTER = 0.75;
  var POP = 0.7;
  var EXIT = 0.45;
  var STAGGER = 0.1;
  var LEAD = 0.12;
  var EARLY = 0.2;
  var DIM = 0.5;

  var MARK = {
    do: { icon: "check", label: "So machen wir’s" },
    dont: { icon: "x", label: "Niemals" },
    info: { icon: "i", label: "Gut zu wissen" },
  };

  function esc(text) {
    return E.esc(text);
  }
  function node(html) {
    var wrap = document.createElement("div");
    wrap.innerHTML = html.trim();
    return wrap.firstElementChild;
  }
  function iconSvg(name, size, color, width) {
    var s = '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="none" stroke="' + (color || "currentColor") + '" stroke-width="' + (width || 2.2) + '" stroke-linecap="round" stroke-linejoin="round">' + K.ICONS[name] + "</svg>";
    return s;
  }
  function tagHtml(tag) {
    if (!tag) return "";
    var law = tag.indexOf("Gesetz") === 0;
    return '<div class="tags" data-part><span class="tag' + (law ? " law" : "") + '"><span class="dot"></span>' + esc(tag) + "</span></div>";
  }
  function chipsHtml(list) {
    if (!list || !list.length) return "";
    return (
      '<div class="tags" data-part>' +
      list
        .map(function (text) {
          return '<span class="tag">' + esc(text) + "</span>";
        })
        .join("") +
      "</div>"
    );
  }

  /* -------------------------------- Layouts ------------------------------- */

  /** Text rechts neben der Bildflaeche. */
  var LAYOUT = {
    title: function (v, video) {
      return (
        '<div class="scene' + (video.mood === "red" ? " red" : "") + '">' +
        '<div class="panel" data-panel></div>' +
        '<div class="col">' +
        '<div class="eyebrow" data-part>' + esc(v.eyebrow) + "</div>" +
        '<div class="h1 col-title" data-part data-fit="300,60">' + esc(v.title) + "</div>" +
        '<div class="lead col-lead" data-part data-beat="1" data-fit="180,26">' + esc(v.text) + "</div>" +
        chipsHtml(v.chips) +
        "</div></div>"
      );
    },
    lesson: function (v) {
      var number = String(v.number).padStart(2, "0");
      return (
        '<div class="scene"><div class="chapter">' +
        '<svg class="chapter-num" viewBox="0 0 640 520" width="640" height="520" data-part data-anim="fade">' +
        '<text x="320" y="420" text-anchor="middle" class="num-stroke">' + number + "</text>" +
        '<text x="320" y="420" text-anchor="middle" class="num-fill">' + number + "</text></svg>" +
        '<div class="chapter-text">' +
        '<div class="eyebrow" data-part>' + esc(v.eyebrow) + "</div>" +
        '<div class="h1" data-part data-fit="250,64">' + esc(v.title) + "</div>" +
        '<div class="lead" data-part data-beat="1" data-fit="250,28">' + esc(v.text) + "</div>" +
        "</div></div></div>"
      );
    },
    rule: function (v) {
      var mark = MARK[v.rule] || MARK.info;
      return (
        '<div class="scene">' +
        '<div class="panel" data-panel></div>' +
        '<div class="col">' +
        '<div class="eyebrow muted" data-part>' + esc(v.eyebrow) + "</div>" +
        '<div class="kind ' + v.rule + '" data-part data-anim="pop"><i>' + iconSvg(mark.icon, 22, "currentColor", 3) + "</i>" + esc(mark.label) + "</div>" +
        '<div class="statement col-statement" data-part data-fit="400,34">' + esc(v.text) + "</div>" +
        tagHtml(v.tag) +
        "</div></div>"
      );
    },
    example: function () {
      return (
        '<div class="scene">' +
        '<div class="panel wide" data-panel></div>' +
        '<div class="example-head" data-part><span class="eyebrow">Beispiel an der Tür</span></div>' +
        "</div>"
      );
    },
    points: function (v) {
      return (
        '<div class="scene"><div class="safe"><div class="points' + (v.compact ? " compact" : "") + '">' +
        '<div class="eyebrow" data-part>' + esc(v.eyebrow) + "</div>" +
        '<div class="h2" data-part>' + esc(v.title) + "</div>" +
        '<div class="point-list" data-fit-list="470">' +
        v.points
          .map(function (point, index) {
            return (
              '<div class="point" data-part data-beat="' + (index + 1) + '" data-check><i><svg viewBox="0 0 24 24" width="38" height="38"><path class="tick" d="m5 12.8 4.4 4.4L19 7.2" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></i><span>' +
              esc(point) +
              "</span></div>"
            );
          })
          .join("") +
        "</div></div></div></div>"
      );
    },
    redline: function (v) {
      return (
        '<div class="scene red">' +
        '<div class="panel" data-panel></div>' +
        '<div class="col">' +
        '<div class="red-head" data-part data-anim="pop"><span class="red-num">' + v.number + '</span><span class="eyebrow">Rote Linie ' + v.number + " von " + v.total + "</span></div>" +
        '<div class="statement col-statement" data-part data-fit="400,34">' + esc(v.text) + "</div>" +
        tagHtml(v.tag) +
        "</div></div>"
      );
    },
    logo: function (v) {
      var words = v.title
        .split(" ")
        .map(function (w) {
          return '<span class="logo-w">' + esc(w) + "</span>";
        })
        .join(" ");
      return (
        '<div class="scene logo-scene">' +
        '<div class="logo-glow"></div><div class="logo-pulse"></div><div class="logo-pulse"></div>' +
        '<div class="logo-lock"><div class="logo-mark"></div><div class="logo-word"></div></div>' +
        '<div class="logo-title">' + words + "</div>" +
        '<div class="logo-text">' + esc(v.text) + "</div>" +
        '<div class="logo-chip"><i></i>' + esc(v.chip) + "</div>" +
        '<div class="logo-black"></div>' +
        "</div>"
      );
    },
    outro: function (v, video) {
      return (
        '<div class="scene' + (video.mood === "red" ? " red" : "") + '">' +
        '<div class="panel" data-panel></div>' +
        '<div class="col">' +
        '<div class="eyebrow" data-part>' + esc(v.eyebrow) + "</div>" +
        '<div class="h1 col-title" data-part data-fit="300,60">' + esc(v.title) + "</div>" +
        '<div class="lead col-lead" data-part data-beat="1" data-fit="180,26">' + esc(v.text) + "</div>" +
        chipsHtml(v.chips) +
        "</div></div>"
      );
    },
  };

  /* ------------------------------ Hilfen ---------------------------------- */

  function clamp(x) {
    return x < 0 ? 0 : x > 1 ? 1 : x;
  }
  function easeOut(p) {
    return 1 - Math.pow(1 - p, 3);
  }
  function easeIn(p) {
    return p * p * p;
  }
  function easeInOut(p) {
    return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  }
  function backOut(p) {
    var c1 = 1.35;
    var c3 = c1 + 1;
    return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
  }
  function fit(el, maxHeight, minSize) {
    var size = parseFloat(getComputedStyle(el).fontSize);
    while (el.scrollHeight > maxHeight && size > minSize) {
      size -= 2;
      el.style.fontSize = size + "px";
    }
  }
  function fitList(list, maxHeight) {
    var items = list.children;
    var size = parseFloat(getComputedStyle(items[0]).fontSize);
    while (list.scrollHeight > maxHeight && size > 30) {
      size -= 2;
      for (var i = 0; i < items.length; i++) items[i].style.fontSize = size + "px";
    }
  }

  /** Bildflaeche mit Ebenen und Illustration. */
  function buildArt(holder, scene, info, timeline) {
    var wide = holder.classList.contains("wide");
    var w = wide ? 1720 : 960;
    var h = 640;
    var svg = E.svg("svg", { viewBox: "0 0 " + w + " " + h, width: w, height: h });
    holder.appendChild(svg);
    K.defs(svg);
    var S = new E.Scene({ start: info.start, end: info.end, sentences: info.sentences, beats: info.beats });
    var L = { svg: svg, w: w, h: h, bg: E.g(svg), mid: E.g(svg), chars: E.g(svg), front: E.g(svg), top: E.g(svg) };
    var id = info.visual.art;
    var art = (id && ARTS[id]) || ARTS.fallback;
    art(S, L, { visual: info.visual, video: timeline, red: timeline.mood === "red" || info.visual.kind === "redline" });
    // Jede Bildflaeche bekommt eigene Ids fuer Filter, Verlaeufe und Masken -
    // sonst zeigen Verweise auf die Flaeche einer ausgeblendeten Szene ins Leere.
    var suffix = "-s" + (uniq += 1);
    svg.querySelectorAll("[id]").forEach(function (el) {
      el.id = el.id + suffix;
    });
    svg.querySelectorAll("*").forEach(function (el) {
      ["filter", "fill", "stroke", "clip-path", "mask"].forEach(function (attr) {
        var value = el.getAttribute(attr);
        if (value && value.indexOf("url(#") === 0) el.setAttribute(attr, value.replace(/url\(#([^)]+)\)/, "url(#$1" + suffix + ")"));
      });
    });
    return S;
  }
  var uniq = 0;

  /* ------------------------------ Abspann-Logo ----------------------------- */

  /**
   * Logo aus public/logo.svg zweimal einsetzen: links das Zeichen, rechts der
   * Schriftzug - so lassen sich beide einzeln bewegen. Eigene Ids je Kopie.
   */
  function logoCopy(source, part, holder) {
    var tag = "o" + (uniq += 1) + "-";
    holder.innerHTML = source.replace(/cs-logo-/g, "cs-logo-" + tag).replace(/<title>[^<]*<\/title>/, "");
    var svg = holder.querySelector("svg");
    svg.removeAttribute("width");
    svg.removeAttribute("height");
    svg.removeAttribute("role");
    var ink = svg.querySelectorAll(".ink, .ink-2");
    if (part === "mark") {
      ink.forEach(function (el) {
        el.remove();
      });
      svg.setAttribute("viewBox", "0 0 100 100");
      return svg;
    }
    Array.prototype.forEach.call(svg.children, function (el) {
      var keep = el.tagName === "defs" || el.tagName === "style" || el.classList.contains("ink") || el.classList.contains("ink-2");
      if (!keep) el.setAttribute("display", "none");
    });
    var box = null;
    ink.forEach(function (el) {
      var b = el.getBBox();
      var m = /translate\(([-\d.]+)/.exec(el.getAttribute("transform") || "");
      var dx = m ? Number(m[1]) : 0;
      var next = { x0: b.x + dx, x1: b.x + b.width + dx, y0: b.y, y1: b.y + b.height };
      box = box ? { x0: Math.min(box.x0, next.x0), x1: Math.max(box.x1, next.x1), y0: Math.min(box.y0, next.y0), y1: Math.max(box.y1, next.y1) } : next;
    });
    var pad = 2;
    var w = box.x1 - box.x0 + pad * 2;
    var h = box.y1 - box.y0 + pad * 2;
    svg.setAttribute("viewBox", [box.x0 - pad, box.y0 - pad, w, h].join(" "));
    holder.style.width = ((holder.offsetHeight || 104) * w) / h + "px";
    return svg;
  }

  function buildLogo(root, info, timeline) {
    var q = function (sel) {
      return root.querySelector(sel);
    };
    if (timeline.logo) {
      logoCopy(timeline.logo, "mark", q(".logo-mark"));
      logoCopy(timeline.logo, "word", q(".logo-word"));
    }
    var mark = q(".logo-mark");
    var lock = q(".logo-lock");
    var b0 = info.beats[0];
    var b1 = info.beats[1];
    return {
      start: info.start,
      end: info.end,
      glow: q(".logo-glow"),
      pulses: root.querySelectorAll(".logo-pulse"),
      lock: lock,
      mark: mark,
      word: q(".logo-word"),
      // Endstellung: Zeichen und Schriftzug zusammen mittig. Am Anfang steht das Zeichen allein in der Mitte.
      shift: (lock.offsetWidth - mark.offsetWidth) / 2,
      words: root.querySelectorAll(".logo-w"),
      text: q(".logo-text"),
      chip: q(".logo-chip"),
      black: q(".logo-black"),
      titleAt: b0 ? b0.start - 0.15 : info.start + 2.2,
      textAt: b1 ? b1.start - 0.15 : info.start + 3.6,
    };
  }

  function animateLogo(L, t) {
    E.frame.moving = true;
    var lt = t - L.start;
    // Lichtpunkt -> Glow, atmet leise weiter
    var g = easeOut(E.p(lt, 0, 1.4));
    L.glow.style.opacity = (g * (0.85 + 0.15 * Math.sin(lt * 1.6))).toFixed(4);
    L.glow.style.transform = "translate(-50%,-50%) scale(" + (0.35 + 0.65 * g + 0.04 * Math.sin(lt * 1.1)).toFixed(4) + ")";
    // Zwei Ringe laufen aus dem Zeichen heraus
    Array.prototype.forEach.call(L.pulses, function (ring, i) {
      var p = E.p(lt, 0.45 + i * 0.28, 1.5);
      ring.style.opacity = (p > 0 && p < 1 ? 0.55 * (1 - p) : 0).toFixed(4);
      ring.style.transform = "translate(-50%,-50%) scale(" + (0.55 + easeOut(p) * 1.9).toFixed(4) + ")";
    });
    // Zeichen springt auf (mit Dreh), gleitet dann nach links; alles hebt sich, wenn der Satz kommt
    var k = E.p(lt, 0.2, 0.85);
    var slide = easeInOut(E.p(lt, 1.25, 1.0));
    var up = easeInOut(E.p(t, L.titleAt - 0.5, 0.9));
    L.lock.style.transform = "translate(-50%,-50%) translateY(" + (-70 * up).toFixed(2) + "px) scale(" + (1 + 0.035 * E.p(lt, 1, 8)).toFixed(4) + ")";
    L.mark.style.opacity = clamp(k * 4).toFixed(4);
    L.mark.style.transform =
      "translateX(" + (L.shift * (1 - slide)).toFixed(2) + "px) scale(" + (0.2 + 0.8 * backOut(k)).toFixed(4) + ") rotate(" + (-28 * (1 - easeOut(k))).toFixed(2) + "deg)";
    // Schriftzug wird von links nach rechts aufgedeckt
    var w = easeOut(E.p(lt, 1.55, 1.0));
    L.word.style.opacity = clamp(w * 3).toFixed(4);
    L.word.style.clipPath = "inset(-10% " + (100 * (1 - w)).toFixed(2) + "% -10% 0)";
    L.word.style.transform = "translateX(" + (L.shift * (1 - slide) - 30 * (1 - w)).toFixed(2) + "px)";
    // Satz Wort fuer Wort, unscharf -> scharf
    Array.prototype.forEach.call(L.words, function (el, i) {
      var p = easeOut(E.p(t, L.titleAt + i * 0.09, 0.7));
      el.style.opacity = p.toFixed(4);
      el.style.transform = "translateY(" + (36 * (1 - p)).toFixed(2) + "px)";
      el.style.filter = p < 1 ? "blur(" + (10 * (1 - p)).toFixed(2) + "px)" : "";
    });
    var tp = easeOut(E.p(t, L.textAt, 0.8));
    L.text.style.opacity = tp.toFixed(4);
    L.text.style.transform = "translateX(-50%) translateY(" + (26 * (1 - tp)).toFixed(2) + "px)";
    var cp = E.p(t, L.textAt + 0.7, 0.6);
    L.chip.style.opacity = easeOut(cp).toFixed(4);
    L.chip.style.transform = "translateX(-50%) scale(" + (0.9 + 0.1 * backOut(cp)).toFixed(4) + ")";
    // Abblende
    L.black.style.opacity = easeIn(E.p(t, L.end - 1.1, 1.0)).toFixed(4);
  }

  /* --------------------------------- Laden -------------------------------- */

  var scenes = [];
  var chrome = null;
  var allSounds = [];

  function load(timeline) {
    var stage = document.getElementById("stage");
    stage.innerHTML = "";
    stage.appendChild(node('<div class="bg' + (timeline.mood === "red" ? " red" : "") + '"></div>'));
    stage.appendChild(node('<div class="grain"></div>'));
    allSounds = [];

    scenes = timeline.scenes.map(function (info) {
      var root = node(LAYOUT[info.visual.kind](info.visual, timeline));
      stage.appendChild(root);
      root.style.display = "block";

      // Illustration
      var art = null;
      var holder = root.querySelector("[data-panel]");
      if (holder) {
        art = buildArt(holder, info, info, timeline);
        allSounds = allSounds.concat(art.sounds);
      }

      root.querySelectorAll("[data-fit]").forEach(function (el) {
        var spec = el.getAttribute("data-fit").split(",").map(Number);
        fit(el, spec[0], spec[1]);
      });
      root.querySelectorAll("[data-fit-list]").forEach(function (el) {
        fitList(el, Number(el.getAttribute("data-fit-list")));
      });

      var order = 0;
      var parts = Array.prototype.map.call(root.querySelectorAll("[data-part]"), function (el) {
        var beat = el.hasAttribute("data-beat") ? info.beats[Number(el.getAttribute("data-beat"))] : null;
        var dimBeat = el.hasAttribute("data-dim-beat") ? info.beats[Number(el.getAttribute("data-dim-beat"))] : null;
        var at = beat ? Math.max(info.start + LEAD, beat.start - EARLY) : info.start + LEAD + 0.15 + order++ * STAGGER;
        var tick = el.querySelector(".tick");
        if (tick) tick.setAttribute("stroke-dasharray", "30");
        return { el: el, at: at, anim: el.getAttribute("data-anim") || "rise", dimAt: dimBeat ? Math.max(at + ENTER, dimBeat.start - EARLY) : null, tick: tick };
      });
      parts.forEach(function (part) {
        if (part.tick || part.anim === "pop") allSounds.push({ name: part.tick ? "check" : "pop", t: part.at + 0.15, gain: 0.5 });
      });

      // Abspann mit Logo: eigene Bewegung, eigener Klang.
      var logo = info.visual.kind === "logo" ? buildLogo(root, info, timeline) : null;
      if (logo) {
        allSounds.push({ name: "chime", t: info.start + 0.3, gain: 0.7 });
        allSounds.push({ name: "swoosh", t: info.start + 1.3, gain: 0.45 });
      }

      // Ziffer der Lektion: Kontur zeichnet sich, dann fuellt sie sich.
      var numStroke = root.querySelector(".num-stroke");
      var numFill = root.querySelector(".num-fill");

      root.style.display = "none";

      var events = [info.start, info.end];
      parts.forEach(function (part) {
        events.push(part.at, part.at + ENTER);
        if (part.dimAt !== null) events.push(part.dimAt);
      });
      if (art) art.actors.forEach(function (actor) {
        actor.times(events);
      });
      events.sort(function (a, b) {
        return a - b;
      });
      return {
        start: info.start,
        end: info.end,
        root: root,
        parts: parts,
        art: art,
        events: events,
        numStroke: numStroke,
        numFill: numFill,
        logo: logo,
        chrome: info.visual.kind !== "title" && info.visual.kind !== "outro" && info.visual.kind !== "logo",
      };
    });

    allSounds.push({ name: "whoosh", t: 0.2, gain: 0.5 });
    timeline.scenes.forEach(function (info, i) {
      if (i > 0) allSounds.push({ name: "whoosh", t: info.start, gain: 0.35 });
    });

    chrome = node(
      '<div class="chrome"><div class="chip' + (timeline.chip.tone === "red" ? " red" : "") + '"><b>' + esc(timeline.chip.badge) + "</b><span>" + esc(timeline.chip.label) + "</span></div>" +
        '<div class="brand"><svg viewBox="10 10 80 80" aria-hidden="true"><path fill="currentColor" d="M82.5 50C82.54 54.25 81.74 58.52 80.17 62.5C78.6 66.47 76.24 70.15 73.26 73.26C70.28 76.37 66.68 78.91 62.71 80.68C58.74 82.45 54.39 83.44 50 83.57C45.61 83.7 41.16 82.95 37 81.38C32.84 79.8 28.97 77.39 25.69 74.31C22.41 71.22 19.73 67.47 17.86 63.31C15.99 59.16 14.95 54.61 14.82 50C14.69 45.39 15.49 40.74 17.16 36.4C18.84 32.06 21.4 28.03 24.65 24.65C27.9 21.27 31.85 18.53 36.19 16.65C40.53 14.78 45.25 13.79 50 13.75A7.25 7.25 0 0 1 50 28.25C47.15 28.21 44.29 28.73 41.62 29.76C38.94 30.8 36.45 32.35 34.34 34.34C32.22 36.32 30.48 38.73 29.25 41.41C28.02 44.08 27.31 47.01 27.18 50C27.05 52.99 27.52 56.02 28.55 58.88C29.59 61.74 31.21 64.42 33.29 66.71C35.38 68.99 37.95 70.88 40.8 72.21C43.66 73.54 46.8 74.3 50 74.43C53.2 74.56 56.45 74.04 59.49 72.9C62.53 71.77 65.36 70.01 67.75 67.75C70.14 65.49 72.08 62.74 73.41 59.7C74.75 56.66 75.46 53.34 75.5 50A3.5 3.5 0 0 1 82.5 50Z"/><circle cx="71.2" cy="28.8" r="6.75" fill="currentColor"/></svg><span>Akademie</span></div></div>',
    );
    stage.appendChild(chrome);
    window.V.duration = timeline.duration;
  }

  /* --------------------------------- Bilder ------------------------------- */

  function applyPart(part, t) {
    var p = E.p(t, part.at, part.anim === "pop" ? POP : ENTER);
    var style = part.el.style;
    var opacity;
    if (part.anim === "pop") {
      opacity = clamp(p * 2.4);
      style.transform = p < 1 ? "scale(" + (0.55 + 0.45 * backOut(p)).toFixed(4) + ")" : "";
    } else if (part.anim === "fade") {
      opacity = easeOut(p);
    } else {
      var e = easeOut(p);
      opacity = e;
      style.transform = p < 1 ? "translateY(" + ((1 - e) * 46).toFixed(2) + "px)" : "";
    }
    if (part.dimAt !== null) opacity *= 1 - 0.5 * easeOut(E.p(t, part.dimAt, DIM));
    style.opacity = opacity.toFixed(4);
    if (part.tick) {
      var d = E.p(t, part.at + 0.25, 0.45);
      part.tick.setAttribute("stroke-dashoffset", (30 * (1 - easeOut(d))).toFixed(2));
    }
  }

  function seek(t) {
    E.frame.moving = false;
    E.frame.t = t;
    E.frame.ambient = Math.floor(t * E.AMBIENT_FPS) / E.AMBIENT_FPS;
    var active = -1;
    for (var i = 0; i < scenes.length; i++) if (t >= scenes[i].start) active = i;

    for (var j = 0; j < scenes.length; j++) {
      var scene = scenes[j];
      var last = j === scenes.length - 1;
      var visible = t >= scene.start && (last ? t <= scene.end + EXIT : t < scene.end + EXIT);
      scene.root.style.display = visible ? "block" : "none";
      if (!visible) continue;
      var out = last ? 0 : easeIn(E.p(t, scene.end, EXIT));
      scene.root.style.opacity = (1 - out).toFixed(4);
      scene.root.style.transform = out > 0 ? "translateY(" + (-26 * out).toFixed(2) + "px)" : "";
      for (var k = 0; k < scene.parts.length; k++) applyPart(scene.parts[k], t);
      if (scene.art) {
        var actors = scene.art.actors;
        for (var n = 0; n < actors.length; n++) actors[n].render(t);
      }
      if (scene.logo) animateLogo(scene.logo, t);
      if (scene.numStroke) {
        var d = E.p(t, scene.start + 0.1, 1.4);
        scene.numStroke.style.strokeDashoffset = (1800 * (1 - easeOut(d))).toFixed(1);
        scene.numFill.style.opacity = (0.16 * easeOut(E.p(t, scene.start + 1.1, 0.8))).toFixed(3);
      }
    }

    var current = scenes[Math.max(0, active)];
    var before = active > 0 ? scenes[active - 1] : null;
    var shown;
    if (current.chrome) shown = before && before.chrome ? 1 : easeOut(E.p(t, current.start + LEAD, ENTER));
    else shown = before && before.chrome ? 1 - easeOut(E.p(t, current.start, EXIT)) : 0;
    chrome.style.opacity = shown.toFixed(4);

    var passed = 0;
    for (var m = 0; m < current.events.length; m++) if (current.events[m] <= t) passed++;
    var alive = current.art && current.art.alive ? ":" + Math.floor(t * E.AMBIENT_FPS) : "";
    // Die vorige Szene blendet noch aus? Dann bewegt sich ohnehin etwas.
    return { moving: E.frame.moving, key: Math.max(0, active) + ":" + passed + alive };
  }

  function sounds() {
    return allSounds
      .filter(function (s) {
        return s.t >= 0;
      })
      .sort(function (a, b) {
        return a.t - b.t;
      });
  }

  window.V = { load: load, seek: seek, sounds: sounds, duration: 0 };
})();
