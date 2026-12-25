/* The handle on the home page, made of characters that keep changing.
   The word is sampled once into cells; every frame only redraws glyphs from an atlas.
   Cells and glyphs sit on whole device pixels, so every character stays sharp. */
import { smoothstep as sm } from './util.js';
const K = '#151313',
  R = '#cf1f19',
  HG = '"Host Grotesk"',
  JB = '"JetBrains Mono",Menlo,monospace',
  fr = v => v - Math.floor(v);
const h = (a, b = 0) => fr(Math.sin(a * 12.98 + b * 78.23 + 1.7) * 43758.5),
  M = document.createElement('canvas').getContext('2d'),
  mk = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const mid = x => {
  x.textAlign = 'center';
  x.textBaseline = 'middle';
};
function lay(font, W, tr, s) {
  M.font = font;
  const w = [...s].map(c => M.measureText(c).width + tr),
    T = w.reduce((a, b) => a + b, 0);
  let p = W / 2 - T / 2;
  return [...s].map((c, i) => {
    const o = { c, x: p + w[i] / 2, l: p, w: w[i] };
    p += w[i];
    return o;
  });
}
const word = (x, f, l, H) => {
  x.font = f;
  for (const o of l) x.fillText(o.c, o.x, H / 2);
};
function cells(f, l, W, H, cw, ch, min = 0.14) {
  const nx = Math.ceil(W / cw),
    ny = Math.ceil(H / ch),
    c = mk(nx * 4, ny * 4),
    x = c.getContext('2d', { willReadFrequently: true });
  x.scale(4 / cw, 4 / ch);
  mid(x);
  word(x, f, l, H);
  const D = x.getImageData(0, 0, nx * 4, ny * 4).data,
    g = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      let v = 0;
      for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) v += D[((j * 4 + b) * nx * 4 + i * 4 + a) * 4 + 3];
      g[j * nx + i] = v / 4080;
    }
  const o = [];
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const v = g[j * nx + i],
        q = (a, b) => g[(j + b) * nx + i + a] || 0;
      if (v <= min) continue;
      const X = (i + 0.5) * cw;
      let k = l.length - 1;
      while (k > 0 && X < l[k].l) k--;
      o.push({
        x: X,
        y: (j + 0.5) * ch,
        v,
        i,
        j,
        k,
        at: k === 0 && l[0].c === '@',
        a: h(i, j),
        b: h(j, i + 9),
        gx: q(1, 0) - q(-1, 0),
        gy: q(0, 1) - q(0, -1),
      });
    }
  return o;
}
const drawTitle = e => {
  const d = e.d,
    F = e.F,
    f = `700 ${F * 0.94}px ${HG}`,
    l = lay(f, e.W, F * 0.045, e.s),
    cw = Math.max(4, Math.round(F * 0.045 * (e.m ? 1.06 : 1) * d)),
    ch = Math.round(cw * 1.55),
    c = cells(f, l, e.W, e.H, cw / d, ch / d, 0.36),
    SET = ['=+*xoc?', 'ox+3s5%=', '#%&@$80MWB', '+x=*<>/?17'],
    G = SET.join(''),
    off = [0, 7, 15, 25],
    s = Math.ceil(ch * 1.5),
    A = mk(s * G.length, s * 2),
    y = A.getContext('2d');
  mid(y);
  y.font = `800 ${Math.round((cw / 0.6) * 1.08)}px ${JB}`;
  [K, R].forEach((k, r) => {
    y.fillStyle = k;
    [...G].forEach((g, i) => y.fillText(g, (i + 0.5) * s, (r + 0.5) * s));
  });
  for (const p of c) {
    p.q = p.v > 0.66 ? 2 : p.v > 0.5 ? 1 : 0;
    p.ph = p.a * 20;
    p.r = 1.3 + p.b * 1.9;
    p.f = 0;
  }
  /* one time in three a full cell shows a light sign, so each change is seen */ const pick = (p, n) => {
    const q = p.q === 2 && h(p.j + n * 5, p.i + n * 11) < 0.32 ? 3 : p.q;
    return off[q] + Math.floor(h(p.i + n * 7, p.j + n * 3) * SET[q].length);
  };
  let lt = 0,
    on = 0,
    mx = 0,
    my = 0;
  return (x, t) => {
    const dt = Math.min(0.05, Math.max(0, t - lt));
    lt = t;
    const k = 1 - Math.exp(-dt * 9);
    if (e.p.on && on < 0.02) {
      mx = e.p.x;
      my = e.p.y;
    }
    on += ((e.p.on ? 1 : 0) - on) * k;
    if (e.p.on) {
      mx += (e.p.x - mx) * k * 1.4;
      my += (e.p.y - my) * k * 1.4;
    }
    x.setTransform(1, 0, 0, 1, 0, 0);
    const r = F * 0.58;
    const put = (g, p, X, Y, a) => {
      x.globalAlpha = a;
      x.drawImage(A, g * s, p.at ? s : 0, s, s, X, Y, s, s);
    };
    for (const p of c) {
      const dx = p.x - mx,
        dy = p.y - my,
        D = Math.hypot(dx, dy) || 1,
        z = on > 0.01 ? sm(1, 0, D / r) * on : 0;
      p.f += (z - p.f) * k;
      p.ph += dt * (p.r + p.f * 8);
      const n = Math.floor(p.ph),
        u = sm(0.86, 1, fr(p.ph)),
        m = p.f * F * 0.036;
      let X = (p.i + 0.5) * cw - s / 2,
        Y = (p.j + 0.5) * ch - s / 2;
      if (m > 0.05) {
        X += (dx / D) * m * d;
        Y += (dy / D) * m * d;
      } else {
        X = Math.round(X);
        Y = Math.round(Y);
      }
      const g = pick(p, n);
      if (u <= 0) put(g, p, X, Y, 1);
      else {
        put(g, p, X, Y, 1 - u);
        put(pick(p, n + 1), p, X, Y, u);
      }
    }
    x.setTransform(d, 0, 0, d, 0, 0);
  };
};
export function setupTitle(c, { W, H, F, m, s }) {
  const d = Math.min(devicePixelRatio || 1, 2),
    p = c._p || (c._p = { x: 0, y: 0, on: false });
  if (!c._l) {
    c._l = true;
    addEventListener(
      'pointermove',
      e => {
        if (e.pointerType === 'touch') return;
        const r = c.getBoundingClientRect();
        p.x = e.clientX - r.left;
        p.y = e.clientY - r.top;
        p.on = p.x > -60 && p.y > -60 && p.x < r.width + 60 && p.y < r.height + 60;
      },
      { passive: true },
    );
  }
  c.width = Math.round(W * d);
  c.height = Math.round(H * d);
  c.style.width = W + 'px';
  c.style.height = H + 'px';
  const x = c.getContext('2d');
  const f = drawTitle({ W, H, F, m, s, d, p });
  return (t, a = 1) => {
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalAlpha = 1;
    x.clearRect(0, 0, c.width, c.height);
    x.setTransform(d, 0, 0, d, 0, 0);
    mid(x);
    f(x, t);
    x.globalAlpha = 1;
    c.style.opacity = a;
  };
}
