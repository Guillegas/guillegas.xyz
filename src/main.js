import './style.css';
import { $, $$, still, isPhone, pixelRatio, smoothstep as sm, damp } from './util.js';
import { UI, LANGS, TEXT, ROLE, MENU, BACK } from './i18n.js';
import { flag } from './flags.js';
import { setupTitle } from './title.js';
import { ascii } from './object.js';
import { makeBrush } from './brush.js';
import { makeActor, drawDoll, dollCSS } from './daruma.js';
import { word, pageHTML, detailHTML, findProject, projectName, startIndex, chosen, choose } from './pages.js';
import daruma from './assets/daruma.webp';
import darumaSmall from './assets/daruma-small.webp';
import portrait from './assets/portrait.webp';
import portraitAscii from './assets/portrait-ascii.webp';
const root = document.documentElement;
if (matchMedia('(hover:none)').matches) root.classList.add('touch');
const KEYS = ['projects', 'experience', 'about', 'hobbies', 'contact'];
let lang = (() => {
    let v;
    try {
      v = localStorage.lang;
    } catch {}
    v = v || (navigator.language || 'en').slice(0, 2);
    return TEXT[v] ? v : 'en';
  })(),
  cur = '',
  det = -1; // the project that is open inside Projects, -1 = the index
const T_ = e => e.pointerType !== 'touch';
// words and buttons light up with brackets
const IC = {
  back: '   #    \n  #     \n########\n  #     \n   #    ',
  bars: '######\n######\n######',
  cross: '#   #\n # # \n  #  \n # # \n#   #',
};
function dress(root) {
  $$('.b', root).forEach(b => {
    if (b.dataset.ic && !$('.ic', b))
      b.insertAdjacentHTML('beforeend', `<span class=ic aria-hidden=true>${IC[b.dataset.ic]}</span>`);
    const go = v => b.classList.toggle('on', !!v);
    b.addEventListener('pointerenter', e => T_(e) && go(1));
    b.addEventListener('pointerleave', () => go(0));
    b.addEventListener('pointerdown', () => go(1));
    b.addEventListener('pointerup', e => T_(e) || setTimeout(() => go(0), 250));
    b.addEventListener('pointercancel', () => go(0));
    b.addEventListener('focus', () => b.matches(':focus-visible') && go(1));
    b.addEventListener('blur', () => go(0));
  });
  $$('.t', root).forEach(a => {
    const held = () => a.matches('[aria-pressed=true],[aria-current=page],.on');
    a.line = v => a.classList.toggle('lit', !!(v || held()));
    a.line(0);
    a.addEventListener('pointerenter', e => T_(e) && a.line(1));
    a.addEventListener('pointerleave', () => a.line(0));
    a.addEventListener('focus', () => a.matches(':focus-visible') && a.line(1));
    a.addEventListener('blur', () => a.line(0));
  });
}
const SH = { '': 0, projects: 1, experience: 2, about: 3, hobbies: 4, contact: 5 };

/* home: a ring with six stops around the object. Stop 0 is the daruma, 1-5 are the sections. Near = readable, far = characters */
// closest to the daruma first: projects and experience, then about and contact, hobbies at the back
const RING = ['', 'projects', 'about', 'hobbies', 'contact', 'experience'],
  ORDER = ['projects', 'experience', 'about', 'contact', 'hobbies'],
  N = 6,
  ST = (Math.PI * 2) / N,
  MINI = `<span class=doll><img src="${darumaSmall}" width=72 height=72 alt="" draggable=false><canvas width=${72 * pixelRatio()} height=${72 * pixelRatio()} hidden></canvas></span>`,
  R = { rot: 0, to: 0, drag: false, moved: false, la: 0 },
  RG = $('#rg'),
  rx = RG.getContext('2d'),
  mod = n => ((n % N) + N) % N;
let W_ = [];
const slot = () => mod(Math.round(R.drag ? R.rot : R.to));
const turn = k => {
    let d = mod(k - R.to);
    if (d > N / 2) d -= N;
    R.to = Math.round(R.to + d);
    wake();
  },
  step = d => {
    R.to = Math.round(R.to) + d;
    wake();
  };
