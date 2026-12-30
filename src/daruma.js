/* What the daruma does when you touch it. Every reaction is a function of time that returns a pose:
   the big one takes it to the shader (object.js) and the small one repeats it in 2D (makeDoll).
   Only one eye is ever painted: the second one is kept for later. */
import { smoothstep as sm } from './util.js';

const REST = {
  tip: 0, // leans on its base, radians
  spin: 0, // turns on itself, radians
  pitch: 0, // bows forward
  hop: 0, // height off the ground, in sizes
  x: 0,
  sq: 1, // squash (< 1) and stretch (> 1)
  zoom: 1,
  hot: 0, // the face turns red from the chin up
  lt: 0, // left eye: lid from above, lid from below (happy arc). Then the same for the right one
  lb: 0,
  rt: 0,
  rb: 0,
  lx: 0, // where the pupil looks
  ly: 0,
  pup: 1, // pupil size
  slant: 0, // angry lids
  brow: 0, // eyebrows up
  fur: 0, // eyebrows together
  smile: 0,
  open: 0, // mouth
  go: 1, // 0 = scattered characters, 1 = whole
  fill: 1,
};
const KEYS = Object.keys(REST);
const { PI, sin, cos, abs, exp, max } = Math;
// up at a, down at b, with soft ends
const win = (t, a, b, f = 0.18) => sm(a, a + f, t) * (1 - sm(b - f, b, t));
// jumps [start, length, height]: crouch, stretch in the air, squash on landing
function jumps(t, list) {
  let hop = 0,
    sq = 1;
  for (const [a, d, h] of list) {
    const u = (t - a) / d;
    if (u > 0 && u < 1) {
      hop += 4 * u * (1 - u) * h;
      sq += abs(1 - 2 * u) * h * 0.25;
    }
    sq -= win(t, a - 0.14, a + 0.02, 0.07) * h * 0.5 + win(t, a + d - 0.02, a + d + 0.2, 0.08) * h * 0.5;
  }
  return { hop, sq };
}
const blink = (t, ...at) => max(0, ...at.map(a => win(t, a, a + 0.17, 0.07)));
// loose characters around it: [text, start, life, x, y, dx, dy, size], in sizes of the daruma
const both = (n, f) => Array.from({ length: n }, (_, i) => f(i, i % 2 ? 1 : -1));

