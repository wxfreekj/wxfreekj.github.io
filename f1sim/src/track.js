// Circuit surface, terrain, kerbs, barriers, fences and grass, built from the resampled centreline.
import * as T from 'three';
import { U, NOISE, std, patch, rng, mix, clamp, sstep } from './core.js';

export const THEME = [
  { grass: [.076, .090, .038], dry: [.155, .132, .066], kerb: [[.46, .022, .018], [.66, .655, .62]], asphalt: .098, forest: .50, conifer: .03, hill: 1 },   // Monza
  { grass: [.070, .094, .038], dry: [.140, .128, .062], kerb: [[.46, .022, .018], [.66, .655, .62]], asphalt: .106, forest: .67, conifer: .05, hill: .25 }, // Silverstone
  { grass: [.056, .080, .032], dry: [.112, .106, .050], kerb: [[.46, .022, .018], [.70, .50, .05]], asphalt: .088, forest: .40, conifer: .62, hill: .6 }    // Spa
];

/** Precompute per-sample info: smoothed racing line, kerbs, gravel, braking, flat paddock area. */
export function analyse(tr) {
  const { road, step, length } = tr, n = road.length, at = i => road[((i % n) + n) % n], w = Math.round(20 / step);
  const raw = road.map(p => clamp(p.curv * 260, -5.0, 5.0));
  const smooth = (a, r) => { let o = a; for (let k = 0; k < 3; k++) { const b = new Array(n); let s = 0; for (let j = -r; j <= r; j++) s += o[((j % n) + n) % n]; for (let i = 0; i < n; i++) { b[i] = s / (2 * r + 1); s += o[(i + r + 1) % n] - o[((i - r) % n + n) % n]; } o = b; } return o; };
  const line = smooth(raw, 7), maxC = (i, a, b) => { let m = 0; for (let j = a; j <= b; j++) { const c = at(i + j).curv; if (Math.abs(c) > Math.abs(m)) m = c; } return m; };
  const kerb = smooth(road.map((_, i) => Math.abs(maxC(i, -w, w)) > .0030 ? 1 : 0), 1);
  const gravel = smooth(road.map((_, i) => { const m = maxC(i, -Math.round(1.6 * w), Math.round(1.2 * w)); return Math.abs(m) > .0048 ? -Math.sign(m) : 0; }), 3);
  const brake = smooth(road.map((_, i) => { const m = Math.abs(maxC(i, 0, Math.round(70 / step))), here = Math.abs(at(i).curv); return m > .008 ? clamp(1.1 - here * 60, .2, 1) : 0; }), 5);
  const flat = road.map((_, i) => { const s = i * step > length / 2 ? i * step - length : i * step; return sstep(-215, -178, s) * (1 - sstep(148, 185, s)); });
  road.forEach((p, i) => Object.assign(p, { line: line[i], kerb: kerb[i], grav: gravel[i], brake: brake[i], flat: flat[i], s: i * step }));
}

