/* Ma journée : questions du matin, tâches, événements, semaine, projets */
const V = {}; let D = iso();
const VIEWDAY = () => D;
function itemsOn(d) {
  const day = S.get('day', d) || {}, w = wd(d), out = [];
  for (const t of S.all('task')) {
    if (t.days?.length) { if (t.days.map(Number).includes(w) && (!t.date || d >= t.date) && !(day.skip || []).includes(t.id)) out.push({...t, done: !!day.rep?.[t.id], rep: 1}); }
    else if (t.date === d) out.push(t);
  }
  for (const x of S.all('exam')) if (x.date === d) out.push({id: x.id, exam: 1, title: (x.kind === 'rendu' ? 'À rendre : ' : 'Examen : ') + x.title, time: x.time, cat: 'ecole', done: x.kind === 'rendu' && x.done, event: x.kind !== 'rendu'});
  return out.sort((a, b) => (a.time || '99').localeCompare(b.time || '99') || (a.done ? 1 : 0) - (b.done ? 1 : 0));
}
const late = () => S.all('task').filter((t) => !t.days?.length && !t.done && !t.event && t.date && t.date < iso() && t.date >= add(iso(), -30));
const taskRow = (t, d) => `<li><div class="it ${t.done ? 'done' : ''}">${t.event ? '' : t.exam ? check(t.done, 'xdone', {id: t.id}) : check(t.done, 'done', {id: t.id, d})}${t.time ? `<span class="hr">${h(t.time)}</span>` : ''}<button class="g" data-a="${t.exam ? 'exam' : 'task'}" data-id="${t.id}"><b>${h(t.title)}</b><span class="m s row" style="gap:8px"><i class="dot" style="--c:var(--${CATS[t.cat]?.[1] || 'c1'})"></i>${[CATS[t.cat]?.[0], t.time && t.end ? `jusqu’à ${h(t.end)}` : '', t.mins ? mn(t.mins) : '', t.rep ? 'se répète' : ''].filter(Boolean).join(' · ')}</span></button></div></li>`;
const nav = (on) => `<nav class="seg" aria-label="Ma journée">${[['jour', 'Jour'], ['semaine', 'Semaine'], ['projets', 'Projets']].map(([k, l]) => `<a href="#${k}" class="${on === k ? 'on' : ''}">${l}</a>`).join('')}</nav>`;
const topbar = (l, r = '') => `<div class="top">${l}<span class="row" style="gap:16px">${r}<a class="ib f" href="#reglages" aria-label="Réglages">${ic('gear')}</a></span></div>`;