const ACTS = {
  happy: {
    d: 2.3,
    pose: t => {
      const on = win(t, 0.05, 2.2);
      return {
        ...jumps(t, [
          [0.2, 0.42, 0.2],
          [0.72, 0.42, 0.24],
          [1.24, 0.38, 0.14],
        ]),
        tip: sin(t * 12) * 0.07 * on,
        smile: on,
        lb: on,
        rb: on,
        brow: on * 0.05,
      };
    },
    fx: () => both(10, (i, s) => ['*+'[i % 2], 0.3 + i * 0.13, 0.8, s * (0.55 + (i % 3) * 0.1), -0.25 - (i % 4) * 0.13, s * 0.22, -0.22, 0.13]),
  },
  laugh: {
    d: 2.5,
    pose: t => {
      const on = win(t, 0.05, 2.4),
        b = abs(sin(t * 13));
      return { smile: on, open: on * (0.65 + 0.35 * b), lb: on, rb: on, pitch: -0.16 * on, hop: b * 0.035 * on, tip: sin(t * 6.5) * 0.05 * on };
    },
    fx: ha => both(6, (i, s) => [ha, 0.25 + i * 0.3, 0.9, s * (0.68 + (i % 3) * 0.05), -0.2 - (i % 3) * 0.16, s * 0.12, -0.24, 0.13]),
  },
  angry: {
    d: 3.1,
    pose: t => {
      const on = win(t, 0, 3, 0.25),
        hot = sm(0.25, 1.25, t) * (1 - sm(2.6, 3.05, t));
      return {
        ...jumps(t, [
          [1.45, 0.24, 0.09],
          [1.8, 0.24, 0.09],
        ]),
        slant: on,
        lt: on * 0.42,
        rt: on * 0.42,
        fur: on * 0.12,
        pup: 1 - on * 0.2,
        hot,
        x: sin(t * 47) * 0.013 * hot,
        pitch: 0.1 * on,
      };
    },
    fx: () => both(12, (i, s) => ['~oO~'[i % 4], 1 + i * 0.11, 0.75, s * 0.6, -0.42, s * (0.2 + (i % 3) * 0.06), -0.16 - (i % 4) * 0.04, 0.12]),
  },
  look: {
    d: 3.2,
    // follows the pointer; on a phone it looks straight at you
    pose: (t, p) => {
      const on = win(t, 0, 3.1, 0.4),
        b = blink(t, 1.15, 1.42, 2.5);
      return { zoom: 1 + 0.15 * on, brow: 0.07 * on, pup: 1 - 0.12 * on, lx: p.x * on, ly: p.y * on, lt: b, rt: b, tip: 0.09 * win(t, 1.6, 3, 0.3) };
    },
  },
  spin: {
    d: 3,
    pose: t => {
      const diz = win(t, 1.35, 2.9, 0.25);
      return {
        spin: -0.35 * win(t, 0, 0.45, 0.2) + PI * 4 * sm(0.2, 1.45, t),
        hop: 0.1 * win(t, 0.3, 1.3, 0.4),
        lx: cos(t * 11) * diz,
        ly: sin(t * 11) * diz,
        pup: 1 - diz * 0.35,
        tip: sin((t - 1.35) * 6) * 0.13 * diz,
        open: diz * 0.45,
        brow: diz * 0.05,
      };
    },
    fx: () => both(6, (i, s) => ['@*'[i % 2], 1.4 + i * 0.18, 0.8, s * (0.2 + (i % 3) * 0.14), -0.76, s * 0.12, -0.04, 0.12]),
  },
  // what a daruma is for: it falls and gets up again
  fall: {
    d: 3.7,
    pose: t => {
      const back = max(0, t - 1);
      return {
        tip: t < 1 ? 0.72 * sm(0.1, 0.5, t) ** 1.5 - 0.05 * win(t, 0.5, 0.72, 0.1) : 0.72 * cos(back * 5.6) * exp(-back * 1.7) * (1 - sm(3, 3.6, t)),
        open: win(t, 0.1, 1.1) * 0.8,
        pup: 1 - 0.45 * win(t, 0.1, 1.2),
        brow: 0.09 * win(t, 0.1, 1.2),
        smile: win(t, 2, 3.6, 0.3),
        lb: win(t, 2.3, 3.5),
        rb: win(t, 2.3, 3.5),
      };
    },
  },
  sleep: {
    d: 4.6,
    pose: t => {
      const lid = sm(0.1, 0.9, t) * (1 - sm(3.3, 3.38, t)),
        wake = win(t, 3.3, 4.5, 0.12);
      return {
        ...jumps(t, [[3.34, 0.36, 0.2]]),
        lt: lid,
        rt: lid,
        pitch: 0.2 * sm(0.4, 1.3, t) * (1 - sm(3.28, 3.4, t)) + 0.05 * sin(t * 3) * lid,
        tip: 0.12 * sm(0.8, 2.8, t) * (1 - sm(3.28, 3.42, t)),
        pup: 1 - wake * 0.5,
        brow: wake * 0.1,
        open: wake * 0.7,
      };
    },
    fx: () => ['z', 'z', 'Z', 'Z'].map((z, i) => [z, 0.9 + i * 0.55, 1.3, 0.42 + i * 0.04, -0.55, 0.26, -0.3, 0.13 + i * 0.03]),
  },
  fright: {
    d: 1.9,
    pose: t => {
      const on = win(t, 0.04, 1.8, 0.1);
      return { ...jumps(t, [[0.14, 0.46, 0.3]]), pup: 1 - on * 0.55, open: on * 0.95, brow: on * 0.11, x: sin(t * 50) * 0.008 * win(t, 0.6, 1.4) };
    },
    fx: () => both(2, (i, s) => ['!', 0.15 + i * 0.07, 1.2, s * 0.72, -0.5, s * 0.04, -0.06, 0.24]),
  },
  wink: {
    d: 1.9,
    pose: t => {
      const on = win(t, 0.05, 1.8, 0.25);
      return { smile: on, lb: win(t, 0.35, 1.35, 0.1), tip: -0.15 * on, brow: 0.05 * on };
    },
    fx: () => [
      ['*', 0.45, 0.8, -0.62, -0.42, -0.14, -0.14, 0.2],
      ['+', 0.6, 0.7, -0.74, -0.3, -0.1, -0.03, 0.12],
    ],
  },
  no: {
    d: 2.1,
    pose: t => {
      const on = win(t, 0.05, 2, 0.25);
      return { spin: sin(t * 10.5) * 0.5 * on, slant: on * 0.6, lt: on * 0.3, rt: on * 0.3, fur: on * 0.08 };
    },
  },
  bow: {
    d: 2.6,
    pose: t => {
      const b = win(t, 0.2, 2, 0.5);
      return { pitch: 0.62 * b, lt: win(t, 0.3, 1.9, 0.2), rt: win(t, 0.3, 1.9, 0.2), smile: win(t, 0.2, 2.5, 0.3), hop: -0.03 * b };
    },
  },
  // goes to pieces and puts itself together again, with the characters of the intro
  burst: {
    d: 3,
    pose: t => {
      const load = win(t, 0, 0.6, 0.3);
      return {
        zoom: 1 + 0.08 * load,
        x: sin(t * 55) * 0.014 * load,
        pup: 1 - 0.4 * load,
        open: 0.8 * load,
        fill: 1 - win(t, 0.25, 2.75, 0.25),
        go: 1 - sm(0.5, 1.15, t) * 0.92 * (1 - sm(1.35, 2.5, t)),
        smile: win(t, 2.2, 2.95, 0.2),
      };
    },
  },
  dance: {
    d: 3.6,
    pose: t => {
      const on = win(t, 0, 3.5, 0.3),
        b = t * PI * 2.2,
        lid = on * sm(-0.2, 0.4, sin(b / 2));
      return { tip: sin(b) * 0.2 * on, spin: sin(b) * 0.3 * on, sq: 1 + cos(b * 2) * 0.05 * on, hop: abs(sin(b)) * 0.06 * on, smile: on, lb: lid, rb: lid, brow: 0.05 * on };
    },
    fx: () => both(6, (i, s) => ['\u266a\u266b'[i % 2], 0.3 + i * 0.45, 1.1, s * 0.7, -0.3, s * 0.12, -0.3, 0.19]),
  },
};
export const NAMES = Object.keys(ACTS);
// with reduced motion only the face changes: one still expression
const STILL = { happy: 1, laugh: 1, angry: 1.4, look: 0.8, fright: 0.8, wink: 0.8 },
  FACE = ['hot', 'lt', 'lb', 'rt', 'rb', 'lx', 'ly', 'pup', 'slant', 'brow', 'fur', 'smile', 'open'];

