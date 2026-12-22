/* Lecteur de séance : chronos, bips, voix, enregistrement des séries */
const Snd = {
  ctx: null, lock: null,
  unlock() { try { this.ctx ||= new (window.AudioContext || window.webkitAudioContext)(); this.ctx.resume(); } catch (e) {} },
  beep(f = 880, d = .12, v = .35) { if (!cfg().sound || !this.ctx) return; try { const t = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t + d); } catch (e) {} },
  say(t) { if (!cfg().voice || !cfg().sound) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'fr-FR'; u.rate = 1.05; speechSynthesis.speak(u); } catch (e) {} },
  buzz(p = 60) { try { navigator.vibrate?.(p); } catch (e) {} },
  async awake(on) { this.want = on; try { if (on) this.lock = await navigator.wakeLock?.request('screen'); else { await this.lock?.release(); this.lock = null; } } catch (e) {} }
};
document.addEventListener('visibilitychange', () => { if (!document.hidden && Snd.want) Snd.awake(true); });
let P = null; const PK = 'elan.player';
const loadP = () => { if (P) return P; try { const p = JSON.parse(localStorage.getItem(PK) || 'null'); return p && Date.now() - p.seen < 6 * 36e5 ? p : null; } catch (e) { return null; } };
const saveP = () => { try { if (P) { P.seen = Date.now(); localStorage.setItem(PK, JSON.stringify(P)); } else localStorage.removeItem(PK); } catch (e) {} };
ACT.start = (d) => { const w = curWeek(); startP(d.k, PROG.expand(d.k, w, {...O, format: d.k === 'Q' ? O.format || PROG.formatOf(w) : null})); };
ACT.resume = () => { P = loadP(); if (!P) return render(); Snd.unlock(); if (P.fin) { openP(); return finish(); } Snd.awake(true); P.paused = true; P.left ??= Math.max(0, (P.end - Date.now()) / 1000); if (!P.pausedAt) P.pausedAt = P.seen; openP(); };
ACT.dropP = () => { P = null; saveP(); render(); };
function startP(key, steps) { Snd.unlock(); Snd.awake(true); P = {key, steps, i: 0, week: pweek(iso()) || 0, start: Date.now(), off: 0, sets: {}, kg: {}, laps: [], skipped: 0, date: iso()}; openP(); enter(); }
function openP() { let el = $('#play'); if (!el) { el = document.createElement('div'); el.id = 'play'; el.className = 'full'; tint('#34536e'); el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Séance en cours'); document.body.append(el); } draw(); }
const cur = () => P.steps[P.i], nextWork = (i = P.i) => P.steps.slice(i + 1).find((s) => s.k !== 'rest');
const nameOf = (s) => s.title && s.off ? s.title : EXOS[s.ex].n;
function enter() {
  const s = cur(); P.paused = false; P.pausedAt = 0; P.left = null; P.ph = null; P.last = null; P.add = 0; if (!s) return finish();
  if (s.k === 'rest') { P.ph = 'go'; P.end = Date.now() + s.sec * 1000; const n = nextWork(); Snd.say(`Repos, ${s.sec} secondes.${n && (n.set === 1 || n.round) ? ' Ensuite, ' + EXOS[n.ex].n : ''}`); }
  else if (s.k === 'hold') { P.ph = s.prep ? 'prep' : 'go'; P.end = Date.now() + (s.prep || s.sec) * 1000; if (s.inter) { Snd.beep(s.off ? 520 : 990, .35); Snd.say(s.title); } else Snd.say(s.second ? 'Change de côté' : EXOS[s.ex].n + (s.sideT ? ', ' + s.sideT.toLowerCase() : '')); }
  else if (s.k === 'lap') { P.ph = 'up'; P.from = Date.now(); Snd.beep(990, .35); Snd.say('C’est parti'); }
  else Snd.say(`${EXOS[s.ex].n}${s.of > 1 ? (s.round ? ', tour ' : ', série ') + s.set : ''}`);
  saveP(); draw();
}
const leftS = () => P.paused ? P.left : P.ph === 'up' ? (Date.now() - P.from) / 1000 : (P.end - Date.now()) / 1000;
function advance(n = 1) { P.i = Math.max(0, P.i + n); enter(); }
/* valeur proposée : la dernière fois, sinon le haut de la fourchette */
function guess(s) { const top = Array.isArray(s.reps) ? s.reps[1] : s.reps, prev = P.sets[s.ex]?.at(-1); if (prev) return prev; const l = wos().filter((w) => w.sets?.[s.ex]?.length).at(-1); return Array.isArray(s.reps) && l ? l.sets[s.ex][0] : top; }
const logs = (s) => !s.flow && !s.inter && !s.run && s.unit !== 'm';
function draw() {
  const el = $('#play'); if (!el || !P) return; const s = cur(); if (!s) return; const rest = s.k === 'rest', w = rest ? nextWork() : s, x = EXOS[w.ex], pct = P.i / P.steps.length * 100, pr = S.get('pref', w.ex) || {}, act = rest ? 'Ensuite' : w.b;
  const timer = s.k === 'hold' || rest || s.k === 'lap';
  const lastLog = rest && P.logged ? P.logged : null, le = lastLog && EXOS[lastLog.ex];
  const old = $('.stage', el), keep = old && old.dataset.stage === (s.off && s.ex === 'marche' ? 'marche' : x.pose);
  const html = `<div class="hdr"><button class="ib" style="margin:0" data-a="pquit" aria-label="Quitter la séance">${ic('x')}</button><div class="pb"><i style="width:${pct}%"></i></div><span class="num s" id="pclock"></span><button class="ib" style="margin:0" data-a="psnd" aria-label="Son">${ic(cfg().sound ? 'snd' : 'mute')}</button></div>`;
  const pan = `<div class="pan ${rest ? 'rest' : ''}">
  ${rest ? `<div class="row sp" style="align-items:flex-end"><div><p class="m s">${s.why || 'Repos'}</p><div class="big" id="ptime">${clock(leftS())}</div></div><button class="btn q t" data-a="padd">+ 15 s</button></div><div class="tb"><i id="ptb"></i></div>
    ${lastLog ? `<div class="row sp"><div class="g"><b>${le.n}</b><p class="m s" id="prec">${logTxt()}</p></div>${stepper('plog', lastLog.v, lastLog.hold ? 5 : 1, lastLog.hold ? ' s' : '')}</div>${le.db ? `<div class="row sp"><p class="g m s">Charge utilisée</p>${stepper('pkg', P.kg[lastLog.ex] ?? S.get('pref', lastLog.ex)?.kg ?? 5, .5, ' kg')}</div>` : ''}` : ''}
    <div class="row"><div class="g"><p class="m s">Ensuite${w.of > 1 ? `, ${w.round ? 'tour' : 'série'} ${w.set} sur ${w.of}` : ''}</p><b>${x.n}, ${PROG.target(w)}</b></div><button class="ib" style="margin:0" data-a="pinfo" data-id="${w.ex}" aria-label="Comment faire">${ic('info')}</button></div>`
  : `<div class="row" style="align-items:flex-start"><div class="g"><p class="m s">${h(w.b)}${w.of > 1 ? `, ${w.round ? 'tour' : 'série'} ${w.set} sur ${w.of}` : ''}</p><h2>${nameOf(w)}</h2></div><button class="ib k" data-a="pinfo" data-id="${w.ex}" aria-label="Comment faire">${ic('info')}</button></div>
    ${timer ? `<div class="row sp" style="align-items:flex-end"><div class="big" id="ptime">${clock(leftS())}</div><p class="m" id="pph" style="text-align:right;padding-bottom:8px">${P.ph === 'prep' ? 'Mets-toi en place' : w.sideT || (s.k === 'lap' ? '400 m' : '')}</p></div>${s.k === 'lap' ? '' : '<div class="tb"><i id="ptb"></i></div>'}` : `<div class="mid">${PROG.target(w)}</div>`}
    ${w.note || pr.hard ? `<p class="s m">${[w.note, pr.hard && !w.flow ? 'Version plus dure : ' + x.hard : ''].filter(Boolean).join('. ')}</p>` : ''}`}
  <div class="b3"><button class="ib" data-a="pprev" aria-label="Étape précédente">${ic('prev')}</button>${rest ? `<button class="btn" data-a="pgo">Passer le repos</button>` : timer && s.k !== 'lap' ? `<button class="btn ${P.paused ? '' : 'q'}" data-a="ppause">${P.paused ? ic('play') + 'Reprendre' : ic('pause') + 'Pause'}</button>` : `<button class="btn y" data-a="pdone">${ic('ok')}${s.k === 'lap' ? 'Tour terminé' : w.of > 1 ? 'Série faite' : 'C’est fait'}</button>`}<button class="ib" data-a="pskip" aria-label="Étape suivante">${ic('skip')}</button></div></div>`;
  if (keep) { $('.hdr', el).outerHTML = html; $('.pan', el).outerHTML = pan; } else { el.innerHTML = `${html}<div class="stage" data-stage="${s.off && s.ex === 'marche' ? 'marche' : x.pose}"><div class="cap" aria-hidden="true"></div></div>${pan}`; }
  if (!keep) stageUp(el); tickP();
}
const logTxt = () => isRec(P.logged.ex, P.logged.v) ? `<b style="color:var(--ink)">Nouveau record</b>, avant : ${pastBest(P.logged.ex)}` : `Série ${P.logged.set} : combien ?`;
function stageUp(el) { const st = $('.stage', el); if (!st) return; const id = st.dataset.stage, cp = $('.cap', st); Figure.mount(st, id, {play: true, onKey: (i) => { const k = POSES[id].keys[i]?.step; if (k && cp) cp.innerHTML = `<b>${k[0]}</b>`; }}); }
let lastBeep = -1;
function tickP() {
  if (!P || !$('#play')) return; const c = $('#pclock'); if (c) c.textContent = clock((Date.now() - P.start - P.off - (P.pausedAt ? Date.now() - P.pausedAt : 0)) / 1000);
  const s = cur(), t = $('#ptime'); if (!s || !t || P.fin) return; const l = leftS(), sh = P.ph === 'up' ? Math.floor(l) : Math.ceil(l); t.textContent = clock(sh); const tb = $('#ptb'); if (tb) tb.style.transform = `scaleX(${Math.max(0, Math.min(1, l / (P.ph === 'prep' ? s.prep : s.sec + (P.add || 0))))})`; if (P.paused || P.ph === 'up') return;
  if (sh <= 3 && sh > 0 && lastBeep !== P.i + '-' + P.ph + sh) { lastBeep = P.i + '-' + P.ph + sh; Snd.beep(760, .1); }
  if (P.ph === 'go' && s.k === 'hold' && s.sec >= 40 && !s.run && sh === Math.round(s.sec / 2) && P.last !== 'mid') { P.last = 'mid'; Snd.say('Moitié'); }
  if (l <= 0) { if (P.ph === 'prep') { P.ph = 'go'; P.end = Date.now() + s.sec * 1000; Snd.beep(990, .4); Snd.buzz(120); saveP(); return draw(); } Snd.beep(s.k === 'rest' ? 990 : 660, .45); Snd.buzz([80, 60, 80]); if (s.k === 'hold') logHold(s, s.sec); advance(); }
}
setInterval(tickP, 200);
function log(s, v, hold) { (P.sets[s.ex] ||= []).push(v); P.logged = {ex: s.ex, set: P.sets[s.ex].length, v, hold, idx: P.sets[s.ex].length - 1}; }
function logHold(s, v) { P.did = (P.did || 0) + 1; if (logs(s) && !s.second) log(s, Math.round(v), 1); else if (!s.second) P.logged = null; if (s.run) P.run = (P.run || 0) + v; }
ACT.pdone = () => { const s = cur(); Snd.beep(660, .15); Snd.buzz(40); P.did = (P.did || 0) + 1; if (s.k === 'lap') { P.laps.push(Math.round(leftS())); P.logged = null; } else if (logs(s)) log(s, guess(s)); else P.logged = null; if (s.round) P.logged = P.logged && P.steps[P.i + 1]?.k === 'rest' ? P.logged : null; advance(); };
ACT.pskip = () => { const s = cur(); if (s.k === 'hold' && P.ph === 'go' && (s.run || !s.inter)) { const d = s.sec - leftS(); if (d > 5) logHold(s, d); } else if (s.k !== 'rest') P.skipped++; if (s.k !== 'rest' && s.k !== 'hold') P.logged = null; advance(); };
ACT.pgo = () => advance(); ACT.pprev = () => { let n = 1; while (P.i - n > 0 && P.steps[P.i - n].k === 'rest') n++; const t = P.steps[Math.max(0, P.i - n)]; if (P.sets[t.ex]?.length && logs(t)) P.sets[t.ex].pop(); P.logged = null; advance(-n); };
ACT.padd = () => { P.add = (P.add || 0) + 15; P.end += 15000; if (P.paused) P.left += 15; saveP(); tickP(); };
ACT.ppause = () => { if (P.paused) { P.end = Date.now() + P.left * 1000; P.off += Date.now() - P.pausedAt; P.pausedAt = 0; P.paused = false; P.left = null; Snd.unlock(); } else { P.left = leftS(); P.paused = true; P.pausedAt = Date.now(); } saveP(); draw(); };
ACT.psnd = (d, b) => { const on = !cfg().sound; setCfg({sound: on}); if (!on) try { speechSynthesis.cancel(); } catch (e) {} b.innerHTML = ic(on ? 'snd' : 'mute'); };
ACT.pinfo = (d) => { const x = EXOS[d.id]; if (P && !P.paused && $('#ptime') && P.ph !== 'up') ACT.ppause(); sheet(x.n, `${muscles(d.id)}<div class="steps" style="margin-inline:-20px">${stepsOf(d.id).map(({i, s}) => `<button type="button" style="cursor:default">${still(d.id, i, s[0])}<span><b>${s[0]}</b><span class="m">${s[1]}</span></span></button>`).join('')}</div>${cues(x)}${x.easy ? `<div class="card"><h3>Trop dur ?</h3><p>${x.easy}</p></div>` : ''}<button class="btn w" data-a="close">Compris</button>`); };
document.addEventListener('stepped', (e) => { const id = e.target.id; if (!P) return; if (id === 'plog' && P.logged) { P.logged.v = e.detail; P.sets[P.logged.ex][P.logged.idx] = e.detail; saveP(); $('#prec').innerHTML = logTxt(); } if (id === 'pkg' && P.logged) { P.kg[P.logged.ex] = e.detail; saveP(); $('#prec').innerHTML = logTxt(); } });
ACT.pquit = () => { if (P.fin) return ACT.pclose(); if (!P.paused && $('#ptime') && P.ph !== 'up') ACT.ppause(); sheet('Quitter la séance ?', `<p class="m">Étape ${P.i + 1} sur ${P.steps.length}.</p><div class="sec"><button class="btn w" data-a="close">Continuer la séance</button><button class="btn q w" data-a="plater">Mettre en pause et revenir plus tard</button><button class="btn q w" data-a="pstop">Terminer maintenant et enregistrer</button><button class="btn d w" data-a="pabort">Quitter sans enregistrer</button></div>`); };
ACT.plater = () => { saveP(); closeSheet(); P = null; closeP(); toast('Séance gardée en pause'); }; ACT.pstop = () => { closeSheet(); finish(); }; ACT.pabort = () => { closeSheet(); P = null; saveP(); closeP(); }; ACT.pclose = () => { P = null; saveP(); closeP(); };
function closeP() { $('#play')?.remove(); tint(); Snd.awake(false); try { speechSynthesis.cancel(); } catch (e) {} render(); }
function finish() {
  const re = P.fin; P.fin = true; P.dur ||= Math.max(1, Math.round((Date.now() - P.start - P.off - (P.pausedAt ? Date.now() - P.pausedAt : 0)) / 6e4)); saveP(); if (!re) { Snd.say('Séance terminée. Bien joué.'); Snd.beep(990, .6); }
  const tot = Object.values(P.sets).reduce((s, l) => s + l.length, 0);
  const seen = {}; for (const s of P.steps) if (Array.isArray(s.reps) && !s.round) (seen[s.ex] ||= []).push(s.reps[1]);
  P.hits = Object.keys(seen).filter((e) => !S.get('pref', e)?.hard && (P.sets[e] || []).length >= seen[e].length && P.sets[e].every((v) => v >= seen[e][0]));
  const W = wos(), X = P.key, hold = (e) => P.steps.find((s) => s.ex === e)?.k === 'hold', reps = Object.keys(P.sets).filter((e) => !hold(e)).reduce((a, e) => a + P.sets[e].reduce((x, y) => x + y, 0), 0), rec = records(), part = (P.did || 0) / Math.max(1, P.steps.filter((s) => s.k !== 'rest').length), ok = part >= .5;
  const ws = weekStart(P.date), plan = [...Array(7)].map((_, i) => add(ws, i)).map((d) => ({d, k: psess(d)})).filter((x) => x.k && x.k !== 'R').map((x) => ({...x, me: x.d === P.date && x.k === X, dn: !!doneOn(x.d, x.k)})), left = plan.filter((x) => !x.me && !x.dn && x.d >= P.date).length, last = W.filter((w) => w.key === X).at(-1), ls = last && Object.values(last.sets || {}).reduce((a, l) => a + l.length, 0);
  const sub = !ok ? 'Une séance raccourcie compte aussi. Tu reprendras la prochaine en entier.' : !W.length ? 'Ta première séance est faite. Commencer, c’était le plus dur.' : rec.length ? `${pl(rec.length, 'record battu', 'records battus')} aujourd’hui.` : plan.length && !left ? 'C’était la dernière séance prévue cette semaine.' : left ? `Encore ${pl(left, 'séance')} cette semaine.` : 'Une de plus.';
  const k3 = [[mn(P.dur), 'de sport', P.dur >= 60], P.laps.length ? [P.laps.length, 'tours'] : tot ? [tot, tot > 1 ? 'séries' : 'série'] : [P.did || 0, P.did > 1 ? 'étapes' : 'étape'], reps ? [reps, 'reps notées'] : [W.length + 1, W.length ? 'séances en tout' : 'séance en tout']];
  const el = $('#play'); el.classList.add('end'); el.innerHTML = `<div class="stage" data-stage="${ok ? 'victoire' : 'marche'}"></div><form data-f="fin" class="fin">
  <div><h1>${/^Séance/.test(sname(X)) ? sname(X) : 'Séance'} ${ok ? 'terminée' : 'écourtée'}</h1><p style="margin-top:8px">${sub}</p></div>
  <div class="card tri">${k3.map(([v, t, sm]) => `<div class="${sm || String(v).length > 5 ? 'sm' : ''}"><b ${Number.isInteger(v) ? `data-n="${v}"` : ''}>${v}</b><span class="m s">${t}</span></div>`).join('')}</div>
  ${rec.length ? `<section class="card aa"><div class="row"><span class="tile ye">${ic('coupe')}</span><h2>${rec.length > 1 ? 'Nouveaux records' : 'Nouveau record'}</h2></div><ul class="list">${rec.map((r) => `<li class="row" style="min-height:48px"><span class="g">${EXOS[r.e].n}</span><span style="text-align:right"><b class="num">${r.v}</b><span class="m s" style="display:block">${r.was}</span></span></li>`).join('')}</ul></section>` : ''}
  ${plan.length ? `<section class="card"><div class="row sp"><h3>Ma semaine</h3><span class="m s">${plan.filter((x) => x.me || x.dn).length} sur ${plan.length}</span></div><div class="sdots">${plan.map((x) => `<i class="${x.me ? 'me' : x.dn ? 'dn' : ''}" title="${h(sname(x.k))}">${x.k}</i>`).join('')}</div>${last ? `<p class="m s">La dernière fois, ${rel(last.date)} : ${mn(last.dur || 0)}${ls ? `, ${pl(ls, 'série')}` : ''}.</p>` : ''}</section>` : ''}
  ${P.laps.length ? `<p>Tes 400 m : ${P.laps.map(clock).join(', ')}.</p>` : ''}
  ${P.hits.length ? `<section class="card"><h3>Prêt pour plus dur</h3><p class="s m">Tu as atteint le haut de la fourchette sur toutes les séries. Coche pour passer à la version plus dure la prochaine fois.</p><div class="pick">${P.hits.map((e) => `<label><input type="checkbox" name="hits[]" value="${e}"><span>${EXOS[e].n}</span></label>`).join('')}</div></section>` : ''}
  <section class="card" style="gap:20px"><div class="fl">C’était dur comment ?${radios('rpe', [[3, 'Facile'], [5, 'Correct'], [7, 'Dur'], [9, 'Très dur']], 5)}</div>
  <div class="fl">Une douleur articulaire ou de tendon ?${radios('pain', [[0, 'Aucune'], [2, 'Légère'], [5, 'Gênante'], [8, 'Vive']], 0)}</div><label class="fl">Où, ou une note pour la prochaine fois<input name="note" id="fin-note" autocomplete="off"></label></section>
  <button type="button" class="btn d t" data-a="pabort">Ne pas enregistrer</button><div class="go"><button class="btn y w" style="min-height:56px">Enregistrer la séance</button></div></form>`;
  el.scrollTop = 0; Figure.mount($('.stage', el), ok ? 'victoire' : 'marche', {orbit: false}); if (ok) { confetti(120); Snd.buzz([60, 80, 60, 80, 160]); }
  if (!calm()) for (const b of $$('[data-n]', el)) { const n = +b.dataset.n, t0 = performance.now(), f = (t) => { const u = Math.min(1, Math.max(0, t - t0) / 900); b.textContent = Math.round(n * (1 - (1 - u) ** 3)); if (u < 1 && b.isConnected) requestAnimationFrame(f); }; requestAnimationFrame(f); }
}
/* Meilleure valeur des séances passées ; une charge plus légère ne compte pas comme un record de répétitions */
const pastBest = (e) => { const l = wos().flatMap((w) => w.sets?.[e] || []); return l.length ? Math.max(...l) : 0; };
const pastKg = (e) => Math.max(0, S.get('pref', e)?.kg || 0, ...wos().map((w) => w.kg?.[e] || 0));
const isRec = (e, v) => { const b = pastBest(e); return b > 0 && v > b && (P.kg[e] ?? Infinity) >= pastKg(e); };
function records() {
  return Object.keys(P.sets).filter((e) => P.sets[e].length && pastBest(e)).map((e) => { const u = P.steps.find((s) => s.ex === e)?.k === 'hold' ? ' s' : ' reps', v = Math.max(...P.sets[e]), k = P.kg[e], pk = pastKg(e); return pk && k > pk ? {e, v: nf(k) + ' kg', was: `avant : ${nf(pk)} kg`} : isRec(e, v) ? {e, v: v + u, was: `avant : ${pastBest(e)}${u}`} : null; }).filter(Boolean);
}
FORM.fin = (o) => {
  for (const e of o.hits || []) S.put('pref', e, {...(S.get('pref', e) || {}), hard: true}); for (const e in P.kg) S.put('pref', e, {...(S.get('pref', e) || {}), kg: P.kg[e]});
  S.put('wo', S.uid(), {key: P.key, date: P.date, at: new Date(P.start).toTimeString().slice(0, 5), week: P.week, dur: P.dur, sets: P.sets, kg: P.kg, laps: P.laps, run: P.run || 0, rpe: +o.rpe, pain: +o.pain, note: o.note.trim(), pct: Math.round((P.did || 0) / Math.max(1, P.steps.filter((s) => s.k !== 'rest').length) * 100)});
  const pain = +o.pain; P = null; saveP(); closeP(); if (pain >= 5) sheet('Prends soin de cette douleur', `<ul class="list">${PROG.TIPS.alerte.map(([a, b]) => `<li style="padding:12px 0"><b>${a}</b><p class="m s">${b}</p></li>`).join('')}</ul><button class="btn w" data-a="close">Compris</button>`); else { toast('Séance enregistrée'); location.hash = 'sport'; }
};