/** World raster: distance to the circuit, ground height, grass mask and tree shade. */
export class Field {
  constructor(tr) {
    const { road, height } = tr, xs = road.map(p => p.x), zs = road.map(p => p.z), m = 560;
    this.x0 = Math.min(...xs) - m; this.z0 = Math.min(...zs) - m; this.x1 = Math.max(...xs) + m; this.z1 = Math.max(...zs) + m;
    const W = this.x1 - this.x0, H = this.z1 - this.z0, r = this.r = Math.max(W, H) / 1100; this.nx = Math.ceil(W / r) + 1; this.nz = Math.ceil(H / r) + 1; this.height = height;
    const N = this.nx * this.nz; this.d = new Float32Array(N).fill(99); this.y = new Float32Array(N); this.f = new Float32Array(N); this.g = new Float32Array(N).fill(1); this.ao = new Float32Array(N); this.n = road.length;
    const Rm = 64, k = Math.ceil(Rm / r);
    for (let i = 0; i < road.length; i++) {
      const a = road[i], b = road[(i + 1) % road.length], dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz, ci = Math.round((a.x - this.x0) / r), cj = Math.round((a.z - this.z0) / r);
      for (let j = Math.max(0, cj - k); j <= Math.min(this.nz - 1, cj + k); j++) for (let q = Math.max(0, ci - k); q <= Math.min(this.nx - 1, ci + k); q++) {
        const x = this.x0 + q * r - a.x, z = this.z0 + j * r - a.z, t = clamp((x * dx + z * dz) / L2, 0, 1), ex = x - dx * t, ez = z - dz * t, d = Math.hypot(ex, ez), o = j * this.nx + q;
        if (d < this.d[o]) { this.d[o] = d; this.y[o] = mix(a.y, b.y, t); this.f[o] = a.flat; const l = x * a.rx + z * a.rz; this.g[o] = (a.flat > .5 && d < 34) || (Math.sign(l) * a.grav > .3 && d < 14) ? 0 : 1; }
      }
    }
    for (let j = 0; j < this.nz; j++) for (let q = 0; q < this.nx; q++) { const o = j * this.nx + q; this.y[o] = this.surf(this.x0 + q * r, this.z0 + j * r, this.d[o], this.y[o], this.f[o]); }
  }
  surf(x, z, d, ry, f) { return mix(ry - .05, this.height(x, z), sstep(10 + f * 28, 34 + f * 28, d)); }
  s(a, x, z) { const u = clamp((x - this.x0) / this.r, 0, this.nx - 1.001), v = clamp((z - this.z0) / this.r, 0, this.nz - 1.001), i = u | 0, j = v | 0, o = j * this.nx + i; const p = u - i, q = v - j; return mix(mix(a[o], a[o + 1], p), mix(a[o + this.nx], a[o + this.nx + 1], p), q); }
  dist(x, z) { return this.s(this.d, x, z); }
  ground(x, z) { return this.s(this.y, x, z); }
  terrain(x, z) { const d = this.dist(x, z), f = this.s(this.f, x, z) * 18; return this.ground(x, z) - .55 * (1 - sstep(12.6 + f, 15.4 + f, d)); }
  shade(x, z, rad, k) { const r = this.r, a = Math.ceil(rad / r), ci = (x - this.x0) / r, cj = (z - this.z0) / r; for (let j = Math.floor(cj - a); j <= cj + a; j++) for (let i = Math.floor(ci - a); i <= ci + a; i++) if (i >= 0 && j >= 0 && i < this.nx && j < this.nz) { const e = 1 - Math.hypot(i - ci, j - cj) * r / rad; if (e > 0) { const o = j * this.nx + i; this.ao[o] = 1 - (1 - this.ao[o]) * (1 - k * Math.min(1, e * 1.8)); } } }
  texture() {
    const N = this.nx * this.nz, a = new Uint16Array(N * 4), h = T.DataUtils.toHalfFloat; for (let i = 0; i < N; i++) { a[i * 4] = h(this.d[i]); a[i * 4 + 1] = h(this.y[i]); a[i * 4 + 2] = h(this.g[i]); a[i * 4 + 3] = h(this.ao[i]); }
    const t = new T.DataTexture(a, this.nx, this.nz, T.RGBAFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true;
    U.uField.value = t; U.uBox.value.set(this.x0 - this.r * .5, this.z0 - this.r * .5, 1 / (this.nx * this.r), 1 / (this.nz * this.r)); return t;
  }
}

/** Sweep a cross-section along the lap; returns chunked geometries so the frustum can cull them. */
export function sweep(tr, prof, o = {}) {
  const { road, length } = tr, n = road.length, out = [], CH = 48, use = o.use || (() => true);
  for (let c = 0; c < n; c += CH) {
    const pos = [], uv = [], aux = [], idx = [], e = Math.min(n, c + CH); let m = 0;
    for (let i = c; i <= e; i++) {
      const p = road[i % n], pr = prof(p, i); m = pr.length;
      for (const [l, y, u] of pr) { pos.push(p.x + p.rx * l, p.y + y, p.z + p.rz * l); uv.push(u ?? l, i === n ? length : p.s); aux.push(p.line, p.grav, p.brake, p.kerb); }
      if (i < e && use(p, i)) for (let k = 0, b = (i - c) * m; k < m - 1; k++) idx.push(b + k, b + k + m, b + k + 1, b + k + 1, b + k + m, b + k + m + 1);
    }
    if (!idx.length) continue; if (o.flip) for (let q = 0; q < idx.length; q += 3) [idx[q], idx[q + 1]] = [idx[q + 1], idx[q]];
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); if (o.aux) g.setAttribute('aux', new T.Float32BufferAttribute(aux, 4));
    g.setIndex(idx);
    if (o.up) g.setAttribute('normal', new T.Float32BufferAttribute(new Array(pos.length).fill(0).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); else g.computeVertexNormals();
    out.push(g);
  }
  return out;
}

const GROUND = `
uniform sampler2D tGrass,tGrav,tAsph,tConc,uField;uniform vec4 uBox;uniform float uWet,uTime;uniform vec3 uGrass,uDry;
${NOISE}
vec4 S2(sampler2D t,vec2 p){vec4 v=texture2D(t,p);v.xy=(v.xy-.5)*2.;v.z*=2.;return v;}
vec3 grassAt(vec2 w,float mown,float dist,out vec2 sl){
 vec4 a=S2(tGrass,w*.55),b=S2(tGrass,vec2(w.y,-w.x)*.17+.4),m=S2(tGrass,w*.021);
 float big=fbm(w*.012),mid=fbm(w*.11+9.);float dry=smoothstep(.40,.78,big*.6+mid*.5-mown*.10);
 vec3 c=mix(uGrass,uDry,dry*.62);c*=mix(vec3(1.),vec3(.80,.97,.72),smoothstep(.45,.7,fbm(w*.035-4.)));
 float nr=smoothstep(60.,4.,dist);c*=mix(1.,a.z,.30+.40*nr)*mix(1.,b.z,.45)*mix(.86,1.16,m.z*.6);sl=(a.xy*.7+b.xy*.4)*mix(.35,1.,nr);return c;}
float lineA(float x,float hw){float a=max(fwidth(x),1e-4);return clamp((hw-abs(x))/a+.5,0.,1.)*min(1.,2.4*hw/a);}
`;
const FRAG_HEAD = ['#include <common>', '#include <common>\n' + GROUND];
const useNormal = ['#include <normal_fragment_maps>', 'normal=normalize(normal+mat3(viewMatrix)*vec3(sl.x,0.,sl.y));'];
const useRough = ['#include <roughnessmap_fragment>', 'float roughnessFactor=gRough;'];
const softSpec = ['#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor*=gSpec;'];

export function groundMaterials(tx, th, len) {
  const ex = { tGrass: { value: tx.grass }, tGrav: { value: tx.gravel }, tAsph: { value: tx.asphalt }, tConc: { value: tx.concrete }, uGrass: { value: new T.Vector3(...th.grass) }, uDry: { value: new T.Vector3(...th.dry) }, uLen: { value: len }, uAsph: { value: th.asphalt }, uK1: { value: new T.Vector3(...th.kerb[0]) }, uK2: { value: new T.Vector3(...th.kerb[1]) } };
  const vAux = [['#include <common>', '#include <common>\nattribute vec4 aux;varying vec4 vA;varying vec2 vG;'], ['#include <uv_vertex>', '#include <uv_vertex>\nvA=aux;vG=uv;']];
  const road = std({ roughness: 1 }, {
    key: 'road', v: vAux, f: [[FRAG_HEAD[0], FRAG_HEAD[1] + 'varying vec4 vA;varying vec2 vG;uniform float uLen,uAsph;float onRoad;'],
    ['#include <map_fragment>', `
float gRough=.9,gSpec=1.,gRefl=0.;vec2 sl=vec2(0.);float D=length(vFogV);{
 vec2 w=vFogV.xz+cameraPosition.xz;float l=vG.x,s=vG.y,al=abs(l),sN=s>uLen*.5?s-uLen:s;
 onRoad=1.;float wob=(vn(w*1.7)-.5)*.28+(vn(w*7.)-.5)*.10,edge=8.42+wob*(1.-smoothstep(.2,.6,vA.w)*.8);
 float ea=max(fwidth(l),.03),onA=1.-smoothstep(edge-ea,edge+ea,al);
 vec3 col=vec3(0.);
 if(onA>0.){
  vec4 a=S2(tAsph,w*1.7),b=S2(tAsph,w.yx*vec2(.31,-.31)+.3);float macro=fbm(w*.09),big=fbm(vec2(l*.25,s*.012)+3.);
  float lane=step(0.,l),pid=floor(s/83.+lane*.37+h12(vec2(lane,2.))),pt=h12(vec2(pid,lane+5.));
  float tone=uAsph*mix(.82,1.22,macro)*mix(.88,1.12,big)*mix(.93,1.07,pt);tone*=mix(1.,a.z,.62)*mix(1.,b.z,.42);
  col=tone*vec3(1.05,1.,.93);gRough=.86;float k=1.;
  float x=l-vA.x,env=exp(-x*x/7.5),tr=exp(-pow((abs(x)-.78)/.42,2.));float str=vn(vec2(l*6.,s*.05))*.6+vn(vec2(l*17.,s*.021))*.4;
  float rub=env*(.42+.30*tr)*(.60+.7*str)*(.75+.5*vA.z);col*=1.-clamp(rub,0.,.82)*.72;gRough-=rub*.20;k=1.-rub*.45;
  float q=vn(vec2(l*3.1+pid,s*.013)),sk=smoothstep(.70,.80,vn(vec2(l*8.5,floor(s/60.)*7.3+s*.006)))*smoothstep(.2,.6,vA.z)*smoothstep(3.6,1.4,abs(x))*smoothstep(.35,.6,q);
  col*=1.-sk*.55;gRough-=sk*.12;
  col*=1.-.42*lineA(l-.04+(vn(vec2(s*.4,1.))-.5)*.03,.018);col*=1.-.30*lineA(mod(s+pt*20.,83.)-41.,.02)*step(.3,pt);
  float crack=abs(vn(w*vec2(.55,.9)+vn(w*2.)*.5)-.5);col*=1.-.35*smoothstep(.012,.0,crack)*smoothstep(.45,.62,macro);
  float dust=smoothstep(7.0,8.5,al)*(.35+.65*vn(w*.8));col=mix(col,uDry*.62,dust*.45);
  float wear=.72+.28*smoothstep(.25,.6,vn(w*3.)*.5+a.z*.3);float paint=lineA(al-6.83,.085);
  if(sN>-90.&&sN<4.){
   float ck=step(.5,fract(floor(l/.5)*.5+floor(sN/.5)*.5));float cb=step(0.,sN)*step(sN,1.)*step(al,6.75);col=mix(col,mix(vec3(.02),vec3(.62),ck),cb*.92);
   float gi=floor((-sN-12.+4.5)/9.);if(gi>=0.&&gi<8.){float cs=-12.-gi*9.,l0=mod(gi,2.)>.5?2.7:-2.7,f=sN-cs-2.75,ll=l-l0;
    float bx=lineA(f,.08)*step(abs(ll),1.3)+lineA(abs(ll)-1.22,.08)*step(f,.08)*step(-1.1,f);paint=max(paint,min(bx,1.));}
  }
  col=mix(col,vec3(.66,.67,.65)*wear,paint*wear);gRough=mix(gRough,.55,paint);
  sl=(a.xy*.30+b.xy*.20)*k*(1.-paint*.6);
  if(uWet>.5){float pd=smoothstep(.44,.60,fbm(w*.16)+(1.-tr)*.02+.16*smoothstep(4.,8.,al)+.05*tr);col*=mix(.62,.36,pd);gRough=mix(.30,.035,pd);sl*=mix(.45,.02,pd);gRefl=mix(.42,1.,pd)*(1.-paint*.3);
   vec2 rc=w*2.6;vec2 ci=floor(rc),cf=fract(rc)-.5;float rt=fract(uTime*1.3+h12(ci)),rr=length(cf+(h22(ci)-.5)*.4);sl+=normalize(cf+1e-4)*sin((rr-rt*.5)*38.)*smoothstep(.12,.0,abs(rr-rt*.5))*(1.-rt)*.16*pd*smoothstep(35.,8.,D);}
 }
 if(onA<1.){
  vec2 gs;vec3 g=grassAt(w,1.,D,gs);float r=.95,sp=.3;
  float mow=smoothstep(-.1,.1,sin(s*.42))*.10;g*=1.03-mow;
  float gm=smoothstep(.42,.58,sign(l)*vA.y+(vn(w*1.3)-.5)*.25)*smoothstep(9.2,9.5,al+wob);
  if(gm>0.){vec4 v=S2(tGrav,w*.9),v2=S2(tGrav,w.yx*.23);vec3 gc=vec3(.33,.265,.185)*v.z*mix(1.,v2.z,.5)*mix(.8,1.15,fbm(w*.3));g=mix(g,gc,gm);gs=mix(gs,v.xy*1.7+v2.xy*.8,gm);sp=mix(sp,.6,gm);}
  g=mix(g,uDry*.75,smoothstep(.7,.0,al-edge)*.55*vn(w*2.));if(uWet>.5)g*=.68;
  onRoad=onA;col=mix(g,col,onA);sl=mix(gs,sl,onA);gRough=mix(r,gRough,onA);gSpec=mix(sp,1.,onA);
 }
 diffuseColor.rgb=col;}`], useRough, useNormal, softSpec, ['#include <dithering_fragment>', 'gl_FragColor.a=1.-.45*gRefl*onRoad;']]
  }, ex);
  const kerb = std({}, {
    key: 'kerb', v: vAux, f: [[FRAG_HEAD[0], FRAG_HEAD[1] + 'varying vec4 vA;varying vec2 vG;uniform vec3 uK1,uK2;'],
    ['#include <map_fragment>', `
float gRough=.6,gSpec=1.;vec2 sl;{vec2 w=vFogV.xz+cameraPosition.xz;float s=vG.y,al=abs(vG.x);vec4 c=S2(tConc,w*.8);
 float f=s/2.5,fr=abs(fract(f)-.5)*2.-.5,aa=fwidth(f)*2.;float st=mix(.5,clamp(fr/max(aa,1e-4)+.5,0.,1.),clamp(1.5-aa,0.,1.));
 vec3 p=mix(uK1,uK2,st);float wear=smoothstep(.46,.74,vn(vec2(al*5.,s*.7))*.35+vn(w*13.)*.35+vn(w*41.)*.3+c.z*.05);p=mix(p,vec3(.21,.20,.185),wear*.55);p*=mix(1.,.80,vn(w*1.1));
 float rub=smoothstep(8.1,7.0,al)*(.35+.65*vn(vec2(al*9.,s*.12)));p*=1.-rub*.62;p*=mix(.85,1.05,c.z);
 float rd=smoothstep(30.,6.,length(vFogV));float t=fract(s*2.4);p*=1.-.28*rd*smoothstep(.70,.95,t);
 diffuseColor.rgb=p*(1.-uWet*.35);gRough=mix(mix(.52,.8,wear),.16,uWet);sl=c.xy*.5;sl+=vFogV.xz*0.;}`], useRough, useNormal]
  }, ex);
  const terrain = std({ roughness: 1 }, {
    key: 'terrain', f: [FRAG_HEAD, ['#include <map_fragment>', `
float gRough=.96,gSpec=.25;vec2 sl;{vec2 w=vFogV.xz+cameraPosition.xz;float D=length(vFogV);vec4 F=texture2D(uField,(w-uBox.xy)*uBox.zw);
 vec3 g=grassAt(w,smoothstep(40.,14.,F.x),D,sl);float path=smoothstep(1.4,.6,abs(F.x-18.5+vn(w*.2)*1.6));g=mix(g,uDry*.9,path*.55*(.4+.6*vn(w*1.5)));
 g=mix(g,vec3(.050,.046,.022)*(.6+.8*vn(w*3.)),smoothstep(.25,.8,F.a)*.6);g*=1.-F.a*.62;if(uWet>.5)g*=.68;diffuseColor.rgb=g;}`], useRough, useNormal, softSpec]
  }, ex);
  const paved = std({}, {
    key: 'paved', f: [FRAG_HEAD, ['#include <map_fragment>', `
float gRough=.85,gSpec=1.;vec2 sl;{vec2 w=vFogV.xz+cameraPosition.xz;vec4 a=S2(tAsph,w*.5),b=S2(tConc,w*.07);float m=fbm(w*.13);
 diffuseColor.rgb=vec3(.135,.130,.120)*mix(.8,1.2,m)*mix(1.,a.z,.6)*b.z;sl=a.xy*.6;if(uWet>.5){float pd=smoothstep(.42,.6,m);diffuseColor.rgb*=.5;gRough=mix(.32,.05,pd);sl*=.2;}}`], useRough, useNormal]
  }, ex);
  return { road, kerb, terrain, paved, ex };
}

export function buildGround(tr, F, mats, grp) {
  const add = (g, m, o = {}) => { const e = new T.Mesh(g, m); e.receiveShadow = true; e.castShadow = !!o.cast; e.matrixAutoUpdate = false; if (o.order) e.renderOrder = o.order; grp.add(e); return e; };
  const L = [16.6, 15.2, 13.6, 12, 10.4, 9.3, 8.45, 7, 4.6, 2.3], prof = [...L.map(v => v), 0, ...L.slice().reverse().map(v => -v)];
  const yOf = (p, l) => { const a = Math.abs(l); if (a <= 8.45) return .02 - a * a * .0006; const x = p.x + p.rx * l, z = p.z + p.rz * l; return F.surf(x, z, a, p.y, p.flat) - p.y + .02 - (a > 16 ? .9 : 0); };
  for (const g of sweep(tr, p => prof.map(l => [l, yOf(p, l)]), { aux: true, up: true })) { fixUp(g); add(g, mats.road); }
  for (const sd of [1, -1]) {
    const k = [[6.98, -.03], [7.02, .028], [7.35, .062], [7.75, .088], [8.1, .098], [8.34, .075], [8.42, -.06]].map(([l, y]) => [l * sd, y]);
    for (const g of sweep(tr, p => k.map(([l, y]) => [l, y * Math.min(1, p.kerb * 1.6) - (p.kerb < .02 ? .1 : 0)]), { aux: true, flip: sd > 0 ? false : true, use: (p, i) => p.kerb > .02 || tr.road[(i + 1) % tr.road.length].kerb > .02 })) { fixUp(g); add(g, mats.kerb); }
    // Paved paddock / grandstand apron
    for (const g of sweep(tr, p => [[sd * 13.4, .02], [sd * 20, .025], [sd * 33, .025], [sd * 33.2, -.5]], { up: true, flip: sd < 0, use: (p, i) => p.flat > .99 && tr.road[(i + 1) % tr.road.length].flat > .99 })) { fixUp(g); add(g, mats.paved); }
  }
  // Terrain: fine chunks beside the circuit, coarse ones elsewhere, with skirts hiding the joins.
  const S = 128;
  for (let x = F.x0; x < F.x1 - 1; x += S) for (let z = F.z0; z < F.z1 - 1; z += S) {
    let near = 99; for (let a = 0; a <= 4; a++) for (let b = 0; b <= 4; b++) near = Math.min(near, F.dist(x + a * S / 4, z + b * S / 4));
    const n = near < 63 ? 32 : 8, sx = Math.min(S, F.x1 - x) / n, sz = Math.min(S, F.z1 - z) / n, m = n + 3, pos = new Float32Array(m * m * 3), nor = new Float32Array(m * m * 3), idx = [];
    for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) {
      const ii = clamp(i - 1, 0, n), jj = clamp(j - 1, 0, n), X = x + ii * sx, Z = z + jj * sz, sk = ii !== i - 1 || jj !== j - 1, o = (j * m + i) * 3, h = F.terrain(X, Z);
      pos[o] = X; pos[o + 1] = h - (sk ? 1.5 : 0); pos[o + 2] = Z; const e = 4, a = F.ground(X + e, Z) - F.ground(X - e, Z), b = F.ground(X, Z + e) - F.ground(X, Z - e), l = Math.hypot(a, 2 * e, b); nor[o] = -a / l; nor[o + 1] = 2 * e / l; nor[o + 2] = -b / l;
      if (i < m - 1 && j < m - 1) { const q = j * m + i; idx.push(q, q + m, q + 1, q + 1, q + m, q + m + 1); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setIndex(idx); add(g, mats.terrain);
  }
}
/** Make sure a swept surface faces the sky, whichever side of the track it is on. */
export function fixUp(g) { const n = g.attributes.normal, ix = g.index, p = g.attributes.position; if (!ix) return; const v = i => new T.Vector3().fromBufferAttribute(p, i); let s = 0; for (let i = 0; i < Math.min(ix.count, 60); i += 3) { const a = v(ix.getX(i)), b = v(ix.getX(i + 1)), c = v(ix.getX(i + 2)); s += b.sub(a).cross(c.sub(a)).y; } if (s < 0) { const a = ix.array; for (let i = 0; i < a.length; i += 3) { const t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; } for (let i = 0; i < n.array.length; i++) if (i % 3 !== 1 || n.array[i] < 0) n.array[i] *= -1; } }

/** Rolling country beyond the raster, out to the horizon. */
export function buildHorizon(tr, F, mats, grp, th) {
  const cx = (F.x0 + F.x1) / 2, cz = (F.z0 + F.z1) / 2, hx = (F.x1 - F.x0) / 2, hz = (F.z1 - F.z0) / 2, A = 144, E = [0, 40, 120, 260, 480, 800, 1250, 1800, 2500, 3400, 4600, 6200, 8000], pos = [], idx = [];
  const wv = (x, z) => Math.sin(x * .0011 + 1.3) * Math.cos(z * .0013 - .4) + .5 * Math.sin(x * .0031 - z * .0021) + .25 * Math.sin(x * .0067 + z * .0083) + .12 * Math.sin(x * .017 - z * .013);
  for (const e of E) for (let i = 0; i <= A; i++) {
    const t = i / A * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), k = Math.min(hx / Math.max(1e-6, Math.abs(c)), hz / Math.max(1e-6, Math.abs(s))), x = cx + c * (k + e), z = cz + s * (k + e);
    let h = mix(tr.height(x, z), 0, sstep(200, 1500, e)) + sstep(100, 2600, e) * (wv(x, z) * 46 * (.4 + th.hill * .6) + 26);
    if (th.hill === 1) h += sstep(2600, 7600, e) * Math.max(0, .55 + .6 * Math.sin(t * 5.3 + 1) * Math.sin(t * 13 + 2) + .3 * Math.sin(t * 31)) * 620 * Math.max(0, Math.sin(t * .5 + .3)) ** 1.5;
    pos.push(x, h - (e ? 0 : .35), z);
  }
  const w = A + 1; for (let j = 0; j < E.length - 1; j++) for (let i = 0; i < A; i++) { const q = j * w + i; idx.push(q, q + 1, q + w, q + 1, q + w + 1, q + w); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); fixUp(g);
  const m = std({ roughness: 1 }, { key: 'hills', f: [FRAG_HEAD, ['#include <map_fragment>', `float gSpec=.2;{vec2 w=vFogV.xz+cameraPosition.xz;vec2 sl;vec3 g=grassAt(w,0.,900.,sl);
 vec2 c=floor(w/170.+vn(w*.004)*1.2);float f=h12(c);g=mix(g,mix(uDry*1.1,uGrass*1.1,h12(c+4.)),.6);float wd=smoothstep(.44,.56,fbm(w*.0021+7.)+(vn(w*.03)-.5)*.1);float tx=vn(w*.13)*.6+vn(w*.31)*.4;
 g=mix(g,vec3(.018,.034,.011)*(.45+1.1*tx),wd);diffuseColor.rgb=g;}`], softSpec] }, mats.ex);
  const e = new T.Mesh(g, m); e.frustumCulled = false; e.matrixAutoUpdate = false; grp.add(e);
}

/** Real blades that travel with the camera; the vertex shader wraps them over the ground raster. */
export function makeGrass(count, th) {
  const g = new T.InstancedBufferGeometry(), pos = [], tip = [], idx = [], R = rng(5);
  for (let b = 0; b < 6; b++) { const a = R() * 6.28, r = R() * .10, cx = Math.cos(a) * r, cz = Math.sin(a) * r, t = R() * 6.28, w = .009 + R() * .006, h = .6 + R() * .6, ln = (.2 + R() * .5), q = pos.length / 3; const dx = Math.cos(t) * w, dz = Math.sin(t) * w, lx = -Math.sin(t) * ln, lz = Math.cos(t) * ln; for (const [k, s] of [[0, 1], [0, -1], [.5, .8], [.5, -.8], [1, 0]]) { pos.push(cx + dx * s + lx * k * k * h * .5, k * h, cz + dz * s + lz * k * k * h * .5); tip.push(k); } idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2, q + 2, q + 3, q + 4); }
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('tip', new T.Float32BufferAttribute(tip, 1)); g.setIndex(idx);
  const off = new Float32Array(count * 4); for (let i = 0; i < off.length; i++) off[i] = R(); g.setAttribute('off', new T.InstancedBufferAttribute(off, 4)); g.instanceCount = count;
  const uR = { value: 44 }, m = std({ roughness: .8, side: T.DoubleSide }, {
    key: 'blades', v: [['#include <common>', `#include <common>\nattribute vec4 off;attribute float tip;uniform sampler2D uField;uniform vec4 uBox;uniform float uTime,uRg;uniform vec3 uCamD;varying vec2 vT;varying vec2 vW;`],
    ['#include <beginnormal_vertex>', 'vec3 objectNormal=normalize(vec3((off.z-.5)*.7,1.,(off.w-.5)*.7));'],
    ['#include <begin_vertex>', `vec2 cc=cameraPosition.xz+uCamD.xz*uRg*.42;vec2 w=mod(off.xy*uRg-cc,uRg)-uRg*.5+cc;vec4 F=textureLod(uField,(w-uBox.xy)*uBox.zw,0.);float rd=length(w-cc)/(uRg*.5);
float ok=smoothstep(8.75,9.1,F.x)*step(.55,F.z)*smoothstep(1.,.75,rd);float tall=mix(.095,.34,smoothstep(13.8,14.8,F.x))*(.55+.8*off.z);float ca=cos(off.w*6.28),sa=sin(off.w*6.28);
vec3 q=position;q.xz=mat2(ca,sa,-sa,ca)*q.xz*mix(1.6,2.4,step(14.,F.x));float wind=sin(uTime*2.1+w.x*.35+w.y*.22)+.5*sin(uTime*5.3+w.x*1.7);q.xz+=vec2(.05,.03)*wind*tip*tip;
vec3 transformed=vec3(w.x+q.x,F.y+q.y*tall*ok-(1.-step(.01,ok))*9.,w.y+q.z);vT=vec2(tip,off.z);vW=w;`]],
    f: [[FRAG_HEAD[0], FRAG_HEAD[1] + 'varying vec2 vT;varying vec2 vW;'], ['#include <map_fragment>', `float gSpec=.35;vec2 sl;{vec4 F=texture2D(uField,(vW-uBox.xy)*uBox.zw);vec3 g=grassAt(vW,smoothstep(40.,14.,F.x),0.,sl);float lu=dot(g,vec3(.3,.6,.1));vec3 c=mix(uGrass,uDry,vT.y*vT.y*.5)*1.25;diffuseColor.rgb=mix(c,g,.4)*mix(.42,1.55,vT.x)*(1.-F.a*.6);}`],
    ['#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);nonPerturbedNormal=normal;'], softSpec]
  }, {});
  const mesh = new T.Mesh(g, m); mesh.frustumCulled = false; mesh.receiveShadow = true; m.userData.uRg = uR;
  return { mesh, attach(ex) { const o = m.onBeforeCompile; m.onBeforeCompile = s => { o(s); Object.assign(s.uniforms, ex, { uRg: uR }); }; } };
}
