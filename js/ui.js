/* Outils communs : dates, icônes, feuilles, graphiques, routage des clics */
const h = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const iso = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const dt = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const add = (s, n) => { const d = dt(s); d.setDate(d.getDate() + n); return iso(d); };
const diff = (a, b) => Math.round((dt(b) - dt(a)) / 864e5);
const wd = (s) => (dt(s).getDay() + 6) % 7;
const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const fdate = (s, o = {weekday: 'long', day: 'numeric', month: 'long'}) => cap(dt(s).toLocaleDateString('fr-FR', o));
const fshort = (s) => dt(s).toLocaleDateString('fr-FR', {day: 'numeric', month: 'short'});
const rel = (s) => { const n = diff(iso(), s); return n === 0 ? 'aujourd’hui' : n === 1 ? 'demain' : n === -1 ? 'hier' : n > 0 ? `dans ${n} jours` : `il y a ${-n} jours`; };
const mn = (m) => { m = Math.round(m); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + String(m % 60).padStart(2, '0') : ''); };
const clock = (s) => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const pl = (n, w, p = w + 's') => `${n} ${n > 1 ? p : w}`;
const nb = (s) => s.replace(/ ([?!:;])/g, '\u00a0$1'); /* pas de « ? » seul à la ligne */
const nf = (n) => Number(n).toLocaleString('fr-FR', {maximumFractionDigits: 1});
const I = {
  jour: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.500V22M4.900 4.900l1.800 1.800M17.300 17.300l1.800 1.800M2 12h2.500M19.500 12H22M4.900 19.100l1.800-1.800M17.300 6.700l1.800-1.800"/>', sport: '<path d="M6.500 7v10M3.500 9.500v5M17.500 7v10M20.500 9.500v5M6.500 12h11"/>', etudes: '<path d="M12 6.500C10 5 7 4.500 3.500 5v13.500c3.500-.5 6.500 0 8.500 1.500 2-1.500 5-2 8.500-1.500V5C17 4.500 14 5 12 6.500zM12 6.500V20"/>', stats: '<path d="M5 20v-7M12 20V4M19 20V10"/>',
  coupe: '<path d="M8 4h8v5.500a4 4 0 01-8 0zM8 5.500H4.500c0 3 1.400 4.600 3.700 4.900M16 5.500h3.500c0 3-1.400 4.600-3.700 4.900M12 13.500V17M8.500 20h7M10 20c0-1.800.7-3 2-3s2 1.200 2 3"/>', gear: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.700"/><circle cx="8" cy="17" r="2.700"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', ok: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', back: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>', play: '<path d="M7 4.500v15l12-7.500z" fill="currentColor"/>', pause: '<path d="M8 5v14M16 5v14" stroke-width="3.500"/>', prev: '<path d="M18 5L8 12l10 7zM6 5v14"/>', skip: '<path d="M6 5l10 7-10 7zM18 5v14"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.500v.100"/>', snd: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 010 6M18 6.500a8 8 0 010 11"/>', mute: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 10l5 5M21 10l-5 5"/>', clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4.500l2.500 1.500M9.500 2.500h5"/>', edit: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>', cal: '<rect x="4" y="5.500" width="16" height="14.500" rx="3"/><path d="M4 10h16M8.500 3v4M15.500 3v4"/>', rep: '<path d="M4 11a8 8 0 0114-4l2 2M20 4v5h-5M20 13a8 8 0 01-14 4l-2-2M4 20v-5h5"/>', trash: '<path d="M5 7h14M9 7V4.500h6V7M7 7l1 13h8l1-13"/>'
};
const ic = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const CATS = {perso: ['Perso', 'c1'], maison: ['Maison', 'c3'], boulot: ['Travail', 'c2'], ecole: ['Cours', 'c7'], projet: ['Projet', 'c4'], rdv: ['Rendez-vous', 'c5']};
const col = (n) => `var(--c${((n || 0) % 8) + 1})`;

