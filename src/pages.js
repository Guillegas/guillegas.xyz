/* the five sections, as HTML */
import { $, $$, still, isPhone } from './util.js';
import { TEXT, UI } from './i18n.js';
import { LINKS, PROJECTS } from './content.js';
import { DETAILS } from './details.js';
import studio from './assets/studio.webp';
import darumas from './assets/darumas.webp';
const outside = href => (/^http/.test(href) ? 'target="_blank" rel="noopener"' : '');
// a word, and a button: both light up between brackets
export const word = (t, href, x = '') =>
  href
    ? `<a class="t" href="${href}" ${outside(href)} ${x}>${t}</a>`
    : `<button class="t" type="button" ${x}>${t}</button>`;
// a link inside a page: the same word with a small arrow. Diagonal = leaves the site or opens a file, straight = another page here
const link = (t, href, x = '', dir = href[0] === '#' ? 'in' : 'out') =>
  word(`${t}<i class="arr ${dir}" aria-hidden=true></i>`, href, x);
const picture = (src, alt) => `<div class="pic"><img src="${src}" alt="${alt}" loading="lazy"></div>`;
const links = (t, p) =>
  p.links.map(([n, href]) => link(n, href, `aria-label="${n}, ${p.name}"`)).join('') +
  (p.hidden ? `<span>${t.priv}</span>` : '');
// the arrow that invites you to scroll, drawn like the phone's back arrow
const DOWN = '   #   \n   #   \n   #   \n#  #  #\n # # # \n  ###  \n   #   ';
const VIEW = {
  projects: (t, o) =>
    `<section class=idx><ol>${PROJECTS.map((p, i) => {
      const [kind, text] = o.p[i],
        href = '#projects/' + p.slug;
      return `<li><h3><a href="${href}">${p.name}</a></h3><div class=what><p class=kind>${kind}</p><p class=more>${text}</p></div><p class=go>${link(t.more, href, `aria-label="${t.more}, ${p.name}"`)}${links(t, p)}</p></li>`;
    }).join('')}</ol></section>`,
  // j = [dates, role, place, what I did]. The first four are jobs, the rest studies
  experience: (t, o) =>
    `<section class=exp>${[o.j.slice(0, 4), o.j.slice(4)]
      .map(
        (list, k) =>
          `<h3>${t.jobs[k]}</h3><ul>${list
            .map(([when, role, place, did]) => {
              const p = PROJECTS.find(x => role.includes(x.name));
              return `<li><time>${when}</time><div><b>${p ? link(role, '#projects/' + p.slug) : role}</b> <span>${place}</span>${did ? `<p>${did}</p>` : ''}</div></li>`;
            })
            .join('')}</ul>`,
      )
      .join('')}</section>`,
  about: (t, o) =>
    `<section class=ab><p class=big>${o.a[0]}</p><div class=studio>${picture(studio, o.studio)}<div>${o.a[1].map(x => `<p>${x}</p>`).join('')}</div></div></section>`,
  // off = [headline, what the darumas photo shows, hobbies beside the studio photo, hobbies beside the darumas]
  hobbies: (t, o) => {
    const list = l => `<dl>${l.map(([n, x]) => `<div><dt>${n}</dt><dd>${x}</dd></div>`).join('')}</dl>`;
    return `<section class=hob><div class=lead><p class=big>${t.off[0]}</p><button id=down type=button aria-label="${t.down}"><span aria-hidden=true>${DOWN}</span></button></div><div class=duo>${picture(studio, o.studio)}${list(t.off[2])}</div><div class="duo flip">${picture(darumas, t.off[1])}${list(t.off[3])}</div></section>`;
  },
  contact: t =>
    `<section class=con><p class=ask>${t.ask}</p><div class=mail>${link(t.mail, LINKS.email)}<p class=addr><span>${LINKS.email.slice(7)}</span><button id=copy class=b type=button><b aria-live=polite>${t.copy[0]}</b></button></p>${link('LinkedIn', LINKS.linkedin)}${link('GitHub', LINKS.github)}${link('CV', LINKS.cv, 'target="_blank"')}</div></section>`,
};
export const pageHTML = (key, lang) => VIEW[key](UI[lang], TEXT[lang], lang);
// one project on its own page
export function detailHTML(i, lang) {
  const t = UI[lang],
    p = PROJECTS[i],
    n = PROJECTS[(i + 1) % PROJECTS.length];
  return `<article class=det><p class=back>${link(TEXT[lang].s[0][0], '#projects', '', 'up')}</p><h2>${p.name}</h2><div class=say>${DETAILS[lang][i].map(x => `<p>${x}</p>`).join('')}</div><p class=tech>${t.tech} ${new Intl.ListFormat(lang).format(p.tech)}.</p><p class=go>${links(t, p)}</p><p class=next><span>${t.next}</span> ${link(n.name, '#projects/' + n.slug)}</p></article>`;
}
export const findProject = slug => PROJECTS.findIndex(p => p.slug === slug);
export const projectName = i => PROJECTS[i].name;
/* Projects: the row you are on lights up and the object takes its shape. Phones have no hover, so there it moves on by itself */
let row = 0,
  timer;
export const chosen = () => row;
export const choose = i => (row = i);
export function startIndex(changed) {
  clearInterval(timer);
  const rows = $$('.idx li');
  if (!rows.length) return;
  const pick = i => {
    row = i;
    rows.forEach((r, k) => r.classList.toggle('on', k === i));
    changed();
  };
  rows.forEach((r, i) => {
    for (const n of ['pointerenter', 'focusin']) r.addEventListener(n, () => row !== i && pick(i));
    r.addEventListener('click', e => {
      if (!e.target.closest('a') && !String(getSelection())) location.hash = 'projects/' + PROJECTS[i].slug;
    });
  });
  pick(row);
  if (isPhone() && !still)
    timer = setInterval(() => {
      if (!rows[0].isConnected) clearInterval(timer);
      else if (!document.hidden && !$('#menu').open) pick((row + 1) % rows.length);
    }, 2800);
}
