// Procedural single-seater: lofted bodywork, aerofoils, suspension, wheels, halo, driver and cockpit.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { std, patch, mix, clamp, U } from './core.js';

const V = (x, y, z) => new T.Vector3(x, y, z);
const sp = (v, p) => Math.sign(v) * Math.abs(v) ** p;
/** Smooth loft through superellipse sections {z,x,y,w,h,e}; e<1 is boxier. */
function loft(S, { seg = 36, sub = 6, cap = true, cut } = {}) {
  const keys = ['z', 'x', 'y', 'w', 'h', 'e', 'b'], K = S.map(s => keys.map((k, i) => s[i] ?? (k === 'e' ? .8 : k === 'b' ? 0 : 0))), R = [];
  const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  for (let i = 0; i < K.length - 1; i++) for (let j = 0; j < sub + (i === K.length - 2 ? 1 : 0); j++) { const t = j / sub, A = K[Math.max(0, i - 1)], B = K[i], C = K[i + 1], D = K[Math.min(K.length - 1, i + 2)]; R.push(B.map((_, q) => q === 0 ? mix(B[0], C[0], t) : cr(A[q], B[q], C[q], D[q], t))); }
  const pos = [], idx = []; for (const [z, x, y, w, h, e, b] of R) for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, c = sp(Math.cos(a), e), s = sp(Math.sin(a), e); let Y = y + h * s, X = x + w * c * (1 + b * s); if (cut) Y = cut(X, Y, z); pos.push(X, Y, z); }
  const m = seg + 1; for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < seg; i++) { const q = j * m + i; idx.push(q, q + m, q + 1, q + 1, q + m, q + m + 1); }
  if (cap) for (const j of [0, R.length - 1]) { const c = pos.length / 3; pos.push(R[j][1], R[j][2], R[j][0]); for (let i = 0; i < seg; i++) j ? idx.push(c, j * m + i, j * m + i + 1) : idx.push(c, i + 1, i); }
  // Sections may be listed nose-first or tail-first; keep faces outward.
  if (S[0][0] < S.at(-1)[0]) for (let i = 0; i < idx.length; i += 3)[idx[i], idx[i + 1]] = [idx[i + 1], idx[i]];
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const n = g.attributes.normal; for (let j = 0; j < R.length; j++) { const a = j * m, b = a + seg, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); }
  return g;
}
/** Aerofoil spanning x; f(t in -1..1) -> [y, zLead, chord, angle, thickness]. */
function foil(x0, x1, f, n = 24) {
  const P = [[1, 0], [.82, .055], [.55, .11], [.28, .125], [.09, .085], [0, 0], [.05, -.030], [.25, -.028], [.6, .008], [1, -.004]], pos = [], idx = [], m = P.length;
  for (let i = 0; i <= n; i++) { const t = i / n, x = mix(x0, x1, t), [y, z, c, a, k = 1] = f(x), ca = Math.cos(a), sa = Math.sin(a); for (const [u, v] of P) { const d = -u * c, h = -v * c * k; pos.push(x, y + h * ca - d * sa, z + d * ca + h * sa); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + (j + 1) % m; idx.push(a, a + m, b, b, a + m, b + m); }
  for (const i of [0, n]) for (let j = 1; j < m - 1; j++) i ? idx.push(i * m, i * m + j + 1, i * m + j) : idx.push(0, j, j + 1);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function plate(shape, th, fn) { const g = new T.ExtrudeGeometry(shape, { depth: th, bevelEnabled: true, bevelThickness: .004, bevelSize: .004, bevelSegments: 1, curveSegments: 10 }); g.deleteAttribute('uv'); if (fn) fn(g); return g; }
const poly = pts => { const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p)); return s; };
/** (z,y) outline extruded along x. */
const side = (pts, x, th) => plate(poly(pts), th, g => { g.applyMatrix4(new T.Matrix4().set(0, 0, 1, x - th / 2, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1)); const i = g.index; if (!i) { const p = g.attributes.position.array; for (let q = 0; q < p.length; q += 9) for (let k = 0; k < 3; k++)[p[q + k], p[q + 3 + k]] = [p[q + 3 + k], p[q + k]]; g.computeVertexNormals(); } });
function arm(a, b, w, h) { const d = b.clone().sub(a), l = d.length(), g = new T.CylinderGeometry(1, 1, l, 10); g.scale(w / 2, 1, h / 2); const y = d.normalize(), zc = V(0, 1, 0).addScaledVector(y, -y.y).normalize(), x = y.clone().cross(zc).normalize(); g.applyMatrix4(new T.Matrix4().makeBasis(x, y, zc)); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); return g; }
const bx = (w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) => { const g = new T.BoxGeometry(w, h, d); g.rotateX(rx); g.rotateY(ry); g.rotateZ(rz); g.translate(x, y, z); return g; };
const ell = (rx, ry, rz, x, y, z, a = 28, b = 18) => { const g = new T.SphereGeometry(1, a, b); g.scale(rx, ry, rz); g.translate(x, y, z); return g; };
const tube = (pts, r, seg = 40, rad = 10, sx = 1, sy = 1) => { const g = new T.TubeGeometry(new T.CatmullRomCurve3(pts), seg, r, rad); return g; };
const clean = l => mergeGeometries(l.filter(Boolean).map(g => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal') q.deleteAttribute(k); return q; }));
const both = f => [f(1), f(-1)].flat();

const RF = .36, WF = .305, WR = .40, ZF = 1.80, ZR = -1.66, XF = .845, XR = .80;
let GEO;
function build() {
  const paint = [], carbon = [], dark = [], metal = [];
  // Nose + monocoque. The top is trimmed around the cockpit opening.
  const recess = (x,y,z,shell=false) => {
    // Sink the painted shell below the black lining inside the wheel well.
    const edge = shell ? .254 : .224;
    const depth = Math.max(0, Math.min(1, (edge - Math.abs(x)) / .062, (.31 - z) / .12, (z + .66) / .16));
    return y - Math.min(shell ? .227 : .185, Math.max(0, y - (shell ? .46 : .50))) * depth;
  };
  const rim = z => .655 + .02 * (z + .2), inCk = (x, z) => { const zc = -.22, a = (z - zc) / .56; return a * a < 1 ? .245 * Math.sqrt(1 - a * a) ** .6 : 0; };
  paint.push(loft([[2.96, 0, .235, .055, .035, .85], [2.90, 0, .245, .115, .062, .8], [2.6, 0, .305, .135, .078, .75], [2.15, 0, .385, .165, .105, .7], [1.65, 0, .435, .205, .145, .65], [1.15, 0, .455, .25, .185, .6], [.65, 0, .465, .305, .215, .58], [.2, 0, .465, .355, .235, .58], [-.3, 0, .465, .375, .24, .6], [-.75, 0, .46, .36, .24, .65], [-1.0, 0, .45, .30, .22, .7]], { seg: 48, sub: 7, cut: (x,y,z) => recess(x,y,z,true) }));
  dark.push(loft([[.37, 0, .685, .10, .014, .8], [.28, 0, .688, .19, .02, .75], [.0, 0, .690, .245, .024, .7], [-.4, 0, .692, .25, .024, .7], [-.72, 0, .692, .19, .02, .8]], { seg: 28, cut: recess }));
  // Cockpit surround / headrest
  paint.push(...both(s => loft([[.30, s * .235, .665, .05, .025, .9], [.05, s * .285, .690, .055, .05, .85], [-.35, s * .285, .725, .06, .075, .8], [-.72, s * .235, .755, .075, .10, .8], [-.95, s * .15, .75, .09, .12, .9]], { seg: 20 })));
  // Engine cover, airbox and fin
  paint.push(loft([[-.63, 0, .905, .105, .098, .85], [-.68, 0, .895, .125, .118, .82], [-.85, 0, .80, .155, .205, .85], [-1.15, 0, .665, .20, .285, .9, -.25], [-1.5, 0, .575, .19, .275, .95, -.35], [-1.9, 0, .485, .14, .205, 1, -.3], [-2.2, 0, .42, .085, .125, 1], [-2.36, 0, .40, .055, .07, 1]], { seg: 40, sub: 8 }));
  dark.push(ell(.088, .080, .02, 0, .905, -.628)); carbon.push(bx(.012, .16, .05, 0, .905, -.62));
  paint.push(side([[-.95, .94], [-1.4, .80], [-1.95, .60], [-2.22, .50], [-2.24, .74], [-2.08, .80], [-1.5, .90]], 0, .014));
  dark.push(ell(.028, .022, .075, 0, 1.035, -.72)); metal.push(...both(s => arm(V(s * .02, .98, -.72), V(s * .13, 1.035, -.72), .012, .02)), bx(.27, .028, .05, 0, 1.038, -.73));
  // Sidepods with undercut
  for (const s of [1, -1]) {
    paint.push(loft([[.33, s * .53, .565, .185, .085, .55], [.27, s * .555, .555, .215, .105, .55], [.0, s * .585, .520, .235, .135, .6, .10], [-.45, s * .555, .475, .245, .165, .65, .06], [-.95, s * .475, .41, .225, .155, .75], [-1.4, s * .37, .345, .175, .125, .85], [-1.85, s * .255, .30, .105, .09, .95], [-2.15, s * .19, .29, .06, .06, 1]], { seg: 36, sub: 7 }));
    dark.push(loft([[.337, s * .53, .565, .165, .066, .5], [.325, s * .53, .565, .168, .068, .5]], { seg: 28, sub: 1 }));
    carbon.push(loft([[.18, s * .50, .33, .12, .10, .7], [-.3, s * .47, .27, .14, .13, .7], [-1.0, s * .40, .22, .13, .10, .8]], { seg: 20, sub: 4 }));
    // Floor edge, fences, brake-duct vanes
    carbon.push(side([[.95, .055], [1.05, .30], [.90, .31], [.55, .10]], s * .42, .01), side([[.90, .055], [.98, .24], [.84, .25], [.50, .09]], s * .54, .01), side([[.84, .055], [.90, .20], [.76, .20], [.45, .085]], s * .66, .01));
    carbon.push(side([[.35, .09], [-.2, .165], [-.95, .155], [-1.08, .09]], s * .795, .008), side([[-1.05, .07], [-1.05, .20], [-2.28, .36], [-2.34, .12]], s * .46, .012), side([[-1.6, .08], [-2.32, .30], [-2.32, .12]], s * .24, .008));
    // Louvres
    for (let k = 0; k < 6; k++) dark.push(bx(.115, .006, .022, s * (.50 - k * .014), .635 - k * .013 - .0, -.42 - k * .085, .16, 0, s * -.22));
    // Mirrors
    paint.push(loft([[.375, s * .555, .80, .02, .012, .8], [.35, s * .555, .80, .068, .032, .7], [.30, s * .555, .80, .080, .038, .55], [.284, s * .555, .80, .080, .038, .5]], { seg: 24, sub: 4 })); carbon.push(arm(V(s * .33, .67, .30), V(s * .50, .785, .335), .035, .010), arm(V(s * .56, .64, .22), V(s * .56, .77, .33), .03, .008));
    // Front wing endplate: gentle outwash
    paint.push((() => { const g = side([[2.98, .055], [2.94, .16], [2.70, .285], [2.34, .335], [2.30, .20], [2.34, .055]], s * .955, .012), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + s * .055 * clamp((2.98 - p.getZ(i)) / .6, 0, 1) ** 2); return g; })());
    carbon.push(bx(.045, .010, .52, s * .985, .06, 2.60));
    // Rear wing endplate, pylon, beam-wing support
    paint.push(side([[-2.10, .90], [-2.14, .96], [-2.62, .965], [-2.66, .92], [-2.62, .62], [-2.48, .47], [-2.36, .42], [-2.22, .44], [-2.20, .62], [-2.10, .74]], s * .485, .014)); dark.push(bx(.010, .20, .022, s * .487, .74, -2.665));
    // Suspension: flattened carbon arms
    const wf = V(s * (XF - .10), .44, ZF), wl = V(s * (XF - .10), .24, ZF), wr = V(s * (XR - .14), .45, ZR), wq = V(s * (XR - .14), .23, ZR);
    carbon.push(arm(V(s * .17, .49, 2.12), wf, .055, .016), arm(V(s * .23, .50, 1.42), wf, .055, .016), arm(V(s * .15, .30, 2.10), wl, .06, .016), arm(V(s * .23, .29, 1.40), wl, .06, .016), arm(V(s * .20, .54, 1.62), wl.clone().add(V(0, .02, 0)), .045, .018), arm(V(s * .17, .43, 2.02), V(s * (XF - .11), .37, ZF + .14), .04, .014));
    carbon.push(arm(V(s * .20, .56, -1.25), wr, .055, .016), arm(V(s * .13, .50, -1.98), wr, .055, .016), arm(V(s * .20, .28, -1.20), wq, .06, .016), arm(V(s * .10, .27, -2.05), wq, .06, .016), arm(V(s * .18, .30, -1.45), wr.clone().add(V(0, -.02, 0)), .045, .018)); metal.push(arm(V(s * .08, .33, ZR), V(s * (XR - .12), .345, ZR), .06, .06));
    // Brake ducts and the winglets that arch over the front tyres
    for (const [x, z, w] of [[XF - WF / 2 - .03, ZF, .27], [XR - WR / 2 - .03, ZR, .27]]) { const g = new T.CylinderGeometry(w, w, .07, 28); g.rotateZ(Math.PI / 2); g.translate(s * x, RF, z); carbon.push(g); }
    carbon.push(side([[ZF + .30, .60], [ZF + .10, .745], [ZF - .22, .74], [ZF - .42, .62], [ZF - .22, .70], [ZF + .08, .705]], s * (XF - WF / 2 - .035), .012));
  }
  // Floor and diffuser
  const fl = [[.95, .30], [.93, .55], [.70, .74], [.25, .80], [-.95, .80], [-1.18, .60], [-1.45, .50], [-2.0, .47]], fs = poly([...fl.map(([z, x]) => [x, z]), ...fl.slice().reverse().map(([z, x]) => [-x, z])]); carbon.push(plate(fs, .022, g => { g.applyMatrix4(new T.Matrix4().set(1, 0, 0, 0, 0, 0, 1, .058, 0, 1, 0, 0, 0, 0, 0, 1)); const p = g.attributes.position.array; for (let q = 0; q < p.length; q += 9) for (let k = 0; k < 3; k++)[p[q + k], p[q + 3 + k]] = [p[q + 3 + k], p[q + k]]; g.computeVertexNormals(); }));
  carbon.push(bx(.94, .012, .72, 0, .165, -2.0, .30), bx(.60, .03, 3.3, 0, .045, -.6));
  // Front wing: four elements, dipping in the middle and washing out to the tips
  const dip = x => { const a = Math.abs(x); return .035 * sst(.12, .4, a) * (1 - .3 * sst(.6, .95, a)); }, sw = x => Math.abs(x) * .20;
  for (let k = 0; k < 4; k++) { const f = x => [.095 + k * .046 - dip(x) * (1 - k * .15) + (k ? .02 * k * sst(.5, .95, Math.abs(x)) * .35 : 0), 2.96 - k * .135 - sw(x) * (1 - k * .10), mix(.21, .15, k / 3), .10 + k * .16 - (Math.abs(x) > .7 ? (Math.abs(x) - .7) * k * .25 : 0), 1]; if (k === 0) (k < 2 ? carbon : paint).push(foil(-.955, .955, f, 40)); else for (const s of [1, -1]) (k === 1 ? carbon : paint).push(foil(s > 0 ? .13 : -.955, s > 0 ? .955 : -.13, f, 24)); }
  paint.push(...both(s => side([[2.90, .10], [2.86, .22], [2.45, .27], [2.42, .16], [2.62, .11]], s * .115, .014)));
  // Rear wing and beam wing
  const rw = x => 1 - .10 * sst(.25, .48, Math.abs(x)); paint.push(foil(-.485, .485, x => [.82 * rw(x) + .055, -2.16, .30, .16, 1.1], 30), foil(-.48, .48, x => [.905, -2.42, .20, .98, .8], 24)); carbon.push(foil(-.48, .48, x => [.42 + .03 * Math.cos(x * 3), -2.22, .17, .28, 1], 16), foil(-.48, .48, x => [.49 + .03 * Math.cos(x * 3), -2.32, .15, .55, 1], 16), side([[-2.0, .45], [-2.18, .84], [-2.30, .84], [-2.24, .44]], .0, .022)); metal.push(bx(.05, .05, .16, 0, .935, -2.36));
  // Exhaust, crash structure
  const ex = new T.CylinderGeometry(.052, .048, .26, 20, 1, true); ex.rotateX(Math.PI / 2); ex.translate(0, .43, -2.42); metal.push(ex); dark.push(loft([[-2.2, 0, .32, .09, .07, .6], [-2.62, 0, .32, .055, .05, .6]], { seg: 20, sub: 2 }), ell(.045, .045, .01, 0, .43, -2.53));
  // Halo
  const hp = []; for (let i = 0; i <= 22; i++) { const a = i / 22 * Math.PI; hp.push(V(Math.cos(a) * .325 * (1 - .12 * Math.sin(a) ** 6), 0.962 + .035 * Math.sin(a), -.38 + Math.sin(a) * .74)); } const hoop = [V(.31, .72, -.80), V(.33, .86, -.62), ...hp, V(-.33, .86, -.62), V(-.31, .72, -.80)], halo = clean([tube(hoop, .026, 90, 12)]), pillar = clean([arm(V(0, .990, .355), V(0, .665, .62), .036, .075)]);
  const helmet = clean([ell(.128, .142, .155, 0, .835, -.40, 32, 24)]), visor = clean([(() => { const g = new T.SphereGeometry(1, 32, 12, Math.PI * .5 - 1.25, 2.5, 1.18, .60); g.scale(.1325, .147, .1605); g.translate(0, .835, -.40); return g; })()]);
  // Wheel: lathe tyre, dished cover, nut
  const tyre = w => { const h = w / 2, pr = [[.235, -h + .02], [.262, -h + .004], [.30, -h - .006], [.332, -h + .004], [.350, -h + .022], [.3585, -h + .05], [.36, -h + .09], [.36, 0], [.36, h - .09], [.3585, h - .05], [.350, h - .022], [.332, h - .004], [.30, h + .006], [.262, h - .004], [.235, h - .02]], g = new T.LatheGeometry(pr.map(p => new T.Vector2(...p)), 56); g.rotateZ(-Math.PI / 2); return g; };
  const cover = w => { const h = w / 2, g = new T.LatheGeometry([[.0, h - .052], [.03, h - .05], [.035, h - .062], [.10, h - .058], [.19, h - .03], [.225, h - .012], [.237, h - .010], [.240, h - .03]].reverse().map(p => new T.Vector2(...p)), 48); g.rotateZ(-Math.PI / 2); return g; };
  const mg = [1, -1].map(s => { const g = new T.PlaneGeometry(.132, .058, 1, 1); g.rotateY(Math.PI); g.rotateY(-s * .10); g.translate(s * .553, .802, .280); const u = g.attributes.uv; for (let i = 0; i < 4; i++) { const v = 1 - u.getX(i); u.setX(i, s > 0 ? v * .5 : .5 + v * .5); } return g; });
  return GEO = { mirror: mergeGeometries(mg), paint: clean(paint), carbon: clean(carbon), dark: clean(dark), metal: clean(metal), halo, pillar, helmet, visor, tyreF: tyre(WF), tyreR: tyre(WR), covF: cover(WF), covR: cover(WR), nut: (() => { const g = new T.CylinderGeometry(.022, .03, .05, 6); g.rotateZ(Math.PI / 2); return g; })() };
}
const sst = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

// Side-view livery artwork. z -2.8..3.0 maps to x 0..2048, y 0..1.1 maps to 512..0
// Order matches ROSTER in game.js. Team-inspired colours on our own layout: [main, lower, accent, name, number, lettering, cover band, nose, helmet]
const LIV = [
  ['#ff7600', '#0e0f12', '#f4f4f2', 'NORRIS', '1', '#0e0f12', '#0e0f12', '#ff7600', 0xd6ee1c],
  ['#0a4a3c', '#06201b', '#c6e60c', 'ALONSO', '14', '#f4f4f2', '#0a4a3c', '#0a4a3c', 0x1766c8],
  ['#b8bfc4', '#0b0d0f', '#00b5a2', 'ANTONELLI', '12', '#0b0d0f', '#0b0d0f', '#b8bfc4', 0x12a7bd],
  ['#ff7600', '#0e0f12', '#f4f4f2', 'PIASTRI', '81', '#0e0f12', '#0e0f12', '#ff7600', 0x14336f],
  ['#b8bfc4', '#0b0d0f', '#00b5a2', 'RUSSELL', '63', '#0b0d0f', '#0b0d0f', '#b8bfc4', 0x2b83dc],
  ['#c4070f', '#14090a', '#f4f4f2', 'LECLERC', '16', '#f4f4f2', '#ecebe6', '#c4070f', 0xf2f2f0],
  ['#c4070f', '#14090a', '#f4f4f2', 'HAMILTON', '44', '#f4f4f2', '#ecebe6', '#c4070f', 0xf3d21a],
  ['#0c1c46', '#070d20', '#d3121c', 'VERSTAPPEN', '3', '#f4f4f2', '#0c1c46', '#f2b800', 0xc9151b]
];
const shade = (h, k) => '#' + [1, 3, 5].map(i => clamp(Math.round(parseInt(h.slice(i, i + 2), 16) * k), 0, 255).toString(16).padStart(2, '0')).join('');
function livery(i, flip) {
  const [a, b, c, nm, no, ink, band, nose] = LIV[i], cv = document.createElement('canvas'); cv.width = 2048; cv.height = 512; const x = cv.getContext('2d'), X = z => (z + 2.8) / 5.8 * 2048, Y = y => 512 - y / 1.1 * 512; x.fillStyle = a; x.fillRect(0, 0, 2048, 512);
  const P = (col, pts) => { x.fillStyle = col; x.beginPath(); pts.forEach((p, k) => k ? x.lineTo(X(p[0]), Y(p[1])) : x.moveTo(X(p[0]), Y(p[1]))); x.fill(); };
  P(b, [[-2.8, 0], [-2.8, .42], [-1.7, .40], [-.5, .36], [.35, .40], [1.2, .37], [3, .20], [3, 0]]); P(c, [[-2.8, .42], [-1.7, .40], [-.5, .36], [.35, .40], [1.2, .37], [3, .20], [3, .225], [1.2, .395], [.35, .425], [-.5, .385], [-1.7, .425], [-2.8, .45]]);
  P(c, [[-1.55, 1.1], [-2.0, .62], [-1.95, .62], [-1.49, 1.1]]); P(band, [[-2.02, .42], [-2.02, 1.1], [-1.02, 1.1], [-1.18, .60], [-1.30, .41]]); P(c, [[-1.02, 1.1], [-1.18, .60], [-1.30, .41], [-1.26, .41], [-1.14, .60], [-.98, 1.1]]); P(nose, [[2.62, .1], [2.70, .5], [3, .5], [3, .1]]); P(shade(a, .72), [[.75, .36], [1.05, .70], [1.18, .70], [.88, .36]]); 
  const tx = (s, z, y, px, col, w) => { x.save(); x.translate(X(z), Y(y)); if (flip) x.scale(-1, 1); x.fillStyle = col; x.font = `italic 900 ${px}px "Arial Black",Arial,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 0, 0, w); x.restore(); };
const bi = parseInt(band.slice(1, 3), 16) > 150 ? '#c4070f' : '#f4f4f2'; tx(nm, -.36, .515, 86, ink, 285); tx(no, -1.50, .66, 112, bi, 210); tx(nm, -2.40, .84, 44, ink, 150); tx('CIRRUS', 1.45, .47, 34, ink, 130); tx(no, 2.2, .40, 56, ink); tx('ORBITAL', .55, .60, 30, ink, 130);
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
function tyreTexture() { // polar sidewall print, sampled by angle and radius
  const c = document.createElement('canvas'); c.width = 1024; c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 64); x.fillStyle = '#f0c500'; for (let k = 0; k < 2; k++) { x.fillRect(k * 512 + 20, 8, 200, 5); x.fillRect(k * 512 + 20, 50, 200, 5); x.font = 'italic 900 40px "Arial Black",Arial'; x.textBaseline = 'middle'; x.textAlign = 'center'; x.fillText('PULSE', k * 512 + 120, 32, 170); x.font = '700 24px Arial'; x.fillText('MEDIUM', k * 512 + 370, 32, 150); }
  const t = new T.CanvasTexture(c); t.wrapS = T.RepeatWrapping; t.anisotropy = 8; return t;
}
let SH;
/** Opaque car pixels write alpha 0, which tells the motion-blur pass to leave them sharp. */
const MASK = ['#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.a=uMask;'];
const UM = ['#include <common>', '#include <common>\nuniform float uMask;'];
function shared() {
  const ex = { uMask: { value: 0 } }, OBJ = [['#include <common>', '#include <common>\nvarying vec3 vO,vON;'], ['#include <begin_vertex>', '#include <begin_vertex>\nvO=position;vON=normal;']];
  const f0 = extra => ['#include <common>', '#include <common>\nuniform float uMask;varying vec3 vO,vON;' + extra];
  const carbon = patch(new T.MeshPhysicalMaterial({ color: 0x111214, roughness: .42, metalness: .1, clearcoat: .35, clearcoatRoughness: .18 }), { key: 'carbon', v: OBJ, f: [f0(''), ['#include <roughnessmap_fragment>', `float roughnessFactor=roughness;{vec3 an=abs(vON);vec2 p=(an.y>an.x&&an.y>an.z?vO.xz:an.x>an.z?vO.zy:vO.xy)*110.;float fw=fwidth(p.x)+fwidth(p.y);vec2 i=floor(p),q=fract(p);float o=mod(i.x+floor(i.y*.5)+mod(i.y,2.)*0.+i.y,4.)<2.?1.:0.;float w=mix(sin(q.x*3.14),sin(q.y*3.14),o);float k=smoothstep(1.1,.35,fw);diffuseColor.rgb*=1.+k*(o*.9-.35+w*.35);roughnessFactor+=k*(o-.5)*.16;}`], MASK] }, ex);
  const tt = tyreTexture();
  const rubber = std({ color: 0x141416, roughness: .82 }, { key: 'tyre', v: OBJ, f: [f0('uniform sampler2D tT;'), ['#include <map_fragment>', `float tr=length(vO.yz),ta=atan(vO.y,vO.z)*.15915494*sign(vO.x);float isT=smoothstep(.350,.357,tr);vec3 tb=mix(vec3(.0135),vec3(.030,.029,.028),isT);tb*=1.+isT*.25*sin(vO.x*260.)*smoothstep(.02,.004,fwidth(vO.x));
float sv=(tr-.262)/.066;if(sv>0.&&sv<1.){float ts=(fract(ta)*1.);vec3 pr=textureGrad(tT,vec2(ts,sv),vec2(fwidth(vO.y)+fwidth(vO.z),0.)*.5,vec2(0.,fwidth(sv))).rgb;tb+=pr*.62;}diffuseColor.rgb=tb;`], MASK] }, { ...ex, tT: { value: tt } });
  const s = (o, k = 'cs') => patch(new T.MeshPhysicalMaterial(o), { key: k, f: [UM, MASK] }, ex);
  return SH = { ex, carbon, rubber, dark: s({ color: 0x050506, roughness: .75 }), metal: s({ color: 0x8d9196, metalness: .95, roughness: .28 }), cover: s({ color: 0x1b1d20, metalness: .6, roughness: .34, clearcoat: .5 }), mirror: Object.assign(new T.MeshBasicMaterial({ color: 0x8fa0aa, toneMapped: false }), { fog: false }), halo: s({ color: 0x0e0f11, roughness: .34, metalness: .25, clearcoat: .8, clearcoatRoughness: .1 }), visor: s({ color: 0x0a0d14, metalness: .9, roughness: .08, clearcoat: 1 }), OBJ, f0 };
}

export const mirrorMat = () => SH.mirror;
export class Car {
  constructor(i) {
    const G = GEO || build(), S = SH || shared(), g = this.group = new T.Group(); this.i = i; this.spin = 0; this.roll = 0; this.pitch = 0;
    const body = this.body = new T.Group(); g.add(body); const add = (geo, m, p = body) => { const e = new T.Mesh(geo, m); e.castShadow = e.receiveShadow = true; p.add(e); return e; };
    const paint = patch(new T.MeshPhysicalMaterial({ roughness: .5, metalness: .10, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: .8 }), { key: 'paint', v: S.OBJ, f: [S.f0('uniform sampler2D tL,tR;'), ['#include <map_fragment>', `vec2 lu=vec2((vO.z+2.8)/5.8,vO.y/1.1);if(abs(vON.x)<.4&&vO.z<-2.05&&vO.y>.7)lu.y=.99;bool lf=(abs(vO.z-.1)>2.12&&abs(vO.x)>.3)?vON.x>0.:vO.x>0.;vec4 lc=lf?texture2D(tL,lu):texture2D(tR,lu);float seam=1.;diffuseColor.rgb=lc.rgb;`],
    ['#include <roughnessmap_fragment>', 'float roughnessFactor=roughness;vec3 fl=fract(vO*640.);'], MASK] }, { ...S.ex, tL: { value: livery(i, true) }, tR: { value: livery(i, false) } });
    add(G.paint, paint); add(G.carbon, S.carbon); add(G.dark, S.dark); add(G.metal, S.metal); this.halo = add(G.halo, S.halo); this.pillar = add(G.pillar, S.halo); add(G.mirror, S.mirror);
    const hc = LIV[i][8]; this.head = new T.Group(); body.add(this.head); add(G.helmet, patch(new T.MeshPhysicalMaterial({ color: hc, roughness: .3, clearcoat: 1 }), { key: 'cs', f: [UM, MASK] }, S.ex), this.head); add(G.visor, S.visor, this.head);
    // Team name on the back of the rear flap
    const nc = document.createElement('canvas'); nc.width = 512; nc.height = 80; const nx = nc.getContext('2d'); nx.fillStyle = LIV[i][0]; nx.fillRect(0, 0, 512, 80); nx.fillStyle = LIV[i][5]; nx.font = 'italic 900 66px "Arial Black",Arial,sans-serif'; nx.textAlign = 'center'; nx.textBaseline = 'middle'; nx.fillText(LIV[i][3], 256, 43, 400); const nt = new T.CanvasTexture(nc); nt.colorSpace = T.SRGBColorSpace; nt.anisotropy = 8;
    const nm = new T.PlaneGeometry(.92, .150); nm.rotateY(Math.PI); nm.rotateX(-(Math.PI / 2 - .98)); nm.translate(0, .971, -2.502); add(nm, patch(new T.MeshPhysicalMaterial({ map: nt, roughness: .45, clearcoat: 1, clearcoatRoughness: .06 }), { key: 'cs', f: [UM, MASK] }, S.ex));
    this.lamp = patch(new T.MeshStandardMaterial({ color: 0x200000, emissive: 0xff0a05, emissiveIntensity: .4 }), { key: 'lamp', f: [UM, MASK] }, S.ex); add(new T.BoxGeometry(.05, .09, .015).translate(0, .32, -2.628), this.lamp);
    this.wheels = []; for (const [x, z, f] of [[XF, ZF, 1], [-XF, ZF, 1], [XR, ZR, 0], [-XR, ZR, 0]]) { const st = new T.Group(); st.position.set(x, RF, z); const w = new T.Group(); st.add(w); g.add(st); const t = add(f ? G.tyreF : G.tyreR, S.rubber, w), c = add(f ? G.covF : G.covR, S.cover, w); c.material = c.material; if (x < 0) c.rotation.y = Math.PI; const n = add(G.nut, S.metal, w); n.position.x = Math.sign(x) * ((f ? WF : WR) / 2 - .045); this.wheels.push({ st, w, f }); }
    // Soft contact shadow under the floor
    this.blob = new T.Mesh(new T.PlaneGeometry(2.9, 6.6).rotateX(-Math.PI / 2), Car.blobMat ||= new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, blending: T.CustomBlending, blendSrc: T.ZeroFactor, blendDst: T.SrcColorFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 p;float b(vec2 q,vec2 h,float r){vec2 d=abs(q)-h;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
void main(){vec2 q=p.xz;float a=.72*smoothstep(.30,-.35,b(q-vec2(0.,-.4),vec2(.55,1.6),.1));for(int i=0;i<4;i++){float s=i<2?1.:-1.;vec2 c=vec2((i==0||i==2)?.82:-.82,s>0.?${ZF.toFixed(2)}:${ZR.toFixed(2)});a=max(a,.86*smoothstep(.24,-.10,b(q-c,vec2(.13,.10),.05)));}a=max(a,.5*smoothstep(.3,-.2,b(q-vec2(0.,2.62),vec2(.85,.12),.05)));gl_FragColor=vec4(vec3(1.-a),1.);}` })); this.blob.position.y = .045; this.blob.renderOrder = 3; g.add(this.blob);
  }
  cockpit() { // steering wheel, gloves and dash, only built for the player
    if (this.wheel) return; const S = SH, w = this.wheel = new T.Group(); w.position.set(0, .672, .153); w.rotation.x = .47; this.body.add(w); // faces the driver, looking down +z
    const add = (g, m, p = w) => { const e = new T.Mesh(g, m); e.receiveShadow = true; p.add(e); return e; };
    const s = new T.Shape(); [[-.135, .045], [-.10, .072], [.10, .072], [.135, .045], [.140, -.03], [.115, -.075], [.06, -.066], [-.06, -.066], [-.115, -.075], [-.140, -.03]].forEach((p, k) => k ? s.lineTo(...p) : s.moveTo(...p)); const pl = new T.ExtrudeGeometry(s, { depth: .022, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 3 }); pl.translate(0, 0, -.011); add(clean([pl]), S.carbon);
    const grip = patch(new T.MeshStandardMaterial({ color: 0x18181a, roughness: .9 }), { key: 'lamp', f: [UM, MASK] }, S.ex); add(clean(both(q => tube([V(q * .118, .055, 0), V(q * .148, .03, .0), V(q * .152, -.03, 0), V(q * .122, -.082, 0)], .0185, 20, 12))), grip);
    this.tex = new T.CanvasTexture(); this.tex.colorSpace = T.SRGBColorSpace; add(new T.PlaneGeometry(.146, .080).rotateY(Math.PI).translate(0, .012, -.0215), patch(new T.MeshStandardMaterial({ color: 0, emissive: 0xffffff, emissiveMap: this.tex, emissiveIntensity: 1.5, roughness: .2 }), { key: 'lampm', f: [UM, MASK] }, S.ex));
    const L = this.leds = []; for (let k = 0; k < 13; k++) { const m = patch(new T.MeshStandardMaterial({ color: 0x050505, emissive: k < 5 ? 0x20ff40 : k < 9 ? 0xff2010 : 0x3060ff, emissiveIntensity: 0 }), { key: 'lamp', f: [UM, MASK] }, S.ex); add(new T.SphereGeometry(.0034, 10, 8).translate((6 - k) * .0095, .059, -.0205), m); L.push(m); }
    [[.082, .036, 0xd01818], [-.082, .036, 0x18a040], [.088, .008, 0x2060d0], [-.088, .008, 0xe0b010], [.078, -.022, 0xe0e0e0], [-.078, -.022, 0xe06010], [.045, -.046, 0x9020c0], [-.045, -.046, 0x20b0c0], [0, -.046, 0xd0d0d0]].forEach(([x, y, col], k) => { const g = new T.CylinderGeometry(k > 5 ? .0105 : .0068, k > 5 ? .012 : .0075, .012, 18); g.rotateX(Math.PI / 2); g.translate(x, y, -.024); add(g, patch(new T.MeshPhysicalMaterial({ color: col, roughness: .45 }), { key: 'cs', f: [UM, MASK] }, S.ex)); });
    const glove = patch(new T.MeshStandardMaterial({ color: 0x1b1c1f, roughness: .85 }), { key: 'lamp', f: [UM, MASK] }, S.ex), suit = patch(new T.MeshStandardMaterial({ color: 0xb84c08, roughness: .95 }), { key: 'lamp', f: [UM, MASK] }, S.ex);
    for (const q of [1, -1]) { const h = []; for (let f = 0; f < 4; f++) h.push(tube([V(q * .162, .026 - f * .0215, .022), V(q * .176, .026 - f * .0215, -.004), V(q * .160, .026 - f * .0215, -.028), V(q * .134, .025 - f * .021, -.024)], .0112, 12, 10)); h.push(ell(.021, .046, .028, q * .176, -.006, .004), tube([V(q * .172, .018, -.012), V(q * .150, .040, -.030), V(q * .120, .044, -.029)], .0125, 10, 10)); add(clean(h), glove); const sleeve = add(new T.CylinderGeometry(.032, .046, 1, 18), suit, this.body);
      (this.arms ||= []).push({
        sleeve, grip: V(q * .176, -.022, -.005),
        elbow: V(q * .215, .49, -.20), axis: V(0, 1, 0), delta: V(0, 0, 0)
      }); }
    this.dash = add(clean([bx(.36, .03, .10, 0, .690, .36, .2), ...both(q => ell(.05, .03, .30, q * .235, .672, .02))]), S.dark, this.body);
  }
  screen(display, rpm) {
    // Shift lights remain independent of changes on the LCD.
    const revs = Math.max(0, Math.min(13, Math.ceil(13 * (rpm - .35) / .62)));
    if (revs !== this.revs) {
      this.revs = revs;
      this.leds.forEach((m, k) => { m.emissiveIntensity = k < revs ? 5 : 0; });
    }
    if (display.key === this.sk) return;
    this.sk = display.key;
    this.tex.image = display.canvas;
    this.tex.needsUpdate = true;
  }
  set(q, dt, o = {}) {
    const g = this.group, k = 1 - Math.exp(-dt * 9); g.position.set(q.x, q.y + .012, q.z); g.rotation.set(q.slope || 0, q.a, 0, 'YXZ'); this.spin = (this.spin + q.v * dt / RF) % 6.28318; this.steer = mix(this.steer || 0, q.steer || 0, k); this.pitch = mix(this.pitch, clamp(-(q.acc || 0) * .00055, -.010, .014), k); this.roll = mix(this.roll, clamp((q.lat || 0) * .0006, -.018, .018), k);
    const vib = Math.min(1, q.v / 80), t = U.uTime.value; this.body.rotation.set(this.pitch, 0, this.roll); this.body.position.y = -.008 * vib + (Math.sin(t * 61 + this.i) + Math.sin(t * 43)) * .0012 * vib; for (const { st, w, f } of this.wheels) { w.rotation.x = this.spin; if (f) st.rotation.y = this.steer * .20; } if (this.wheel) {
      this.wheel.rotation.z = -this.steer * .68;
      for (const { sleeve, grip, elbow, axis, delta } of this.arms) {
        sleeve.visible = !!o.cockpit;
        if (!sleeve.visible) continue;
        // The elbow stays in the cockpit while the wrist follows the grip.
        delta.copy(grip).applyQuaternion(this.wheel.quaternion).add(this.wheel.position).sub(elbow);
        sleeve.position.copy(elbow).addScaledVector(delta, .5);
        sleeve.scale.y = delta.length();
        sleeve.quaternion.setFromUnitVectors(axis, delta.normalize());
      }
    } this.lamp.emissiveIntensity = q.wet ? (t % .5 < .25 ? 12 : .2) : q.brake ? 3 : .25;
    this.head.visible = !o.cockpit; this.halo.visible = !(o.cockpit && o.halo === 'open'); this.pillar.visible = !(o.cockpit && o.halo !== 'authentic'); if (this.wheel) { this.wheel.visible = this.dash.visible = !!o.cockpit; }
  }
}