/* Réglages avec valeurs par défaut */
const DEFQ = [
  {id: 'sport', q: 'Tu fais ta séance aujourd’hui ?', kind: 'sport'},
  {id: 'boulot', q: 'Est-ce que tu travailles aujourd’hui ?', kind: 'horaire', title: 'Travail', cat: 'boulot'},
  {id: 'cours', q: 'Tu as des cours aujourd’hui ?', kind: 'horaire', title: 'Cours', cat: 'ecole'},
  {id: 'rdv', q: 'Un rendez-vous ou un événement ?', kind: 'detail', cat: 'rdv', event: 1},
  {id: 'lessive', q: 'Des lessives à faire aujourd’hui ?', kind: 'tache', title: 'Faire une lessive', cat: 'maison'},
  {id: 'menage', q: 'Du ménage ou du rangement ?', kind: 'tache', title: 'Ménage et rangement', cat: 'maison'},
  {id: 'courses', q: 'Des courses à faire ?', kind: 'tache', title: 'Faire les courses', cat: 'maison'},
  {id: 'projet', q: 'Tu veux avancer sur un projet perso ?', kind: 'projet', cat: 'projet'},
  {id: 'reviser', q: 'Tu veux réviser aujourd’hui ?', kind: 'etude', cat: 'ecole'},
  {id: 'autre', q: 'Autre chose à ne pas oublier ?', kind: 'detail', cat: 'perso'}];
const cfg = () => ({week: PROG.DEFAULT_WEEK, scale: 6, sound: true, voice: true, goalH: 8, qs: DEFQ, ...(S.get('cfg', 'main') || {})});
const setCfg = (p) => S.patch('cfg', 'main', p);

/* Programme sportif : quelle séance quel jour */
const pweek = (d) => { const s = cfg().start; return s && d >= s ? Math.floor(diff(s, d) / 7) + 1 : 0; };
const weekOf = (d, c = cfg()) => (c.past || []).find((p) => d <= p.to)?.week || c.week;
const psess = (d) => { const o = S.get('day', d)?.sport; if (o?.key) return o.key; const w = pweek(d); return w && w <= PROG.WEEKS ? weekOf(d)[wd(d)] : null; };
/* Change la semaine type sans toucher aux jours jusqu'à « keep » : ils gardent la séance qui était prévue */
const setWeek = (week, keep, more = {}) => { const c = cfg(), T = iso(); keep ||= doneOn(T) ? T : add(T, -1); setCfg({week, past: [...(c.past || []).filter((p) => p.to < keep), {to: keep, week: weekOf(keep, c)}], ...more}); };
/* Semaine type avec le repos au jour r (0 = lundi) : la séance A tombe le lendemain, l'ordre et les écarts restent les mêmes */
const restWeek = (r) => { const p = Array(7); PROG.DEFAULT_WEEK.forEach((k, i) => p[(r + 1 + i) % 7] = k); return p; };
/* Une seule fois : le repos passe au dimanche. La semaine en cours garde ses séances jusqu'au samedi. */
function sundayRest() {
  const c = S.get('cfg', 'main'); if (!c?.start || c.sun) return; const w = c.week || PROG.DEFAULT_WEEK; if (w[6] === 'R') return void setCfg({sun: 1});
  const r = w.indexOf('R'), same = r >= 0 && restWeek(r).every((k, i) => k === w[i]), n = same ? restWeek(6) : w.map((k, i) => i === 6 ? 'R' : i === r ? w[6] : k), T = iso();
  setWeek(n, wd(T) === 6 ? null : add(T, 5 - wd(T)), {sun: 1});
}
const sname = (k) => PROG.SESS[k]?.n || {L: 'Intervalles libres', X: 'Autre activité'}[k] || k;
const wos = () => S.all('wo').sort((a, b) => (a.date + (a.at || '')).localeCompare(b.date + (b.at || '')));
const doneOn = (d, k = psess(d)) => S.all('wo').find((w) => w.date === d && (w.key === k || w.repl === k));

