/* the five sections, as HTML */
import { still, $, $$ } from './util.js';
import { TEXT, UI, LIVES } from './i18n.js';
import { LINKS, PROJECTS } from './content.js';
import inkprep from './assets/inkprep.webp';
import seminars from './assets/seminars.webp';
import wialth from './assets/wialth.webp';
import osaka from './assets/photos/img-1470.webp';
import ice from './assets/photos/img-5947.webp';
import london from './assets/photos/img-3513.webp';
import world from './assets/photos/img-1873.webp';
import quad from './assets/photos/img-6768.webp';
import elephant from './assets/photos/img-9193.webp';
const PHOTOS = [osaka, ice, london, world, quad, elephant];
const outside = href => (/^http/.test(href) ? 'target="_blank" rel="noopener"' : '');
// a word, and a button: both light up between brackets
export const word = (t, href, x = '') =>
  href
    ? `<a class="t" href="${href}" ${outside(href)} ${x}>${t}</a>`
    : `<button class="t" type="button" ${x}>${t}</button>`;
const button = (t, href) => `<a class="b" href="${href}" ${outside(href)}><b>${t}</b></a>`;
const picture = (src, alt) => `<div class="pic"><img src="${src}" alt="${alt}" loading="lazy"></div>`;
const VIEW = {
  projects(t, o) {
    const T = i => {
        const p = PROJECTS[i],
          [r, q, n] = o.p[i];
        return `<h2>${p.name}</h2><p class=r>${r}<br>${p.tech}</p><p>${q}</p>${p.link ? button(n, p.link) : `<p class=r>${n}</p>`}`;
      },
      c = o.p[0];
    return `<section class=w id=clapframe><div class=txt><h2>Clapframe</h2><p>${c[1]}</p><p class=r>${c[0]}<br>${PROJECTS[0].tech}</p></div><p id=ask>${t.find} <span></span><i></i></p><div id=reel>${PHOTOS.map(p => `<figure><img src="${p}" alt=""></figure>`).join('')}</div><div id=qs>${t.q.map(q => word(q[0])).join('')}</div><p class=nb>${t.nb}</p></section><section class=w id=inkprep><div class=txt>${T(1)}</div>${picture(inkprep, o.shot('Tattoo Inkprep'))}</section><section class=w id=seminars><div class=txt>${T(2)}</div>${picture(seminars, o.shot('Fede Gas Seminars'))}</section><section class="w two"><div><div class=fig><div class=chat role=img aria-label="${t.cb}"><q>${t.chat[0]}</q><span>${t.chat[1]}</span></div></div><div class=txt>${T(3)}</div></div><div><div class=fig><img src="${wialth}" alt="Wialth"></div><div class=txt>${T(4)}</div></div></section>`;
  },
  experience: (t, o) =>
    `<section class=w><ul class=jobs>${o.j.map(j => `<li><time>${j[0]}</time><div><b>${j[1]}</b><br><span>${j[2]}</span>${j[3] ? `<p>${j[3]}</p>` : ''}</div></li>`).join('')}</ul></section>`,
  about: (t, o, lang) =>
    `<section class=w><div class=ab><div><p class=big>${o.a[0]} ${o.a[2]} ${LIVES[lang]}</p><dl><div><dt>${o.f[0][0]}</dt><dd>${o.f[0][1]}</dd></div></dl></div></div></section>`,
  hobbies: (t, o) =>
    `<section class=w><div class=gal>${PHOTOS.slice(0, 5)
      .map((p, i) => `<figure>${picture(p, o.h[i])}<figcaption>${o.h[i]}</figcaption></figure>`)
      .join('')}</div></section>`,
  contact: t =>
    `<section class=w><div class=mail>${word(t.mail, LINKS.email)}${word('LinkedIn', LINKS.linkedin)}${word('GitHub', LINKS.github)}</div></section>`,
};
export const pageHTML = (key, lang) => VIEW[key](UI[lang], TEXT[lang], lang);
/* Projects: a question types itself and the matching photo opens, like a search in Clapframe */
let typing = 0,
  asked = 0;
function ask(k, lang) {
  asked = k;
  const my = ++typing,
    q = UI[lang].q[k],
    el = $('#ask span'),
    hit = () => $$('#reel figure').forEach((f, i) => f.classList.toggle('hit', i === q[1]));
  $$('#qs .t').forEach((b, i) => {
    b.setAttribute('aria-pressed', i === k);
    b.line?.(0);
  });
  if (still) {
    el.textContent = q[0];
    hit();
    return;
  }
  $$('#reel figure').forEach(f => f.classList.remove('hit'));
  let n = 0;
  (function t() {
    if (my !== typing || !el.isConnected) return;
    el.textContent = q[0].slice(0, ++n);
    if (n < q[0].length) setTimeout(t, 34);
    else setTimeout(() => my === typing && hit(), 160);
  })();
}
let seen = null;
export function startDemo(lang) {
  seen?.disconnect();
  const reel = $('#reel');
  if (!reel) return;
  $$('#qs .t').forEach((b, i) => (b.onclick = () => ask(i, lang)));
  seen = new IntersectionObserver(
    ([e]) => {
      if (e.isIntersecting) {
        seen.disconnect();
        ask(asked, lang);
      }
    },
    { threshold: 0.25 },
  );
  seen.observe(reel);
}
