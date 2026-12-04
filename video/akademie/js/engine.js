/*
 * Bewegungs-Engine der Akademie-Videos.
 *
 * Alles ist eine reine Funktion der Zeit: Ein Akteur (SVG-Gruppe) hat
 * Grundwerte (x, y, Drehung, Groesse, Deckkraft, eigene Werte) und
 * Schluesselbilder; seek(t) rechnet daraus jedes Bild. Kein Zufall ohne
 * Saat, keine Uhr - so ist jedes Bild beim Rendern gleich, egal auf
 * welchem Prozess.
 *
 * Zwei Arten Bewegung:
 *  - Handlung (Schluesselbilder): Tuer geht auf, Stempel knallt, Haken
 *    zeichnet sich. Solange sie laeuft, meldet die Engine "moving".
 *  - Ambiente (Atmen, Blinzeln, Wolken): laeuft immer, aber nur mit 15
 *    Bildern pro Sekunde. Dazwischen ist das Bild gleich - der Renderer
 *    spart sich jedes zweite Bild.
 */
(function () {
  "use strict";

  var E = (window.E = {});
  var NS = "http://www.w3.org/2000/svg";
  var XHTML = "http://www.w3.org/1999/xhtml";
  E.AMBIENT_FPS = 15;

  /* --------------------------------- Mathe -------------------------------- */

  function clamp(x, a, b) {
    if (a === undefined) a = 0;
    if (b === undefined) b = 1;
    return x < a ? a : x > b ? b : x;
  }
  E.clamp = clamp;
  E.lerp = function (a, b, p) {
    return a + (b - a) * p;
  };

  var EASE = {
    linear: function (p) {
      return p;
    },
    in: function (p) {
      return p * p * p;
    },
    out: function (p) {
      return 1 - Math.pow(1 - p, 3);
    },
    inOut: function (p) {
      return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    },
    sine: function (p) {
      return -(Math.cos(Math.PI * p) - 1) / 2;
    },
    back: function (p) {
      var c1 = 1.6;
      var c3 = c1 + 1;
      return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
    },
    soft: function (p) {
      var c1 = 0.9;
      var c3 = c1 + 1;
      return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
    },
    // Feder: schiesst ueber und schwingt aus - fuer Stempel und Plaketten.
    spring: function (p) {
      return p >= 1 ? 1 : 1 - Math.exp(-6.5 * p) * Math.cos(2.4 * Math.PI * p);
    },
  };
  E.ease = EASE;

  /* --------------------------- Zustand je Bild --------------------------- */

  // moving: eine Handlung laeuft gerade (kein Bild wiederverwenden).
  // ambient: Zeit fuer das Ambiente, auf 15 B/s gerundet.
  E.frame = { moving: false, t: 0, ambient: 0 };

  /** Fortschritt 0..1 einer Handlung; meldet "moving", solange sie laeuft. */
  E.p = function (t, start, duration) {
    var p = clamp((t - start) / duration);
    if (p > 0 && p < 1) E.frame.moving = true;
    return p;
  };

  /* --------------------------------- DOM ---------------------------------- */

  E.svg = function (tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) if (attrs[k] !== undefined && attrs[k] !== null) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  };
  E.g = function (parent, attrs) {
    return E.svg("g", attrs, parent);
  };
  /** SVG aus Text (fuer feste Zeichnungen) in eine Gruppe haengen. */
  E.draw = function (parent, markup, attrs) {
    var g = E.g(parent, attrs);
    g.innerHTML = markup;
    return g;
  };
  /** Text mit Umbruch: HTML in einem foreignObject. */
  E.text = function (parent, x, y, width, height, html, style) {
    var fo = E.svg("foreignObject", { x: x, y: y, width: width, height: height }, parent);
    var div = document.createElementNS(XHTML, "div");
    div.setAttribute("xmlns", XHTML);
    div.setAttribute("style", style || "");
    div.innerHTML = html;
    fo.appendChild(div);
    return { fo: fo, div: div };
  };
  E.esc = function (text) {
    return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  };

  /* -------------------------------- Akteure ------------------------------- */

  function Actor(node, base) {
    this.node = node;
    this.base = { x: 0, y: 0, r: 0, s: 1, sx: 1, sy: 1, o: 1 };
    if (base) for (var k in base) this.base[k] = base[k];
    this.keys = {};
    this.fx = [];
    this.paint = null;
    this.last = "";
  }

  /** Schluesselbild: prop geht ab t0 in dur Sekunden auf to. */
  Actor.prototype.to = function (prop, to, t0, dur, ease) {
    var list = this.keys[prop] || (this.keys[prop] = []);
    list.push({ t0: t0, t1: t0 + (dur || 0), to: to, ease: EASE[ease || "out"] || EASE.out });
    list.sort(function (a, b) {
      return a.t0 - b.t0;
    });
    return this;
  };
  /** Mehrere Werte auf einmal: a.set({x: 10, o: 1}, t0, dur, ease). */
  Actor.prototype.set = function (values, t0, dur, ease) {
    for (var k in values) this.to(k, values[k], t0, dur, ease);
    return this;
  };
  Actor.prototype.get = function (prop, t) {
    var v = this.base[prop] === undefined ? 0 : this.base[prop];
    var list = this.keys[prop];
    if (!list) return v;
    for (var i = 0; i < list.length; i++) {
      var k = list[i];
      if (t < k.t0) break;
      if (k.t1 <= k.t0 || t >= k.t1) {
        v = k.to;
        continue;
      }
      E.frame.moving = true;
      v = v + (k.to - v) * k.ease((t - k.t0) / (k.t1 - k.t0));
    }
    return v;
  };
  /** Zeiten, an denen sich etwas aendert - fuer den Schluessel ruhender Bilder. */
  Actor.prototype.times = function (out) {
    for (var prop in this.keys) {
      var list = this.keys[prop];
      for (var i = 0; i < list.length; i++) out.push(list[i].t0, list[i].t1);
    }
  };
  Actor.prototype.render = function (t) {
    var st = {};
    var k;
    for (k in this.base) st[k] = this.get(k, t);
    for (k in this.keys) if (!(k in st)) st[k] = this.get(k, t);
    for (var i = 0; i < this.fx.length; i++) this.fx[i](st, t, this);
    var o = clamp(st.o);
    var transform =
      "translate(" + st.x.toFixed(2) + " " + st.y.toFixed(2) + ")" +
      (st.r ? " rotate(" + st.r.toFixed(2) + ")" : "") +
      (st.s !== 1 || st.sx !== 1 || st.sy !== 1
        ? " scale(" + (st.s * st.sx).toFixed(4) + " " + (st.s * st.sy).toFixed(4) + ")"
        : "");
    var state = transform + "|" + o.toFixed(3);
    if (state !== this.last) {
      this.node.setAttribute("transform", transform);
      this.node.style.opacity = o < 1 ? o.toFixed(3) : "";
      this.node.style.visibility = o <= 0.002 ? "hidden" : "";
      this.last = state;
    }
    if (this.paint) this.paint(st, t);
  };
  E.Actor = Actor;

  /* --------------------------------- Szene -------------------------------- */

  /**
   * Eine Szene: Zeitfenster, gesprochene Saetze (fuer Wort-Cues), Akteure,
   * Geraeusche. Die Bilder (arts) bauen sich darin auf.
   */
  function Scene(info) {
    this.start = info.start;
    this.end = info.end;
    this.sentences = info.sentences || [];
    this.beats = info.beats || [];
    this.actors = [];
    this.sounds = [];
    this.alive = false;
    var first = this.sentences[0];
    var last = this.sentences[this.sentences.length - 1];
    this.speechStart = first ? first.start : this.start + 0.5;
    this.speechEnd = last ? last.end : this.end - 0.5;
  }

  /** Sekunden ab Szenenbeginn -> absolute Zeit. */
  Scene.prototype.t = function (seconds) {
    return this.start + seconds;
  };
  /** Anteil der gesprochenen Zeit (0 = erstes Wort, 1 = letztes). */
  Scene.prototype.f = function (fraction) {
    return this.speechStart + (this.speechEnd - this.speechStart) * fraction;
  };
  /**
   * Wann ein Wort gesprochen wird - geschaetzt aus seiner Stelle im Satz.
   * Gibt es das Wort nicht (andere Szene, anderer Text), gilt der Anteil
   * fallback der Sprechzeit. Etwas frueher, damit das Bild mit dem Wort kommt.
   */
  Scene.prototype.cue = function (word, fallback) {
    var needle = String(word).toLowerCase();
    for (var i = 0; i < this.sentences.length; i++) {
      var s = this.sentences[i];
      var at = s.text.toLowerCase().indexOf(needle);
      if (at >= 0) return Math.max(this.start + 0.1, s.start + ((s.end - s.start) * at) / Math.max(1, s.text.length) - 0.12);
    }
    return this.f(fallback === undefined ? 0.3 : fallback);
  };
  /** Absatz-Beginn (fuer Szenen mit mehreren Absaetzen). */
  Scene.prototype.beat = function (index, offset) {
    var b = this.beats[index];
    return (b ? b.start : this.speechStart) + (offset || 0);
  };
  Scene.prototype.actor = function (node, base) {
    var a = new Actor(node, base);
    this.actors.push(a);
    return a;
  };
  Scene.prototype.sound = function (name, t, gain) {
    this.sounds.push({ name: name, t: t, gain: gain === undefined ? 1 : gain });
  };

  /* ------------------------------- Muster -------------------------------- */

  /** Erscheinen: "pop" (federnd), "rise" (von unten), "fade", "drop" (von oben), "left"/"right". */
  Scene.prototype.show = function (a, t0, how, dur) {
    how = how || "pop";
    a.base.o = 0;
    if (how === "pop") {
      // Federnd auf die eigene Groesse (ein verkleinerter Ausweis bleibt klein).
      var size = a.base.s === undefined ? 1 : a.base.s;
      a.base.s = size * 0.4;
      a.to("o", 1, t0, 0.16, "linear").to("s", size, t0, dur || 0.55, "back");
      this.sound("pop", t0, 0.6);
    } else if (how === "rise") {
      var y = a.base.y;
      a.base.y = y + 40;
      a.to("o", 1, t0, 0.35, "out").to("y", y, t0, dur || 0.6, "out");
    } else if (how === "drop") {
      var y2 = a.base.y;
      a.base.y = y2 - 60;
      a.to("o", 1, t0, 0.2, "out").to("y", y2, t0, dur || 0.55, "back");
    } else if (how === "left" || how === "right") {
      var x = a.base.x;
      a.base.x = x + (how === "left" ? -80 : 80);
      a.to("o", 1, t0, 0.3, "out").to("x", x, t0, dur || 0.6, "out");
    } else {
      a.to("o", 1, t0, dur || 0.45, "out");
    }
    return a;
  };
  Scene.prototype.hide = function (a, t0, dur) {
    a.to("o", 0, t0, dur || 0.35, "out");
    return a;
  };
  /** Stempel: kommt gross, knallt auf, Bild ruckt kurz. */
  Scene.prototype.stamp = function (a, t0, shakeTarget) {
    a.base.o = 0;
    a.base.s = 1.9;
    a.to("o", 1, t0, 0.1, "linear").to("s", 1, t0, 0.32, "in");
    this.sound("stamp", t0 + 0.28, 1);
    if (shakeTarget) this.shake(shakeTarget, t0 + 0.3, 0.32, 7);
    return a;
  };
  /** Ruck: kurzes gedaempftes Zittern (Effekt, kein Schluesselbild). */
  Scene.prototype.shake = function (a, t0, dur, amp) {
    a.fx.push(function (st, t) {
      var p = E.p(t, t0, dur);
      if (p <= 0 || p >= 1) return;
      var fall = 1 - p;
      st.x += Math.sin(p * 46) * amp * fall;
      st.y += Math.cos(p * 39) * amp * 0.6 * fall;
    });
    return a;
  };
  /** Pochen: einmal kurz groesser. */
  Scene.prototype.pulse = function (a, t0, amount) {
    var s = a.get("s", t0 + 0.0001);
    a.to("s", s * (1 + (amount || 0.12)), t0, 0.16, "out").to("s", s, t0 + 0.16, 0.34, "inOut");
    return a;
  };
  /** Linie zeichnen (stroke-dashoffset). Die Laenge misst sich beim Aufbau. */
  Scene.prototype.drawPath = function (path, t0, dur, ease) {
    var a = this.actor(path, { d: 0 });
    var length = path.getTotalLength ? path.getTotalLength() : 1000;
    path.setAttribute("stroke-dasharray", length.toFixed(1));
    a.paint = function (st) {
      path.setAttribute("stroke-dashoffset", (length * (1 - clamp(st.d))).toFixed(1));
      // Vor dem Zeichnen ganz weg - sonst zeigt eine runde Linienkappe schon einen Punkt.
      path.style.visibility = st.d <= 0.001 ? "hidden" : "";
    };
    a.to("d", 1, t0, dur || 0.6, ease || "inOut");
    return a;
  };
  /** Text Zeichen fuer Zeichen. */
  Scene.prototype.type = function (node, text, t0, dur) {
    var a = this.actor(node, { n: 0 });
    var last = -1;
    a.paint = function (st) {
      var count = Math.round(clamp(st.n) * text.length);
      if (count !== last) {
        node.textContent = text.slice(0, count);
        last = count;
      }
    };
    a.to("n", 1, t0, dur || text.length * 0.045, "linear");
    return a;
  };
  /** Zahl zaehlt hoch/runter. */
  Scene.prototype.count = function (node, from, to, t0, dur, format) {
    var a = this.actor(node, { v: from });
    var last = null;
    a.paint = function (st) {
      var text = format ? format(st.v) : String(Math.round(st.v));
      if (text !== last) {
        node.textContent = text;
        last = text;
      }
    };
    a.to("v", to, t0, dur || 1, "out");
    return a;
  };
  /** Ambiente: f(ambientT, st) bewegt dauerhaft, mit 15 B/s. */
  Scene.prototype.live = function (a, fn) {
    this.alive = true;
    a.fx.push(function (st) {
      fn(E.frame.ambient, st);
    });
    return a;
  };

  E.Scene = Scene;

  /* ------------------------ Saat fuer "Zufall" ------------------------- */

  /** Gleichmaessig verteilte, aber feste Zahlen 0..1 aus einer Saat. */
  E.rand = function (seed) {
    var x = Math.sin(seed * 9301 + 49297) * 233280;
    return x - Math.floor(x);
  };
})();