/* Fenêtre du bas, message court, clics */
const ACT = {}, FORM = {}; let sheetClose = null;
function sheet(title, html, o = {}) { const d = $('#sheet'); d.innerHTML = `<div class="sheet"><div class="top"><h2>${h(title)}</h2><button class="ib" data-a="close" aria-label="Fermer">${ic('x')}</button></div>${html}</div>`; if (!d.open) d.showModal(); d.scrollTop = 0; hydrate(d); sheetClose = o.onClose; }
function closeSheet() { const d = $('#sheet'); if (d.open) d.close(); }
ACT.close = closeSheet;
let toastT; function toast(m, act, f) { const t = $('#toast'); t.innerHTML = `<span>${h(m)}</span>${act ? `<button>${h(act)}</button>` : ''}`; if (act) $('button', t).onclick = () => { f(); t.classList.remove('on'); }; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), act ? 6000 : 2600); }
document.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b && ACT[b.dataset.a]) { e.preventDefault(); ACT[b.dataset.a](b.dataset, b, e); } else if (e.target.id === 'sheet') closeSheet(); });
document.addEventListener('submit', (e) => { const f = e.target.closest('[data-f]'); if (!f) return; e.preventDefault(); const fd = new FormData(f), o = Object.fromEntries(fd); for (const k of new Set(fd.keys())) if (k.endsWith('[]')) { o[k.slice(0, -2)] = fd.getAll(k); delete o[k]; } FORM[f.dataset.f](o, f); });
const tint = (c) => $('meta[name=theme-color]')?.setAttribute('content', c || getComputedStyle(document.body).backgroundColor);
/* Petites réussites : rebond sur l'élément coché, confettis quand tout est fini */
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const pop = (sel) => requestAnimationFrame(() => $(sel)?.classList.add('pop'));
function confetti(n = 90) {
  if (calm()) return; $('#conf')?.remove(); const c = document.createElement('canvas'); c.id = 'conf'; document.body.append(c);
  const W = c.width = innerWidth, H = c.height = innerHeight, x = c.getContext('2d'), C = ['#f7c04a', '#a9d6c3', '#f28f71', '#6fa3cf', '#ffffff'], t0 = performance.now(), R = Math.random;
  const ps = [...Array(n)].map((_, i) => ({x: W * (i % 2 ? .1 : .9), y: H * .34, vx: (i % 2 ? 1 : -1) * W * (.15 + R() * .75), vy: -H * (.35 + R() * .6), r: R() * 6, w: 6 + R() * 6, s: 4 + R() * 8, c: C[i % C.length]}));
  const f = (t) => { const u = (t - t0) / 1000; if (u > 2.2 || !c.isConnected) return c.remove(); x.clearRect(0, 0, W, H); x.globalAlpha = Math.min(1, (2.2 - u) * 2); for (const p of ps) { const k = (1 - Math.exp(-1.6 * u)) / 1.6; x.save(); x.translate(p.x + p.vx * k, p.y + p.vy * k + H * .42 * u * u); x.rotate(p.r + u * p.s); x.fillStyle = p.c; x.fillRect(-p.w / 2, -p.w / 4, p.w, p.w / 2 * Math.abs(Math.cos(u * p.s)) + 1); x.restore(); } requestAnimationFrame(f); };
  requestAnimationFrame(f);
}
function hydrate(r) { for (const i of $$('img[data-still]', r)) { const [id, k] = i.dataset.still.split(','); Figure.still(id, +k || 0, 320, 320).then((u) => { if (u) i.src = u; }); } for (const s of $$('svg[data-ln]', r)) drawLine(s); }
const still = (id, k = 0, alt = '') => `<img data-still="${EXOS[id]?.pose || id},${k}" alt="${h(alt)}">`;
/* image la plus parlante de chaque exercice (indice de pose) */
const KEYIMG = {corde: 0, cercles: 1, hanches: 1, wgs: 3, pont: 1, rotdebout: 1, squat: 1, sprint: 0, course: 0, getup: 6, bucheron: 2, thruster: 2, patineur: 1, squatsaute: 1, openbook: 1, passage: 3, chatvache: 0, pogo: 0, ytw: 1, cote: 0, marche: 0, equilibre: 0, chaise: 0, suspension: 0, fentesautee: 0, fentemarche: 0, squatprofond: 0, h9090: 0, planche: 0};
const kimg = (id) => still(id, KEYIMG[id] ?? KEYIMG[EXOS[id]?.pose] ?? 1, EXOS[id]?.n);
const check = (on, a, d = {}) => `<button class="ck" role="checkbox" aria-checked="${!!on}" aria-label="Fait" data-a="${a}" ${Object.entries(d).map(([k, v]) => `data-${k}="${h(v)}"`).join(' ')}><i>${ic('ok')}</i></button>`;
const radios = (name, opts, val, cls = '') => `<div class="pick ${cls}">${opts.map(([v, l, c]) => `<label><input type="radio" name="${name}" value="${h(v)}" ${String(v) === String(val) ? 'checked' : ''}><span>${c ? `<i class="dot" style="--c:var(--${c})"></i>` : ''}${h(l)}</span></label>`).join('')}</div>`;
const stepper = (id, v, step = 1, u = '', min = 0) => `<span class="stp" data-step="${step}" data-min="${min}" data-u="${u}" id="${id}"><button type="button" data-a="step" data-d="-1" aria-label="Moins">${ic('minus')}</button><output>${nf(v)}${u}</output><button type="button" data-a="step" data-d="1" aria-label="Plus">${ic('plus')}</button><input type="hidden" name="${id}" value="${v}"></span>`;
ACT.step = (d, b) => { const s = b.closest('.stp'), i = $('input', s), v = Math.max(+s.dataset.min, Math.round((+i.value + d.d * s.dataset.step) * 100) / 100); i.value = v; $('output', s).textContent = nf(v) + s.dataset.u; s.dispatchEvent(new CustomEvent('stepped', {detail: v, bubbles: true})); };

