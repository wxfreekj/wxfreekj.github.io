// Barriers, fencing, grandstands, pit complex, crowd and trackside furniture. All brands are invented.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { NOISE, std, patch, rng, mix, clamp } from './core.js';
import { sweep, fixUp } from './track.js';

const canvasTex = (w, h, fn, o = {}) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; Object.assign(t, o); return t; };
const BRANDS = [['APEX', '#c5121b', '#fff', 'italic 900'], ['NIMBUS AIR', '#0b2c5c', '#fff', '700'], ['VOLTRA', '#101214', '#f3d12b', 'italic 900'], ['HELIX OIL', '#0c6b45', '#fff', '800'], ['ORBITAL', '#e9eaea', '#15181c', '900'], ['KESTREL', '#1c6fb8', '#fff', 'italic 800'], ['CIRRUS WATCHES', '#f2f2ef', '#0d4a34', '600'], ['PULSE//TYRES', '#e2b90b', '#101214', 'italic 900']];
export const brandAtlas = () => canvasTex(1024, 1024, (x, w) => BRANDS.forEach(([n, bg, fg, st], i) => { x.fillStyle = bg; x.fillRect(0, i * 128, w, 128); x.fillStyle = fg; x.font = `${st} 82px "Arial Black",Arial,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, w / 2, i * 128 + 68, 900); x.fillStyle = fg; x.globalAlpha = .85; x.fillRect(0, i * 128, w, 5); x.fillRect(0, i * 128 + 123, w, 5); x.globalAlpha = 1; }));
const col = (g, r, gg, b) => { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = r; a[i * 3 + 1] = gg; a[i * 3 + 2] = b; } g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; };
export const box = (w, h, d, x, y, z, c) => { const g = new T.BoxGeometry(w, h, d); g.translate(x, y, z); return c ? col(g, ...c) : g; };
const WHITE = [.74, .75, .75], DK = [.035, .038, .043], GREY = [.26, .27, .28], STEEL = [.42, .44, .46];

export function buildScenery(tr, F, tx, grp, dens, th) {
  const { road, step } = tr, n = road.length, R = rng(tr.selected + 200), at = i => road[((i % n) + n) % n], idx = s => ((Math.round(s / step) % n) + n) % n;
  const detail = ['#include <map_fragment>', `#include <map_fragment>
{vec3 wp=vFogV+cameraPosition;float d1=fbm(wp.xz*.9+wp.y*1.3),d2=fbm(vec2(wp.x+wp.z,wp.y)*3.1);diffuseColor.rgb*=.80+.30*d1;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.52,.47,.40),smoothstep(.50,.80,d2)*.45);}`];
  const F0 = ['#include <common>', '#include <common>\n' + NOISE];
  const M = {
    steel: std({ color: 0x9aa0a3, metalness: .72, roughness: .42 }, { key: 'dirty', f: [F0, detail] }), solid: std({ vertexColors: true, roughness: .62 }, { key: 'dirty', f: [F0, detail] }), glass: std({ color: 0x0d1418, metalness: .55, roughness: .08 }, { key: 'plain' }),
    ads: std({ map: brandAtlas(), roughness: .48 }, { key: 'dirty', f: [F0, detail] }), lit: patch(new T.MeshStandardMaterial({ color: 0x111111, emissive: 0xfff1d8, emissiveIntensity: 2.2 }), { key: 'plain' }),
    rubber: std({ color: 0x151517, roughness: .88 }, { key: 'dirty', f: [F0, detail] }), crowd: std({ roughness: .9 }, { key: 'plain' })
  };
  const add = (g, m, cast = true) => { const e = new T.Mesh(g, m); e.castShadow = cast; e.receiveShadow = true; e.matrixAutoUpdate = false; grp.add(e); return e; };
  const inst = (g, m, list, cast = true) => { if (!list.length) return; // Split into spatial groups so off-screen ones are culled.
    const cells = new Map(); for (const e of list) { const k = Math.floor(e.x / 260) + ',' + Math.floor(e.z / 260); (cells.get(k) || cells.set(k, []).get(k)).push(e); }
    const X = new T.Matrix4(), q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0), P = new T.Vector3(), S = new T.Vector3();
    for (const l of cells.values()) { const e = new T.InstancedMesh(g, m, l.length); l.forEach((o, i) => { X.compose(P.set(o.x, o.y, o.z), q.setFromAxisAngle(Y, o.a || 0), S.set(o.sx || 1, o.sy || 1, o.sz || 1)); e.setMatrixAt(i, X); if (o.c) e.setColorAt(i, o.c); }); e.castShadow = cast; e.receiveShadow = true; e.computeBoundingSphere(); grp.add(e); } };
  const place = (p, l, extra = {}) => { const x = p.x + p.rx * l, z = p.z + p.rz * l; return { x, z, y: F.ground(x, z), a: p.a, ...extra }; };
  const clear = [1, -1].map(sd => road.map(p => F.dist(p.x + p.rx * sd * 14, p.z + p.rz * sd * 14) > 11.8)), ok = (sd, i) => clear[sd > 0 ? 0 : 1][((i % n) + n) % n];
  const base = (p, l) => { const x = p.x + p.rx * l, z = p.z + p.rz * l; return F.surf(x, z, Math.abs(l), p.y, p.flat) - p.y; };

  // --- Guard rail: doubled W-beam with posts
  const W = [[0, 0], [.035, .03], [.035, .07], [-.045, .125], [-.045, .165], [.035, .22], [.035, .26], [0, .29]];
  for (const sd of [1, -1]) {
    const rails = [.24, .60, .96].map(y0 => sweep(tr, p => { const b = base(p, sd * 14); return W.map(([a, y]) => [sd * (14 + a), b + y0 + y, y]); }, { flip: sd > 0, use: (p, i) => ok(sd, i) && ok(sd, i + 1) && !(p.flat > .6 && sd < 0) })); M.steel.side = T.DoubleSide; rails[0].forEach((_, k) => add(mergeGeometries(rails.map(r => r[k])), M.steel));
    const posts = []; road.forEach((p, i) => { if (ok(sd, i) && !(p.flat > .6 && sd < 0)) posts.push(place(p, sd * 14.13)); }); inst(box(.09, 1.35, .13, 0, .66, 0), M.steel, posts);
  }
  // Pit wall
  for (const g of sweep(tr, p => [[-13.75, -.1], [-13.8, 1.05], [-14.1, 1.05], [-14.15, -.1]], { use: (p, i) => p.flat > .6 && at(i + 1).flat > .6 })) { M.wall ||= std({ color: 0xb9bab7, roughness: .8, side: T.DoubleSide }, { key: 'dirty', f: [F0, detail] }); add(g, M.wall); }

  // --- Printed hoardings in runs that follow the barrier
  for (const sd of [1, -1]) for (let i = 20; i < n - 40;) {
    const len = 20 + (R() * 26 | 0), b = R() * 8 | 0, i0 = i; if (R() < .58 && road[i0].flat < .3) {
      const pos = [], uv = [], ix = []; let c = 0; for (let k = 0; k < len; k++) { const j = i0 + k; if (!ok(sd, j) || !ok(sd, j + 1)) { continue; } const p = at(j), q = at(j + 1), seg = 5, u0 = (k % seg) / seg, u1 = u0 + 1 / seg, br = (b + (k / seg | 0) % 2) % 8, v0 = 1 - (br + 1) / 8 + .003, v1 = 1 - br / 8 - .003, f = u => sd > 0 ? u : 1 - u; for (const [e, y, u, v] of [[p, 0, u0, v0], [q, 0, u1, v0], [q, 1, u1, v1], [p, 1, u0, v1]]) { const l = sd * 13.86, h = base(e, l); pos.push(e.x + e.rx * l, e.y + h + .16 + y * .98, e.z + e.rz * l); uv.push(f(u), v); } ix.push(c, c + 1, c + 2, c, c + 2, c + 3); c += 4; }
      if (c) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); if (sd > 0) for (let q = 0; q < ix.length; q += 3)[ix[q], ix[q + 1]] = [ix[q + 1], ix[q]]; g.setIndex(ix); g.computeVertexNormals(); M.ads.side = T.DoubleSide; add(g, M.ads); }
    } i += len + 8 + (R() * 30 | 0);
  }

  // --- Debris fence
  const mesh = canvasTex(128, 128, (x) => { x.clearRect(0, 0, 128, 128); x.strokeStyle = 'rgba(150,156,160,1)'; x.lineWidth = 3.2; for (let i = -128; i < 256; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 128, 128); x.moveTo(i, 128); x.lineTo(i + 128, 0); x.stroke(); } }, { wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping });
  M.fence = std({ map: mesh, transparent: true, depthWrite: false, side: T.DoubleSide, metalness: .3, roughness: .6, color: 0x8b9194 }, { key: 'plain' });
  const fenced = (sd, i) => ok(sd, i) && (at(i).flat > .2 && sd > 0 || Math.sin(i * .021 + sd * 2 + tr.selected) > .15 || Math.abs(at(i).grav) > .4);
  for (const sd of [1, -1]) {
    for (const g of sweep(tr, p => { const b = base(p, sd * 14.25); return [[sd * 14.25, b + 1.1, 0], [sd * 14.25, b + 3.3, 2.2], [sd * 13.9, b + 3.9, 2.9]]; }, { use: (p, i) => fenced(sd, i) && fenced(sd, i + 1) })) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getY(i) / .42, u.getX(i) / .42); const e = add(g, M.fence, false); e.renderOrder = 8; }
    const fp = []; for (let i = 0; i < n; i += 2) if (fenced(sd, i)) fp.push(place(at(i), sd * 14.32)); inst(box(.07, 3.5, .07, 0, 1.7, 0), M.steel, fp);
  }

  // --- Tyre walls in front of the rail where there is a gravel trap
  const ty = new T.LatheGeometry([[.17, .01], [.30, .005], [.33, .11], [.30, .215], [.17, .21]].map(p => new T.Vector2(...p)), 10), st = mergeGeometries([0, 1, 2, 3].map(k => ty.clone().translate(0, k * .225, 0))), stacks = [], belt = [];
  road.forEach((p, i) => { if (Math.abs(p.grav) > .85) { const sd = Math.sign(p.grav); if (ok(sd, i) && ok(sd, i + 1)) { for (let k = 0; k < 4; k++) { const e = place(p, sd * 13.42); e.x += Math.sin(p.a) * k * step / 4; e.z += Math.cos(p.a) * k * step / 4; e.a = k * 1.7 + i; stacks.push(e); } const b = place(p, sd * 13.05, { c: new T.Color(...((i >> 1) % 2 ? [.62, .03, .03] : [.72, .72, .70])) }); b.x += Math.sin(p.a) * step / 2; b.z += Math.cos(p.a) * step / 2; belt.push(b); } } });
  inst(st, M.rubber, stacks); inst(box(.05, .46, step * 1.05, 0, .46, 0), M.crowd, belt);

  // --- Grandstands
  const stand = (() => { const L = 12, g = []; for (let r = 0; r < 13; r++) { const x = 20 + r * .82, y = 1.5 + r * .46; g.push(box(.84, y, L, x, y / 2, 0, [.30, .30, .29])); g.push(box(.34, .06, L - 1.1, x + .1, y + .36, 0, r % 5 === 4 ? [.70, .70, .70] : tr.selected === 1 ? [.05, .13, .36] : [.42, .035, .035])); g.push(box(.05, .36, L - 1.1, x + .28, y + .55, 0, tr.selected === 1 ? [.05, .13, .36] : [.42, .035, .035])); } g.push(box(.12, 1.05, L, 19.45, 1.95, 0, WHITE), box(.3, 9.6, L, 31, 4.8, 0, [.45, .46, .47])); return mergeGeometries(g); })();
  const roof = (() => { const L = 12, g = [box(13.4, .16, L, 25.2, 10.9, 0, WHITE), box(.2, .7, L, 18.5, 10.7, 0, [.42, .03, .03])]; for (const z of [-5.9, 0]) { g.push(box(.24, 11, .24, 30.7, 5.5, z, STEEL), box(12.6, .22, .18, 24.8, 10.5, z, STEEL), box(12.6, .10, .10, 24.8, 9.7, z, STEEL)); for (let k = 0; k < 8; k++) { const b = new T.BoxGeometry(.07, 1.1, .07); b.rotateZ(k % 2 ? .95 : -.95); b.translate(19.4 + k * 1.55, 10.1, z); g.push(col(b, ...STEEL)); } } return mergeGeometries(g); })();
  const stands = [], people = [], crowdN = [0, 5, 9, 16][dens];
  const addStand = (i, sd, rf, off = 0) => { const p = at(i); const cx = p.x + p.rx * sd * (25 + off), cz = p.z + p.rz * sd * (25 + off); if (F.dist(cx, cz) < 21 + off * .8) return false; const x = p.x + p.rx * sd * off, z = p.z + p.rz * sd * off, y = off ? F.ground(cx, cz) - .5 : p.y, a = sd > 0 ? p.a : p.a + Math.PI; stands.push({ x, z, y, a, roof: rf }); const rx = Math.cos(a), rz = -Math.sin(a), fx = Math.sin(a), fz = Math.cos(a); for (let r = 0; r < 13; r++) for (let k = 0; k < crowdN; k++) { if (R() < .16) continue; const L = 20.05 + r * .82, w = -5.3 + (k + .15 + R() * .7) * 10.6 / crowdN; const h = R(), c = h < .2 ? [.40, .05, .05] : h < .42 ? [.52, .52, .50] : h < .56 ? [.06, .09, .19] : h < .62 ? [.48, .36, .08] : [.05 + R() * .2, .05 + R() * .18, .05 + R() * .18]; people.push({ x: x + rx * L + fx * w, y: y + 1.5 + r * .46 + .38, z: z + rz * L + fz * w, a: a + (R() - .5) * .5, sy: .9 + R() * .3, c: new T.Color(...c) }); } return true; };
  for (let s = -150; s < 130; s += 12) addStand(idx(s), 1, true);
  const corners = []; for (let i = 0; i < n; i += 4) if (Math.abs(road[i].grav) > .9 && road[i].flat < .01) corners.push(i); let lastC = -99; for (const i of corners) if (i - lastC > 70) { lastC = i; if (R() < .8) for (let k = -2; k <= 2; k++) addStand(i + Math.round(k * 12 / step), Math.sign(road[i].grav), false, 5); }
  inst(stand, M.solid, stands); inst(roof, M.solid, stands.filter(s => s.roof));
  const man = mergeGeometries([(() => { const g = new T.CylinderGeometry(.205, .15, .50, 6, 1); g.scale(.62, 1, 1.05); g.translate(0, .26, 0); return col(g, 1, 1, 1); })(), box(.34, .12, .3, -.16, .02, 0, [.35, .35, .5]), (() => { const g = new T.IcosahedronGeometry(.105, dens > 1 ? 1 : 0); g.translate(0, .62, 0); return col(g, 3.4, 2.4, 1.9); })()].map(g => { const q = g.index ? g.toNonIndexed() : g; return q; }));
  M.people = std({ vertexColors: true, roughness: .92 }, { key: 'people', v: [['#include <common>', '#include <common>\nuniform float uTime;'], ['#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y+=max(0.,sin(uTime*(5.+fract(instanceMatrix[3].x*7.)*4.)+instanceMatrix[3].z*9.)-.72)*.5;']], f: [['#include <color_fragment>', 'vec3 pc=min(vColor.rgb,vec3(.62));diffuseColor.rgb*=pc;']] });
  // Heads keep a skin tone regardless of shirt colour.
  M.people.onBeforeCompile = (o => s => { o(s); s.vertexShader = s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\nif(color.r>2.)vColor=vec3(.50,.31,.21)*(.45+fract(instanceMatrix[3].x*3.7)*.75);'); })(M.people.onBeforeCompile);
  inst(man, M.people, people, false);

  // --- Pit building, garages, pit gantries
  const pit = (() => { const g = [], L = 12; g.push(box(9.4, 4.0, .35, -26.2, 2, -5.85, WHITE), box(.35, 4, L, -30.8, 2, 0, WHITE), box(11.4, .35, L, -25.3, 4.15, 0, WHITE), box(9.2, .06, L, -26, .06, 0, [.36, .37, .38]), box(8.4, 3.3, L, -26.8, 5.9, 0, [.10, .11, .12]), box(12.6, .3, L, -25.2, 7.7, 0, WHITE), box(.1, 1.0, L, -19.9, 4.8, 0, STEEL), box(.35, .75, L, -21.35, 3.62, 0, [.42, .03, .035]), box(.6, 2.2, 5, -30.1, 1.1, .4, [.42, .03, .035]), box(2, 1, .7, -27, .5, -4.9, DK), box(2, 1, .7, -27, .5, 4.6, DK), box(3, .5, 1.6, -26, .5, .2, [.12, .12, .13])); for (const z of [-3, 0, 3]) g.push(box(.14, 3.2, .14, -22.62, 5.9, z, WHITE)); return mergeGeometries(g); })();
  const pg = box(.08, 2.9, 11.8, -22.62, 5.85, 0), pl = mergeGeometries([box(6, .05, .18, -26, 3.9, -2.6), box(6, .05, .18, -26, 3.9, 2.6)]), pits = [], pw = mergeGeometries([box(1.6, .14, 4.6, -14.9, 2.5, 0, DK), box(.12, 2.5, .12, -15.4, 1.25, -2, STEEL), box(.12, 2.5, .12, -15.4, 1.25, 2, STEEL), box(.6, .1, 4.2, -14.6, 1.25, 0, GREY), box(.08, .5, 3.8, -14.4, 1.75, 0, [.02, .05, .08]), box(.35, .35, .4, -15.4, .6, -1, DK), box(.35, .35, .4, -15.4, .6, .6, DK)]), walls = [];
  for (let s = -150; s < 130; s += 12) { const p = at(idx(s)); if (F.dist(p.x - p.rx * 26, p.z - p.rz * 26) > 22) { pits.push({ x: p.x, y: p.y, z: p.z, a: p.a }); if ((s + 150) % 24 === 0) walls.push(pits.at(-1)); } }
  inst(pit, M.solid, pits); inst(pg, M.glass, pits); inst(pl, M.lit, pits, false); inst(pw, M.solid, walls);
  // Pit lane paint
  M.paint = std({ color: 0xc9cac6, roughness: .6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, { key: 'plain' });
  for (const l of [-15.9, -19.3]) for (const g of sweep(tr, p => [[l, .034], [l - .14, .034]], { up: true, use: (p, i) => p.flat > .99 && at(i + 1).flat > .99 })) { fixUp(g); add(g, M.paint, false); }

  // --- Start gantry and sponsor bridges
  const arch = (i, brand, lights) => { const p = at(i), g = [], o = { x: p.x, y: p.y, z: p.z, a: p.a }, w = 15.0; for (const s of [-1, 1]) for (const z of [-.45, .45]) g.push(box(.22, 7.4, .22, s * w, 3.7, z, STEEL)); for (const z of [-.45, .45]) for (const y of [6.1, 7.4]) g.push(box(w * 2, .16, .16, 0, y, z, STEEL)); for (let k = -11; k <= 11; k++) g.push(box(.08, 1.4, .08, k * 1.3, 6.75, .45, STEEL)); inst(mergeGeometries(g), M.solid, [o]);
    const pl = new T.PlaneGeometry(22, 1.7), uv = pl.attributes.uv; for (let q = 0; q < 4; q++) uv.setXY(q, uv.getX(q) * 2, 0); const a = new T.PlaneGeometry(11, 1.45), v = a.attributes.uv; for (let q = 0; q < 4; q++) v.setY(q, 1 - (brand + 1 - v.getY(q)) / 8); const b1 = a.clone().rotateY(Math.PI).translate(5.5, 6.75, -.58), b2 = a.clone().rotateY(Math.PI).translate(-5.5, 6.75, -.58), b3 = a.clone().translate(5.5, 6.75, .58), b4 = a.clone().translate(-5.5, 6.75, .58); M.ads.side = T.DoubleSide; inst(mergeGeometries([b1, b2, b3, b4]), M.ads, [o]);
    if (lights) { const h = []; for (let k = 0; k < 5; k++) h.push(box(.62, 1.15, .3, (k - 2) * .95, 5.35, -.5, DK)); inst(mergeGeometries(h), M.solid, [o]); const lg = []; for (let k = 0; k < 5; k++) for (const y of [5.1, 5.6]) { const c = new T.CircleGeometry(.19, 18); c.rotateY(Math.PI); c.translate((k - 2) * .95, y, -.66); lg.push(c); } M.start = patch(new T.MeshStandardMaterial({ color: 0x180303, emissive: 0xff1408, emissiveIntensity: 0, roughness: .3 }), { key: 'plain' }); inst(mergeGeometries(lg), M.start, [o], false); } };
  arch(idx(7), 0, true); let ab = 0; for (let i = Math.round(n * .2); i < n * .97; i += 9) { if (Math.abs(road[i].curv) < .0006 && ok(1, i) && ok(-1, i) && road[i].flat < .01) { arch(i, 1 + ab * 3 % 7, false); i += Math.round(n * .27); ab++; } }

  // --- Braking boards, marshal posts, lamp masts, flags
  const bt = canvasTex(256, 128, (x) => ['150', '100', '50', 'S'].forEach((t, k) => { x.fillStyle = '#f1f1ec'; x.fillRect(k * 64, 0, 64, 128); x.fillStyle = '#c21720'; x.fillRect(k * 64, 0, 64, 14); x.fillStyle = '#111'; x.font = '900 32px Arial'; x.textAlign = 'center'; x.fillText(t, k * 64 + 32, 80, 58); })); M.bd = std({ map: bt, side: T.DoubleSide }, { key: 'plain' });
  let prev = -99; road.forEach((p, i) => { if (Math.abs(p.curv) > .010 && i - prev > 40) { prev = i; [150, 100, 50].forEach((m, k) => { const j = i - Math.round(m / step), q = at(j), sd = -Math.sign(p.curv); if (!ok(sd, j)) return; const g = new T.PlaneGeometry(.95, 1.5), u = g.attributes.uv; for (let e = 0; e < 4; e++) u.setX(e, (k + u.getX(e)) / 4); g.rotateY(Math.PI); g.translate(0, 1.75, 0); inst(mergeGeometries([g]), M.bd, [place(q, sd * 12.7)]); inst(box(.07, 1.1, .07, 0, .5, .04), M.steel, [place(q, sd * 12.7)]); }); } });
  const post = mergeGeometries([box(2.2, .25, 2.2, 0, 1.1, 0, GREY), box(1.9, 1.1, .1, 0, 1.75, -1, [.62, .29, .02]), box(1.9, 1.1, .1, 0, 1.75, 1, [.62, .29, .02]), box(.1, 1.1, 2, 1, 1.75, 0, WHITE), box(2.6, .12, 2.6, 0, 3.6, 0, WHITE), ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => box(.09, 3.6, .09, a, 1.8, b, STEEL))]), mp = [], mast = [], heads = [];
  for (let i = 30; i < n; i += Math.round(210 / step)) { const sd = i % 2 ? 1 : -1; if (ok(sd, i) && road[i].flat < .01 && F.dist(road[i].x + road[i].rx * sd * 17, road[i].z + road[i].rz * sd * 17) > 15) mp.push(place(road[i], sd * 17)); }
  for (let s = -160; s < 140; s += 48) { const p = at(idx(s)); mast.push({ x: p.x - p.rx * 32.4, z: p.z - p.rz * 32.4, y: p.y, a: p.a }); }
  inst(post, M.solid, mp); inst(mergeGeometries([(() => { const g = new T.CylinderGeometry(.12, .26, 24, 8); g.translate(0, 12, 0); return col(g.toNonIndexed(), ...STEEL); })(), box(.5, 1.3, 3.4, .3, 24, 0, GREY).toNonIndexed()]), M.solid, mast);
  return M;
}