const geo = () => {
  const W = innerWidth,
    H = $('#home').offsetHeight;
  return isPhone()
    ? { cx: W / 2, cy: H * 0.625, rx: Math.min(W * 0.365, H * 0.25), ry: H * 0.135 }
    : { cx: W / 2, cy: H * 0.64, rx: Math.min(W * 0.3, H * 0.56), ry: H * 0.175 };
};
function home() {
  const o = TEXT[lang];
  $('#home').innerHTML =
    `<h1><span class=gg>${HANDLE}<canvas aria-hidden=true></canvas></span> Guillermo Andújar <small>${ROLE[lang]}</small></h1><nav><button class=mini type=button aria-label=Daruma>${MINI}</button>${ORDER.map(k => word(o.s[KEYS.indexOf(k)][0], '#' + k, `data-k=${k} draggable=false`)).join('')}</nav>`;
  dress($('#home'));
  buildTitle();
  W_ = $$('#home nav a').map(a => {
    const w = {
      a,
      k: RING.indexOf(a.dataset.k),
      w: a.offsetWidth,
      h: a.offsetHeight,
      fs: parseFloat(getComputedStyle(a).fontSize),
      t: a.firstChild.textContent,
      hv: 0,
      over: false,
    };
    a.onmouseenter = () => {
      w.over = true;
      wake();
    };
    a.onmouseleave = () => {
      w.over = false;
      wake();
    };
    a.onfocus = () => a.matches(':focus-visible') && turn(w.k);
    a.onclick = e => {
      if (R.moved) {
        e.preventDefault();
        return;
      }
      if (slot() !== w.k) {
        e.preventDefault();
        turn(w.k);
      }
    };
    return w;
  });
  {
    const a = $('#home .mini'),
      w = { a, k: 0, icon: true, w: 72, h: 72, hv: 0, over: false };
    a.line = () => {};
    a.onmouseenter = () => {
      w.over = true;
      wake();
    };
    a.onmouseleave = () => {
      w.over = false;
      wake();
    };
    a.onfocus = () => a.matches(':focus-visible') && turn(0);
    a.onclick = () => {
      if (R.moved) return;
      turn(0);
      darumaTap();
    };
    W_.push(w);
  }
  $('#open b').textContent = $('#ends b').textContent = MENU[lang][0];
  $('#open').setAttribute('aria-label', MENU[lang][0]);
  $('#back').setAttribute('aria-label', BACK[lang]);
  wake();
}
/* either daruma touched, big or small: both react together (daruma.js). If another object is in the centre, it waits until the daruma is back */
const DA = makeActor(still),
  FX = $('#fx'),
  fc = FX.getContext('2d');
if (import.meta.env.DEV) window.daruma = DA; // daruma.play('sleep') in the console, only while developing
let due = false;
function darumaTap() {
  if (I) return;
  due = true;
  wake();
}
const HA = { es: 'ja', en: 'ha', de: 'ha' };
function react(dt) {
  if (want() !== 0) {
    due = false;
    DA.stop();
  } else if (due && st.b === 0 && st.t >= 1) {
    due = false;
    DA.tap(HA[lang]);
  }
  const was = DA.busy,
    m = Math.hypot(st.px - st.x, st.y - st.py) || 1,
    k = st.px < 0 || isPhone() ? 0 : Math.min(1, m / (st.s * 0.5)) / m,
    o = DA.step(dt, { x: (st.px - st.x) * k, y: (st.y - st.py) * k }),
    doll = $('#home .doll'),
    [img, cv] = doll.children;
  if (was || !cv.hidden) {
    const on = DA.busy && img.complete;
    if (on) drawDoll(cv, img, o);
    cv.hidden = !on;
    img.style.visibility = on ? 'hidden' : '';
    doll.style.transform = on ? dollCSS(o, 72) : '';
    doll.style.opacity = on ? o.go : '';
  }
  // the characters that fly off
  const bits = DA.bits();
  if (bits.length || FX.dirty) {
    const d = pixelRatio(),
      W = Math.round(st.s * 2.6);
    if (FX.width !== W * d) {
      FX.width = FX.height = W * d;
      FX.style.width = FX.style.height = W + 'px';
    }
    FX.style.transform = `translate(${st.x - W / 2}px,${st.y - W / 2}px)`;
    fc.setTransform(d, 0, 0, d, (W * d) / 2, (W * d) / 2);
    fc.clearRect(-W, -W, W * 2, W * 2);
    fc.fillStyle = '#151313';
    fc.textAlign = 'center';
    fc.textBaseline = 'middle';
    for (const b of bits) {
      fc.globalAlpha = b.a;
      fc.font = `600 ${Math.max(13, b.size * st.s)}px "JetBrains Mono",monospace`;
      fc.fillText(b.s, b.x * st.s, b.y * st.s);
    }
    FX.dirty = bits.length > 0;
  }
  return o;
}
/* intro, once per visitor: a caret, characters fly out and build a daruma with two blank eyes, it settles, a brush paints the first eye and the site opens.
   Any key, click, wheel or touch skips it. Not shown on direct links to a section or with reduced motion */
let I = null;
const OPEN = 4.75,
  Q = new URLSearchParams(location.search);