/* Graphiques */
const TIP = 'Touche une barre pour voir le détail.';
function bars(rows, o = {}) { const max = Math.max(o.min || 1, ...rows.map((r) => r.v)); const every = o.every || 1;
  return `<div class="cht" style="--c:var(--${o.c || 'bar'})"><p class="tip" aria-live="polite">${o.tip || TIP}</p><div class="bars">${rows.map((r) => `<button data-a="tip" data-t="${h(r.t)}" data-v="${h(o.f ? o.f(r.v) : r.v)}" aria-label="${h(r.t)} : ${h(o.f ? o.f(r.v) : r.v)}"><i style="height:${r.v ? Math.max(2.5, r.v / max * 100) : 0}%"></i></button>`).join('')}</div><div class="axis">${rows.map((r, i) => `<span>${i % every ? '' : h(r.l)}</span>`).join('')}</div>${tbl(rows, o)}</div>`; }
const tbl = (rows, o) => `<details><summary>Voir les chiffres</summary><table><tr><th>${o.k || 'Période'}</th><th>${o.vn || 'Valeur'}</th></tr>${rows.map((r) => `<tr><td>${h(r.t)}</td><td>${h(o.f ? o.f(r.v) : r.v)}</td></tr>`).join('')}</table></details>`;
ACT.tip = (d, b) => { const c = b.closest('.cht'); $$('button.on', c).forEach((x) => x.classList.remove('on')); b.classList.add('on'); $('.tip', c).innerHTML = `${h(d.t)} : <b>${h(d.v)}</b>`; };
document.addEventListener('pointerover', (e) => { const b = e.target.closest?.('[data-a="tip"]'); if (b && e.pointerType === 'mouse') ACT.tip(b.dataset, b); });
const line = (rows, o = {}) => `<div class="cht"><p class="tip" aria-live="polite">${o.tip || 'Glisse sur la courbe pour voir chaque valeur.'}</p><svg class="ln" data-ln='${h(JSON.stringify({rows, c: o.c || 'bar', u: o.u || '', lo: o.lo, hi: o.hi}))}' role="img" aria-label="${h(o.aria || '')}"></svg>${tbl(rows, {...o, f: (v) => nf(v) + (o.u || '')})}</div>`;
function drawLine(s) {
  const {rows, c, u, lo, hi} = JSON.parse(s.dataset.ln), W = s.clientWidth || 320, H = 150, L = 34, R = 14, T = 12, B = 24;
  const vs = rows.map((r) => r.v), a = lo ?? Math.max(0, Math.floor(Math.min(...vs) * .85)), b = Math.max(a + 1, hi ?? Math.ceil(Math.max(...vs) * 1.08));
  const x = (i) => rows.length > 1 ? L + i * (W - L - R) / (rows.length - 1) : (W + L) / 2, y = (v) => T + (b - v) / (b - a) * (H - T - B);
  s.setAttribute('viewBox', `0 0 ${W} ${H}`);
  s.innerHTML = [a, (a + b) / 2, b].map((v) => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="0" y="${y(v) + 4}">${nf(v)}</text>`).join('') + `<path d="${rows.map((r, i) => (i ? 'L' : 'M') + x(i) + ' ' + y(r.v)).join('')}" fill="none" stroke="var(--${c})" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round"/>` + rows.map((r, i) => rows.length < 20 || i === rows.length - 1 ? `<circle cx="${x(i)}" cy="${y(r.v)}" r="4.500" fill="var(--${c})" stroke="var(--paper)" stroke-width="2"/>` : '').join('') + `<text x="${L}" y="${H - 4}">${h(rows[0].l)}</text>${rows.length > 1 ? `<text x="${W - R}" y="${H - 4}" text-anchor="end">${h(rows.at(-1).l)}</text>` : ''}<line class="cx" y1="${T}" y2="${H - B}" stroke="var(--ink)" stroke-width="1.500" visibility="hidden"/>`;
  const mv = (e) => { const r = s.getBoundingClientRect(), i = Math.max(0, Math.min(rows.length - 1, Math.round((e.clientX - r.left - L) / Math.max(1, (W - L - R) / Math.max(1, rows.length - 1))))); const cx = $('.cx', s); cx.setAttribute('x1', x(i)); cx.setAttribute('x2', x(i)); cx.setAttribute('visibility', 'visible'); $('.tip', s.closest('.cht')).innerHTML = `${h(rows[i].t)} : <b>${nf(rows[i].v)}${h(u)}</b>`; };
  s.onpointermove = s.onpointerdown = mv;
}
