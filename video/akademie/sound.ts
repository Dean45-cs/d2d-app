/**
 * Klang der Akademie-Videos - alles synthetisch, keine Aufnahmen, keine
 * Lizenzen: kurze Geraeusche zu den Animationen (die Buehne meldet sie mit
 * Zeit, V.sounds()) und eine leise Klangflaeche, die unter der Stimme
 * zurueckgeht.
 */

export interface SoundCue {
  name: string;
  t: number;
  gain: number;
}

/** Feste Pseudo-Zufallsfolge - gleiches Rauschen bei jedem Rendern. */
function noise(seed: number): () => number {
  let x = seed * 2654435761 % 4294967296 || 1;
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return ((x >>> 0) / 4294967296) * 2 - 1;
  };
}

function env(t: number, attack: number, decay: number): number {
  if (t < 0) return 0;
  return Math.min(1, t / attack) * Math.exp(-t / decay);
}

/** Einfacher Tiefpass (eine Stufe) ueber ein Array. */
function lowpass(buf: Float32Array, rate: number, cutoff: number): Float32Array {
  const rc = 1 / (2 * Math.PI * cutoff);
  const a = 1 / rate / (rc + 1 / rate);
  let y = 0;
  for (let i = 0; i < buf.length; i++) {
    y += a * (buf[i] - y);
    buf[i] = y;
  }
  return buf;
}

function tone(rate: number, length: number, fn: (t: number) => number): Float32Array {
  const out = new Float32Array(Math.round(length * rate));
  for (let i = 0; i < out.length; i++) out[i] = fn(i / rate);
  return out;
}

const TAU = Math.PI * 2;

/** Die Geraeusche - kurz, weich, eher angedeutet als laut. */
function synth(name: string, rate: number): Float32Array {
  const n = noise(name.length * 97 + name.charCodeAt(0));
  switch (name) {
    case "pop":
      return tone(rate, 0.14, (t) => Math.sin(TAU * (520 - 1400 * t) * t) * env(t, 0.004, 0.04) * 0.9);
    case "tap":
      return tone(rate, 0.05, (t) => (Math.sin(TAU * 1800 * t) * 0.6 + n() * 0.3) * env(t, 0.001, 0.008));
    case "check":
      return tone(rate, 0.5, (t) => (Math.sin(TAU * 1046.5 * t) * env(t, 0.003, 0.09) + Math.sin(TAU * 1568 * t) * env(t - 0.07, 0.003, 0.16)) * 0.55);
    case "chime":
      return tone(rate, 1.2, (t) => [1046.5, 1318.5, 1568, 2093].reduce((sum, f, i) => sum + Math.sin(TAU * f * t) * env(t - i * 0.08, 0.003, 0.25), 0) * 0.35);
    case "stamp": {
      const thump = tone(rate, 0.3, (t) => Math.sin(TAU * (110 - 120 * t) * t) * env(t, 0.002, 0.06) * 1.1);
      const slap = lowpass(tone(rate, 0.3, (t) => n() * env(t, 0.001, 0.03)), rate, 2500);
      return thump.map((v, i) => v + slap[i] * 0.8);
    }
    case "forbid":
    case "wrong":
      return lowpass(tone(rate, 0.32, (t) => (((180 * t) % 1) * 2 - 1 + (((186 * t) % 1) * 2 - 1)) * 0.25 * env(t, 0.005, 0.09)), rate, 900);
    case "whoosh":
    case "swoosh": {
      const len = name === "whoosh" ? 0.45 : 0.3;
      const raw = tone(rate, len, (t) => n() * Math.sin((Math.PI * t) / len) ** 2);
      return lowpass(lowpass(raw, rate, 1400), rate, 1400).map((v) => v * 0.9);
    }
    case "bell":
      return tone(rate, 1.6, (t) => {
        const ding = (Math.sin(TAU * 659.3 * t) + 0.4 * Math.sin(TAU * 1318.6 * t)) * env(t, 0.004, 0.35);
        const dong = (Math.sin(TAU * 523.3 * (t - 0.42)) + 0.4 * Math.sin(TAU * 1046.5 * (t - 0.42))) * env(t - 0.42, 0.004, 0.5);
        return (ding + dong) * 0.4;
      });
    case "door":
      return lowpass(tone(rate, 0.6, (t) => (n() * 0.5 + Math.sin(TAU * (90 + 40 * t) * t) * 0.5) * env(t, 0.05, 0.2)), rate, 600);
    case "doorClose":
      return tone(rate, 0.35, (t) => (Math.sin(TAU * 70 * t) + n() * 0.3) * env(t, 0.002, 0.05) * 0.9);
    case "steps":
      return lowpass(tone(rate, 1.2, (t) => n() * env(t % 0.33, 0.001, 0.02) * 0.6), rate, 500);
    case "lock":
      return tone(rate, 0.2, (t) => (Math.sin(TAU * 2200 * t) * env(t, 0.001, 0.01) + Math.sin(TAU * 1400 * t) * env(t - 0.07, 0.001, 0.015)) * 0.6);
    case "ring":
      return tone(rate, 1.4, (t) => {
        const on = t % 0.7 < 0.4 ? 1 : 0;
        return (Math.sin(TAU * 440 * t) + Math.sin(TAU * 480 * t)) * 0.22 * on * (0.5 + 0.5 * Math.sin(TAU * 20 * t)) * Math.min(1, t * 20);
      });
    case "shutter":
      return tone(rate, 0.15, (t) => (n() * env(t, 0.001, 0.012) + n() * env(t - 0.06, 0.001, 0.015)) * 0.8);
    case "scribble":
      return lowpass(tone(rate, 1.1, (t) => n() * (0.4 + 0.6 * Math.abs(Math.sin(TAU * 7 * t))) * Math.min(1, t * 8, (1.1 - t) * 8) * 0.35), rate, 3000);
    case "marker":
      return lowpass(tone(rate, 0.45, (t) => n() * 0.4 * Math.min(1, t * 10, (0.45 - t) * 10)), rate, 2200);
    case "paper":
      return lowpass(tone(rate, 0.35, (t) => n() * 0.5 * Math.sin((Math.PI * t) / 0.35)), rate, 1800);
    case "message":
      return tone(rate, 0.45, (t) => (Math.sin(TAU * 1318.5 * t) * env(t, 0.003, 0.07) + Math.sin(TAU * 1975.5 * t) * env(t - 0.09, 0.003, 0.1)) * 0.5);
    case "trash":
      return lowpass(tone(rate, 0.5, (t) => n() * env(t % 0.12, 0.002, 0.03) * 0.6), rate, 2500);
    case "bark":
      return tone(rate, 0.28, (t) => {
        const f = 420 - 600 * t;
        return (Math.sin(TAU * f * t) * 0.6 + Math.sin(TAU * f * 2.3 * t) * 0.25 + n() * 0.2) * env(t, 0.008, 0.07);
      });
    default:
      return tone(rate, 0.1, (t) => Math.sin(TAU * 800 * t) * env(t, 0.002, 0.03) * 0.4);
  }
}