function startIntro() {
  let seen;
  try {
    seen = localStorage.intro;
  } catch {}
  if (still || cur || (seen && !Q.has('intro'))) return;
  I = { t: 0, open: false, op: 0, skip: false };
  root.classList.add('intro');
  const c = document.createElement('i');
  c.id = 'caret';
  document.body.append(c);
  I.c = c;
  const skip = e => {
    if (!I || I.open) return;
    if (e.type === 'keydown' && e.key !== 'Tab') e.stopImmediatePropagation();
    I.skip = true;
    I.t = OPEN;
  };
  for (const n of ['pointerdown', 'keydown', 'wheel']) addEventListener(n, skip, { capture: true, passive: true });
}
/* the handle. Later, with the Instagram account, it will be '@guillegas.xyz': the @ paints itself red */
const HANDLE = 'guillegas',
  GG = { p: 0, t: 0, draw: null };
function buildTitle() {
  const el = $('.gg'),
    c = $('canvas', el),
    F = parseFloat(getComputedStyle(el).fontSize),
    W = Math.min(innerWidth - 4, F * 7.5),
    H = F * 1.75;
  c.style.left = (el.offsetWidth - W) / 2 + 'px';
  c.style.top = (el.offsetHeight - H) / 2 + 'px';
  GG.draw = setupTitle(c, { W, H, F, m: isPhone(), s: HANDLE });
}
function title(dt) {
  if (!GG.draw || (cur && R.la <= 0) || (I && !I.open)) return;
  GG.t += dt;
  GG.p = still ? 1 : Math.min(1, GG.p + dt / 1.5);
  GG.draw(GG.t + 1.5, sm(0, 1, GG.p));
}
function introStep(dt) {
  I.t += dt;
  const t = I.t;
  st.in = 1;
  st.go = Math.max(0, Math.min(1, (t - 0.75) / 1.5));
  const c = I.c;
  c.style.left = st.x + 'px';
  c.style.top = st.y + 'px';
  c.style.opacity = t < 0.3 || (t > 0.5 && t < 0.9) ? 1 : 0;
  const u = Math.max(0, Math.min(1, (t - 2.2) / 1.1));
  st.tip = I.skip ? 0 : Math.sin(u * Math.PI * 3) * sm(0, 0.22, u) * (1 - u) ** 1.7 * 0.19;
  I.fill = sm(2.1, 2.75, t);
  st.eye = I.skip ? 1 : sm(3.75, 4.5, t);
  if (t >= OPEN && !I.open) {
    I.open = true;
    root.classList.remove('intro');
    c.remove();
    try {
      localStorage.intro = 1;
    } catch {}
  }
  brush();
  if (t > OPEN + 2.2) {
    I = null;
    st.eye = 1;
    st.tip = 0;
    st.go = 1;
    $('#brush').remove();
  }
}
let BR = null;
function brush() {
  const t = I.t,
    c = $('#brush');
  if (I.skip || t < 3.2 || t > 5.5) {
    c.style.opacity = 0;
    return;
  }
  if (!BR) BR = makeBrush(c, st.s);
  const s = st.s,
    q = st.eye,
    a = sm(3.2, 3.75, t),
    b = sm(4.5, 5.4, t),
    an = q * 2.6 * 6.283,
    R = 0.058 * s * Math.sin(Math.min(1, q * 1.15) * Math.PI),
    x = st.x + 0.21 * s + Math.cos(an) * R + (1 - a) * 0.34 * s + b * 0.42 * s,
    y = st.y - 0.262 * s - Math.sin(an) * R - (1 - a) * 0.3 * s - b * 0.36 * s;
  c.style.opacity = (a * (1 - sm(4.75, 5.4, t))).toFixed(3);
  c.style.transformOrigin = `50% ${((209 / 212) * 100).toFixed(1)}%`;
  c.style.transform = `translate(${(x - BR.w / 2).toFixed(2)}px,${(y - (BR.h * 209) / 212).toFixed(2)}px) rotate(${(36 + Math.sin(an) * 3 + (1 - a) * 10 + b * 12).toFixed(2)}deg)`;
}
/* far words: the word redrawn once with characters; afterwards it only moves, scales and fades */
function wordArt(w) {
  const cw = isPhone() ? 3 : 3.6,
    ch = isPhone() ? 5 : 6,
    W = Math.ceil((w.w + 8) / cw),
    H = Math.ceil(w.h / ch),
    t = document.createElement('canvas');
  t.width = W;
  t.height = H;
  let x = t.getContext('2d', { willReadFrequently: true });
  x.scale(1 / cw, 1 / ch);
  x.font = `500 ${w.fs * 1.12}px "Host Grotesk"`;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  if (w.icon) {
    x.beginPath();
    x.ellipse((W * cw) / 2, (H * ch) / 2, 22, 22, 0, 0, 7);
    x.fill();
  } else x.fillText(w.t, (W * cw) / 2, (H * ch) / 2);
  const D = x.getImageData(0, 0, W, H).data,
    c = document.createElement('canvas'),
    d = pixelRatio();
  c.width = W * cw * d;
  c.height = H * ch * d;
  x = c.getContext('2d');
  x.scale(d, d);
  x.font = `600 ${ch * 1.05}px "JetBrains Mono",monospace`;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillStyle = '#151313';
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      const v = D[(j * W + i) * 4 + 3] / 255;
      if (v > 0.14) x.fillText('.:;~=+*o%#'[Math.min(9, (v * 10) | 0)], (i + 0.5) * cw, (j + 0.5) * ch);
    }
  w.art = c;
  w.aw = W * cw;
  w.ah = H * ch;
}
function ring(dt) {
  if (I && !I.open) {
    for (const w of W_) w.a.style.opacity = 0;
    if (RG.width) rx.clearRect(0, 0, RG.width, RG.height);
    return;
  }
  if (!R.drag) {
    if (
      still ||
      (Math.abs(R.rot - R.to) < 0.0004 && Math.abs(R.v_rot || 0) < 0.002 && Math.abs((R.aim ?? R.to) - R.to) < 0.0004)
    ) {
      R.rot = R.aim = R.to;
      R.v_rot = R.v_aim = 0;
    } else {
      damp(R, 'aim', R.to, 11, dt);
      damp(R, 'rot', R.aim, 11, dt);
    }
  } else {
    R.aim = R.rot;
    R.v_aim = 0;
  }
  R.la = still ? +!cur : Math.max(0, Math.min(1, R.la + (cur ? -dt / 0.4 : dt / 0.7)));
  if (R.la <= 0) {
    if (RG.width && !R.off) {
      R.off = true;
      rx.setTransform(1, 0, 0, 1, 0, 0);
      rx.clearRect(0, 0, RG.width, RG.height);
    }
    return;
  }
  R.off = false;
  const g = geo(),
    now = slot(),
    m = isPhone(),
    ob = goal(),
    la = I ? 1 : sm(0, 1, R.la),
    d = pixelRatio(),
    px = m ? 70 : 130,
    py = 70,
    bw = Math.round((g.rx + px) * 2 * d),
    bh = Math.round((g.ry + py) * 2 * d);
  if (RG.width !== bw || RG.height !== bh) {
    RG.width = bw;
    RG.height = bh;
    RG.style.width = bw / d + 'px';
    RG.style.height = bh / d + 'px';
  }
  const ox = g.cx - bw / d / 2,
    oy = g.cy - bh / d / 2;
  RG.style.transform = `translate(${ox}px,${oy}px)`;
  rx.setTransform(1, 0, 0, 1, 0, 0);
  rx.clearRect(0, 0, bw, bh);
  rx.setTransform(d, 0, 0, d, -ox * d, -oy * d);
  // on opening, the ring is drawn from the small daruma towards the back, both sides at once; each word surfaces as the line reaches it
  const tr = I ? (I.skip ? 1.25 : 1.9) : 0,
    A = I ? sm(0, 1, Math.min(1, (I.t - OPEN) / tr)) * (Math.PI + 1.1) : 9,
    shown = t => (I ? sm(0, 1.1, A - Math.abs(t)) : 1);
  const pos = [];
  for (const w of W_) {
    let t = (w.k - R.rot) * ST;
    t = Math.atan2(Math.sin(t), Math.cos(t));
    const c = Math.cos(t),
      x = g.cx + g.rx * Math.sin(t),
      vis = shown(t) * la,
      y = g.cy + g.ry * c + (1 - shown(t)) * 9,
      sc = (m ? 0.45 + 0.55 * sm(-0.3, 1, c) ** 1.6 : 0.6 + 0.4 * sm(-0.9, 1, c) ** 1.2) * (0.93 + 0.07 * shown(t)),
      hid = c < 0.1 && (m || Math.abs(x - ob.x) - (w.w * sc) / 2 < ob.s * (want() === 3 ? 1.05 : 0.72));
    if (hid !== w.hid) {
      w.hid = hid;
      w.a.style.pointerEvents = hid ? 'none' : 'auto';
      if (hid) {
        w.over = false;
        w.a.line(0);
      }
    }
    damp(w, 'hv', w.over && !R.drag ? 1 : 0, 14, dt);
    const near = sm(0.02, 0.42, c),
      hv = Math.max(0, Math.min(1, w.hv)),
      v = Math.max(near, hv),
      on = w.k === now && c > 0.9,
      ry = Math.max(-50, Math.min(50, t * 57.3 * (m ? 0.25 : 0.62))) * (1 - hv * 0.6),
      bl = (1 - hv) * (1 - sm(0.55, 0.97, c)) * (1 + 2.6 * (1 - near)) * (m ? 0 : 1) + (I ? (1 - shown(t)) * 3 : 0);
    w.a.style.transform = `translate(${(x - w.w / 2).toFixed(2)}px,${(y - w.h / 2).toFixed(2)}px) perspective(700px) rotateY(${ry.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
    w.a.style.opacity = (
      vis *
      v *
      ((w.icon ? 0.78 : 0.5) + (w.icon ? 0.22 : 0.5) * Math.max(hv, sm(0.55, 0.95, c)))
    ).toFixed(3);
    w.a.style.filter = bl > 0.05 ? `blur(${bl.toFixed(2)}px)` : 'none';
    w.a.style.zIndex = Math.round(c * 10) + 10;
    if (on !== w.on) {
      w.on = on;
      w.a.classList.toggle('on', on);
      w.a.line(w.over);
    }
    const cr = Math.cos(ry / 57.3),
      far = (1 - near) * (1 - hv) * vis;
    if (far > 0.01) {
      if (!w.art) wordArt(w);
      const k = sc * (m ? 1.05 : 1.2);
      rx.globalAlpha = far * (0.55 + 0.3 * sm(-1, 0.2, c));
      rx.drawImage(w.art, x - (w.aw * k * cr) / 2, y - (w.ah * k) / 2, w.aw * k * cr, w.ah * k);
    }
    pos.push([x, y, (w.w * sc * cr) / 2 + 10 + (w.icon ? 0 : 24 * sm(0.75, 1, c)), w.h * sc * 0.5 + 2]);
  }
  const n = m ? 84 : 150;
  rx.fillStyle = '#151313';
  for (let i = 0; i < n; i++) {
    let t = (i / n) * Math.PI * 2 - R.rot * ST;
    t = Math.atan2(Math.sin(t), Math.cos(t));
    const c = Math.cos(t),
      x = g.cx + g.rx * Math.sin(t),
      y = g.cy + g.ry * c;
    let al = shown(t) * la * (0.16 + 0.4 * (c * 0.5 + 0.5));
    for (const p of pos) al *= sm(1, 1.3, Math.max(Math.abs(x - p[0]) / p[2], Math.abs(y - p[1]) / p[3]));
    if (al < 0.01) continue;
    rx.globalAlpha = al;
    rx.beginPath();
    rx.arc(x, y, (m ? 0.7 : 0.75) + 0.45 * (c * 0.5 + 0.5), 0, 6.3);
    rx.fill();
  }
  rx.globalAlpha = 1;
}
{
  const H = $('#home');
  let x0 = 0,
    r0 = 0,
    lt = 0,
    lX = 0,
    v = 0,
    id = null;
  H.addEventListener('dragstart', e => e.preventDefault());
  H.addEventListener('pointerdown', e => {
    if (e.button) return;
    id = e.pointerId;
    x0 = lX = e.clientX;
    lt = e.timeStamp;
    r0 = R.rot;
    v = 0;
    R.moved = false;
  });
  addEventListener('pointermove', e => {
    if (e.pointerId !== id) return;
    const dx = e.clientX - x0;
    if (!R.drag) {
      if (Math.abs(dx) < 7) return;
      R.drag = R.moved = true;
      R.v_rot = 0;
      H.classList.add('drag');
    }
    const q = geo().rx * ST * (isPhone() ? 0.85 : 0.9);
    R.rot = r0 - dx / q;
    const d = Math.max(1, e.timeStamp - lt);
    v = v * 0.6 - ((e.clientX - lX) / q / d) * 0.4;
    lt = e.timeStamp;
    lX = e.clientX;
    wake();
  });
  const up = e => {
    if (e.pointerId !== id) return;
    id = null;
    if (!R.drag) return;
    R.drag = false;
    H.classList.remove('drag');
    if (e.timeStamp - lt > 90) v = 0;
    R.v_rot = Math.max(-7, Math.min(7, v * 1000));
    let to = Math.round(R.rot + v * 170);
    if (to === Math.round(r0) && Math.abs(R.rot - r0) > 0.16) to += Math.sign(R.rot - r0);
    R.to = Math.max(Math.round(r0) - 3, Math.min(Math.round(r0) + 3, to));
    setTimeout(() => (R.moved = false), 60);
    wake();
  };
  addEventListener('pointerup', up);
  addEventListener('pointercancel', up);
  H.addEventListener('click', e => {
    if (R.moved || e.target.closest('a,button')) return;
    const g = goal(),
      k = slot();
    if (Math.hypot(e.clientX - g.x, e.clientY - g.y) > g.s * 0.68) return;
    if (k) location.hash = RING[k];
    else darumaTap();
  });
  let acc = 0,
    lw = 0,
    done = false,
    sT = 0;
  H.addEventListener(
    'wheel',
    e => {
      e.preventDefault();
      if (e.ctrlKey) return;
      const d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode ? 30 : 1),
        t = e.timeStamp;
      if (t - lw > 170 || (done && t - sT > 650 && Math.abs(d) > 25)) {
        acc = 0;
        done = false;
      }
      lw = t;
      acc += d;
      if (!done && Math.abs(acc) > 28) {
        done = true;
        sT = t;
        step(Math.sign(acc));
      }
    },
    { passive: false },
  );
  addEventListener('keydown', e => {
    if (cur || M.open) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      document.activeElement?.blur?.();
      step(e.key === 'ArrowRight' ? 1 : -1);
    } else if (e.key === 'Escape') turn(0);
    else if (e.key === 'Enter' && document.activeElement === document.body && slot()) location.hash = RING[slot()];
  });
}
/* menu */
const M = $('#menu');
function menu() {
  const o = TEXT[lang];
  M.innerHTML = `<button id=shut class=b type=button data-ic=cross aria-label="${MENU[lang][1]}"><b>${MENU[lang][1]}</b></button><nav aria-label="${MENU[lang][0]}">${word(o.home, '#', cur ? '' : 'aria-current=page')}${ORDER.map(k => word(o.s[KEYS.indexOf(k)][0], '#' + k, k === cur ? 'aria-current=page' : '')).join('')}</nav><div id=lang role=group aria-label=Language>${LANGS.map(([id, n]) => `<button type=button lang=${id} aria-pressed=${id === lang}><canvas class=f width=90 height=60></canvas><span class=u></span>${n}</button>`).join('')}</div>`;
  dress(M);
  $('#shut').onclick = () => shut();
  $$('nav a', M).forEach(a => (a.onclick = () => shut()));
  $$('#lang button').forEach((b, i) => {
    flag($('.f', b).getContext('2d'), 90, 60, LANGS[i][0]);
    b.onclick = () => {
      speak(LANGS[i][0]);
      menu();
      $$('#lang button')[i].focus();
    };
  });
}
const shut = () => {
  M.classList.remove('in');
  setTimeout(() => M.open && M.close(), still ? 0 : 260);
};
$('#open').onclick = () => {
  M.showModal();
  menu();
  requestAnimationFrame(() => M.classList.add('in'));
};
M.addEventListener('cancel', e => {
  e.preventDefault();
  shut();
});
/* sections */
function fill(keep) {
  const o = TEXT[lang],
    pg = $('#page'),
    name = o.s[KEYS.indexOf(cur)][0];
  pg.innerHTML =
    det >= 0
      ? detailHTML(det, lang)
      : `<div class="top ${cur}"><h2 class=hd>${name}</h2></div>${pageHTML(cur, lang)}<div style="height:var(--g)"></div>`;
  if (!keep) pg.scrollTop = 0;
  pg.setAttribute('aria-label', det >= 0 ? projectName(det) : name);
  dress(pg);
  startIndex(wake);
}
let tm;
// phones: the arrow returns to the previous screen of the site, or one level up if you arrived straight here
let depth = 0,
  swap = false;
const parent = () => (det >= 0 ? '#projects' : '#');
$('#back').onclick = () => {
  if (depth > 0) return history.back();
  swap = true; // same step, another screen
  location.replace(parent());
};
function track(first) {
  if (history.state?.step === undefined) history.replaceState({ step: first ? 0 : swap ? depth : depth + 1 }, '');
  depth = history.state.step;
  swap = false;
}
function route(first) {
  track(first);
  const [k, slug] = location.hash.slice(1).split('/'),
    to = KEYS.includes(k) ? k : '',
    sub = to === 'projects' ? findProject(slug) : -1;
  if (to === cur && sub === det && !first) return;
  {
    const p = $('#page');
    if (cur) st.oy -= p.scrollTop;
    if (to) p.scrollTop = 0;
  }
  if (to) turn(RING.indexOf(to));
  cur = to;
  det = sub;
  if (det >= 0) choose(det);
  root.classList.remove('down');
  clearTimeout(tm);
  const pg = $('#page');
  pg.classList.remove('show');
  root.classList.toggle('open', !!cur);
  $('#home').inert = !!cur;
  document.title = cur
    ? (det >= 0 ? projectName(det) : TEXT[lang].s[KEYS.indexOf(cur)][0]) + ', Guillermo Andújar'
    : 'Guillermo Andújar, software & AI developer';
  if (cur)
    tm = setTimeout(
      () => {
        fill();
        pg.classList.add('show');
        if (!first) pg.focus({ preventScroll: true });
      },
      first || still ? 0 : 380,
    );
  wake();
}
// hobbies: the arrow takes you down to the first photo
$('#page').addEventListener('click', e => {
  if (!e.target.closest('#down')) return;
  const pg = $('#page'),
    y = $('.duo').getBoundingClientRect().top + pg.scrollTop - (isPhone() ? 0 : innerHeight * 0.06);
  pg.scrollTo({ top: y, behavior: still ? 'auto' : 'smooth' });
});
// contact: copy the address. If the browser refuses, leave it selected so it can be copied by hand
let ct;
$('#page').addEventListener('click', async e => {
  const b = e.target.closest('#copy');
  if (!b) return;
  const addr = b.previousElementSibling,
    [copy, copied] = UI[lang].copy;
  try {
    await navigator.clipboard.writeText(addr.textContent);
  } catch {
    getSelection().selectAllChildren(addr);
    return;
  }
  $('b', b).textContent = copied;
  clearTimeout(ct);
  ct = setTimeout(() => ($('b', b).textContent = copy), 1800);
});
addEventListener('hashchange', () => route());
addEventListener('keydown', e => {
  if (e.key === 'Escape' && cur && !M.open) location.hash = det >= 0 ? 'projects' : '';
});
/* the object */
await Promise.allSettled(
  [
    '400 18px "Host Grotesk"',
    '500 40px "Host Grotesk"',
    '700 40px "Host Grotesk"',
    '500 14px "JetBrains Mono"',
    '800 14px "JetBrains Mono"',
  ].map(f => document.fonts.load(f)),
);
const makeObject = () => ascii($('#cv'), portraitAscii, portrait, daruma);
let G = await makeObject();
$('#cv').addEventListener('webglcontextlost', e => e.preventDefault());
$('#cv').addEventListener('webglcontextrestored', async () => {
  G = await makeObject();
  wake();
});
const st = {
  a: 0,
  b: 0,
  t: 1,
  p: 0,
  x: 0,
  y: 0,
  s: 1,
  mx: 0,
  my: 0,
  px: -999,
  py: -999,
  time: 0,
  in: still ? 1 : 0,
  fl: 0,
};
let tx = 0,
  ty = 0;
// inside Projects, shapes 6 to 10 are the five projects
const want = () => (cur === 'projects' ? 6 + chosen() : SH[cur || RING[slot()]]);
const real = () => cur === 'about';
function goal() {
  const W = innerWidth,
    H = $('#home').offsetHeight,
    m = isPhone(),
    sc = $('#page').scrollTop;
  if (real())
    return m
      ? { x: W * 0.5, y: H * 0.265 - sc, s: Math.min(W * 0.36, H * 0.17) }
      : { x: W * 0.74, y: H * 0.4 - sc, s: Math.min(W * 0.19, H * 0.31) };
  if (cur)
    return m
      ? { x: W * 0.5, y: H * 0.18 - sc, s: Math.min(W * 0.28, H * 0.12) }
      : cur === 'experience' || (cur === 'projects' && det < 0) // the long lists
        ? { x: W * 0.825, y: H * 0.48 - sc, s: Math.min(W * 0.165, H * 0.3) }
        : { x: W * 0.765, y: H * 0.5 - sc, s: Math.min(W * 0.21, H * 0.4) };
  const big = want() === 3 ? 0.8 : want() === 0 ? 1.2 : 1;
  return m
    ? { x: W / 2, y: H * 0.495, s: Math.min(W * 0.44, H * 0.215) * big }
    : { x: W / 2, y: H * 0.515, s: Math.min(W * 0.2, H * 0.3) * big };
}
let going = false,
  last = 0,
  hold = 0;
function frame(t) {
  const dt = Math.min(0.05, (t - last) / 1000 || 0);
  last = t;
  if (M.open && M.classList.contains('in') && t > hold) {
    requestAnimationFrame(frame);
    return;
  }
  if (!M.open) hold = t + 500;
  const wt = want(),
    g = goal();
  damp(st, 's', g.s, 8, dt);
  damp(st, 'x', g.x, 8, dt);
  const sc = $('#page').scrollTop;
  damp(st, 'oy', g.y + (cur ? sc : 0), 8, dt);
  st.y = st.oy - (cur ? sc : 0);
  damp(st, 'mx', tx, 6, dt);
  damp(st, 'my', ty, 6, dt);
  if (!still) st.time += dt;
  st.in = Math.min(1, st.in + dt / 0.6);
  if (I) introStep(dt);
  if (I && !I.open) st.mx = st.my = st.v_mx = st.v_my = 0;
  else if (!still) st.sw = (st.sw || 0) + dt;
  const ph = wt === 3 ? 1 : 0;
  st.wait = real() && $('#page').classList.contains('show') ? (st.wait || 0) + dt : 0;
  st.real = still
    ? +real()
    : Math.max(0, Math.min(1, (st.real || 0) + (st.wait > 0.55 ? dt / 1.2 : real() ? 0 : -dt / 0.35)));
  st.p = still ? ph : Math.max(0, Math.min(1, st.p + (Math.sign(ph - st.p) * dt) / 0.65));
  if (wt !== 3) {
    if (st.t >= 1 && st.b !== wt) {
      st.a = st.b;
      st.b = wt;
      st.t = 0;
    }
    if (st.t < 1) st.t = still ? 1 : Math.min(1, st.t + dt / (cur === 'projects' ? 0.5 : 0.75));
  }
  const mv = st.t < 1 ? Math.sin(st.t * 3.1416) : 0;
  st.fl = mv * 0.22;
  ring(dt);
  title(dt);
  const T = st.t;
  st.fill = st.p > 0 ? 0 : (st.b === 0 ? T : st.a === 0 ? 1 - T : 0) * (I ? I.fill : 1);
  const o = react(dt),
    act = DA.busy;
  if (st.y > -st.s * 1.3 || !cur)
    G.draw({
      ...st,
      t: T * T * (3 - 2 * T),
      pose: o,
      x: st.x + o.x * st.s,
      y: st.y - o.hop * st.s * (isPhone() ? 1 : 0.42), // on a computer the name is just above: lower jumps
      s: st.s * o.zoom,
      tip: (st.tip || 0) + o.tip,
      go: Math.min(st.go ?? 1, o.go),
      fill: st.fill * o.fill,
      // the characters near the pointer change; not while it makes faces, or they could not be read
      px: act ? -999 : st.px,
    });
  else if (!st.off) G.draw({ ...st, pose: o, x: -9999 });
  st.off = st.y <= -st.s * 1.3;
  if (!still || act || due || st.t < 1 || R.drag || R.rot !== R.to || real() !== !!st.real) requestAnimationFrame(frame);
  else going = false;
}
function wake() {
  if (!going) {
    going = true;
    last = performance.now();
    requestAnimationFrame(frame);
  }
}
addEventListener(
  'pointermove',
  e => {
    if (e.pointerType === 'touch') return;
    tx = (e.clientX / innerWidth) * 2 - 1;
    ty = (e.clientY / innerHeight) * 2 - 1;
    st.px = e.clientX;
    st.py = e.clientY;
    $('#home').classList.toggle('hot', !cur && Math.hypot(st.px - st.x, st.py - st.y) < st.s * 0.68);
  },
  { passive: true },
);
document.documentElement.addEventListener('pointerleave', () => {
  st.px = st.py = -999;
});
$('#page').addEventListener(
  'scroll',
  () => {
    root.classList.toggle('down', !!cur && $('#page').scrollTop > 40);
    still && wake();
  },
  { passive: true },
);
$('#flags').innerHTML = LANGS.map(
  ([id, n]) =>
    `<button type=button lang=${id} aria-label="${n}" title="${n}"><canvas class=f width=90 height=60></canvas><span class=u></span></button>`,
).join('');
const fl = $$('#flags button');
const pick = () => {
  root.lang = lang;
  fl.forEach((b, i) => {
    const v = LANGS[i][0] === lang;
    b.setAttribute('aria-pressed', v);
  });
};
fl.forEach((b, i) => {
  flag($('.f', b).getContext('2d'), 90, 60, LANGS[i][0]);
  b.onclick = () => speak(LANGS[i][0]);
});
function speak(l) {
  lang = l;
  try {
    localStorage.lang = lang;
  } catch {}
  pick();
  home();
  if (cur) {
    const y = $('#page').scrollTop;
    fill(true);
    $('#page').scrollTop = y;
  }
}

home();
dress({ querySelectorAll: q => (q === '.b' ? [$('#open'), $('#back')] : []) });
pick();
route(true);
if (cur) R.rot = R.to;
startIntro();
root.classList.remove('boot');
{
  const g = goal();
  st.x = g.x;
  st.y = g.y;
  st.s = g.s;
  st.b = cur === 'about' ? 0 : want();
  st.oy = g.y;
}
wake();
addEventListener('resize', () => {
  G.size();
  home();
  if (cur) fill(true);
  wake();
});
