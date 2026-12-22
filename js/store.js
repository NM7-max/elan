/* Données : enregistrées d'abord sur l'appareil, puis synchronisées avec le compte quand la page est ouverte dans Claude. */
(() => {
const KEY = 'elan.v1'; let M = {}, col = null, listeners = [], timer = 0; const queue = new Map(); let busy = false;
try { M = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { M = {}; }
const persist = () => { clearTimeout(timer); timer = setTimeout(flushLocal, 60); };
const flushLocal = () => { try { localStorage.setItem(KEY, JSON.stringify(M)); S.localOK = true; } catch (e) { S.localOK = false; } };
addEventListener('pagehide', flushLocal);
const id = (t, i) => t + '_' + i;
const S = {
  state: 'local', localOK: true,
  get: (t, i) => { const r = M[id(t, i)]; return r && !r.x ? r.d : null; },
  all: (t) => Object.values(M).filter((r) => r.t === t && !r.x).map((r) => r.d),
  put(t, i, d) { M[id(t, i)] = {t, i, u: Date.now(), d: {...d, id: i}}; persist(); push(id(t, i)); S.emit(); return S.get(t, i); },
  patch(t, i, p) { return S.put(t, i, {...(S.get(t, i) || {}), ...p}); },
  del(t, i) { M[id(t, i)] = {t, i, u: Date.now(), x: true, d: {}}; persist(); push(id(t, i)); S.emit(); },
  uid: () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
  on: (f) => listeners.push(f), emit: (remote) => listeners.forEach((f) => f(remote)),
  dump: () => JSON.stringify({app: 'elan', v: 1, le: new Date().toISOString(), data: M}),
  load(txt) { const j = JSON.parse(txt); if (j.app !== 'elan' || !j.data || typeof j.data !== 'object') throw new Error('format'); let n = 0; for (const k in j.data) { const r = j.data[k]; if (r && r.t && r.i && (!M[k] || M[k].u < r.u)) { M[k] = r; push(k); n++; } } persist(); S.emit(true); return n; },
  wipe() { for (const k in M) if (!M[k].x) { M[k] = {t: M[k].t, i: M[k].i, u: Date.now(), x: true, d: {}}; push(k); } flushLocal(); S.emit(true); },
  empty: () => !Object.values(M).some((r) => !r.x)
};
function push(k) { if (!col) return; queue.set(k, 1); run(); }
async function run() {
  if (busy) return; busy = true;
  while (queue.size) {
    const k = queue.keys().next().value; queue.delete(k); const r = M[k];
    try { await col.doc(k).set(JSON.parse(JSON.stringify(r))); S.state = 'sync'; }
    catch (e) { if (e?.code === 'unavailable' || e?.code === 'resource_exhausted') { queue.set(k, 1); S.state = 'attente'; await new Promise((ok) => setTimeout(ok, 4000 + Math.random() * 3000)); } else { S.state = 'erreur'; S.err = e?.code; break; } }
  }
  busy = false;
}
/* Vrai quand on sait ce que le compte contient (ou qu'il n'y a pas de compte). */
S.ready = (async () => {
  if (!window.claude?.use) return;
  const cap = (n) => Promise.race([window.claude.use(n), new Promise((ok) => setTimeout(() => ok(null), 9000))]).catch(() => null);
  const [db, user] = await Promise.all([cap('db'), cap('user')]); const uid = db && user && await user.id().catch(() => null);
  if (!uid) { S.state = 'local'; return; }
  const c = db.collection('data/users/' + uid); S.state = 'attente';
  await new Promise((ok) => {
    const t = setTimeout(ok, 10000);
    c.onSnapshot((snap) => {
      let ch = false; const seen = {};
      for (const d of snap.docs) { const r = d.data(); if (!r?.t || !r.i) continue; seen[d.id] = r.u; if (!M[d.id] || M[d.id].u < r.u) { M[d.id] = JSON.parse(JSON.stringify(r)); ch = true; } }
      if (ch) { persist(); S.emit(true); }
      if (!snap.metadata.fromCache) { const first = !col; col = c; if (first) { for (const k in M) if (!seen[k] || seen[k] < M[k].u) queue.set(k, 1); run(); } S.state = queue.size ? 'attente' : 'sync'; clearTimeout(t); ok(); }
    }, (e) => { S.state = 'erreur'; S.err = e?.code; col = null; clearTimeout(t); ok(); });
  });
})();
window.S = S;
})();