/** Geraeusche in die Spur mischen. Lautstaerke: leise unter der Stimme. */
export function mixSounds(track: Float32Array, rate: number, cues: SoundCue[], level = 0.22): void {
  const cache = new Map<string, Float32Array>();
  for (const cue of cues) {
    let buf = cache.get(cue.name);
    if (!buf) {
      buf = synth(cue.name, rate);
      cache.set(cue.name, buf);
    }
    const offset = Math.round(cue.t * rate);
    const gain = level * cue.gain;
    for (let i = 0; i < buf.length && offset + i < track.length; i++) if (offset + i >= 0) track[offset + i] += buf[i] * gain;
  }
}

/**
 * Leise Klangflaeche: weiche Akkorde (Cmaj7 - Am7 - Fmaj7 - G6), langsam
 * ein- und ausgeblendet. Unter der Stimme geht sie um rund 8 dB zurueck.
 */
export function mixMusic(track: Float32Array, rate: number, voice: Float32Array, level = 0.05): void {
  const chords = [
    [130.81, 196.0, 246.94, 329.63],
    [110.0, 164.81, 196.0, 261.63],
    [87.31, 174.61, 220.0, 329.63],
    [98.0, 146.83, 196.0, 246.94],
  ];
  const span = 6;
  const fadeIn = 2.5;
  const total = track.length / rate;
  // Huellkurve der Stimme (fuer das Ducking)
  const win = Math.round(rate * 0.05);
  const duck = new Float32Array(track.length);
  let level2 = 0;
  for (let i = 0; i < voice.length; i += win) {
    let sum = 0;
    for (let k = 0; k < win && i + k < voice.length; k++) sum += voice[i + k] * voice[i + k];
    const rms = Math.sqrt(sum / win);
    const target = rms > 0.02 ? 1 : 0;
    for (let k = 0; k < win && i + k < duck.length; k++) {
      level2 += (target - level2) * (target > level2 ? 0.02 : 0.0015);
      duck[i + k] = level2;
    }
  }
  for (let i = 0; i < track.length; i++) {
    const t = i / rate;
    const index = Math.floor(t / span);
    const local = t - index * span;
    const cross = Math.min(1, local / 1.5);
    const current = chords[index % chords.length];
    const previous = chords[(index + chords.length - 1) % chords.length];
    let v = 0;
    for (let n = 0; n < 4; n++) {
      const a = current[n];
      const b = previous[n];
      const lfo = 1 + 0.003 * Math.sin(TAU * 0.2 * t + n);
      v += cross * (Math.sin(TAU * a * t * lfo) + 0.5 * Math.sin(TAU * a * 2.002 * t)) / (n + 1.5);
      if (cross < 1) v += (1 - cross) * (Math.sin(TAU * b * t * lfo) + 0.5 * Math.sin(TAU * b * 2.002 * t)) / (n + 1.5);
    }
    const fade = Math.min(1, t / fadeIn, (total - t) / 3);
    const gain = level * Math.max(0, fade) * (1 - 0.6 * duck[i]);
    track[i] += v * gain;
  }
}
