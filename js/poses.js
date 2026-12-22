/* Poses clés de chaque exercice. Repère : Y vers le haut, le personnage regarde vers +Z, sa gauche est +X.
   key = {pose, hold (s), go (s vers la pose suivante), step:[titre, consigne]} */
(() => {
const {flat, flatY, toe, heel, w, s, c, pv, fh, fb, ANK} = POSEKIT;
const PALM = {f: [0, 0, 1], n: [0, -1, 0], g: 0}, G = {g: 1};
const HANG = s(.1, -.525, .04, {g: .25}), HANGDB = s(.15, -.51, .03, G);
const HIPS = pv(.24, .1, -.03, {e: [1, .1, -.7], f: [-.12, -.2, .97], n: [-1, 0, -.12], g: .15});
const FRONT = s(-.06, -.06, .53, {n: [0, -1, 0]});
const stand = {hip: [0, .968, 0], F: flat(.11, 0, 8), H: HANG};
const KN = (x, z) => ({p: [x, .08, z], q: [165, 0], k: [0, -1, .8]});
const rev = (a) => a.concat(a.slice(1, -1).reverse().map((k) => ({...k, step: undefined})));
const P = {};

/* ---------- Échauffement ---------- */
P.corde = {az: 30, hot: ['mollets', 'chevilles'], warm: ['epaules', 'avantbras'], fx: 'rope', keys: [
  {pose: {hip: [0, 1.0, 0], pel: [3], F: toe(.07, .06, 28, 4, .05), H: s(.2, -.4, .16, {f: [.8, -.4, .4], n: [0, -.4, 1], g: 1, e: [.1, -.5, -1]})}, go: .28, ease: 'in', step: ['En l’air', 'Petit saut de 2 à 3 cm, juste assez pour laisser passer la corde.']},
  {pose: {hip: [0, .945, 0], pel: [4], F: toe(.07, .06, 12, 4), H: s(.21, -.42, .14, {f: [.8, -.5, .3], n: [0, -.4, 1], g: 1, e: [.1, -.5, -1]})}, go: .28, ease: 'out', step: ['Contact', 'Sur l’avant du pied, genoux souples. Ce sont les poignets qui tournent, pas les bras.']}]};
const circ = [[.03, -.02, .54], [.1, .54, .03], [.51, .06, -.17], [.14, -.52, -.08]];
P.cercles = {az: 60, ease: 'lin', hot: ['epaules', 'coiffe'], warm: ['trapezes', 'pectoraux'], arrows: [{j: 'L.wr', a: 0, b: 1}], keys: circ.map((p, i) => ({pose: {...stand, H: s(...p, {n: [[-1, 0, 0], [-1, 0, .3], [0, 0, 1], [-1, 0, 0]][i]})}, go: .55, step: [['Devant', 'Bras tendus devant toi, épaules basses.'], ['En haut', 'Monte près des oreilles sans cambrer le dos.'], ['Derrière', 'Ouvre sur les côtés, un peu en arrière, sans forcer.'], ['En bas', 'Repasse le long du corps et enchaîne. 10 dans un sens, puis 10 dans l’autre.']][i]}))};
P.hanches = {az: 30, el: 14, ease: 'lin', hot: ['hanches', 'fessiers'], warm: ['obliques', 'lombaires'], arrows: [{j: 'hip', a: 0, b: 1, off: [0, 0, 0]}], keys: [[0, .09, -10], [.1, 0, 0], [0, -.09, 14], [-.1, 0, 0]].map(([x, z, p], i) => ({pose: {hip: [x, .945, z], pel: [p, 0, -x * 60], sp: [-p * .8, 0, x * 60], F: flat(.17, 0, 10), H: HIPS}, go: .5, step: [['Bassin devant', 'Mains sur les hanches, pousse le bassin vers l’avant.'], ['À gauche', 'Fais glisser le bassin sur le côté, les épaules bougent peu.'], ['Derrière', 'Recule les fesses.'], ['À droite', 'Termine le cercle. 10 dans chaque sens.']][i]}))};
const quad = {hip: [0, .5, -.22], Lf: KN(.09, -.66), Rf: KN(-.09, -.66), H: w(.17, .045, .27, {...PALM, e: [.7, .1, -.8]})};
P.chatvache = {az: 90, el: 10, hot: ['lombaires', 'abdos'], warm: ['trapezes', 'dos'], props: [['mat', {l: 1.7}]], arrows: [{j: 'chest', a: 1, b: 0, off: [0, .2, 0], both: 1}], keys: [
  {pose: {...quad, pel: [54], sp: [62, 0, 0], hd: [34, 0, 0]}, hold: .5, go: 1.5, step: ['Dos rond (chat)', 'Expire, pousse le sol, rentre le ventre et la tête : le dos monte vers le plafond.']},
  {pose: {...quad, pel: [103], sp: [-44, 0, 0], hd: [-34, 0, 0]}, hold: .5, go: 1.5, step: ['Dos creux (vache)', 'Inspire, laisse descendre le ventre, sors la poitrine et regarde devant.']}]};
const lungeB = toe(-.1, -.95, 62, 0, 0, [0, -1, .6]);
const wgF = flat(.33, .42, 12, [.8, .9, 1]);
P.wgs = {az: 62, el: 14, hot: ['hanches', 'fessiers', 'obliques'], warm: ['adducteurs', 'epaules', 'dos'], props: [['mat', {l: 2.1, w: 1, z: -.15}]], arrows: [{j: 'L.wr', a: 2, b: 3}], keys: [
  {pose: {hip: [0, .43, -.18], pel: [52], sp: [34, 0, 0], hd: [-30, 0, 0], Lf: wgF, Rf: lungeB, Lh: w(.14, .05, .34, {...PALM, e: [.4, .3, -1]}), Rh: w(-.24, .05, .32, {...PALM, e: [-.6, .2, -1]})}, hold: .3, go: 1, step: ['Grande fente', 'Grand pas devant, jambe arrière tendue, mains au sol à l’intérieur du pied.']},
  {pose: {hip: [0, .39, -.18], pel: [51, 0, 0], sp: [54, 0, 4], hd: [-26, 0, 0], Lf: wgF, Rf: lungeB, Lh: w(.03, .05, .5, {...PALM, e: [.5, .1, -1]}), Rh: w(-.24, .05, .36, {...PALM, e: [-.6, .2, -1]})}, hold: .8, go: .7, ease: 'in', step: ['Coude vers le sol', 'Descends le coude du côté du pied avant, le plus bas possible, sans forcer.']},
  {pose: {hip: [0, .42, -.18], pel: [52, 4, 0], sp: [30, 18, 0], hd: [-14, 14, 0], Lf: wgF, Rf: lungeB, Lh: s(.06, -.12, .5, {n: [-1, 0, 0], e: [.6, -.3, -1]}), Rh: w(-.2, .05, .36, {...PALM, e: [-.6, .2, -1]})}, go: .8, ease: 'out'},
  {pose: {hip: [0, .43, -.18], pel: [54, 8, 0], sp: [26, 58, 0], hd: [0, 40, 0], Lf: wgF, Rf: lungeB, Lh: s(.14, .53, .02, {n: [0, 0, 1], e: [0, 0, -1]}), Rh: w(-.14, .05, .36, {...PALM, e: [-.6, .2, -1]})}, hold: 1, go: 1.2, step: ['Bras vers le ciel', 'Ouvre la poitrine et suis ta main du regard. Souffle, puis reviens.']}]};
P.wgs.keys.push({...P.wgs.keys[2]});
const sqB = {hip: [0, .46, -.31], pel: [36], sp: [2, 0, 0], hd: [-20, 0, 0], F: flat(.17, 0, 14, [.25, 0, 1])};
const sqT = {hip: [0, .966, 0], F: flat(.17, 0, 14, [.2, 0, 1])};
P.squat = {az: 58, hot: ['quadriceps', 'fessiers'], warm: ['ischios', 'adducteurs', 'lombaires'], arrows: [{j: 'hip', a: 0, b: 1, off: [.32, 0, 0]}], keys: [
  {pose: {...sqT, H: HANG}, hold: .3, go: 2.4, step: ['Debout', 'Pieds largeur d’épaules, pointes un peu ouvertes, regard devant.']},
  {pose: {...sqB, H: FRONT}, hold: .4, go: 1.1, step: ['En bas', 'Recule les fesses comme pour t’asseoir. Talons au sol, genoux dans l’axe des pieds, dos plat.']}]};
const ARMG = w(.3, .04, .02, {...PALM, e: [1, 0, -.3]});
const brL = {hip: [0, .115, 0], pel: [-90], hd: [10, 0, 0], H: ARMG, Lf: flat(.12, .4, 4), Rf: flat(-.12, .4, -4)};
const brH = {hip: [0, .36, -.06], pel: [-122], sp: [4, 0, 0], hd: [38, 0, 0], H: ARMG, Lf: flat(.12, .4, 4), Rf: flat(-.12, .4, -4)};
P.pont = {az: 88, el: 9, hot: ['fessiers'], warm: ['ischios', 'lombaires'], props: [['mat', {l: 1.9, z: -.15}]], arrows: [{j: 'hip', a: 0, b: 1, off: [.28, 0, 0]}], keys: [
  {pose: brL, hold: .3, go: 1, step: ['Départ', 'Sur le dos, talons proches des fesses, bras le long du corps.']},
  {pose: brH, hold: 2, go: 1.4, step: ['En haut, 2 s', 'Pousse dans les talons, serre les fesses : épaules, hanches et genoux alignés.']}]};
const er = (x, z, e) => c(x, -.28, z, {e, f: [x * 3.5, 0, z * 3.5], n: [-z * 3.5, 0, x * 3.5], g: .7});
P.rotdebout = {az: 12, el: 12, hot: ['coiffe'], warm: ['epaules', 'trapezes'], arrows: [{j: 'L.wr', a: 0, b: 1}], keys: [
  {pose: {...stand, H: er(-.02, .28, [.5, -1, -.8])}, hold: .2, go: 1.2, step: ['Mains devant', 'Coudes pliés à 90° et collés aux côtes, avant-bras vers l’avant.']},
  {pose: {...stand, H: er(.24, .15, [-.7, -1, -.6])}, hold: .5, go: 1.2, step: ['Ouvre', 'Écarte les mains sans décoller les coudes, en serrant les omoplates.']}]};
const pogH = s(.12, -.36, .2, {g: .8, e: [.3, -.3, -1]});
P.pogo = {az: 60, hot: ['mollets', 'chevilles'], warm: ['tibias'], arrows: [{j: 'L.an', a: 1, b: 0, off: [.16, -.04, 0], both: 1}], keys: [
  {pose: {hip: [0, 1.09, 0], F: toe(.09, .06, 22, 4, .13), H: pogH}, go: .3, ease: 'in', step: ['Rebond', 'Monte grâce aux chevilles seulement, corps droit, pointes tirées vers toi avant le contact.']},
  {pose: {hip: [0, .953, 0], F: toe(.09, .06, 10, 4), H: pogH}, go: .3, ease: 'out', step: ['Contact court', 'Avant du pied, genoux presque tendus. Imagine que le sol brûle.']}]};
const run = (lean, knee, up, off) => [
  {pose: {hip: [0, .945 + up, 0], pel: [lean, -8, 0], sp: [2, 14, 0], hd: [-lean * .7, -4, 0], Lf: toe(.05, knee ? -.37 : -.42, 58), Rf: fh(.02, -.56 + knee, .24, {pf: 8}), Lh: s(-.06, -.13, .34, {g: .7, e: [.9, -1, -.4]}), Rh: s(-.07, -.38, -.07, {g: .7, e: [-.25, 0, -1]})}, go: off, ease: 'lin', step: ['Poussée', 'La jambe arrière pousse, le genou opposé monte. Bras pliés à 90°, main opposée devant.']},
  {pose: {hip: [0, .9 + up / 2, 0], pel: [lean, 0, 0], hd: [-lean * .7, 0, 0], Rf: flat(-.05, .1, 0), Lf: fh(0, -.42, -.36, {pf: 25}), Lh: s(.03, -.31, .2, {g: .7, e: [.4, -.4, -1]}), Rh: s(-.03, -.31, .2, {g: .7, e: [-.4, -.4, -1]})}, go: off, ease: 'lin', step: ['Appui sous le bassin', 'Le pied se pose sous toi, pas loin devant. Épaules relâchées.']}];
P.course = {az: 72, alt: 1, hot: ['quadriceps', 'mollets'], warm: ['ischios', 'fessiers', 'hanches'], keys: run(7, 0, 0, .2)};
P.sprint = {az: 72, alt: 1, hot: ['ischios', 'fessiers', 'quadriceps'], warm: ['mollets', 'hanches'], keys: run(15, .17, .02, .15)};
P.cote = {ground: (z) => z * .1584, az: 72, alt: 1, hot: ['fessiers', 'mollets', 'quadriceps'], warm: ['ischios'], props: [['slope', {a: 9}]], keys: run(17, .15, .01, .17).map((k, i) => ({...k, step: i ? ['Petits appuis', 'Foulées courtes et rapides, sur l’avant du pied.'] : ['Poussée', 'Pousse fort derrière toi, tout le corps légèrement penché dans la pente.'], pose: {...k.pose, ...(i ? {Rf: toe(-.05, .19, 6, 0, .03)} : {Lf: toe(.05, -.3, 58, 0, -.048)})}}))};
const walk = (H) => [
  {pose: {hip: [0, .925, 0], pel: [2, -5, 0], sp: [0, 6, 0], Lf: heel(.07, .29, 16), Rf: toe(-.07, -.24, 30), H}, go: .5, ease: 'lin', step: ['Pose le talon', 'Pas courts et réguliers, le regard loin devant.']},
  {pose: {hip: [.012, .955, 0], pel: [1], Lf: flat(.07, .03, 4), Rf: fh(0, -.76, -.06), H}, go: .5, ease: 'lin', step: ['Passe la jambe', 'Grandis-toi à chaque pas, sans te pencher d’un côté.']}];
P.marche = {az: 60, alt: 1, hot: ['mollets'], warm: ['quadriceps', 'fessiers'], keys: walk(HANG)};

/* ---------- Séance A ---------- */
const rear = {p: [-.1, .545, -.66], q: [172], k: [0, -1, .6]};
P.bulgare = {az: 62, db: 'LR', hot: ['quadriceps', 'fessiers'], warm: ['adducteurs', 'ischios'], props: [['chair', {x: -.08, z: -.78}]], arrows: [{j: 'hip', a: 0, b: 1, off: [.44, 0, .1]}], keys: [
  {pose: {hip: [0, .9, -.08], pel: [8], Lf: flat(.1, .14, 4), Rf: rear, H: HANGDB}, hold: .4, go: 3, step: ['Installation', 'Dessus du pied arrière sur la chaise, pied avant assez loin devant. Le poids est sur la jambe avant.']},
  {pose: {hip: [0, .5, -.16], pel: [20], hd: [-12, 0, 0], Lf: flat(.1, .14, 4), Rf: rear, H: HANGDB}, hold: .5, go: 1.2, step: ['Descente en 3 s', 'Descends à la verticale. Le genou avant suit l’axe du pied, le genou arrière frôle le sol.']}]};
P.sdt1 = {az: 78, db: 'R', hot: ['ischios', 'fessiers'], warm: ['lombaires', 'chevilles', 'dos'], arrows: [{j: 'R.wr', a: 0, b: 1, off: [0, -.12, .1]}], keys: [
  {pose: {hip: [.04, .955, 0], pel: [4], Lf: flat(.07, 0, 0), Rf: fb(0, -.84, -.12), Lh: HANG, Rh: s(-.05, -.49, .22, {g: 1, n: [0, 0, -1]})}, hold: .3, go: 2.4, step: ['Debout sur une jambe', 'Haltère dans la main opposée à la jambe d’appui, genou à peine fléchi.']},
  {pose: {hip: [.03, .9, -.15], pel: [80], hd: [-22, 0, 0], Lf: flat(.07, 0, 0), Rf: fb(0, -.875, 0, {pf: -5}), Lh: s(.12, -.5, .05), Rh: s(.04, -.54, .02, {g: 1, n: [0, 0, -1]})}, hold: .5, go: 1.4, step: ['Bascule', 'Recule la hanche : le buste descend et la jambe arrière monte ensemble. Dos plat, bassin horizontal.']}]};
P.stepdown = {ground: (z) => Math.abs(z) < .18 ? .2 : 0, az: 58, hot: ['quadriceps'], warm: ['fessiers', 'chevilles'], props: [['step', {w: .6, z: 0, d: .36}]], arrows: [{j: 'R.an', a: 0, b: 1, off: [-.1, 0, .1]}], keys: [
  {pose: {hip: [.02, 1.155, 0], Lf: flatY(.08, .2, 0, 4), Rf: fh(0, -.76, .31), H: FRONT}, hold: .3, go: 4, step: ['En haut de la marche', 'Tout le poids sur une jambe, l’autre pied dans le vide devant.']},
  {pose: {hip: [.02, .845, -.12], pel: [26], hd: [-14, 0, 0], Lf: flatY(.08, .2, 0, 4), Rf: heel(-.08, .27, 6), H: FRONT}, hold: .3, go: 1.2, step: ['Descente en 4 s', 'Freine jusqu’à ce que le talon frôle le sol, puis remonte sans pousser dessus. Le genou ne rentre pas.']}]};
P.pont1 = {az: 88, el: 9, hot: ['fessiers'], warm: ['ischios', 'abdos'], props: [['mat', {l: 1.9, z: -.1}]], arrows: [{j: 'hip', a: 0, b: 1, off: [.28, 0, 0]}], keys: [
  {pose: {...brL, Rf: fh(0, .3, .8)}, hold: .3, go: 1, step: ['Départ', 'Un pied au sol, l’autre jambe tendue en l’air.']},
  {pose: {...brH, Rf: fh(0, .26, .84)}, hold: 2, go: 1.4, step: ['En haut, 2 s', 'Pousse dans le talon, serre la fesse. Le bassin reste bien horizontal.']}]};
P.chaise = {az: 62, hot: ['quadriceps'], warm: ['fessiers', 'mollets'], props: [['wall', {z: -.3}]], keys: [
  {pose: {hip: [0, .535, -.13], F: flat(.12, .3, 5), H: s(.07, -.53, .06)}, hold: 2, go: 1.2, step: ['Tiens la position', 'Dos plaqué au mur, cuisses parallèles au sol, genoux au-dessus des chevilles. Respire normalement.']},
  {pose: {hip: [0, .53, -.13], sp: [1, 0, 0], F: flat(.12, .3, 5), H: s(.07, -.53, .065)}, hold: 1, go: 1.2}]};
P.mollet1 = {ground: (z) => Math.abs(z - .15) < .17 ? .2 : 0, az: 78, hot: ['mollets'], warm: ['chevilles'], props: [['step', {w: .6, z: .15, d: .34}], ['wall', {z: .53}]], arrows: [{j: 'L.an', a: 0, b: 1, off: [.12, 0, -.09]}], keys: [
  {pose: {hip: [.03, 1.1, -.06], Lf: toe(.06, .03, -22, 0, .2), Rf: fh(0, -.72, -.26), H: w(.2, 1.4, .44, {f: [0, 1, 0], n: [0, 0, 1], g: 0, e: [.3, -1, 0]})}, hold: .4, go: 1.2, step: ['Talon en bas', 'Avant du pied sur la marche, laisse descendre le talon sous le niveau de la marche.']},
  {pose: {hip: [.03, 1.215, .0], Lf: toe(.06, .03, 42, 0, .2), Rf: fh(0, -.72, -.26), H: w(.2, 1.46, .44, {f: [0, 1, 0], n: [0, 0, 1], g: 0, e: [.3, -1, 0]})}, hold: .6, go: 3, step: ['Sur la pointe', 'Monte le plus haut possible, puis redescends en 3 s. Le mur sert à l’équilibre.']}]};
P.tibias = {az: 72, hot: ['tibias'], warm: ['chevilles'], props: [['wall', {z: -.27}]], arrows: [{j: 'L.toe', a: 0, b: 1, off: [.1, .02, .1]}], keys: [
  {pose: {hip: [0, .915, -.1], F: flat(.1, .2, 4), H: HANG}, hold: .3, go: .8, step: ['Pieds à plat', 'Dos au mur, pieds avancés de 30 cm, jambes tendues.']},
  {pose: {hip: [0, .915, -.1], F: heel(.1, .17, 32, 4), H: HANG}, hold: .7, go: 1.1, step: ['Pointes levées', 'Tire les orteils vers toi, talons au sol. Ça doit chauffer devant le tibia.']}]};
const eqH = s(.36, -.38, .06);
P.equilibre = {az: 30, hot: ['chevilles', 'mollets'], warm: ['fessiers', 'quadriceps'], keys: [
  {pose: {hip: [.05, .945, 0], pel: [2, 0, 1], Lf: flat(.07, 0, 2), Rf: fh(0, -.46, .16), H: eqH}, hold: .6, go: 1.3, step: ['Tiens l’équilibre', 'Pied nu, genou légèrement fléchi. Fixe un point devant toi, les orteils agrippent le sol.']},
  {pose: {hip: [.065, .94, 0], pel: [3, 0, -3], sp: [0, 0, 4], Lf: flat(.07, 0, 2), Rf: fh(0, -.45, .18), Lh: s(.42, -.32, .06), Rh: s(-.32, -.42, .06)}, hold: .4, go: 1.4, step: ['Corrige', 'De petits ajustements de cheville sont normaux : c’est justement le travail.']}]};
const fore = (x) => w(x, .05, .245, {f: [0, 0, 1], n: [-1, -.15, 0], g: .8, e: [0, -1, -.75]});
const hipTop = w(0, 0, 0);
const sideTopArm = pv(-.225, .1, .02, {e: [-1, .1, -.5], f: [.15, -.8, .6], n: [1, 0, 0], g: .15});
P.copenhague = {az: 20, el: 9, hot: ['adducteurs', 'obliques'], warm: ['abdos', 'epaules'], props: [['mat', {ry: 90, l: 1.9, x: -.1}], ['chair', {x: -.86, z: 0, ry: 90}]], arrows: [{j: 'hip', a: 0, b: 1, off: [0, 0, .24]}], keys: [
  {pose: {hip: [0, .3, 0], pel: [0, 0, -62], sp: [0, 0, 0], Lh: fore(.54), Rh: sideTopArm, Lf: {p: [-.8, .07, .1]}, Rf: {p: [-.8, .52, 0]}}, hold: .4, go: 1.2, step: ['Départ', 'Avant-bras au sol, coude sous l’épaule, cheville du haut posée sur la chaise.']},
  {pose: {hip: [0, .5, 0], pel: [0, 0, -84], Lh: fore(.53), Rh: sideTopArm, Lf: {p: [-.8, .3, .1]}, Rf: {p: [-.84, .52, 0]}}, hold: 3, go: 1.2, step: ['Monte et tiens', 'Appuie la jambe du haut sur la chaise pour décoller le bassin. Corps droit de la tête aux pieds.']}]};
const tt = {p: [.07, .44, .43], m: 'h', k: [0, 1, -.4]};
P.deadbug = {az: 78, el: 14, alt: 1, hot: ['abdos'], warm: ['hanches', 'obliques'], props: [['mat', {l: 2.1}]], arrows: [{j: 'R.an', a: 0, b: 1, off: [0, 0, 0]}, {j: 'L.wr', a: 0, b: 1}], keys: [
  {pose: {hip: [0, .115, 0], pel: [-90], hd: [10, 0, 0], F: tt, H: s(0, .55, 0)}, hold: .4, go: 2, step: ['Table', 'Bras vers le plafond, hanches et genoux à 90°, bas du dos collé au sol.']},
  {pose: {hip: [0, .115, 0], pel: [-90], hd: [10, 0, 0], Lf: tt, Rf: fh(0, .06, .87, {k: [0, 1, 0]}), Lh: s(.04, .1, -.545), Rh: s(0, .55, 0)}, hold: .8, go: 1.6, step: ['Allonge', 'Bras et jambe opposés s’éloignent lentement en expirant. Le dos ne décolle jamais.']}]};

/* ---------- Séance B ---------- */
const PK = {...PALM, e: [.75, .5, -1]};
const plT = {str: 1, hip: [0, .44, 0], pel: [72], hd: [-10, 0, 0], F: toe(.08, -.85, 65), H: w(.3, .05, .44, PK)};
const plB = {str: 1, hip: [0, .215, .06], pel: [86], hd: [-12, 0, 0], F: toe(.08, -.85, 72), H: w(.3, .05, .44, PK)};
P.pompes = {az: 68, el: 13, hot: ['pectoraux', 'triceps'], warm: ['epaules', 'abdos'], props: [['mat', {l: 2, z: -.2}]], arrows: [{j: 'chest', a: 0, b: 1, off: [.42, 0, 0]}], keys: [
  {pose: plT, hold: .3, go: 1.8, step: ['Planche haute', 'Mains un peu plus larges que les épaules, corps en ligne droite, fesses et ventre serrés.']},
  {pose: plB, hold: .3, go: .9, step: ['Poitrine au sol', 'Coudes à 45° du corps, pas à 90°. Tout le corps descend en un seul bloc.']}]};
const edge = w(.25, .72, -.47, {f: [0, 1, .15], n: [0, 0, 1], g: .8, e: [.45, -1, .5]});
P.rowinv = {az: 66, el: 6, hot: ['dos', 'biceps'], warm: ['trapezes', 'epaules', 'abdos'], props: [['table', {z: -.06, d: .72, w: 1.3, h: .8}]], arrows: [{j: 'chest', a: 0, b: 1, off: [.34, 0, 0]}], keys: [
  {pose: {hip: [0, .2, .03], pel: [-84], hd: [6, 0, 0], F: heel(.08, .87, 20), H: edge}, hold: .3, go: 1, step: ['Bras tendus', 'Allongé sous une table solide, mains sur le bord, corps gainé, talons au sol.']},
  {pose: {hip: [0, .385, .05], pel: [-71], hd: [8, 0, 0], F: heel(.08, .87, 26), H: {...edge, f: [-.35, 1, .1]}}, hold: 1, go: 1.8, step: ['Poitrine vers la table', 'Tire les coudes vers les hanches, serre les omoplates 1 s, redescends lentement.']}]};
P.piquees = {az: 80, el: 8, hot: ['epaules', 'triceps'], warm: ['trapezes', 'pectoraux'], props: [['mat', {l: 1.9}]], arrows: [{j: 'top', a: 0, b: 1, off: [.12, 0, .05]}], keys: [
  {pose: {hip: [0, .89, 0], pel: [143], hd: [10, 0, 0], F: toe(.09, -.45, 52), H: w(.27, .05, .66, {...PALM, e: [.8, .3, -.6]})}, hold: .3, go: 2, step: ['V inversé', 'Fesses hautes, bras et dos alignés, regard vers tes pieds.']},
  {pose: {hip: [0, .81, .12], pel: [149], hd: [-6, 0, 0], F: toe(.09, -.45, 62), H: w(.27, .05, .66, {...PALM, e: [.8, .4, -.7]})}, hold: .3, go: 1, step: ['Tête vers le sol', 'Plie les coudes vers l’arrière, le sommet du crâne descend entre et devant les mains.']}]};
P.rowing1 = {az: 285, el: 10, db: 'R', hot: ['dos'], warm: ['biceps', 'trapezes', 'epaules'], props: [['chair', {x: .1, z: .5, ry: 180}]], arrows: [{j: 'R.wr', a: 0, b: 1, off: [-.14, 0, 0]}], keys: [
  {pose: {hip: [0, .82, -.12], pel: [72], hd: [-16, 0, 0], Lf: flat(.1, .12, 4), Rf: flat(-.14, -.28, -8), Lh: w(.13, .5, .42, {...PALM, e: [.5, .2, -1]}), Rh: s(-.08, -.53, .03, {g: 1, n: [1, 0, 0]})}, hold: .3, go: 1, step: ['Bras tendu', 'Une main sur la chaise, dos plat et presque horizontal, l’haltère pend sous l’épaule.']},
  {pose: {hip: [0, .82, -.12], pel: [72], hd: [-16, 0, 0], Lf: flat(.1, .12, 4), Rf: flat(-.14, -.28, -8), Lh: w(.13, .5, .42, {...PALM, e: [.5, .2, -1]}), Rh: s(-.1, -.2, -.22, {g: 1, n: [1, 0, 0], f: [0, -1, 0], e: [-.25, 1, -.3]})}, hold: .5, go: 3, step: ['Coude vers la hanche', 'Tire l’haltère vers la hanche, pas vers l’épaule. Redescends en 3 s, sans tourner le buste.']}]};
P.pushplus = {az: 74, el: 10, hot: ['coiffe', 'trapezes'], warm: ['pectoraux', 'abdos'], props: [['mat', {l: 2, z: -.2}]], arrows: [{j: 'chest', a: 0, b: 1, off: [0, .24, 0]}], keys: [
  {pose: {...plT, hip: [0, .395, 0], pel: [77], sp: [-8, 0, 0], H: w(.25, .05, .46, PK), sc: [-24, 0]}, hold: .4, go: 1, step: ['Omoplates serrées', 'Position haute de pompe, bras tendus. Laisse la poitrine s’enfoncer entre les épaules.']},
  {pose: {...plT, hip: [0, .5, -.01], pel: [66], sp: [18, 0, 0], H: w(.25, .05, .46, PK), sc: [32, 0], hd: [4, 0, 0]}, hold: 1, go: 1, step: ['Pousse le sol', 'Sans plier les coudes, éloigne-toi du sol au maximum : le haut du dos s’arrondit.']}]};
const sideLie = {hip: [0, .185, 0], pel: [0, 0, -80], hd: [0, 0, -6], Lf: fh(-.62, -.02, -.04, {k: [0, 0, 1]}), Rf: fh(-.62, -.02, -.02, {k: [0, 0, 1]}), Lh: w(.93, .06, .28, {f: [1, 0, .4], n: [0, 1, 0], g: .15, e: [0, 0, 1]})};
P.rotext = {az: 8, el: 18, db: 'R', fx: 'towel', fxSide: 'R', fxOff: [0, -.055, 0], hot: ['coiffe'], warm: ['epaules'], props: [['mat', {ry: 90, l: 2}]], arrows: [{j: 'R.wr', a: 0, b: 1, off: [0, 0, .07]}], keys: [
  {pose: {...sideLie, Rh: s(-.285, -.1, .255, {g: 1, f: [0, -.37, .93], n: [0, -.93, -.37], e: [-1, .45, -.9]})}, hold: .3, go: 1.8, step: ['Avant-bras en bas', 'Allongé sur le côté, serviette roulée entre le coude et les côtes, coude à 90°.']},
  {pose: {...sideLie, Rh: s(-.285, .2, .19, {g: 1, f: [0, .72, .69], n: [0, -.69, .72], e: [-1, -.7, -.66]})}, hold: .8, go: 2.2, step: ['Tourne vers le haut', 'Le coude ne bouge pas, seul l’avant-bras monte. Lent et léger : 1,5 L d’eau suffit.']}]};
const pr = {hip: [0, .17, 0], pel: [91], sp: [-14, 0, 0], hd: [-4, 0, 0], F: {p: [.1, .08, -.86], q: [160, 0], k: [0, -1, 0]}};
P.ytw = {az: 40, el: 38, hot: ['trapezes', 'coiffe'], warm: ['epaules', 'dos'], props: [['mat', {l: 2.2, w: 1}]], keys: [
  {pose: {...pr, sp: [-6, 0, 0], H: s(.3, -.08, .43, {n: [-.8, 0, .55]})}, hold: .2, go: .8, step: ['Au sol', 'Sur le ventre, front près du sol, bras en Y, pouces vers le ciel.']},
  {pose: {...pr, H: s(.3, .1, .44, {n: [-.8, 0, .55]})}, hold: 1, go: 1, step: ['Y', 'Décolle les bras en diagonale vers le haut, épaules loin des oreilles.']},
  {pose: {...pr, H: s(.54, .1, .02, {n: [0, 0, 1]})}, hold: 1, go: 1, step: ['T', 'Bras sur les côtés, serre les omoplates.']},
  {pose: {...pr, H: s(.3, .1, .15, {n: [-.6, 0, .8], f: [.3, .1, 1], e: [.2, .2, -1]})}, hold: 1, go: 1, step: ['W', 'Plie les coudes vers les côtes, mains hautes. Fais 8 répétitions de chaque lettre.']}]};
P.dev1 = {az: 24, db: 'L', hot: ['epaules'], warm: ['triceps', 'obliques', 'abdos'], arrows: [{j: 'L.wr', a: 0, b: 1, off: [.13, 0, 0]}], keys: [
  {pose: {...stand, Lh: s(.08, .03, .12, {g: 1, f: [0, 1, 0], n: [-1, 0, .3], e: [.3, -1, .1]}), Rh: HANG && s(-.12, -.52, .03)}, hold: .3, go: 1.1, step: ['À l’épaule', 'Coude sous le poignet, ventre et fesses serrés, l’autre bras relâché.']},
  {pose: {...stand, Lh: s(.0, .555, .0, {g: 1, f: [0, 1, 0], n: [-1, 0, .3], e: [.6, -.2, .4]}), Rh: s(-.12, -.52, .03)}, hold: .5, go: 1.8, step: ['Bras tendu', 'Pousse à la verticale, biceps près de l’oreille. Le buste ne penche pas.']}]};
P.planchelat = {az: 20, el: 9, hot: ['obliques'], warm: ['abdos', 'epaules', 'fessiers'], props: [['mat', {ry: 90, l: 1.9, x: -.2}]], arrows: [{j: 'hip', a: 0, b: 1, off: [0, 0, .22]}], keys: [
  {pose: {hip: [0, .175, 0], pel: [0, 0, -61], sp: [0, 0, 15], Lh: fore(.55), Rh: sideTopArm, Lf: {p: [-.8, .07, 0]}, Rf: {p: [-.81, .185, 0]}}, hold: .4, go: 1.2, step: ['Départ', 'Coude sous l’épaule, avant-bras au sol, pieds l’un sur l’autre.']},
  {pose: {hip: [0, .395, 0], pel: [0, 0, -73], Lh: fore(.55), Rh: sideTopArm, Lf: {p: [-.8, .095, 0]}, Rf: {p: [-.81, .21, 0]}}, hold: 3, go: 1.2, step: ['Hanches hautes', 'Une ligne droite de la tête aux pieds. Le bassin ne tombe pas et ne part pas en arrière.']}]};
P.fermier = {az: 35, alt: 1, db: 'L', hot: ['obliques', 'avantbras'], warm: ['trapezes', 'fessiers', 'abdos'], keys: walk(HANGDB)};

/* ---------- Séance C ---------- */
P.squatsaute = {az: 60, hot: ['quadriceps', 'fessiers', 'mollets'], warm: ['ischios'], arrows: [{j: 'hip', a: 0, b: 1, off: [.34, 0, 0]}], keys: [
  {pose: {hip: [0, .62, -.24], pel: [34], hd: [-18, 0, 0], F: flat(.15, 0, 10, [.2, 0, 1]), H: s(.1, -.42, -.32)}, hold: .15, go: .28, ease: 'out', step: ['Élan', 'Quart de squat, bras en arrière.']},
  {pose: {hip: [0, 1.24, 0], F: fh(.04, -.86, -.04, {pf: 38}), H: s(.02, .36, .4)}, hold: .06, go: .32, ease: 'in', step: ['Saute', 'Pousse le sol et lance les bras, corps complètement étiré.']},
  {pose: {hip: [0, .6, -.25], pel: [36], hd: [-20, 0, 0], F: flat(.15, 0, 10, [.2, 0, 1]), H: FRONT}, hold: 2, go: .8, step: ['Atterris en silence, 2 s', 'Avant du pied puis talon, hanches en arrière, genoux dans l’axe des pieds. Fige la position.']},
  {pose: {...sqT, F: flat(.15, 0, 10), H: HANG}, hold: .3, go: .5}]};
P.patineur = {az: 0, el: 8, alt: 1, hot: ['fessiers', 'quadriceps', 'chevilles'], warm: ['adducteurs', 'mollets'], arrows: [{j: 'hip', a: 0, b: 1, off: [0, .3, .2]}], keys: [
  {pose: {hip: [-.4, .7, -.12], pel: [36, 8, 0], sp: [4, 6, 0], hd: [-20, -10, 0], Rf: flat(-.45, 0, -4, [-.08, 0, 1]), Lf: {p: [-.46, .3, -.52], k: [.35, -.4, 1]}, Lh: s(-.2, -.2, .42, {e: [1, -.4, 0]}), Rh: s(-.2, -.4, -.26)}, hold: 1.8, go: .3, ease: 'out', step: ['Réception tenue 2 s', 'Sur une seule jambe, hanche en arrière. Le genou reste au-dessus du pied, il ne rentre jamais.']},
  {pose: {hip: [0, 1.0, -.02], pel: [14], hd: [-8, 0, 0], Rf: fh(-.3, -.76, -.08, {pf: 30}), Lf: fh(.26, -.66, .06), H: s(.3, -.34, .16)}, go: .3, ease: 'in', step: ['Bond latéral', 'Pousse fort sur le côté, comme un patineur, et prépare l’autre jambe.']}]};
const lgL = {hip: [0, .5, -.03], pel: [6], Lf: flat(.12, .36, 2), Rf: toe(-.12, -.42, 80, 0, 0, [0, -1, 1])};
P.fentesautee = {az: 66, alt: 1, hot: ['quadriceps', 'fessiers'], warm: ['mollets', 'ischios'], keys: [
  {pose: {...lgL, Lh: s(.06, -.36, -.2, {e: [0, 0, -1]}), Rh: s(.04, -.2, .32, {e: [-.4, -1, -.4]})}, hold: .5, go: .3, ease: 'out', step: ['Fente basse', 'Les deux genoux à 90°, buste droit.']},
  {pose: {hip: [0, 1.08, 0], pel: [3], Lf: fh(0, -.8, .06, {pf: 30}), Rf: fh(0, -.8, -.08, {pf: 30}), H: s(.06, -.32, .2, {e: [.3, -.5, -1]})}, go: .3, ease: 'in', step: ['Change en l’air', 'Saute et échange les jambes, puis amortis en souplesse.']}]};
const rack = s(.1, .02, .17, {g: 1, f: [0, 1, 0], n: [-1, 0, 0], e: [.3, -1, .2]});
P.thruster = {az: 52, db: 'LR', hot: ['quadriceps', 'epaules', 'fessiers'], warm: ['triceps', 'abdos'], arrows: [{j: 'L.wr', a: 1, b: 2, off: [.13, 0, 0]}], keys: [
  {pose: {...sqB, pel: [28], hd: [-14, 0, 0], H: rack}, hold: .2, go: .8, ease: 'in', step: ['Squat', 'Haltères aux épaules, coudes devant, descends cuisses parallèles.']},
  {pose: {...sqT, H: rack}, go: .45, ease: 'out', step: ['Remonte', 'Pousse fort dans les jambes et garde l’élan.']},
  {pose: {...sqT, H: s(.05, .55, 0, {g: 1, f: [0, 1, 0], n: [-1, 0, 0], e: [.7, -.2, .5]})}, hold: .4, go: 1, step: ['Pousse au-dessus', 'L’élan des jambes envoie les haltères au-dessus de la tête, bras tendus.']},
  {pose: {...sqT, H: rack}, go: 1}]};
P.fentemarche = {az: 62, alt: 1, db: 'LR', hot: ['quadriceps', 'fessiers'], warm: ['ischios', 'adducteurs'], keys: [
  {pose: {...lgL, H: HANGDB}, hold: .4, go: .9, step: ['Descends', 'Grand pas devant, genou arrière à 2 cm du sol, buste droit.']},
  {pose: {hip: [.02, .945, .0], pel: [3], Lf: flat(.08, .02, 2), Rf: fh(0, -.5, .2), H: HANGDB}, hold: .1, go: .9, step: ['Avance', 'Pousse dans le talon avant et enchaîne directement avec l’autre jambe.']}]};
const dbG = (x, z) => w(x, .155, z, {g: 1, f: [0, -1, 0], n: [-Math.sign(x), 0, 0], e: [Math.sign(x) * .3, .1, -1]});
const ren = {str: 1, hip: [0, .47, 0], pel: [68.5], hd: [-14, 0, 0], Lf: toe(.21, -.81, 62), Rf: toe(-.21, -.81, 62), Lh: dbG(.21, .43), Rh: dbG(-.21, .43)};
P.renegade = {az: 292, el: 14, alt: 1, db: 'LR', hot: ['dos', 'abdos'], warm: ['obliques', 'biceps', 'epaules'], props: [['mat', {l: 2.1, z: -.2, w: .9}]], arrows: [{j: 'R.wr', a: 0, b: 1, off: [-.14, 0, 0]}], keys: [
  {pose: ren, hold: .4, go: .9, step: ['Planche sur les haltères', 'Pieds écartés pour la stabilité, corps gainé, haltères sous les épaules.']},
  {pose: {...ren, hip: [.03, .47, 0], Rh: s(-.09, -.21, -.22, {g: 1, f: [0, -1, 0], n: [1, 0, 0], e: [-.25, 1, -.3]})}, hold: .5, go: 1, step: ['Tire un coude', 'Coude vers la hanche. Le bassin ne tourne pas : imagine un verre d’eau posé sur ton dos.']}]};
const up = s(0, .555, 0, {g: 1, f: [0, 1, 0], n: [0, 0, 1], e: [.6, 0, -.4]});
const kneelR = {p: [-.14, .07, -.52], q: [168], k: [0, -1, .6]};
P.getup = {az: 38, el: 13, db: 'L', hot: ['epaules', 'abdos', 'obliques'], warm: ['fessiers', 'coiffe', 'quadriceps'], props: [['mat', {l: 2.1, w: 1.1, z: .1}]], keys: [
  {pose: {hip: [0, .115, 0], pel: [-90], hd: [8, 6, 0], Lh: up, Rh: w(-.67, .05, -.24, {f: [-1, 0, .5], n: [0, -1, 0], g: 0, e: [-.4, 0, -1]}), Lf: flat(.17, .42, 6), Rf: {p: [-.36, .1, .8]}}, hold: .8, go: 1.3, step: ['1. Allongé', 'Haltère bras tendu au plafond, genou du même côté plié. L’autre bras et l’autre jambe au sol à 45°.']},
  {pose: {hip: [0, .115, 0], pel: [-46, -14, 6], sp: [14, -14, 0], hd: [0, 24, 0], Lh: up, Rh: w(-.44, .05, -.12, {f: [-.4, 0, 1], n: [0, -1, 0], g: 0, e: [-.1, -1, -.7]}), Lf: flat(.17, .42, 6), Rf: {p: [-.36, .1, .8]}}, hold: .8, go: 1.2, step: ['2. Sur le coude', 'Regarde l’haltère, pousse dans le pied et roule sur le coude opposé.']},
  {pose: {hip: [0, .115, 0], pel: [-22, -10, 8], sp: [8, -8, 0], hd: [-20, 24, 0], Lh: up, Rh: w(-.5, .05, -.26, {f: [-.8, 0, -.7], n: [0, -1, 0], g: 0, e: [-.4, 0, -1]}), Lf: flat(.17, .42, 6), Rf: {p: [-.36, .1, .8]}}, hold: .8, go: 1.2, step: ['3. Sur la main', 'Tends le bras au sol : tu es assis, poitrine ouverte.']},
  {pose: {hip: [-.03, .34, .02], pel: [-52, -8, 14], sp: [0, -6, 0], hd: [0, 30, 0], Lh: up, Rh: w(-.5, .05, -.26, {f: [-.8, 0, -.7], n: [0, -1, 0], g: 0, e: [-.4, 0, -1]}), Lf: flat(.17, .42, 6), Rf: heel(-.22, .72, 20, 0)}, hold: .8, go: 1.4, step: ['4. Hanches hautes', 'Décolle le bassin, corps en ligne, appui sur la main et le pied.']},
  {pose: {hip: [-.03, .45, -.03], pel: [-22, 0, 46], sp: [0, 0, 8], hd: [0, 30, 0], Lh: up, Rh: w(-.5, .05, -.26, {f: [-.8, 0, -.7], n: [0, -1, 0], g: 0, e: [-.4, 0, -1]}), Lf: flat(.18, .4, 8), Rf: {p: [-.26, .2, .02], q: [55, 0], k: [-.5, .3, 1]}}, go: .8, step: ['5. Passe la jambe', 'Glisse la jambe tendue sous ton bassin, sans lâcher l’haltère des yeux.']},
  {pose: {hip: [-.03, .52, -.05], pel: [-6, 0, 48], sp: [0, 0, 14], hd: [-4, 30, 4], Lh: up, Rh: w(-.52, .05, -.25, {f: [-.8, 0, -.6], n: [0, -1, 0], g: 0, e: [-.4, 0, -1]}), Lf: flat(.185, .38, 9), Rf: {p: [-.2, .17, -.3], q: [125, 0], k: [-.5, -.5, 1]}}, go: .7},
  {pose: {hip: [-.03, .575, -.06], pel: [6, 0, 52], sp: [0, 0, 22], hd: [-10, 30, 10], Lh: up, Rh: w(-.56, .05, -.24, {f: [-.9, 0, -.5], n: [0, -1, 0], g: 0, e: [-.4, 0, -1]}), Lf: flat(.19, .36, 10), Rf: kneelR}, hold: .8, go: 1.2, step: ['6. Genou au sol', 'Pose le genou derrière toi, le bras reste vertical.']},
  {pose: {hip: [0, .5, -.06], pel: [4], hd: [-16, 14, 0], Lh: up, Rh: s(-.12, -.52, .03), Lf: flat(.15, .36, 4), Rf: toe(-.14, -.44, 80, 0, 0, [0, -1, .6])}, hold: .7, go: 1.2, step: ['7. Buste droit', 'Lâche la main du sol et redresse-toi en fente, bras toujours vertical.']},
  {pose: {hip: [0, .966, .1], hd: [-14, 14, 0], Lh: up, Rh: s(-.12, -.52, .03), Lf: flat(.12, .12, 6), Rf: flat(-.12, .12, -6)}, hold: 1, go: 0, step: ['8. Debout', 'Pousse sur la jambe avant pour te lever. Puis refais le chemin inverse, étape par étape.']}]};
P.getup.keys[8].go = 1.2; for (const i of [7, 6, 5, 4, 3, 2, 1]) P.getup.keys.push({...P.getup.keys[i], hold: .3, step: undefined});
/* deux mains sur le même haltère : la gauche sur la poignée, la droite juste en dessous */
const two = (x, y, z, f, eL = [1, -.5, -.3], eR = [-1, -.5, -.3]) => { const l = Math.hypot(...f), a = [0, f[2] / l, -f[1] / l].map((v) => -v * .1); return {Lh: w(x + .035, y, z, {g: 1, f, n: [-1, 0, 0], e: eL}), Rh: w(x - .04 + a[0], y + a[1], z + a[2], {g: .8, f, n: [1, 0, 0], e: eR})}; };
P.bucheron = {az: 14, db: 'L', hot: ['obliques', 'abdos'], warm: ['fessiers', 'epaules'], arrows: [{j: 'L.wr', a: 0, b: 1, off: [0, 0, .1]}, {j: 'L.wr', a: 1, b: 2, off: [0, 0, .1]}], keys: [
  {pose: {hip: [-.04, .8, -.13], pel: [30, -22, 0], sp: [6, -14, 0], hd: [-8, 0, 0], F: flat(.2, 0, 14), ...two(-.2, .8, .37, [-.25, -1, .5], [1, -.3, .2], [-1, .2, -.6])}, hold: .3, go: .5, ease: 'in', step: ['À la hanche', 'Haltère tenu à deux mains près de la hanche, genoux fléchis, poids sur cette jambe.']},
  {pose: {hip: [0, .92, -.03], pel: [10, 0, 0], F: flat(.2, 0, 14), ...two(.02, 1.22, .48, [0, .2, 1])}, go: .5, ease: 'out', step: ['Traverse', 'Tourne d’abord les hanches, les bras suivent. Pivote sur le pied arrière.']},
  {pose: {hip: [.05, .955, 0], pel: [-2, 24, 0], sp: [-4, 26, 0], hd: [-8, 0, 0], Lf: flat(.2, 0, 14), Rf: toe(-.19, .1, 30, 24), ...two(.32, 1.62, .3, [.4, .9, .2])}, hold: .5, go: 1.6, step: ['Épaule opposée', 'Bras tendus en haut de l’autre côté, comme un tir au ralenti. Contrôle le retour.']}]};
P.bucheron.keys[2].go = .9; P.bucheron.keys.push({...P.bucheron.keys[1], go: .8, ease: 'io', step: undefined});
P.hollow = {az: 84, el: 9, hot: ['abdos'], warm: ['hanches', 'quadriceps'], props: [['mat', {l: 2.3}]], arrows: [{j: 'L.an', a: 0, b: 1, off: [.12, 0, 0]}], keys: [
  {pose: {hip: [0, .115, 0], pel: [-90], hd: [8, 0, 0], F: fh(0, -.01, .87, {k: [0, 1, 0], pf: 35}), H: s(.02, .02, -.55, {n: [0, 1, 0]})}, hold: .4, go: 1.2, step: ['Départ', 'Allongé, bras et jambes tendus. Plaque le bas du dos au sol.']},
  {pose: {hip: [0, .115, 0], pel: [-86], sp: [30, 0, 0], hd: [16, 0, 0], F: fh(0, .22, .84, {k: [0, 1, 0], pf: 40}), H: s(.02, .26, -.48, {n: [0, 1, 0]})}, hold: 3, go: 1.2, step: ['Tiens la « banane »', 'Décolle épaules et jambes. Si le dos se creuse, plie les genoux ou monte les jambes.']}]};

/* ---------- Mobilité ---------- */
P.chevillemur = {az: 72, hot: ['chevilles', 'mollets'], warm: ['tibias'], props: [['wall', {z: .56}]], arrows: [{j: 'L.kn', a: 0, b: 1, off: [.1, 0, 0]}], keys: [
  {pose: {hip: [0, .5, -.1], pel: [6], Lf: flat(.1, .2, 0), Rf: KN(-.1, -.5), H: w(.2, 1.06, .47, {f: [0, 1, 0], n: [0, 0, 1], g: 0, e: [.6, -1, 0]})}, hold: .3, go: 1.4, step: ['Pied à une main du mur', 'Un genou au sol, l’autre pied à plat, mains au mur pour l’équilibre.']},
  {pose: {hip: [0, .485, .06], pel: [6], Lf: flat(.1, .2, 0), Rf: KN(-.1, -.5), H: w(.2, 1.06, .47, {f: [0, 1, 0], n: [0, 0, 1], g: 0, e: [.8, -1, 0]})}, hold: .8, go: 1.2, step: ['Genou vers le mur', 'Avance le genou jusqu’à toucher le mur. Le talon ne décolle pas ; recule le pied quand c’est facile.']}]};
const deep = {F: flat(.23, 0, 28, [.8, 0, 1]), H: w(.045, .66, .27, {f: [0, 1, .2], n: [-1, 0, 0], g: 0, e: [1, -.6, -.1]})};
P.squatprofond = {az: 40, hot: ['hanches', 'adducteurs', 'chevilles'], warm: ['fessiers', 'lombaires'], keys: [
  {pose: {hip: [0, .3, -.19], pel: [22], sp: [6, 0, 0], hd: [-16, 0, 0], ...deep}, hold: 1.4, go: 1.4, step: ['Assis en bas', 'Talons au sol, coudes qui poussent les genoux vers l’extérieur. Tiens-toi à une porte si besoin.']},
  {pose: {hip: [.05, .31, -.18], pel: [18, 0, -3], sp: [-2, 0, 3], hd: [-12, 0, 0], ...deep}, hold: .8, go: 1.4, step: ['Balance doucement', 'Transfère le poids d’un pied à l’autre, grandis le dos et respire.']}]};
const bk = {f: [.4, 0, -1], n: [0, -1, 0], g: 0, e: [.3, 0, -1]};
P.h9090 = {az: 20, el: 30, alt: 1, hot: ['hanches', 'fessiers'], warm: ['adducteurs'], props: [['mat', {l: 1.8, w: 1.5, z: .1}]], keys: [
  {pose: {hip: [0, .145, 0], pel: [-16, 22, 0], hd: [8, 14, 0], Lh: w(.34, .05, -.33, bk), Rh: w(-.25, .05, -.27, {...bk, f: [-.4, 0, -1], e: [-.3, 0, -1]}), Lf: {p: [.36, .1, .46], k: [1, 0, -.35]}, Rf: {p: [-.42, .095, .44], k: [1, .1, .7]}}, hold: 1.4, go: 1.3, step: ['Genoux d’un côté', 'Assis, pieds écartés : laisse tomber les deux genoux du même côté, près du sol.']},
  {pose: {hip: [0, .145, 0], pel: [-16], hd: [8, 0, 0], H: w(.28, .05, -.32, bk), F: flat(.39, .46, 16, [.1, 1, .1])}, go: 1.3, step: ['Passe au milieu', 'Les talons restent en place, les genoux basculent comme des essuie-glaces.']}]};
P.flechisseur = {az: 74, hot: ['hanches', 'quadriceps'], warm: ['abdos'], props: [['mat', {l: 1.8, z: -.1}]], arrows: [{j: 'hip', a: 0, b: 1, off: [.26, 0, 0]}], keys: [
  {pose: {hip: [0, .5, -.06], pel: [2], Lf: flat(.1, .42, 2), Rf: KN(-.1, -.52), H: HIPS}, hold: .4, go: 1.6, step: ['Fente, genou au sol', 'Buste droit, mains sur les hanches.']},
  {pose: {hip: [0, .455, .07], pel: [-5], sp: [2, 0, 0], Lf: flat(.1, .42, 2), Rf: KN(-.1, -.52), H: HIPS}, hold: 2.6, go: 1.4, step: ['Avance le bassin', 'Serre la fesse du côté du genou au sol : l’étirement se sent devant la hanche. Ne cambre pas.']}]};
P.pigeon = {az: 52, el: 16, hot: ['fessiers'], warm: ['hanches'], props: [['mat', {l: 2.2, z: -.05, w: .9}]], keys: [
  {pose: {hip: [0, .17, 0], pel: [56], sp: [-24, 0, 0], hd: [-14, 0, 0], Lf: {p: [-.16, .09, .3], k: [1, -.1, .7]}, Rf: {p: [-.12, .07, -.86], q: [172], k: [0, -1, 0]}, H: w(.29, .05, .54, {...PALM, e: [1, .2, -.6]})}, hold: .8, go: 1.8, step: ['Installe-toi', 'Tibia avant posé en travers devant toi, jambe arrière tendue, bassin face au sol.']},
  {pose: {hip: [0, .165, 0], pel: [66], sp: [20, 0, 0], hd: [10, 0, 0], Lf: {p: [-.16, .09, .3], k: [1, -.1, .7]}, Rf: {p: [-.12, .07, -.86], q: [172], k: [0, -1, 0]}, H: w(.3, .05, .86, {...PALM, e: [1, .1, -.3]})}, hold: 3, go: 1.8, step: ['Penche-toi', 'Avance le buste et relâche. Tu dois le sentir dans la fesse, jamais dans le genou.']}]};
P.ischios = {az: 78, hot: ['ischios'], warm: ['mollets', 'lombaires'], props: [['chair', {x: .08, z: .84, ry: 180}]], arrows: [{j: 'chest', a: 0, b: 1, off: [.24, 0, .05]}], keys: [
  {pose: {hip: [0, .935, 0], pel: [6], Lf: {p: [.08, .535, .75]}, Rf: flat(-.1, -.02, -6), H: HIPS}, hold: .4, go: 1.6, step: ['Talon sur la chaise', 'Jambe tendue sans verrouiller le genou, pointe vers le plafond.']},
  {pose: {hip: [0, .935, -.03], pel: [46], hd: [-16, 0, 0], Lf: {p: [.08, .535, .75]}, Rf: flat(-.1, -.02, -6), H: HIPS}, hold: 3, go: 1.6, step: ['Avance la poitrine', 'Bascule depuis les hanches, dos plat. Arrête-toi dès que ça tire derrière la cuisse.']}]};
const ob = {hip: [0, .19, 0], pel: [0, 0, -80], Lf: fh(-.43, 0, .42, {k: [1, 0, .9]}), Rf: fh(-.43, 0, .42, {k: [1, 0, .9]}), Lh: w(.56, .06, .52, {f: [0, 0, 1], n: [0, 1, 0], g: 0, e: [1, .3, 0]})};
P.openbook = {az: -28, el: 34, hot: ['dos', 'pectoraux'], warm: ['obliques', 'epaules'], props: [['mat', {ry: 90, l: 2, w: 1.3}]], arrows: [{j: 'R.wr', a: 0, b: 1}, {j: 'R.wr', a: 1, b: 2}], keys: [
  {pose: {...ob, Rh: s(0, -.18, .52, {f: [0, 0, 1], n: [0, -1, 0], e: [0, 1, 0]})}, hold: .5, go: 1, step: ['Livre fermé', 'Sur le côté, genoux pliés à 90°, bras tendus devant, une main sur l’autre.']},
  {pose: {...ob, sp: [0, -34, -6], hd: [0, -26, 0], Rh: s(0, .55, .02, {n: [-1, 0, 0], e: [0, 0, -1]})}, go: 1, step: ['Ouvre', 'Le bras du dessus passe par le plafond, les yeux suivent la main.']},
  {pose: {...ob, sp: [0, -76, -16], hd: [0, -36, 0], Lh: w(.6, .06, .68, {f: [0, 0, 1], n: [0, 1, 0], g: 0, e: [1, .3, 0]}), Rh: s(.04, -.08, -.54, {f: [0, 0, -1], n: [0, 1, 0], e: [0, -1, 0]})}, hold: 1.4, go: 1.8, step: ['Livre ouvert', 'La main va vers le sol derrière toi en soufflant. Les genoux restent collés ensemble.']}]};
P.openbook.keys.push({...P.openbook.keys[1], step: undefined});
const arc = [[-52], [-5], [45], [90], [130], [165], [205]].map(([a]) => { const r = a * Math.PI / 180, y = Math.sin(r), z = Math.cos(r); return s(.39, y * .385, z * .385, {f: [.39, y * .385, z * .385], n: [0, -z, y], g: 1, e: [.4, -z, y]}); });
P.passage = {az: 60, fx: 'stick', ease: 'lin', hot: ['epaules', 'coiffe'], warm: ['pectoraux', 'dos'], arrows: [{j: 'L.wr', a: 0, b: 1}, {j: 'L.wr', a: 1, b: 2}, {j: 'L.wr', a: 2, b: 3}], keys: rev(arc.map((H, i) => ({pose: {...stand, sc: [0, [0, 0, 10, 22, 16, 4, -4][i]], H}, go: .45, hold: i === 6 || i === 0 ? .3 : 0, step: {0: ['Bâton devant', 'Prise très large, bras tendus.'], 3: ['Au-dessus', 'Passe au-dessus de la tête sans plier les coudes ni cambrer.'], 6: ['Derrière', 'Descends dans le dos, puis reviens. Si ça coince, élargis la prise.']}[i]})))};
const hang = w(.23, 2.2, 0, {f: [0, 1, 0], n: [0, 0, 1], g: 1, e: [1, 0, .4]});
P.suspension = {az: 25, hot: ['dos', 'avantbras'], warm: ['epaules', 'coiffe'], props: [['bar', {y: 2.295, z: .036}]], keys: [
  {pose: {hip: [0, 1.095, .02], sc: [0, 24], F: fh(0, -.87, -.05, {pf: 30}), H: hang}, hold: 1.4, go: 1.6, step: ['Suspendu', 'Bras tendus, laisse le poids du corps étirer le dos. Respire lentement.']},
  {pose: {hip: [0, 1.115, .0], sc: [0, 10], F: fh(0, -.87, .02, {pf: 30}), H: hang}, hold: 1, go: 1.6, step: ['Épaules actives', 'Pour finir, baisse légèrement les épaules loin des oreilles et tiens.']}]};

/* ---------- Tests ---------- */
P.planche = {az: 76, el: 8, hot: ['abdos'], warm: ['epaules', 'fessiers', 'quadriceps'], props: [['mat', {l: 2, z: -.2}]], keys: [
  {pose: {str: 1, hip: [0, .265, 0], pel: [83], hd: [-4, 0, 0], F: toe(.08, -.85, 68), H: w(.17, .05, .78, {f: [0, 0, 1], n: [-1, -.15, 0], g: .7, e: [.1, -1, -.6]})}, hold: 2, go: 1, step: ['Tiens', 'Coudes sous les épaules, corps droit. Arrête le chrono dès que le bassin tombe ou monte.']},
  {pose: {str: 1, hip: [0, .27, 0], pel: [82.5], hd: [-4, 0, 0], F: toe(.08, -.85, 68), H: w(.17, .05, .78, {f: [0, 0, 1], n: [-1, -.15, 0], g: .7, e: [.1, -1, -.6]})}, hold: 1, go: 1}]};
P.penche = {az: 80, hot: ['ischios', 'lombaires'], warm: ['mollets'], arrows: [{j: 'L.wr', a: 0, b: 1, off: [0, 0, .12]}], keys: [
  {pose: {...stand, F: flat(.08, 0, 2)}, hold: .4, go: 1.8, step: ['Debout', 'Pieds joints, jambes tendues.']},
  {pose: {hip: [0, .955, -.11], pel: [92], sp: [52, 0, 0], hd: [20, 0, 0], F: flat(.08, 0, 2), H: s(-.03, -.54, .02)}, hold: 1.6, go: 1.6, step: ['Mesure', 'Descends les mains sans plier les genoux et mesure la distance doigts-sol. 0 si tu touches.']}]};
/* Fin de séance : hors bibliothèque d'exercices */
P.victoire = {az: 18, el: 6, keys: [
  {pose: {hip: [0, .86, -.06], pel: [14], hd: [-8, 0, 0], F: flat(.15, 0, 12), H: s(.12, -.2, .26, {g: 1, e: [.5, -1, -.2]})}, hold: .05, go: .26, ease: 'out'},
  {pose: {hip: [0, 1.12, 0], pel: [-3], hd: [-10, 0, 0], F: fh(.07, -.84, -.06, {pf: 34}), H: s(.2, .46, .06, {g: 1, n: [-1, 0, .3], e: [1, 0, -.2]})}, hold: .06, go: .28, ease: 'in'},
  {pose: {hip: [0, .9, -.04], pel: [9], hd: [-12, 0, 0], F: flat(.15, 0, 12), H: s(.24, .4, .1, {g: 1, n: [-1, 0, .3], e: [1, 0, -.2]})}, go: .35},
  {pose: {hip: [0, .962, 0], hd: [-6, 0, 0], F: flat(.15, 0, 12), H: s(.24, .42, .06, {g: 1, n: [-1, 0, .3], e: [1, 0, -.2]})}, hold: 1.1, go: .45},
  {pose: {hip: [0, .955, 0], hd: [2, 0, 0], F: flat(.15, 0, 12), H: s(.12, -.16, .28, {g: 1, e: [.5, -1, -.2]})}, hold: .3, go: .4}]};
window.POSES = P;
})();