export function makeActor(still) {
  const names = still ? Object.keys(STILL) : NAMES;
  let act = null,
    name = '',
    t = 0,
    bag = [],
    taps = [],
    off = null, // what was left of the previous pose: it fades out, so changing reaction never jumps
    fx = [],
    pose = { ...REST };
  const at = p => {
    const o = { ...REST, ...(act && act.pose(still ? STILL[name] : t, p)) };
    if (still) for (const k of KEYS) if (!FACE.includes(k)) o[k] = REST[k];
    return o;
  };
  const keep = p => {
    const now = at(p);
    off = {};
    for (const k of KEYS) off[k] = pose[k] - now[k];
    off.spin = Math.atan2(sin(off.spin), cos(off.spin));
  };
  // a shuffled deck: none comes back until all have been seen, and the first one is always a happy one
  const next = () => {
    if (!bag.length) {
      const first = !name;
      bag = names.filter(n => n !== name);
      for (let i = bag.length - 1; i > 0; i--) {
        const j = (Math.random() * (i + 1)) | 0;
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      if (first) bag.push(...bag.splice(bag.indexOf('happy'), 1));
    }
    return bag.pop();
  };
  return {
    get busy() {
      return !!(act || off);
    },
    get name() {
      return act ? name : '';
    },
    play(n, ha = 'ha') {
      name = n;
      act = ACTS[n];
      t = 0;
      fx = (!still && act.fx?.(ha)) || [];
      keep({ x: 0, y: 0 });
    },
    // touch it four times in a hurry and it loses its temper
    tap(ha) {
      const now = performance.now();
      taps = taps.filter(x => now - x < 1300);
      taps.push(now);
      if (taps.length > 3 && this.name !== 'angry') {
        taps = [];
        bag = bag.filter(n => n !== 'angry');
        this.play('angry', ha);
      } else if (!act || (t > 0.7 && name !== 'angry')) this.play(next(), ha);
    },
    stop() {
      if (!act) return;
      act = null;
      fx = [];
      keep({ x: 0, y: 0 });
    },
    step(dt, p) {
      if (act) {
        t += dt;
        if (t >= act.d) {
          act = null;
          fx = [];
          keep(p);
        }
      }
      pose = at(p);
      if (off) {
        let rest = 0;
        for (const k of KEYS) {
          off[k] = still ? 0 : off[k] * exp(-11 * dt);
          rest += abs(off[k]);
          pose[k] += off[k];
        }
        if (rest < 0.004) off = null;
      }
      return pose;
    },
    // the loose characters that are in the air now
    bits: () =>
      fx
        .map(([s, a, life, x, y, dx, dy, size]) => {
          const u = (t - a) / life,
            e = 1 - (1 - u) ** 2;
          return u > 0 && u < 1 ? { s, x: x + dx * e, y: y + dy * e, size, a: sm(0, 0.15, u) * (1 - sm(0.55, 1, u)) } : null;
        })
        .filter(Boolean),
  };
}

/* the small one: the flat picture with the same face painted on top */
const U = 95.7 / 256, // one unit of the big one, in widths of the picture
  CX = 128.8 / 256,
  CY = 126.8 / 256,
  SKIN = '#f3a477',
  RED = '#dd201c',
  INK = '#0d0a0a';
export function drawDoll(cv, img, o) {
  const x = cv.getContext('2d'),
    w = cv.width,
    u = U * w;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.clearRect(0, 0, w, w);
  x.drawImage(img, 0, 0, w, w);
  if (cos(o.spin) < 0) {
    x.globalCompositeOperation = 'source-atop';
    x.fillStyle = RED;
    x.fillRect(0, 0, w, w);
    x.globalCompositeOperation = 'source-over';
    return;
  }
  x.translate(CX * w, CY * w);
  x.scale(u, -u); // the same coordinates as the shader, y up
  x.lineCap = 'round';
  for (const s of [-1, 1]) {
    const [top, low] = s < 0 ? [o.lt, o.lb] : [o.rt, o.rb];
    x.save();
    x.translate(s * 0.4045, 0.457);
    x.beginPath();
    x.arc(0, 0, 0.176, 0, 7);
    x.clip();
    x.fillStyle = top > 0.9 || low > 0.9 ? SKIN : '#fffefa';
    x.fillRect(-0.2, -0.2, 0.4, 0.4);
    if (s > 0 && top < 0.9 && low < 0.9) {
      x.fillStyle = INK;
      x.beginPath();
      x.arc(o.lx * 0.055, o.ly * 0.055, 0.125 * o.pup, 0, 7);
      x.fill();
    }
    x.scale(0.174 * s, 0.174); // now +x is outwards in both eyes
    const lid = (f, side) => {
      x.beginPath();
      for (let i = -12; i <= 12; i++) x.lineTo(i / 10, f(i / 10));
      x.strokeStyle = INK;
      x.lineWidth = 0.34;
      x.stroke();
      x.lineTo(1.2, side * 3);
      x.lineTo(-1.2, side * 3);
      x.fillStyle = SKIN;
      x.fill();
    };
    if (top > 0.02) lid(e => 1.3 - 1.55 * top + 0.35 * top * e * e + 0.75 * o.slant * e, 1);
    if (low > 0.02) lid(e => -1.6 + 2 * low - 0.95 * low * e * e, -1);
    x.restore();
  }
  if (o.smile > 0.03 || o.open > 0.03) {
    const arc = (c, y0, hw) => {
      x.beginPath();
      for (let i = -10; i <= 10; i++) x.lineTo((i / 10) * hw, y0 + c * ((i / 10) * (hw / 0.345)) ** 2);
      x.stroke();
    };
    x.strokeStyle = '#fffefa';
    x.lineWidth = 0.115;
    arc(-0.1, -0.038, 0.35);
    if (o.smile > 0.3) {
      x.fillStyle = '#fffefa';
      x.beginPath();
      x.ellipse(0, 0.045, 0.25, 0.055, 0, 0, 7);
      x.fill();
    }
    if (o.open > 0.15) {
      const rw = (0.12 + 0.13 * o.smile) * o.open;
      x.fillStyle = INK;
      x.strokeStyle = RED;
      x.lineWidth = 0.05;
      x.beginPath();
      x.ellipse(0, -0.09 + 0.045 * o.smile, rw, 0.12 * o.open * (1 + 0.45 * o.smile), 0, o.smile > 0.5 ? PI : 0, o.smile > 0.5 ? 2 * PI : 7);
      x.closePath();
      x.fill();
      x.stroke();
    } else {
      x.strokeStyle = RED;
      x.lineWidth = 0.075;
      arc(-0.1 + 0.25 * o.smile, -0.038 - 0.137 * o.smile, 0.36 - 0.1 * o.smile);
    }
  }
}
// the body of the small one moves with CSS
export const dollCSS = (o, size) =>
  `translate(${((o.x + 0) * size).toFixed(2)}px,${(-o.hop * size * 0.8).toFixed(2)}px) rotate(${(o.tip * 0.75).toFixed(4)}rad) scale(${(Math.cos(o.spin) * o.zoom * (2 - o.sq)).toFixed(4)},${(o.zoom * o.sq * (1 - abs(o.pitch) * 0.22)).toFixed(4)})`;
