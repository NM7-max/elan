/* Le programme de 12 semaines, tel qu'écrit dans « Programme de reprise du sport ». */
(() => {
const E = (ex, o) => ({ex, ...o});
const phase = (w) => {
  const n = w <= 4 ? 1 : w <= 8 ? 2 : 3;
  return {n, w, name: ['', 'Fondation', 'Construction', 'Performance'][n], rir: ['', '3', '2', '1 à 2'][n], light: w % 4 === 0,
    focus: ['', 'Technique et tempo lent. Garde 3 répétitions en réserve.', 'Passe aux versions plus dures. Garde 2 répétitions en réserve.', 'Versions les plus dures, sac lesté. 1 à 2 répétitions en réserve.'][n]};
};
const light = (n, w) => w % 4 === 0 ? Math.max(1, Math.round(n * .6)) : n;
const nsets = (n, w) => light(w > 8 && n === 3 ? 4 : n, w);
const warm = (fast) => ({t: 'Échauffement', flow: 1, warm: 1, items: [
  E('corde', {sec: 120, note: 'Rythme facile'}), E('cercles', {reps: 10, unit: 'par sens'}), E('hanches', {reps: 10, unit: 'par sens'}), E('chatvache', {reps: 8}), E('wgs', {reps: 4, side: 'côté'}),
  E('squat', {reps: 10, note: 'Descente lente'}), E('pont', {reps: 10, note: '2 s en haut'}), E('rotdebout', {reps: 10, note: 'Sans charge'}), E('pogo', {reps: 15, sets: 2, rest: 20}),
  ...(fast ? [E('accel', {reps: 40, unit: 'm', sets: 3, rest: 45, note: '60 %, 75 %, puis 90 % de ta vitesse max'})] : [])]});
const mobShort = {t: 'Mobilité', flow: 1, items: [E('chevillemur', {reps: 10, side: 'côté'}), E('squatprofond', {sec: 60}), E('flechisseur', {sec: 45, side: 'côté'}), E('pigeon', {sec: 45, side: 'côté'}), E('ischios', {sec: 45, side: 'côté'})]};
const FORMATS = {3030: '30/30', 400: '400 m', cotes: 'Côtes'};
const formatOf = (w) => w <= 4 ? '3030' : w <= 8 ? ['3030', '400', 'cotes', '3030'][w - 5] : ['400', 'cotes', '400', '3030'][w - 9];

const SESS = {
A: {n: 'Séance A', sub: 'Bas du corps, genoux et chevilles', hero: 'bulgare', min: '50-60 min', why: 'Force sur une jambe, freinage lent pour les tendons, chevilles et adducteurs.', build: (w) => [warm(), {t: 'Force', items: [
  E('bulgare', {sets: 3, reps: [8, 10], side: 'jambe', rest: 90}), E('sdt1', {sets: 3, reps: 8, side: 'jambe', rest: 60}), E('stepdown', {sets: 3, reps: 8, side: 'jambe', rest: 60}), E('pont1', {sets: 3, reps: 12, side: 'jambe', rest: 45}),
  E('chaise', {sets: 3, sec: 40, rest: 45}), E('mollet1', {sets: 3, reps: 12, side: 'jambe', rest: 45}), E('tibias', {sets: 2, reps: 20, rest: 30}), E('equilibre', {sets: 3, sec: 30, side: 'jambe', rest: 15}), E('copenhague', {sets: 3, sec: 15, side: 'côté', rest: 45}), E('deadbug', {sets: 3, reps: 8, side: 'côté', rest: 30})]}]},
B: {n: 'Séance B', sub: 'Haut du corps, épaules et dos', hero: 'pompes', min: '50-60 min', why: 'Autant de tirage que de poussée, plus la coiffe des rotateurs et les omoplates.', build: (w) => [warm(), {t: 'Force', items: [
  E('pompes', {sets: 4, reps: [8, 15], rest: 90}), E('rowinv', {sets: 4, reps: [8, 12], rest: 90}), E('piquees', {sets: 3, reps: [6, 10], rest: 75}), E('rowing1', {sets: 3, reps: [12, 15], side: 'bras', rest: 60}), E('pushplus', {sets: 2, reps: 12, rest: 45}),
  E('rotext', {sets: 3, reps: [12, 15], side: 'bras', rest: 45}), E('ytw', {sets: 2, reps: 8, unit: 'de chaque lettre', rest: 45}), E('dev1', {sets: 3, reps: 10, side: 'bras', rest: 60}), E('planchelat', {sets: 3, sec: 30, side: 'côté', rest: 30}), E('fermier', {sets: 3, reps: 40, unit: 'm', side: 'main', rest: 45})]}]},
C: {n: 'Séance C', sub: 'Athlétique, explosivité, gainage', hero: 'patineur', min: '50-60 min', why: 'La plus proche du handball : sauter, atterrir, sprinter, tourner et porter.', build: (w) => [warm(1),
  {t: 'Sauts et réceptions', items: [E('pogo', {sets: 3, reps: 20, rest: 45}), E('squatsaute', {sets: 4, reps: 5, rest: 60, note: w > 8 ? 'Sauts enchaînés, dernière réception tenue 2 s' : 'Réception tenue 2 s'}), E('patineur', {sets: 3, reps: 6, side: 'côté', rest: 60, note: 'Réception tenue 2 s'}), ...(w >= 5 ? [E('fentesautee', {sets: 3, reps: 6, side: 'jambe', rest: 60})] : [])]},
  {t: 'Sprints', items: [E('sprint', {sets: 6, reps: w > 8 ? 40 : 30, unit: 'm', rest: 90, fixed: 1, note: (w <= 4 ? '80 %' : '90 à 95 %') + ' de ta vitesse max, retour en marchant'})]},
  {t: 'Force en circuit', rounds: 4, rest: 60, items: [E('thruster', {reps: 10}), E('fentemarche', {reps: 8, side: 'jambe'}), E('pompes', {reps: 8}), E('renegade', {reps: 6, side: 'bras'})]},
  {t: 'Rotation et gainage', items: [E('getup', {sets: 3, reps: 2, side: 'côté', rest: 45}), E('bucheron', {sets: 3, reps: 10, side: 'côté', rest: 45}), E('hollow', {sets: 3, sec: w <= 4 ? 20 : 30, rest: 45})]},
  {t: 'Finisher corde', inter: {ex: 'corde', n: 10, on: 30, off: 30, onT: 'Corde rapide', offT: 'Repos'}}]},
E: {n: 'Cardio endurance', sub: 'Footing tranquille et mobilité', hero: 'course', min: '45-60 min', why: 'La séance qui construit le moteur. Allure 5:40 à 6:15 au kilomètre.', build: (w) => [
  {t: 'Footing', items: [E('course', {sets: 1, sec: (w <= 4 ? 35 : w <= 8 ? 45 : 50) * 60, fixed: 1, run: 1, note: '5:40 à 6:15/km. Tu dois pouvoir parler.'})]},
  {t: 'Lignes droites', items: [E('accel', {sets: 4, reps: 80, unit: 'm', rest: 45, fixed: 1, note: 'Accélération progressive, sans sprinter'})]}, mobShort]},
Q: {n: 'Cardio qualité', sub: 'Fractionné, 400 m ou côtes', hero: 'sprint', min: '40-50 min', why: 'La séance intense de la semaine. Un match entre amis la remplace très bien.', build: (w, f = formatOf(w)) => [
  {t: 'Échauffement', warm: 1, items: [E('course', {sets: 1, sec: 900, fixed: 1, run: 1, note: 'Footing lent'}), E('accel', {sets: 3, reps: 40, unit: 'm', rest: 45, fixed: 1, note: '60 %, 75 %, puis 90 %'})]},
  ...(f === '3030' ? [{t: '30/30', inter: {ex: 'vite', off_ex: 'trot', n: w <= 4 ? 8 : 10, series: w % 4 ? 2 : 1, between: 180, on: 30, off: 30, onT: 'Vite', offT: 'Trottine', note: 'Environ 120 m en 30 s'}}]
    : f === '400' ? [{t: '400 m', items: [E('vite', {sets: w > 8 ? 8 : 6, lap: 1, reps: 400, unit: 'm', rest: 90, note: 'Vise 1:40 à 1:45 par 400 m, récup en trottinant'})]}]
    : [{t: 'Côtes', items: [E('cote', {sets: w > 8 ? 10 : 8, sec: 20, rest: 75, note: 'Fort mais relâché, retour en marchant'})]}]),
  {t: 'Retour au calme', items: [E('trot', {sets: 1, sec: 600, fixed: 1, run: 1, note: 'Très lent'})]}]},
M: {n: 'Mobilité', sub: 'Souplesse et récupération', hero: 'openbook', min: '15-20 min', why: 'Respire lentement, ne force jamais dans la douleur.', build: () => [{t: 'Routine', flow: 1, items: [
  E('chevillemur', {reps: 10, side: 'côté'}), E('squatprofond', {sec: 90}), E('h9090', {reps: 8, side: 'côté'}), E('flechisseur', {sec: 45, side: 'côté'}), E('pigeon', {sec: 45, side: 'côté'}), E('ischios', {sec: 45, side: 'côté'}), E('openbook', {reps: 8, side: 'côté'}), E('passage', {reps: 10}), E('suspension', {sec: 20, sets: 3, rest: 30, note: 'Si tu as une barre ou une branche. Sinon, passe.'})]}]},
M5: {n: 'Mobilité express', sub: 'Version du soir', hero: 'flechisseur', min: '5 min', extra: 1, why: 'Cinq minutes suffisent, le soir quand tu peux.', build: () => [{t: 'Routine courte', flow: 1, items: [E('chevillemur', {reps: 10, side: 'côté'}), E('flechisseur', {sec: 45, side: 'côté'}), E('pigeon', {sec: 45, side: 'côté'}), E('openbook', {reps: 5, side: 'côté'})]}]},
R: {n: 'Repos', sub: 'Rien, ou une marche', hero: 'marche', min: '', why: 'C’est pendant le repos que le muscle se construit.', build: () => []}
};
const DEFAULT_WEEK = ['A', 'E', 'B', 'M', 'C', 'Q', 'R'];
/* Déroulé d'une séance : liste plate d'étapes pour le lecteur */
function expand(key, w, o = {}) {
  const S = SESS[key], out = [], blocks = (o.blocks || S.build(w, o.format)).filter((b) => !(b.warm && b.flow && o.noWarm));
  const rest = (sec, why) => { if (sec && out.length && out.at(-1).k !== 'rest') out.push({k: 'rest', sec, why}); };
  const work = (it, b, set, of, x = {}) => {
    const base = {b: b.t, ex: it.ex, set, of, note: it.note, unit: it.unit, warm: b.warm, flow: b.flow, ...x};
    if (it.lap) return out.push({...base, k: 'lap', reps: it.reps});
    if (it.sec) { if (it.side) { out.push({...base, k: 'hold', sec: it.sec, sideT: 'Côté gauche', prep: 5}, {...base, k: 'hold', sec: it.sec, sideT: 'Côté droit', prep: 5, second: 1}); } else out.push({...base, k: 'hold', sec: it.sec, prep: it.run ? 0 : 5, run: it.run}); return; }
    out.push({...base, k: 'reps', reps: it.reps, side: it.side});
  };
  blocks.forEach((b) => {
    if (b.inter) {
      const I = b.inter, ser = I.series || 1; rest(b.t === 'Finisher corde' ? 60 : 30);
      for (let s = 1; s <= ser; s++) { for (let i = 1; i <= light(I.n, ser > 1 || o.blocks ? 1 : w); i++) { const N = light(I.n, ser > 1 || o.blocks ? 1 : w); out.push({k: 'hold', b: b.t, ex: I.ex, sec: I.on, set: i, of: N, inter: 1, title: I.onT, note: (ser > 1 ? `Série ${s}/${ser}. ` : '') + (I.note || ''), prep: i === 1 ? 5 : 0}); if (i < N) out.push({k: 'hold', b: b.t, ex: I.off_ex || 'marche', sec: I.off, set: i, of: N, inter: 1, off: 1, title: I.offT}); } if (s < ser) rest(I.between, 'Entre les séries'); }
      return;
    }
    if (b.rounds) { const R = light(b.rounds, w); rest(60); for (let r = 1; r <= R; r++) { b.items.forEach((it) => work(it, b, r, R, {round: 1})); if (r < R) rest(b.rest, 'Entre les tours'); } return; }
    b.items.forEach((it, i) => {
      const n = b.flow || it.fixed ? (it.sets || 1) : nsets(it.sets, w); if (!b.flow && !it.run) rest(out.length ? 45 : 0, 'Change d’exercice');
      for (let s = 1; s <= n; s++) { work(it, b, s, n); if (s < n) rest(it.rest); }
      if (!b.flow && !it.run && i < b.items.length - 1) rest(Math.max(it.rest || 0, 30));
    });
  });
  while (out.at(-1)?.k === 'rest') out.pop();
  return out;
}
const estimate = (steps) => Math.round(steps.reduce((s, x) => s + (x.k === 'rest' || x.k === 'hold' ? x.sec + (x.prep || 0) : x.k === 'lap' ? 105 : x.unit === 'm' ? 25 : (Array.isArray(x.reps) ? x.reps[1] : x.reps) * (x.side && x.side !== 'côté' || x.side ? 2 : 1) * (x.ex === 'getup' ? 22 : 3.2) + 6), 0) / 60);
const target = (s) => { const r = Array.isArray(s.reps) ? s.reps.join(' à ') : s.reps; if (s.k === 'hold') return s.sec >= 60 ? (s.sec % 60 ? Math.floor(s.sec / 60) + ' min ' + s.sec % 60 : s.sec / 60 + ' min') : s.sec + ' s'; return r + (s.unit ? ' ' + s.unit : '') + (s.side ? (s.unit === 'm' ? ', chaque ' : ' par ') + s.side : ''); };
const TESTS = [
  {k: 'pompes', n: 'Pompes max', d: 'Technique stricte, sans pause', u: 'reps', ex: 'pompes'}, {k: 'planche', n: 'Planche ventrale', d: 'Durée max', u: 's', ex: 'planche', chrono: 1}, {k: 'bulgG', n: 'Squat bulgare, gauche', d: 'Max sans charge', u: 'reps', ex: 'bulgare'}, {k: 'bulgD', n: 'Squat bulgare, droite', d: 'Max sans charge', u: 'reps', ex: 'bulgare'},
  {k: 'eqG', n: 'Équilibre yeux fermés, gauche', d: 'Durée max', u: 's', ex: 'equilibre', chrono: 1}, {k: 'eqD', n: 'Équilibre yeux fermés, droite', d: 'Durée max', u: 's', ex: 'equilibre', chrono: 1}, {k: 'chG', n: 'Cheville au mur, gauche', d: 'Distance pied-mur', u: 'cm', ex: 'chevillemur'}, {k: 'chD', n: 'Cheville au mur, droite', d: 'Distance pied-mur', u: 'cm', ex: 'chevillemur'},
  {k: 'penche', n: 'Penché en avant', d: 'Distance doigts-sol, 0 si tu touches', u: 'cm', ex: 'penche', low: 1}, {k: '6km', n: '6 km', d: 'Temps', u: 'min', ex: 'course', low: 1, time: 1, base: 1680}, {k: '100m', n: '100 m', d: 'Temps', u: 's', ex: 'sprint', low: 1, base: 13.2}];
const TIPS = {
  mat: [['Un sac à dos lesté', 'Gratuit : livres ou bouteilles d’eau bien calés, 10 à 15 kg, pour les squats bulgares, fentes, marches du fermier et rowings.'], ['Une barre de traction de porte', 'Débloque les tractions et la suspension.'], ['Des élastiques', 'Rotations d’épaule, tirages, anti-rotation.'], ['Plus tard', 'Une kettlebell de 16 kg ou des haltères réglables.']],
  recup: [['Sommeil', '7 à 9 h par nuit.'], ['Protéines', 'Environ 1,6 g par kg et par jour, soit autour de 105 g pour toi, répartis sur les repas.'], ['Mange assez', 'À 65 kg avec 5 séances par semaine, manger trop peu freine la prise de muscle.'], ['Courbatures', 'Normales les 2 premières semaines. Garde la séance suivante, à intensité réduite.']],
  alerte: [['Douleur vive, ou au-dessus de 3 sur 10 et qui augmente', 'Arrête cet exercice et prends une variante plus facile.'], ['Tendon encore douloureux le lendemain matin', 'Baisse les sauts et les sprints cette semaine.'], ['Gonflement, blocage, genou ou cheville qui lâche, ou plus de 2 semaines de douleur', 'Consulte un kiné ou un médecin du sport.'], ['Tiraillement derrière la cuisse pendant un sprint', 'Arrête la série tout de suite.']]
};
window.PROG = {SESS, phase, expand, estimate, target, DEFAULT_WEEK, FORMATS, formatOf, TESTS, TIPS, WEEKS: 12, nsets};
})();