function sportCard(d) {
  const k = psess(d), day = S.get('day', d) || {}; if (!k) return '';
  const X = PROG.SESS[k], w = pweek(d), dn = doneOn(d, k);
  if (k === 'R') return `<section class="card"><h3>Jour de repos</h3><p class="m s">Rien de prévu côté sport. Une marche si tu en as envie.</p></section>`;
  return `<section class="card bb" style="grid-template-columns:1fr 112px;align-items:center;padding-right:8px"><div class="sec" style="gap:8px"><p class="m s">${w ? `Semaine ${w} sur 12` : 'Séance'}${day.sport?.time ? ` · ${h(day.sport.time)}` : ''}</p><h2>${X.n}</h2><p class="s m">${X.sub}. ${X.min}.</p>${dn ? `<p class="row" style="gap:8px">${ic('ok')}<b>Fait, ${mn(dn.dur || 0)}</b></p>` : `<div class="wrap"><a class="btn ${d === iso() && !day.ci ? 'wh' : 'y'} t" href="#seance-${k}">${ic('play')}${d === iso() ? 'Y aller' : 'Voir'}</a><button class="btn gl t" data-a="movesport" data-d="${d}">Déplacer</button></div>`}</div><div style="height:128px;overflow:hidden"><img data-still="${X.hero},${KEYIMG[X.hero] ?? 1}" alt="" style="width:128px;height:128px"></div></section>`;
}
V.jour = () => {
  const T = iso(), day = S.get('day', D) || {}, its = itemsOn(D), todo = its.filter((t) => !t.event), dn = todo.filter((t) => t.done).length, timed = its.filter((t) => t.time), free = its.filter((t) => !t.time), mon = add(D, -wd(D)), lt = D === T ? late() : [], rv = D === T ? dueChapters() : [];
  const nx = S.all('exam').filter((x) => x.date > T && diff(T, x.date) <= 14 && !x.done).sort((a, b) => a.date.localeCompare(b.date))[0];
  return `<header class="band j"><div class="in">${topbar(`<span class="row" style="gap:4px"><button class="ib" data-a="wk" data-n="-7" aria-label="Semaine précédente">${ic('back')}</button><button class="ib" data-a="wk" data-n="7" aria-label="Semaine suivante">${ic('next')}</button>${D !== T ? '<button class="lnk" style="color:inherit" data-a="today">Aujourd’hui</button>' : ''}</span>`)}
  <h1>${fdate(D)}</h1><p style="margin-top:8px">${todo.length ? `${pl(dn, 'tâche faite', 'tâches faites')} sur ${todo.length}` : 'Aucune tâche pour l’instant'}</p>${todo.length ? `<div class="pg" style="--c:var(--bar3);margin-top:12px"><i style="width:${dn / todo.length * 100}%"></i></div>` : ''}
  <div class="wk">${[...Array(7)].map((_, i) => { const d = add(mon, i), n = itemsOn(d).filter((t) => !t.done).length; return `<a href="#jour" data-a="day" data-d="${d}" class="${d === D ? 'on' : ''} ${d === T ? 'now' : ''}" aria-label="${fdate(d)}">${cap(JOURS[i].slice(0, 3))}<b>${dt(d).getDate()}</b><i>${'<u></u>'.repeat(Math.min(3, n))}</i></a>`; }).join('')}</div>${nav('jour')}</div></header>
  <div class="body">
  <div class="sec" style="gap:24px">
  ${D === T && !day.ci ? `<section class="card yy"><div class="row"><span class="tile">${ic('jour')}</span><div class="g"><h2>Prépare ta journée</h2><p class="s">${cfg().qs.length + 1} questions rapides, et ton planning se remplit tout seul.</p></div></div><button class="btn y" data-a="ask">Répondre aux questions</button></section>` : ''}
  ${lt.length ? `<section class="card"><h3>${pl(lt.length, 'tâche en retard', 'tâches en retard')}</h3><p class="s m">${lt.slice(0, 3).map((t) => h(t.title)).join(', ')}${lt.length > 3 ? '…' : ''}</p><div class="wrap"><button class="btn t" data-a="lateall">Reporter à aujourd’hui</button><button class="btn q t" data-a="latedrop">Abandonner</button></div></section>` : ''}
  ${sportCard(D)}
  ${nx && D === T ? `<a class="card cc" href="#etudes" style="text-decoration:none"><h3>${h(nx.title)} ${rel(nx.date)}</h3><p class="s">${nx.kind === 'rendu' ? 'À rendre' : 'Examen'} le ${fshort(nx.date)}. ${readiness(nx) != null ? `Prêt à ${readiness(nx)} %.` : ''}</p></a>` : ''}
  </div>
  <div class="sec" style="gap:24px">
  ${timed.length ? `<section class="sec"><h2>À heure fixe</h2><ul class="list">${timed.map((t) => taskRow(t, D)).join('')}</ul></section>` : ''}
  <section class="sec"><div class="hd"><h2>À faire</h2>${free.length ? `<button class="btn q t" data-a="task">${ic('plus')}Ajouter</button>` : ''}</div>
  ${free.length ? `<ul class="list">${free.map((t) => taskRow(t, D)).join('')}</ul>` : `<div class="empty"><p>${D < T ? 'Rien n’était noté ce jour-là.' : 'Une lessive, un appel, une idée à ne pas perdre ? Note-la ici.'}</p><button class="btn t" data-a="task">${ic('plus')}Ajouter une tâche</button></div>`}</section>
  ${rv.length ? `<section class="sec"><h2>À revoir aujourd’hui</h2><ul class="list">${rv.slice(0, 6).map(chapRow).join('')}</ul></section>` : ''}
  ${D <= T && (day.ev || D < T || new Date().getHours() >= 17) ? `<section class="card"><div class="row sp"><h3>Bilan du soir</h3>${day.ev ? `<span class="chip">Journée : ${day.ev.mood}/5</span>` : ''}</div>${day.ev?.note ? `<p class="s">${h(day.ev.note)}</p>` : day.ev ? '' : '<p class="s m">Trente secondes pour faire le point et décaler ce qui reste.</p>'}<button class="btn q t" data-a="evening">${day.ev ? 'Modifier' : 'Faire le bilan'}</button></section>` : ''}
  </div></div>`;
};
V.semaine = () => {
  const T = iso(), mon = add(D, -wd(D));
  return `<header class="band j"><div class="in">${topbar(`<span class="row" style="gap:4px"><button class="ib" data-a="wk" data-n="-7" aria-label="Semaine précédente">${ic('back')}</button><button class="ib" data-a="wk" data-n="7" aria-label="Semaine suivante">${ic('next')}</button></span>`)}<h1>Du ${fshort(mon)} au ${fshort(add(mon, 6))}</h1>${nav('semaine')}</div></header>
  <div class="body one">${[...Array(7)].map((_, i) => { const d = add(mon, i), k = psess(d), its = itemsOn(d); return `<section class="sec" style="gap:4px"><div class="hd"><a href="#jour" data-a="day" data-d="${d}" class="lnk" style="color:inherit"><h2>${cap(JOURS[i])} ${dt(d).getDate()}${d === T ? ' <span class="chip now">Aujourd’hui</span>' : ''}</h2></a><button class="ib" data-a="task" data-d="${d}" aria-label="Ajouter le ${JOURS[i]}">${ic('plus')}</button></div>
  <ul class="list">${k && k !== 'R' ? `<li><a class="it ${doneOn(d, k) ? 'done' : ''}" href="#seance-${k}"><i class="dot" style="--c:var(--blue);width:14px;height:14px"></i><span class="g"><b>${PROG.SESS[k].n}</b><span class="m s" style="display:block">${PROG.SESS[k].sub}</span></span></a></li>` : ''}${its.map((t) => taskRow(t, d)).join('')}</ul>${!its.length && (!k || k === 'R') ? '<p class="m s">Rien de prévu.</p>' : ''}</section>`; }).join('')}</div>`;
};
const projPct = (p) => p.steps?.length ? Math.round(p.steps.filter((s) => s.ok).length / p.steps.length * 100) : 0;
const projCard = (p) => `<a class="card" href="#projet-${p.id}" style="color:inherit;text-decoration:none"><div class="row sp"><h3>${h(p.title)}</h3><b class="num">${projPct(p)} %</b></div><div class="pg" style="--c:${col(p.c)}"><i style="width:${projPct(p)}%"></i></div><p class="s m">${p.steps?.length ? pl(p.steps.filter((s) => !s.ok).length, 'étape restante', 'étapes restantes') : 'Ajoute tes premières étapes'}${p.due ? `, échéance ${rel(p.due)}` : ''}</p></a>`;
V.projets = () => {
  const ps = S.all('proj').filter((p) => !p.school);
  return `<header class="band j"><div class="in">${topbar('<span></span>')}<h1>Projets perso</h1><p style="margin-top:8px">Découpe chaque projet en petites étapes, puis pose-les dans ta journée.</p>${nav('projets')}</div></header><div class="body">${ps.map(projCard).join('')}<div class="${ps.length ? '' : 'empty'}">${ps.length ? '' : '<p>Aucun projet pour l’instant. Lequel veux-tu faire avancer en premier ?</p>'}<button class="btn t" data-a="proj">${ic('plus')}Nouveau projet</button></div></div>`;
};
V.projet = (id) => {
  const p = S.get('proj', id); if (!p) return V.projets();
  return `<header class="band ${p.school ? 'e' : 'j'}"><div class="in"><div class="top"><button class="ib" data-a="back" data-to="${p.school ? 'etudes' : 'projets'}" aria-label="Retour">${ic('back')}</button><button class="ib f" data-a="proj" data-id="${id}" aria-label="Modifier">${ic('edit')}</button></div><h1>${h(p.title)}</h1><p style="margin-top:8px">${projPct(p)} % fait${p.due ? `, échéance ${rel(p.due)} (${fshort(p.due)})` : ''}</p>${p.note ? `<p style="margin-top:8px">${h(p.note)}</p>` : ''}</div></header>
  <div class="body one"><section class="sec"><h2>Étapes</h2><ul class="list">${(p.steps || []).map((s) => `<li><div class="it ${s.ok ? 'done' : ''}">${check(s.ok, 'pstep', {id, s: s.id})}<b class="g">${h(s.t)}</b>${s.ok ? '' : `<button class="btn q t" data-a="pplan" data-id="${id}" data-s="${s.id}">Aujourd’hui</button>`}<button class="ib" data-a="pdel" data-id="${id}" data-s="${s.id}" aria-label="Supprimer l’étape">${ic('x')}</button></div></li>`).join('')}</ul>
  <form data-f="pstep" class="row"><input type="hidden" name="id" value="${id}"><input class="inp" name="t" id="pstep-t" placeholder="Prochaine étape" required autocomplete="off"><button class="btn t">Ajouter</button></form></section></div>`;
};
ACT.day = (d) => { D = d.d; location.hash === '#jour' ? render() : (location.hash = 'jour'); };
ACT.wk = (d) => { D = add(D, +d.n); render(); }; ACT.today = () => { D = iso(); render(); };
ACT.done = (d) => { const t = S.get('task', d.id); if (t.days?.length) { const day = S.get('day', d.d) || {}, rep = {...day.rep}; rep[t.id] ? delete rep[t.id] : rep[t.id] = 1; S.patch('day', d.d, {rep}); if (rep[t.id]) cheer(d); } else { const done = !t.done; S.patch('task', t.id, {done, doneAt: done ? iso() : null}); if (t.step) { const p = S.get('proj', t.proj); if (p) S.patch('proj', p.id, {steps: p.steps.map((s) => s.id === t.step ? {...s, ok: done} : s)}); } if (done) cheer(d); } };
function cheer(d) { Snd.buzz(30); pop(`[data-a=done][data-id="${d.id}"] i`); const l = itemsOn(d.d).filter((t) => !t.event); if (l.length > 1 && l.every((t) => t.done)) { confetti(70); toast(d.d === iso() ? 'Tout est fait pour aujourd’hui. Bien joué.' : 'Tout est fait pour ce jour.'); } }
ACT.xdone = (d) => { const x = S.get('exam', d.id); S.patch('exam', x.id, {done: !x.done}); };
ACT.lateall = () => { for (const t of late()) S.patch('task', t.id, {date: iso()}); toast('Reporté à aujourd’hui'); };
ACT.latedrop = () => { const l = late(); l.forEach((t) => S.del('task', t.id)); toast('Tâches retirées', 'Annuler', () => l.forEach((t) => S.put('task', t.id, t))); };
ACT.task = (d) => {
  const t = d.id ? S.get('task', d.id) : {date: d.d || (D < iso() ? iso() : D), cat: 'perso'}; if (!t) return; const day = d.d || D;
  sheet(d.id ? 'Modifier' : 'Ajouter', `<form data-f="task" class="sec" style="gap:16px"><input type="hidden" name="id" value="${h(t.id || '')}">
  <label class="fl">Quoi ?<input name="title" id="t-title" value="${h(t.title || '')}" required placeholder="Faire une lessive" autocomplete="off"></label>
  <div class="seg">${[['', 'À faire'], ['1', 'Événement']].map(([v, l]) => `<button type="button" data-a="tkind" data-v="${v}" class="${(t.event ? '1' : '') === v ? 'on' : ''}">${l}</button>`).join('')}</div><input type="hidden" name="event" value="${t.event ? 1 : ''}">
  <label class="fl">Jour<input type="date" name="date" id="t-date" value="${h(t.date || day)}" required></label>
  <div class="two"><label class="fl">Heure (facultatif)<input type="time" name="time" id="t-time" value="${h(t.time || '')}"></label><label class="fl">Fin<input type="time" name="end" id="t-end" value="${h(t.end || '')}"></label></div>
  <div class="fl">Catégorie${radios('cat', Object.entries(CATS).map(([k, [l, c]]) => [k, l, c]), t.cat || 'perso')}</div>
  <div class="fl">Se répète chaque<div class="pick sq">${JOURS.map((j, i) => `<label><input type="checkbox" name="days[]" value="${i}" ${(t.days || []).map(Number).includes(i) ? 'checked' : ''} aria-label="${j}"><span>${cap(j.slice(0, 2))}</span></label>`).join('')}</div></div>
  <button class="btn w">Enregistrer</button>${d.id ? `<div class="wrap">${t.days?.length ? `<button type="button" class="btn q t" data-a="tskip" data-id="${t.id}" data-d="${day}">Sauter ce jour</button>` : `<button type="button" class="btn q t" data-a="tmove" data-id="${t.id}">Reporter à demain</button>`}<button type="button" class="btn d t" data-a="tdel" data-id="${t.id}">Supprimer</button></div>` : ''}</form>`);
  if (!d.id) $('#t-title').focus();
};
ACT.tkind = (d, b) => { $$('button', b.parentNode).forEach((x) => x.classList.toggle('on', x === b)); $('[name=event]', b.closest('form')).value = d.v; };
FORM.task = (o) => { const old = o.id ? S.get('task', o.id) : {}; S.put('task', o.id || S.uid(), {...old, title: o.title.trim(), date: o.date, time: o.time, end: o.time ? o.end : '', cat: o.cat, event: o.event ? 1 : 0, days: o.days || []}); closeSheet(); toast('Enregistré'); };
ACT.tdel = (d) => { const t = S.get('task', d.id); S.del('task', d.id); closeSheet(); toast('Supprimé', 'Annuler', () => S.put('task', t.id, t)); };
ACT.tmove = (d) => { S.patch('task', d.id, {date: add(iso(), 1)}); closeSheet(); toast('Reporté à demain'); };
ACT.tskip = (d) => { const day = S.get('day', d.d) || {}; S.patch('day', d.d, {skip: [...(day.skip || []), d.id]}); closeSheet(); };
ACT.movesport = (d) => { const k = psess(d.d); sheet('Déplacer ' + PROG.SESS[k].n, `<p class="m">Laisse au moins 48 h entre les séances A et C, qui sollicitent toutes les deux les jambes.</p><div class="sec">${[1, 2, 3].map((n) => { const x = add(d.d, n), kk = psess(x); return `<button class="btn q w" style="justify-content:space-between" data-a="movego" data-d="${d.d}" data-x="${x}"><span>${fdate(x, {weekday: 'long', day: 'numeric'})}</span><span class="m s">${kk ? 'à la place : ' + PROG.SESS[kk].n : ''}</span></button>`; }).join('')}<button class="btn q w" data-a="movego" data-d="${d.d}" data-x="">Pas de sport ce jour-là</button></div><p class="s m">Les deux séances échangent leur place.</p>`); };
ACT.movego = (d) => { const a = psess(d.d), pa = S.get('day', d.d) || {}; if (d.x) { const b = psess(d.x) || 'R', pb = S.get('day', d.x) || {}; S.patch('day', d.x, {sport: {...pb.sport, key: a}}); S.patch('day', d.d, {sport: {key: b}}); } else S.patch('day', d.d, {sport: {...pa.sport, key: 'R'}}); closeSheet(); toast('Planning mis à jour'); };
ACT.proj = (d) => { const p = d.id ? S.get('proj', d.id) : {c: S.all('proj').length, school: d.school}; sheet(d.id ? 'Modifier le projet' : 'Nouveau projet', `<form data-f="proj" class="sec" style="gap:16px"><input type="hidden" name="id" value="${h(p.id || '')}"><input type="hidden" name="school" value="${p.school ? 1 : ''}"><label class="fl">Nom<input name="title" id="p-title" required value="${h(p.title || '')}" autocomplete="off"></label><label class="fl">Échéance (facultatif)<input type="date" name="due" id="p-due" value="${h(p.due || '')}"></label><label class="fl">Note<textarea name="note" id="p-note">${h(p.note || '')}</textarea></label>${d.id ? '' : '<label class="fl">Étapes, une par ligne<textarea name="steps" id="p-steps" placeholder="Faire le plan&#10;Lister le matériel"></textarea></label>'}<button class="btn w">Enregistrer</button>${d.id ? `<button type="button" class="btn d t" data-a="projdel" data-id="${p.id}">Supprimer le projet</button>` : ''}</form>`); };
const lines = (s) => (s || '').split('\n').map((x) => x.trim()).filter(Boolean);
FORM.proj = (o) => { const old = o.id ? S.get('proj', o.id) : {c: S.all('proj').length, steps: lines(o.steps).map((t) => ({id: S.uid(), t}))}, id = o.id || S.uid(); S.put('proj', id, {...old, title: o.title.trim(), due: o.due, note: o.note.trim(), school: o.school ? 1 : 0}); closeSheet(); location.hash = 'projet-' + id; render(); };
ACT.projdel = (d) => { const p = S.get('proj', d.id); S.del('proj', d.id); closeSheet(); location.hash = p.school ? 'etudes' : 'projets'; toast('Projet supprimé', 'Annuler', () => S.put('proj', p.id, p)); };
FORM.pstep = (o) => { const p = S.get('proj', o.id); document.activeElement.blur(); S.patch('proj', o.id, {steps: [...(p.steps || []), {id: S.uid(), t: o.t.trim()}]}); $('#pstep-t')?.focus(); };
ACT.pstep = (d) => { const p = S.get('proj', d.id); S.patch('proj', d.id, {steps: p.steps.map((s) => s.id === d.s ? {...s, ok: !s.ok, at: iso()} : s)}); const q = S.get('proj', d.id); if (!q.steps.find((s) => s.id === d.s).ok) return; Snd.buzz(30); pop(`[data-a=pstep][data-s="${d.s}"] i`); if (q.steps.every((s) => s.ok)) { confetti(); toast('Projet terminé. Bravo.'); } };
ACT.pdel = (d) => { const p = S.get('proj', d.id); S.patch('proj', d.id, {steps: p.steps.filter((s) => s.id !== d.s)}); };
ACT.pplan = (d) => { const p = S.get('proj', d.id), s = p.steps.find((x) => x.id === d.s); S.put('task', S.uid(), {title: s.t, date: iso(), cat: p.school ? 'ecole' : 'projet', proj: p.id, step: s.id}); toast('Ajouté à ta journée'); };
ACT.evening = () => { const day = S.get('day', D) || {}, left = itemsOn(D).filter((t) => !t.done && !t.event && !t.rep && !t.exam); sheet('Bilan du soir', `<form data-f="evening" class="sec" style="gap:16px"><div class="fl">Comment était ta journée ?${radios('mood', [1, 2, 3, 4, 5].map((n) => [n, ['Dure', 'Bof', 'Correcte', 'Bonne', 'Top'][n - 1]]), day.ev?.mood || 3)}</div><label class="fl">Une chose à retenir<textarea name="note" id="ev-note">${h(day.ev?.note || '')}</textarea></label>${left.length ? `<div class="pick"><label><input type="checkbox" name="mv" value="1" checked><span>Reporter ${pl(left.length, 'tâche', 'tâches')} à demain</span></label></div>` : ''}<button class="btn w">Terminer</button></form>`); };
FORM.evening = (o) => { if (o.mv) for (const t of itemsOn(D)) if (!t.done && !t.event && !t.rep && !t.exam) S.patch('task', t.id, {date: add(D, 1)}); S.patch('day', D, {ev: {mood: +o.mood, note: o.note.trim()}}); closeSheet(); toast('Bilan enregistré. À demain.'); };

