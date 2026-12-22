/* Moteur du personnage 3D : transforme des poses clés (positions des mains, pieds, bassin)
   en animation, avec cinématique inverse sur les bras et les jambes. */
(() => {
const {Vector3, Quaternion, Matrix4, Euler, Color} = THREE;
const V = (a) => new Vector3(a[0], a[1], a[2]);
const D = Math.PI / 180;
const eul = (p = 0, y = 0, r = 0) => new Quaternion().setFromEuler(new Euler(p * D, y * D, r * D, 'YXZ'));
const FWD = new Vector3(0, 0, 1);

/* Mesures du squelette (mètres), lues sur le modèle en pose neutre */
const REST = {
  hips: [0, 1.03, 0], spine: [0, 1.0439, -.0017], spine1: [0, 1.2012, -.0088], spine2: [0, 1.3582, -.0202],
  neck: [0, 1.5634, -.0125], head: [0, 1.6315, .0084],
  sho: [.0749, 1.5003, -.0243], arm: [.2163, 1.4681, -.0261], fore: [.5101, 1.4681, -.0261], hand: [.7886, 1.4681, -.0261],
  up: [.0908, .9724, 0], leg: [.0908, .5102, 0], foot: [.0908, .1024, 0], toe: [.0908, .0004, .1419]
};
const off = (a, b, s = 1) => new Vector3((REST[b][0] - REST[a][0]) * s, REST[b][1] - REST[a][1], REST[b][2] - REST[a][2]);
const LEN = {ua: .2938, fa: .2785, th: .4623, sh: .4078};
const ANK = .1005, BALL = [0, -.1005, .1419], HEEL = [0, -.1005, -.045];

/* Rotation qui envoie (d0, n0) sur (d, n) */
function basis(d, n) {
  const x = d.clone().normalize(), z = n.clone().addScaledVector(x, -n.dot(x));
  if (z.lengthSq() < 1e-6) z.set(x.y, x.z, x.x).addScaledVector(x, -(x.x * x.y + x.y * x.z + x.z * x.x));
  z.normalize();
  return new Matrix4().makeBasis(x, new Vector3().crossVectors(z, x), z);
}
function align(d0, n0, d, n) {
  const a = basis(d0, n0), b = basis(d, n);
  return new Quaternion().setFromRotationMatrix(b.multiply(a.transpose()));
}

/* Bassin → colonne → épaules */
function trunk(c) {
  const o = {};
  o.qh = c.pel.clone();
  o.hips = c.hip.clone().add(new Vector3(0, REST.hips[1] - REST.up[1], 0).applyQuaternion(o.qh));
  const s = eul(c.sp[0] / 3, c.sp[1] / 3, c.sp[2] / 3);
  o.q1 = o.qh.clone().multiply(s); o.q2 = o.q1.clone().multiply(s); o.q3 = o.q2.clone().multiply(s);
  o.spine = o.hips.clone().add(off('hips', 'spine').applyQuaternion(o.qh));
  o.spine1 = o.spine.clone().add(off('spine', 'spine1').applyQuaternion(o.q1));
  o.spine2 = o.spine1.clone().add(off('spine1', 'spine2').applyQuaternion(o.q2));
  const h = eul(c.hd[0] / 2, c.hd[1] / 2, c.hd[2] / 2);
  o.qn = o.q3.clone().multiply(h); o.qhd = o.qn.clone().multiply(h);
  o.neck = o.spine2.clone().add(off('spine2', 'neck').applyQuaternion(o.q3));
  o.head = o.neck.clone().add(off('neck', 'head').applyQuaternion(o.qn));
  o.top = o.head.clone().add(new Vector3(0, .2, .03).applyQuaternion(o.qhd));
  for (const [k, s] of [['L', 1], ['R', -1]]) {
    const sc = c.sc[k];
    const qs = o.q3.clone().multiply(eul(0, -s * sc[0], s * sc[1]));
    o['qs' + k] = qs;
    o['sh' + k] = o.spine2.clone().add(off('spine2', 'sho', s).applyQuaternion(o.q3));
    o['ar' + k] = o['sh' + k].clone().add(off('sho', 'arm', s).applyQuaternion(qs));
    o['hj' + k] = o.hips.clone().add(off('hips', 'up', s).applyQuaternion(o.qh));
  }
  return o;
}
/* Cinématique inverse à deux segments */
function ik(root, target, l1, l2, pole) {
  const d = target.clone().sub(root), L = d.length(), max = (l1 + l2) * .9995;
  const err = Math.max(0, L - (l1 + l2)), dist = Math.min(Math.max(L, Math.abs(l1 - l2) + .01), max);
  d.normalize();
  const a = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const p = pole.clone().addScaledVector(d, -pole.dot(d));
  if (p.lengthSq() < 1e-6) p.set(0, 0, 1).addScaledVector(d, -d.z);
  p.normalize();
  const mid = root.clone().addScaledVector(d, a).addScaledVector(p, h);
  return {mid, end: root.clone().addScaledVector(d, dist), p, err};
}

/* Pareil, mais le coude ne descend jamais sous le sol */
function ikF(root, target, l1, l2, pole, min) {
  let r = ik(root, target, l1, l2, pole); if (r.mid.y >= min) return r;
  const p = r.p.clone(); for (let i = 0; i < 40 && r.mid.y < min; i++) { p.y += .06; r = ik(root, target, l1, l2, p); }
  return r;
}

const pick = (p, side, both) => p[side] !== undefined ? {v: p[side], s: 1} : {v: p[both], s: side[0] === 'R' ? -1 : 1};
const mx = (a, s) => a && [a[0] * s, a[1], a[2]];

/* Pose écrite à la main → pose canonique (tout en coordonnées monde) */
function compile(p) {
  const c = {hip: V(p.hip), pel: eul(...(p.pel || [0])), sp: p.sp || [0, 0, 0], hd: p.hd || [0, 0, 0], sc: {}, hand: {}, foot: {}, raw: p};
  c.sc.L = p.scL || p.sc || [0, 0]; c.sc.R = p.scR || p.sc || [0, 0];
  let t = trunk(c);
  /* str : jambes tendues, le corps avance ou recule pour garder l'appui des pieds (planches, pompes) */
  if (p.str) for (const k of ['L', 'R']) {
    const {v, s} = pick(p, k + 'f', 'F'), A = V(mx(v.p, s)), h = t['hj' + k], R = (LEN.th + LEN.sh) * .997;
    c.hip.z += (A.z + Math.sqrt(Math.max(0, R * R - (A.x - h.x) ** 2 - (A.y - h.y) ** 2)) - h.z) / 2;
  }
  t = trunk(c);
  /* l'omoplate monte avec le bras */
  for (const k of ['L', 'R']) {
    if (p.sc || p['sc' + k]) continue;
    const {v: h, s} = pick(p, k + 'h', 'H');
    if (!h) continue;
    const w = handWorld(h, s, t, k), up = w.clone().sub(t['ar' + k]).normalize().dot(new Vector3(0, 1, 0).applyQuaternion(t.q3));
    c.sc[k] = [0, Math.max(-4, up * 26)];
  }
  t = trunk(c);
  for (const k of ['L', 'R']) {
    const side = k === 'L' ? 1 : -1;
    const {v, s} = pick(p, k + 'h', 'H'), h = v || {m: 's', p: [.05, -.53, .03]}, dir = (a) => { const o = V(mx(a, s)); return h.m === 'p' ? o.applyQuaternion(t.qh) : o; };
    const P = handWorld(h, s, t, k);
    const e = h.e ? dir(h.e) : new Vector3(side * .35, -.25, -1).applyQuaternion(t.q3);
    const r = ik(t['ar' + k], P, LEN.ua, LEN.fa, e);
    const fd = h.f ? dir(h.f) : r.end.clone().sub(r.mid);
    const n = h.n ? dir(h.n) : new Vector3(-side, 0, .15).applyQuaternion(t.q3);
    c.hand[k] = {p: P, free: h.m !== 'w', rel: P.clone().sub(t['ar' + k]), e: e.normalize(), g: h.g ?? .15,
      q: align(new Vector3(side, 0, 0), new Vector3(0, -1, 0), fd, n), err: r.err};
    const {v: fv, s: fs} = pick(p, k + 'f', 'F');
    const f = fv || {p: [.09, ANK, 0]}, A = f.m === 'h' ? V(mx(f.p, fs)).add(t['hj' + k]) : f.m === 'b' ? V(mx(f.p, fs)).applyQuaternion(t.qh).add(t['hj' + k]) : V(mx(f.p, fs));
    const px = new Vector3(1, 0, 0).applyQuaternion(t.qh), kn = f.k ? V(mx(f.k, fs)) : A.clone().sub(t['hj' + k]).normalize().cross(px).addScaledVector(px, side * .08);
    const g = ik(t['hj' + k], A, LEN.th, LEN.sh, kn);
    let q, qt;
    if (f.q) { q = eul(f.q[0], (f.q[1] || 0) * fs, (f.q[2] || 0) * fs); qt = f.t ? eul(f.t[0], (f.t[1] || 0) * fs, (f.t[2] || 0) * fs) : q.clone(); }
    else { const sh = g.mid.clone().sub(g.end); q = align(new Vector3(0, 1, 0), FWD, sh, g.p).multiply(eul(f.pf || 0)); qt = q.clone().multiply(eul(f.tf || 0)); }
    c.foot[k] = {p: A, free: f.m === 'h' || f.m === 'b', rel: A.clone().sub(t['hj' + k]), k: kn.normalize(), q, qt, err: g.err};
  }
  return c;
}
function handWorld(h, s, t, k) {
  const v = V(mx(h.p, s));
  if (h.m === 'w') return v;
  if (h.m === 'p') return v.applyQuaternion(t.qh).add(t.hips);
  if (h.m === 'c') v.applyQuaternion(t.q3);
  return v.add(t['ar' + k]);
}
function mirror(p) {
  const m = {...p}, sw = (a) => a && [a[0], -(a[1] || 0), -(a[2] || 0)];
  m.hip = [-p.hip[0], p.hip[1], p.hip[2]]; m.pel = sw(p.pel); m.sp = sw(p.sp); m.hd = sw(p.hd);
  const flip = (o, foot) => { if (!o) return undefined; const r = {...o, p: mx(o.p, -1)}; for (const i of ['e', 'f', 'n', 'k']) if (o[i] && !(foot && i === 'f')) r[i] = mx(o[i], -1); if (foot) { if (o.q) r.q = [o.q[0], -(o.q[1] || 0), -(o.q[2] || 0)]; if (o.t) r.t = [o.t[0], -(o.t[1] || 0), -(o.t[2] || 0)]; } return r; };
  for (const [a, b, foot] of [['Lh', 'Rh', 0], ['Lf', 'Rf', 1]]) { delete m[a]; delete m[b]; if (p[b]) m[a] = flip(p[b], foot); if (p[a]) m[b] = flip(p[a], foot); }
  delete m.scL; delete m.scR; if (p.scR) m.scL = p.scR; if (p.scL) m.scR = p.scL;
  return m;
}
/* Remonte le pied si le talon, l'avant ou les orteils passent sous le sol pendant un mouvement */
let ground = null;
function lift(P, q, qt) {
  const ball = V(BALL).applyQuaternion(q).add(P); let d = 0;
  for (const p of [V(HEEL).applyQuaternion(q).add(P), ball, new Vector3(0, 0, .085).applyQuaternion(qt).add(ball)]) d = Math.max(d, ground(p.z) - p.y);
  P.y += d;
}
const l3 = (a, b, u) => a.map((x, i) => x + ((b[i] || 0) - x) * u);
/* Interpolation entre deux poses canoniques */
function blend(a, b, u) {
  const c = {hip: a.hip.clone().lerp(b.hip, u), pel: a.pel.clone().slerp(b.pel, u), sp: l3(a.sp, b.sp, u), hd: l3(a.hd, b.hd, u), sc: {}, hand: {}, foot: {}};
  for (const k of ['L', 'R']) {
    c.sc[k] = l3(a.sc[k], b.sc[k], u);
  }
  const t = trunk(c);
  const mixP = (x, y, root) => {
    if (!(x.free && y.free)) return x.p.clone().lerp(y.p, u);
    const la = x.rel.length(), lb = y.rel.length();
    const q = new Quaternion().setFromUnitVectors(x.rel.clone().normalize(), y.rel.clone().normalize());
    return x.rel.clone().normalize().applyQuaternion(new Quaternion().slerp(q, u)).multiplyScalar(la + (lb - la) * u).add(root);
  };
  for (const k of ['L', 'R']) {
    const x = a.hand[k], y = b.hand[k], f = a.foot[k], g = b.foot[k];
    c.hand[k] = {p: mixP(x, y, t['ar' + k]), e: x.e.clone().lerp(y.e, u), q: x.q.clone().slerp(y.q, u), g: x.g + (y.g - x.g) * u};
    const q = f.q.clone().slerp(g.q, u), qt = f.qt.clone().slerp(g.qt, u); let P = mixP(f, g, t['hj' + k]);
    if (!f.free && !g.free) for (const piv of [BALL, HEEL]) {
      const at = (z, r) => V(piv).applyQuaternion(r).add(z), A = at(f.p, f.q), B = at(g.p, g.q);
      if (A.distanceTo(B) < .03) { P = A.lerp(B, u).sub(V(piv).applyQuaternion(q)); break; }
    }
    if (ground) lift(P, q, qt);
    c.foot[k] = {p: P, k: f.k.clone().lerp(g.k, u), q, qt};
  }
  return c;
}

/* ---------- Corps, muscles, accessoires ---------- */
const MUSCLES = ['quadriceps', 'ischios', 'fessiers', 'adducteurs', 'mollets', 'tibias', 'chevilles', 'abdos', 'obliques', 'lombaires', 'dos', 'trapezes', 'pectoraux', 'epaules', 'coiffe', 'biceps', 'triceps', 'avantbras', 'hanches'];
function muscleOf(bone, p, n) {
  const x = Math.abs(p.x), inn = -Math.sign(p.x) * n.x, y = p.y;
  if (/Head|Hand|Toe/.test(bone)) return '';
  if (/UpLeg/.test(bone) || (/Hips/.test(bone) && y < .93)) { if (y < .53) return ''; if (n.z < .05 && y > .83) return 'fessiers'; if (inn > .6 && y > .6) return 'adducteurs'; return n.z > -.1 ? (y > .89 ? 'hanches' : 'quadriceps') : 'ischios'; }
  if (/Leg$/.test(bone)) return y > .46 ? '' : y < .19 ? 'chevilles' : n.z < .15 ? 'mollets' : 'tibias';
  if (/Foot/.test(bone)) return y > .07 ? 'chevilles' : '';
  if (/ForeArm/.test(bone)) return 'avantbras';
  if (/Arm/.test(bone)) return x < .345 ? (n.z < -.35 ? 'epaules coiffe' : 'epaules') : x > .49 ? '' : n.z > 0 ? 'biceps' : 'triceps';
  if (/Neck/.test(bone)) return n.z < .1 ? 'trapezes' : '';
  if (n.z > .3) return y > 1.31 ? (y > 1.52 ? '' : 'pectoraux') : y < .98 ? 'hanches' : x < .1 ? 'abdos' : 'obliques';
  if (n.z > -.35 && y < 1.3) return y < .96 ? 'fessiers' : 'obliques';
  if (y < .99) return 'fessiers';
  if (y < 1.14) return 'lombaires';
  if (y < 1.36) return 'dos';
  return x > .07 && y < 1.5 ? 'trapezes coiffe dos' : 'trapezes';
}
const PAL = {hot: '#e8230c', warm: '#ff8a5c', prop: '#f7c04a', wood: '#ffffff', steel: '#20242c', mat: '#ffffff'};

const b64 = (t, C) => { const u = Uint8Array.from(atob(t), (c) => c.charCodeAt(0)); return new C(u.buffer); };
const texture = (src) => new Promise((ok, ko) => { const i = new Image(); i.onload = () => { const t = new THREE.Texture(i); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; ok(t); }; i.onerror = ko; i.src = src; });
/* Peau et tissu, avec les muscles qui travaillent teintés par-dessus la texture */
function skin(map, rough) {
  const m = new THREE.MeshStandardMaterial({map, roughness: rough, metalness: 0});
  m.onBeforeCompile = (sh) => {
    sh.uniforms.cHot = {value: new Color(PAL.hot)}; sh.uniforms.cWarm = {value: new Color(PAL.warm)};
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 mus; varying vec2 vMus;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMus = mus;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vMus; uniform vec3 cHot; uniform vec3 cWarm;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        float lum = clamp(dot(diffuseColor.rgb, vec3(.35, .5, .15)) * 1.5 + .38, .5, 1.12);
        float wa = smoothstep(.3, .7, vMus.y), ho = smoothstep(.3, .7, vMus.x);
        diffuseColor.rgb = mix(diffuseColor.rgb, cWarm * lum, wa * .62); diffuseColor.rgb = mix(diffuseColor.rgb, cHot * lum, ho * .84);`);
  };
  return m;
}
class Rig {
  constructor(D, maps) {
    this.b = {}; this.fingers = {L: [], R: []}; this.root = new THREE.Group();
    const bones = [], inv = [], one = new Vector3(1, 1, 1);
    for (const [n, par, rest, bind, R] of D.bones) {
      const o = new THREE.Bone(); o.name = n; o.position.copy(V(rest)); this.b[n] = o;
      if (par >= 0) { o.position.sub(V(D.bones[par][2])); bones[par].add(o); } else this.root.add(o);
      bones.push(o); inv.push(new Matrix4().compose(V(bind), new Quaternion(...R), one).invert());
      const m = n.match(/^(Left|Right)Hand(Index|Middle|Ring|Pinky|Thumb)([123])$/); if (m) this.fingers[m[1][0]].push([o, m[2], +m[3]]);
    }
    this.thumb = {L: this.b.LeftHandThumb2.position.clone().normalize(), R: this.b.RightHandThumb2.position.clone().normalize()};
    const N = D.n, g = new THREE.BufferGeometry(), q = b64(D.pos, Int16Array), pos = new Float32Array(N * 3); for (let i = 0; i < q.length; i++) pos[i] = q[i] / 32767 * 2;
    const nor = b64(D.nor, Int8Array), si = b64(D.si, Uint8Array), sw = b64(D.sw, Uint8Array), idx = b64(D.idx, Uint16Array);
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(b64(D.uv, Uint16Array), 2, true));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true)); g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.setAttribute('mus', new THREE.BufferAttribute(new Float32Array(N * 2), 2)); g.addGroup(0, D.split, 0); g.addGroup(D.split, idx.length - D.split, 1);
    const m = this.mesh = new THREE.SkinnedMesh(g, [skin(maps[0], .78), skin(maps[1], .7)]); m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
    this.root.add(m); this.root.updateMatrixWorld(true); m.bind(new THREE.Skeleton(bones, inv), new Matrix4());
    /* chaque sommet est ramené dans la pose neutre pour savoir quel muscle il couvre */
    const p = new Vector3(), n = new Vector3(), qr = new Quaternion(), key = new Map(); this.mus = []; this.same = new Int32Array(N); this.tpose = [];
    for (let i = 0; i < N; i++) {
      let best = 0; for (let j = 1; j < 4; j++) if (sw[i * 4 + j] > sw[i * 4 + best]) best = j;
      const d = D.bones[si[i * 4 + best]]; qr.set(...d[4]).invert(); p.fromArray(pos, i * 3).sub(V(d[3])).applyQuaternion(qr).add(V(d[2])); n.fromArray(nor, i * 3).normalize().applyQuaternion(qr);
      this.mus.push(i >= 0 ? muscleOf(d[0], p, n).split(' ') : []); this.tpose.push([d[0], p.clone()]);
      const k = q[i * 3] + ',' + q[i * 3 + 1] + ',' + q[i * 3 + 2]; if (!key.has(k)) key.set(k, i); this.same[i] = key.get(k);
    }
    this.adj = Array.from({length: N}, () => new Set());
    for (let i = 0; i < idx.length; i += 3) for (let a = 0; a < 3; a++) for (let c = 0; c < 3; c++) if (a !== c) this.adj[this.same[idx[i + a]]].add(this.same[idx[i + c]]);
    this.paint([], []);
  }
  paint(hot, warm) {
    const key = hot.join() + '|' + warm.join(); if (this.key === key) return; this.key = key;
    const N = this.mus.length, at = this.mesh.geometry.attributes.mus;
    [hot, warm].forEach((list, ch) => {
      let v = new Float32Array(N); const cnt = new Float32Array(N);
      this.mus.forEach((l, i) => { const s = this.same[i]; v[s] += l.some((x) => list.includes(x)) ? 1 : 0; cnt[s]++; }); for (let i = 0; i < N; i++) if (cnt[i]) v[i] /= cnt[i];
      for (let it = 0; it < 2; it++) { const w = new Float32Array(N); this.adj.forEach((a, i) => { if (!a.size) return; let t = 0; for (const j of a) t += v[j]; w[i] = v[i] * .5 + t / a.size * .5; }); v = w; }
      for (let i = 0; i < N; i++) at.array[i * 2 + ch] = v[this.same[i]];
    });
    at.needsUpdate = true;
  }
  apply(c) {
    const t = trunk(c), b = this.b, W = new Map();
    const set = (n, q, parent) => { b[n].quaternion.copy(parent ? parent.clone().invert().multiply(q) : q); W.set(n, q); };
    b.Hips.position.copy(t.hips);
    set('Hips', t.qh); set('Spine', t.q1, t.qh); set('Spine1', t.q2, t.q1); set('Spine2', t.q3, t.q2); set('Neck', t.qn, t.q3); set('Head', t.qhd, t.qn);
    const J = this.J = {hip: c.hip.clone(), head: t.head, top: t.top, chest: t.spine2, L: {}, R: {}};
    for (const [k, s, S] of [['L', 1, 'Left'], ['R', -1, 'Right']]) {
      const h = c.hand[k], r = ikF(t['ar' + k], h.p, LEN.ua, LEN.fa, h.e, .035), X = new Vector3(s, 0, 0), back = new Vector3(0, 0, -1);
      set(S + 'Shoulder', t['qs' + k], t.q3);
      const qa = align(X, back, r.mid.clone().sub(t['ar' + k]), r.p), fd = r.end.clone().sub(r.mid).normalize();
      let qf = align(X, back, fd, r.p);
      const hx = X.clone().applyQuaternion(h.q), roll = new Quaternion().setFromUnitVectors(hx, fd).multiply(h.q);
      qf = qf.slerp(roll, .55);
      set(S + 'Arm', qa, t['qs' + k]); set(S + 'ForeArm', qf, qa); set(S + 'Hand', h.q, qf);
      for (const [o, f, i] of this.fingers[k]) { const g = h.g; if (f === 'Thumb') { if (i === 1) { const a = new Vector3(s * .02, -.5, .86).lerp(new Vector3(s * .55, -.8, .12), g).normalize(); a.lerp(new Vector3(s * .62, .06, .78), Math.max(0, 1 - g * 5)).normalize(); o.quaternion.setFromUnitVectors(this.thumb[k], a); } else o.quaternion.setFromEuler(new Euler(0, s * g * .35, -s * g * .2)); } else o.quaternion.setFromEuler(new Euler(0, 0, -s * g * (i === 1 ? 1.25 : i === 2 ? 1.7 : 1.1))); }
      const f = c.foot[k], g = ik(t['hj' + k], f.p, LEN.th, LEN.sh, f.k), Y = new Vector3(0, -1, 0);
      const qu = align(Y, FWD, g.mid.clone().sub(t['hj' + k]), g.p), ql = align(Y, FWD, g.end.clone().sub(g.mid), g.p);
      set(S + 'UpLeg', qu, t.qh); set(S + 'Leg', ql, qu); set(S + 'Foot', f.q, ql); set(S + 'ToeBase', f.qt, f.q);
      Object.assign(J[k], {sh: t['ar' + k], el: r.mid, wr: r.end, qh: h.q, grip: r.end.clone().add(new Vector3(s * .088, -.034, 0).applyQuaternion(h.q)), hj: t['hj' + k], kn: g.mid, an: g.end, toe: g.end.clone().add(V(BALL).applyQuaternion(f.q))});
    }
    return J;
  }
}

const mat = (c, o = {}) => new THREE.MeshStandardMaterial({color: c, roughness: .7, ...o});
const mesh = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };
function dumbbell() {
  const g = new THREE.Group(), st = mat(PAL.steel, {roughness: .35}), y = mat(PAL.prop);
  const bar = mesh(new THREE.CylinderGeometry(.013, .013, .15, 12), st); bar.rotation.x = Math.PI / 2; g.add(bar);
  for (const s of [-1, 1]) { const w = mesh(new THREE.CylinderGeometry(.052, .052, .055, 6), y); w.rotation.x = Math.PI / 2; w.position.z = s * .098; g.add(w); const e = mesh(new THREE.CylinderGeometry(.03, .03, .012, 20), st); e.rotation.x = Math.PI / 2; e.position.z = s * .13; g.add(e); }
  return g;
}
const box = (w, h, d, x, y, z, m) => { const o = mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); return o; };
const PROPS = {
  chair({x = 0, z = 0, ry = 0, h = .45}) { const g = new THREE.Group(), w = mat(PAL.prop), s = mat(PAL.steel); g.add(box(.42, .04, .42, 0, h - .02, 0, w), box(.42, .26, .03, 0, h + .3, -.2, w)); for (const a of [-.18, .18]) for (const b of [-.18, .18]) g.add(box(.03, b < 0 ? h + .42 : h - .04, .03, a, (b < 0 ? h + .42 : h - .04) / 2, b < 0 ? -.2 : b, s)); g.position.set(x, 0, z); g.rotation.y = ry * D; return g; },
  step({x = 0, z = 0, w = .7, h = .2, d = .34}) { return box(w, h, d, x, h / 2, z, mat(PAL.prop)); },
  wall({x = 0, z = 0, ry = 0, w = 1.6, h = 2.1}) { const o = box(w, h, .05, 0, h / 2, 0, mat('#ffffff', {transparent: true, opacity: .34})); o.castShadow = false; const g = new THREE.Group(); g.add(o); g.position.set(x, 0, z); g.rotation.y = ry * D; return g; },
  table({x = 0, z = 0, w = 1.2, d = .75, h = .78}) { const g = new THREE.Group(), m = mat(PAL.prop), s = mat(PAL.steel); g.add(box(w, .04, d, 0, h - .02, 0, m)); for (const a of [-1, 1]) for (const b of [-1, 1]) g.add(box(.045, h - .04, .045, a * (w / 2 - .04), (h - .04) / 2, b * (d / 2 - .04), s)); g.position.set(x, 0, z); return g; },
  mat({x = 0, z = 0, w = .75, l = 2, ry = 0}) { const o = box(w, .014, l, x, .001, z, mat('#ffffff', {transparent: true, opacity: .3})); o.castShadow = false; o.rotation.y = ry * D; return o; },
  bar({z = 0, y = 2.15, w = 1.1}) { const g = new THREE.Group(), s = mat(PAL.steel); const b = mesh(new THREE.CylinderGeometry(.016, .016, w, 14), s); b.rotation.z = Math.PI / 2; b.position.set(0, y, z); g.add(b, box(.05, y + .06, .05, -w / 2, (y + .06) / 2, z, mat(PAL.prop)), box(.05, y + .06, .05, w / 2, (y + .06) / 2, z, mat(PAL.prop))); return g; },
  slope({a = 9}) { const o = box(1.1, .04, 3, 0, -.02, 0, mat('#ffffff', {transparent: true, opacity: .3})); o.rotation.x = -a * D; o.castShadow = false; return o; },
  roll({p, r = .045, l = .24, ry = 0}) { const o = mesh(new THREE.CylinderGeometry(r, r, l, 18), mat(PAL.prop)); o.position.set(...p); o.rotation.set(0, ry * D, Math.PI / 2); return o; }
};
function tube(pts, r, m) { return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, r, 8), m); }

/* Préparation d'une animation : poses compilées + minutage */
const cache = {};
function clip(id) {
  if (cache[id]) return cache[id];
  const a = POSES[id]; if (!a) return null;
  let keys = a.keys.map((k) => ({...k}));
  if (a.alt) keys = keys.concat(a.keys.map((k) => ({...k, pose: mirror(k.pose), step: undefined})));
  let T = 0; const errs = []; ground = a.ground || ((z) => 0);
  keys.forEach((k, i) => { k.c = compile(k.pose); for (const s of ['L', 'R']) lift(k.c.foot[s].p, k.c.foot[s].q, k.c.foot[s].qt); k.t0 = T; T += (k.hold || 0) + (k.go ?? .8); for (const s of ['L', 'R']) { if (k.c.hand[s].err > .012) errs.push(`${id}[${i}] main ${s} ${k.c.hand[s].err.toFixed(3)}`); if (k.c.foot[s].err > .012) errs.push(`${id}[${i}] pied ${s} ${k.c.foot[s].err.toFixed(3)}`); } });
  return cache[id] = {id, a, keys, T, errs};
}
const EASE = {io: (u) => u * u * (3 - 2 * u), lin: (u) => u, out: (u) => 1 - (1 - u) * (1 - u), in: (u) => u * u};
function sample(cl, time) {
  const n = cl.keys.length, t = ((time % cl.T) + cl.T) % cl.T;
  let i = n - 1; while (i > 0 && cl.keys[i].t0 > t) i--;
  const k = cl.keys[i], x = t - k.t0, h = k.hold || 0, g = k.go ?? .8;
  if (n === 1 || x <= h || !g) return {c: k.c, i, u: 0};
  const nx = cl.keys[(i + 1) % n]; ground = cl.a.ground || ((z) => 0);
  return {c: blend(k.c, nx.c, (EASE[k.ease || cl.a.ease || 'io'])(Math.min(1, (x - h) / g))), i, u: (x - h) / g};
}

/* Scène partagée : un personnage, plusieurs surfaces d'affichage */
let rig, scene, propG, live, dbs, arrowG, ropeG, ready, curId = null, sun;
const views = new Set();
function init() {
  return ready ||= new Promise((ok, ko) => {
    scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8fa0c8, 1.9));
    sun = new THREE.DirectionalLight(0xffffff, 2.4); sun.position.set(2.2, 4.2, 2.6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 5;
    Object.assign(sun.shadow.camera, {left: -1.9, right: 1.9, top: 2.4, bottom: -1.9, near: .5, far: 10}); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; scene.add(sun);
    const rim = new THREE.DirectionalLight(0xffffff, .9); rim.position.set(-3, 2, -3); scene.add(rim);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({opacity: .26})); fl.rotation.x = -Math.PI / 2; fl.position.y = -.006; fl.receiveShadow = true; scene.add(fl);
    propG = new THREE.Group(); arrowG = new THREE.Group(); ropeG = new THREE.Group(); scene.add(propG, arrowG, ropeG);
    dbs = {L: dumbbell(), R: dumbbell()}; scene.add(dbs.L, dbs.R);
Promise.all(window.BODY.tex.map(texture)).then((maps) => { rig = new Rig(window.BODY, maps); scene.add(rig.root); window.BODY = null; ok(); }, ko);
  });
}
function dispose(g) { g.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); }); g.clear(); }
function setup(id) {
  if (curId === id) return clip(id);
  curId = id; const cl = clip(id), a = cl.a;
  rig.paint(a.hot || [], a.warm || []);
  dispose(propG); dispose(arrowG); dispose(ropeG);
  for (const p of a.props || []) propG.add(PROPS[p[0]](p[1] || {}));
  for (const s of ['L', 'R']) dbs[s].visible = (a.db || '').includes(s);
  if (!cl.box) {
    const b = new THREE.Box3();
    for (let i = 0; i < 24; i++) { const J = rig.apply(sample(cl, cl.T * i / 24).c); for (const p of [J.top, J.hip, J.L.wr, J.R.wr, J.L.an, J.R.an, J.L.kn, J.R.kn, J.L.el, J.R.el, J.L.toe, J.R.toe, J.L.grip, J.R.grip]) b.expandByPoint(p); }
    b.expandByScalar(.09); b.min.y = Math.min(b.min.y, 0); cl.box = b;
    cl.path = (a.arrows || []).map((r) => { const pts = []; const A = cl.keys[r.a], B = cl.keys[r.b]; for (let i = 0; i <= 14; i++) { const J = rig.apply(blend(A.c, B.c, i / 14)); const p = (r.j.length > 1 && r.j[1] === '.') ? J[r.j[0]][r.j.slice(2)] : J[r.j]; pts.push(p.clone().add(V(r.off || [0, 0, 0]))); } return pts; });
  }
  const am = new THREE.MeshStandardMaterial({color: '#f7c04a', emissive: '#f7c04a', emissiveIntensity: .35, roughness: .6});
  cl.path.forEach((pts, i) => {
    const len = pts.reduce((s, p, j) => j ? s + p.distanceTo(pts[j - 1]) : 0, 0); if (len < .05) return;
    const e = pts.at(-1), d = e.clone().sub(pts.at(-4)).normalize(), t = tube(pts, .011, am), c = new THREE.Mesh(new THREE.CylinderGeometry(0, .036, .085, 18), am);
    t.castShadow = false; c.position.copy(e).addScaledVector(d, .03); c.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), d); arrowG.add(t, c);
    if (a.arrows[i].both) { const s = pts[0], d2 = s.clone().sub(pts[3]).normalize(), c2 = new THREE.Mesh(c.geometry.clone(), am); c2.position.copy(s).addScaledVector(d2, .03); c2.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), d2); arrowG.add(c2); }
  });
  return cl;
}
function pose(cl, time) {
  const a = cl.a, s = sample(cl, time), J = rig.apply(s.c);
  for (const k of ['L', 'R']) if (dbs[k].visible) { dbs[k].position.copy(J[k].grip); dbs[k].quaternion.copy(J[k].qh); }
  if (a.fx) {
    dispose(ropeG);
    if (a.fx === 'rope') { const ph = (time / cl.T) * 2 * Math.PI, l = J.L.grip, r = J.R.grip, pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16, m = l.clone().lerp(r, u), k = Math.sin(u * Math.PI) ** .55, R = 1.0; const w = 1 + .35 * Math.sin(u * Math.PI); m.x = m.x * w; m.y += -Math.cos(ph) * R * k; m.z += Math.sin(ph) * R * k * -1; m.y = Math.max(m.y, .012); pts.push(m); } ropeG.add(tube(pts, .008, mat(PAL.prop))); }
    if (a.fx === 'stick') { const l = J.L.grip, r = J.R.grip, d = l.clone().sub(r), o = mesh(new THREE.CylinderGeometry(.013, .013, d.length() + .3, 12), mat(PAL.prop)); o.position.copy(l).lerp(r, .5); o.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), d.normalize()); ropeG.add(o); }
    if (a.fx === 'towel') { const o = mesh(new THREE.CylinderGeometry(.035, .035, .16, 16), mat(PAL.prop)); const k = a.fxSide || 'L'; o.position.copy(J[k].el).lerp(J[k].sh, .25).add(V(a.fxOff || [0, -.05, 0])); o.rotation.x = Math.PI / 2; ropeG.add(o); }
  }
  return s;
}
function camera(cam, cl, az, el, aspect, zoom = 1) {
  const b = cl.box, c = b.getCenter(new Vector3()), dir = new Vector3(Math.sin(az * D) * Math.cos(el * D), Math.sin(el * D), Math.cos(az * D) * Math.cos(el * D));
  const right = new Vector3(Math.cos(az * D), 0, -Math.sin(az * D)), up = new Vector3().crossVectors(dir, right);
  cam.fov = 26; cam.aspect = aspect; const t = Math.tan(cam.fov * D / 2); let dist = 0;
  for (let i = 0; i < 8; i++) { const p = new Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).sub(c); dist = Math.max(dist, Math.abs(p.dot(up)) / t + p.dot(dir), Math.abs(p.dot(right)) / (t * aspect) + p.dot(dir)); }
  cam.position.copy(c).addScaledVector(dir, dist * 1.03 / zoom); cam.lookAt(c); cam.near = .1; cam.far = 40; cam.updateProjectionMatrix();
}
function renderer(canvas, dpr, keep) {
  const r = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, preserveDrawingBuffer: !!keep, powerPreference: 'low-power'});
  r.setPixelRatio(dpr); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.setClearColor(0, 0); return r;
}

/* --- Vue animée --- */
let R, cv, V3cam, view = null, raf = 0;
function loop(ts) {
  raf = 0; if (!view) return;
  if (!view.el.isConnected) { view = null; return; }
  const v = view, dt = Math.min(.05, (ts - (v.last || ts)) / 1000); v.last = ts;
  const moving = v.play; if (moving) v.time += dt * v.speed;
  const w = v.el.clientWidth, h = v.el.clientHeight;
  if (w && h) {
    if (w !== v.w || h !== v.h) { v.w = w; v.h = h; R.setSize(w, h, false); }
    const cl = setup(v.id), s = pose(cl, v.time);
    v.az += (v.azT - v.az) * .16; v.elv += (v.elT - v.elv) * .16;
    camera(V3cam, cl, v.az, v.elv, w / h, v.zoom); R.render(scene, V3cam);
    const near = s.u > .5 ? (s.i + 1) % cl.keys.length : s.i; if (near !== v.near) { v.near = near; v.onKey?.(near % cl.a.keys.length); }
  }
  raf = requestAnimationFrame(loop);
}
const Figure = {
  ok: true,
  async mount(el, id, o = {}) {
    try {
      await init();
      if (!R) { cv = document.createElement('canvas'); cv.className = 'fig'; R = renderer(cv, Math.min(2, devicePixelRatio || 1)); V3cam = new THREE.PerspectiveCamera(); }
    } catch (e) { this.ok = false; el.classList.add('nofig'); return null; }
    if (!el.isConnected || !POSES[id]) return null;
    const a = POSES[id]; el.prepend(cv);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    view = {el, id, time: 0, speed: 1, play: o.play ?? !reduce, az: a.az ?? 35, azT: a.az ?? 35, elv: a.el ?? 10, elT: a.el ?? 10, zoom: o.zoom || 1, onKey: o.onKey};
    if (o.orbit !== false) this.orbit(el); else cv.style.pointerEvents = 'none';
    if (!raf) raf = requestAnimationFrame(loop); return view;
  },
  orbit(el) {
    cv.style.pointerEvents = ''; let x0, y0, on = false;
    cv.onpointerdown = (e) => { on = true; x0 = e.clientX; y0 = e.clientY; cv.setPointerCapture(e.pointerId); };
    cv.onpointermove = (e) => { if (!on || !view) return; view.azT -= (e.clientX - x0) * .55; view.elT = Math.max(-2, Math.min(70, view.elT + (e.clientY - y0) * .25)); x0 = e.clientX; y0 = e.clientY; };
    cv.onpointerup = cv.onpointercancel = () => { on = false; };
  },
  look(az, el = 8) { if (view) { let d = ((az - view.azT) % 360 + 540) % 360 - 180; view.azT += d; view.elT = el; } },
  toggle(p) { if (view) return view.play = p ?? !view.play; },
  speed(s) { if (view) view.speed = s; },
  seek(i) { if (view) { const cl = clip(view.id); view.time = cl.keys[i].t0 + .001; view.play = false; } },
  stop() { view = null; },
  get view() { return view; },
  /* --- Images fixes --- */
  stills: {}, q: Promise.resolve(),
  still(id, i = 0, w = 300, h = 300, az) {
    const k = [id, i, w, h, az].join();
    return this.stills[k] ||= (this.q = this.q.then(async () => {
      await init(); await new Promise((r) => setTimeout(r, 0));
      if (!this.sr) { this.sc = document.createElement('canvas'); this.sr = renderer(this.sc, 1, true); this.cam = new THREE.PerspectiveCamera(); }
      const cl = setup(id), a = cl.a; this.sr.setSize(w, h, false); pose(cl, cl.keys[Math.min(i, cl.keys.length - 1)].t0 + .0005);
      camera(this.cam, cl, az ?? a.az ?? 35, a.el ?? 10, w / h); this.sr.render(scene, this.cam);
      return this.sc.toDataURL('image/png');
    }).catch(() => null));
  },
  get rig() { return rig; }, dbg: {clip: (id) => clip(id), sample, setup, pose, REST, LEN, trunk, compile, dbs: () => dbs, props: () => propG},
  check() { return Object.keys(POSES).flatMap((id) => clip(id).errs); }
};
window.Figure = Figure;
window.POSEKIT = {
  ANK,
  flat: (x, z, yaw = 8, k = [Math.sin(yaw * D) * .7, .3, 1]) => ({p: [x, ANK, z], q: [0, yaw], k}),
  flatY: (x, y, z, yaw = 8, k = [Math.sin(yaw * D) * .7, .3, 1]) => ({p: [x, ANK + y, z], q: [0, yaw], k}),
  /* pied sur l'avant, talon levé : (x,z) = position de la base des orteils */
  toe(x, z, pitch, yaw = 0, y = 0, k) { const q = eul(pitch, yaw), v = V(BALL).negate().applyQuaternion(q); return {p: [x + v.x, y + v.y, z + v.z], q: [pitch, yaw], t: [Math.max(0, pitch - 60), yaw], k}; },
  /* pied sur le talon, pointe levée */
  heel(x, z, pitch, yaw = 0, y = 0, k = [0, .3, 1]) { const q = eul(-pitch, yaw), v = V(HEEL).negate().applyQuaternion(q); return {p: [x + v.x, y + v.y, z + v.z], q: [-pitch, yaw], k}; },
  w: (x, y, z, o) => ({m: 'w', p: [x, y, z], ...o}), s: (x, y, z, o) => ({m: 's', p: [x, y, z], ...o}), c: (x, y, z, o) => ({m: 'c', p: [x, y, z], ...o}), pv: (x, y, z, o) => ({m: 'p', p: [x, y, z], ...o}),
  /* pied libre, position relative à la hanche ; h = axes du monde, b = axes du bassin */
  fh: (x, y, z, o) => ({m: 'h', p: [x, y, z], ...o}), fb: (x, y, z, o) => ({m: 'b', p: [x, y, z], ...o})
};
})();
