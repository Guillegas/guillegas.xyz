// small helpers shared by every module
export const $ = (q, r = document) => r.querySelector(q);
export const $$ = (q, r = document) => [...r.querySelectorAll(q)];
export const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const isPhone = () => innerWidth <= 760;
export const pixelRatio = () => Math.min(devicePixelRatio || 1, 2);
export const clamp01 = v => Math.max(0, Math.min(1, v));
export const smoothstep = (a, b, v) => {
  v = clamp01((v - a) / (b - a));
  return v * v * (3 - 2 * v);
};
// critically damped motion: o[k] reaches `to` without ever overshooting; its speed is kept in o['v_'+k]
export const damp = (o, k, to, w, dt) => {
  if (still || o[k] === undefined) {
    o[k] = to;
    o['v_' + k] = 0;
    return;
  }
  const x = o[k] - to,
    v = o['v_' + k] || 0,
    n = (v + w * x) * dt,
    d = Math.exp(-w * dt);
  o[k] = to + (x + n) * d;
  o['v_' + k] = (v - w * n) * d;
};