/* --- Questions du matin --- */
let A = null;
ACT.ask = () => { const w = wd(iso()); A = {i: 0, yes: false, out: [], qs: [{id: 'forme', kind: 'forme', q: 'Comment tu te sens ce matin ?'}, ...cfg().qs.filter((q) => (!q.days?.length || q.days.map(Number).includes(w)) && (q.kind !== 'sport' || (psess(iso()) && psess(iso()) !== 'R' && !doneOn(iso()))))]}; asking(); };
function asking() {
  let el = $('#ask'); if (!el) { el = document.createElement('div'); el.id = 'ask'; el.className = 'full'; el.setAttribute('role', 'dialog'); document.body.append(el); }
  const q = A.qs[A.i], n = A.qs.length, k = psess(iso());
  const head = `<div class="row"><button class="ib" data-a="askback" aria-label="${A.i ? 'Question précédente' : 'Fermer'}">${ic(A.i ? 'back' : 'x')}</button><div class="prog">${A.qs.map((_, i) => `<i class="${i <= A.i ? 'on' : ''}"></i>`).join('')}</div></div>`;
  if (!q) { const l = A.out; el.innerHTML = `${head}<div class="q"><h1>${l.length ? 'Voilà ta journée' : 'Journée libre'}</h1><ul class="list">${l.map((t, i) => `<li><div class="it"><span class="g"><b>${h(t.title)}</b><span class="s" style="display:block">${[t.time, t.mins ? mn(t.mins) : ''].filter(Boolean).join(', ') || 'Sans horaire'}</span></span><button class="ib" data-a="askrm" data-i="${i}" aria-label="Retirer">${ic('x')}</button></div></li>`).join('')}</ul>${l.length ? '' : '<p>Rien de prévu. Tu pourras ajouter des tâches à tout moment.</p>'}<button class="btn" data-a="askend">C’est parti</button></div>`; return; }
  const yn = `<div class="two"><button class="btn q" data-a="askno">Non</button><button class="btn y" data-a="askyes">Oui</button></div>`;
  let b = yn;
  if (q.kind === 'forme') b = `<form data-f="ask" class="sec" style="gap:20px">${radios('energy', [[1, 'Épuisé'], [2, 'Fatigué'], [3, 'Correct'], [4, 'En forme'], [5, 'Au top']], A.forme?.energy || 3)}<div class="fl">Heures de sommeil${stepper('sleep', A.forme?.sleep ?? 7.5, .5, ' h')}</div><button class="btn y">Continuer</button></form>`;
  else if (A.yes) {
    const time = (r) => `<div class="two"><label class="fl">De<input type="time" name="time" id="a-time" ${r ? 'required' : ''}></label><label class="fl">À<input type="time" name="end" id="a-end"></label></div>`, dur = `<div class="fl">Combien de temps ?${radios('mins', [[30, '30 min'], [60, '1 h'], [90, '1 h 30'], [120, '2 h']], 60)}</div>`;
    const ps = S.all('proj').filter((p) => !p.school), cs = S.all('course');
    b = `<form data-f="ask" class="sec" style="gap:16px">${q.kind === 'horaire' ? time() : q.kind === 'sport' ? `<p>${PROG.SESS[k].n}, ${PROG.SESS[k].sub.toLowerCase()}. ${PROG.SESS[k].min}.</p><label class="fl">À quelle heure ?<input type="time" name="time" id="a-time" value="${h(S.get('day', iso())?.sport?.time || '')}"></label>` : q.kind === 'projet' ? `${ps.length ? radios('ref', [...ps.map((p) => [p.id, p.title]), ['', 'Autre']], ps[0].id) : ''}<label class="fl">Quoi précisément ?<input name="title" id="a-title" placeholder="Une étape concrète" autocomplete="off" ${ps.length ? '' : 'required'}></label>${dur}` : q.kind === 'etude' ? `${cs.length ? radios('ref', cs.map((c) => [c.id, c.name]), cs[0].id) : ''}<label class="fl">${cs.length ? 'Sur quoi ?' : 'Quelle matière ?'}<input name="title" id="a-title" autocomplete="off" ${cs.length ? '' : 'required'}></label>${dur}` : q.kind === 'detail' ? `<label class="fl">Quoi ?<input name="title" id="a-title" required autocomplete="off"></label><label class="fl">À quelle heure ? (facultatif)<input type="time" name="time" id="a-time"></label>` : ''}<button class="btn">${q.kind === 'detail' ? 'Ajouter' : 'Continuer'}</button>${q.kind === 'detail' && A.more ? '<button type="button" class="btn q" data-a="askno">C’est tout</button>' : ''}</form>`;
  }
  el.innerHTML = `${head}<div class="q"><span class="tile xl">${ic({forme: 'jour', sport: 'sport', horaire: q.cat === 'ecole' ? 'etudes' : 'clock', projet: 'edit', etude: 'etudes', detail: q.event ? 'cal' : 'plus'}[q.kind] || 'ok')}</span><h1>${nb(h(A.more ? 'Encore autre chose ?' : q.q))}</h1>${b}</div>`; el.scrollTop = 0;
}
const askNext = () => { A.i++; A.yes = A.more = false; asking(); };
ACT.askback = () => { if (A.yes && !A.more) { A.yes = false; return asking(); } if (!A.i) { $('#ask').remove(); A = null; return; } A.i--; A.yes = A.more = false; const id = A.qs[A.i].id; A.out = A.out.filter((t) => t.qid !== id); asking(); };
ACT.askno = () => { const q = A.qs[A.i]; if (q.kind === 'sport') A.nosport = true; askNext(); };
ACT.askyes = () => { const q = A.qs[A.i]; if (q.kind === 'tache') { A.out.push({qid: q.id, title: q.title || q.q, cat: q.cat}); return askNext(); } if (q.kind === 'sport') A.nosport = false; A.yes = true; asking(); $('#ask input[type=text],#ask input:not([type])')?.focus(); };
FORM.ask = (o) => {
  const q = A.qs[A.i], b = {qid: q.id, cat: q.cat};
  if (q.kind === 'forme') A.forme = {energy: +o.energy, sleep: +o.sleep};
  if (q.kind === 'sport') A.time = o.time;
  if (q.kind === 'horaire') A.out.push({...b, title: q.title, time: o.time, end: o.end, event: 1});
  if (q.kind === 'projet') { const p = S.get('proj', o.ref || '-'); A.out.push({...b, title: o.title.trim() ? (p ? p.title + ' : ' : '') + o.title.trim() : 'Avancer sur ' + (p?.title || 'mon projet'), mins: +o.mins, proj: p?.id}); }
  if (q.kind === 'etude') { const c = S.get('course', o.ref || '-'); A.out.push({...b, title: 'Réviser ' + (c ? c.name + (o.title.trim() ? ' : ' + o.title.trim() : '') : o.title.trim()), mins: +o.mins, course: c?.id}); }
  if (q.kind === 'detail') { A.out.push({...b, title: o.title.trim(), time: o.time, event: q.event ? 1 : 0}); A.more = true; return asking(); }
  askNext();
};
ACT.askrm = (d) => { A.out.splice(+d.i, 1); asking(); };
ACT.askend = () => { const T = iso(), day = S.get('day', T) || {}; for (const {qid, ...t} of A.out) S.put('task', S.uid(), {...t, date: T, src: qid}); const k = psess(T); S.patch('day', T, {ci: {...A.forme, at: Date.now()}, ...(A.nosport && k ? {sport: {key: 'R', was: k}} : A.time ? {sport: {...day.sport, key: k, time: A.time}} : {})}); const no = A.nosport; $('#ask').remove(); A = null; D = T; render(); toast(no ? 'Séance retirée d’aujourd’hui' : 'Ta journée est prête'); };
