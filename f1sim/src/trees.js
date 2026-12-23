// Trees: full leaf-card models near the camera, lit impostors rendered from those same models further out.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { U, std, patch, rng, mix, clamp } from './core.js';

function leafTexture(conifer) {
  const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), R = rng(conifer ? 8 : 3);
  if (conifer) {
    x.translate(n / 2, n); x.lineCap = 'round'; x.strokeStyle = '#4a3a26'; x.lineWidth = 5; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -n * .93); x.stroke();
    for (let i = 0; i < 26; i++) { const y = -n * (.05 + i / 26 * .87), l = n * .46 * (1 - (i / 26) ** 1.6) * (.75 + R() * .3); for (const s of [-1, 1]) { const ex = s * l, ey = y - l * .55; for (let k = 0; k < 30; k++) { const t = k / 30, px = ex * t, py = mix(y, ey, t), g = 70 + R() * 75; x.strokeStyle = `rgb(${g * .60 | 0},${g * .92 | 0},${g * .46 | 0})`; x.lineWidth = 1.6; for (const q of [-1, 1]) { const a = Math.atan2(ey - y, ex) + q * .85, w = 13 * (1 - t * .5); x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * w, py + Math.sin(a) * w); x.stroke(); } } } }
  } else {
    const cl = Array.from({ length: 13 }, (_, i) => { const a = i * 2.4 + R(), r = (i ? .16 + .22 * R() : 0) * n; return [n / 2 + Math.cos(a) * r, n / 2 + Math.sin(a) * r, (.055 + R() * .05) * n]; });
    for (let i = 0; i < 330; i++) { const q = cl[i % 13], a = R() * 6.28, r = Math.sqrt(R()) * q[2] * 1.25, px = q[0] + Math.cos(a) * r, py = q[1] + Math.sin(a) * r, g = 78 + R() * 62 + (i / 330) * 26, w = 5.5 + R() * 5; x.save(); x.translate(px, py); x.rotate(R() * 6.28); x.fillStyle = `rgb(${g * (.70 + R() * .16) | 0},${g * .94 | 0},${g * .44 | 0})`; x.beginPath(); x.moveTo(-w, 0); x.quadraticCurveTo(0, -w * .75, w, 0); x.quadraticCurveTo(0, w * .75, -w, 0); x.fill(); x.strokeStyle = 'rgba(210,230,140,.25)'; x.lineWidth = 1; x.beginPath(); x.moveTo(-w, 0); x.lineTo(w, 0); x.stroke(); x.restore(); }
  }
  // Spread leaf colour into transparent texels so mip levels keep a green edge.
  const im = x.getImageData(0, 0, n, n), d = im.data; for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 8) { d[i] = conifer ? 50 : 70; d[i + 1] = conifer ? 74 : 92; d[i + 2] = conifer ? 38 : 42; }
  const t = new T.DataTexture(new Uint8Array(d.buffer), n, n, T.RGBAFormat); t.colorSpace = T.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = 4; t.flipY = false; t.needsUpdate = true; return t;
}

function limb(a, b, ra, rb, n = 6) { const d = b.clone().sub(a), l = d.length(), g = new T.CylinderGeometry(rb, ra, l, n, 1, true); g.translate(0, l / 2, 0); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())); g.translate(a.x, a.y, a.z); return g; }

/** Unit-height tree: [wood, leaves]. */
function treeModel(seed, conifer) {
  const R = rng(seed), V = (x, y, z) => new T.Vector3(x, y, z), wood = [], P = [], N = [], UV = [], CO = [], I = [];
  const card = (c, r, up, nr, sh, w, h) => { const q = P.length / 3; for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const p = c.clone().addScaledVector(r, (u - .5) * w).addScaledVector(up, (conifer ? v : v - .5) * h); P.push(p.x, p.y, p.z); N.push(nr.x, nr.y, nr.z); UV.push(u, conifer ? 1 - v : v); CO.push(sh, sh, sh); } I.push(q, q + 1, q + 2, q, q + 2, q + 3); };
  if (conifer) {
    wood.push(limb(V(0, 0, 0), V(0, .97, 0), .016, .002, 6)); const tiers = 27;
    for (let i = 0; i < tiers; i++) { const t = i / (tiers - 1), y = mix(.10, .93, t), len = mix(.175, .030, t ** .9) * (.72 + R() * .5), m = Math.round(mix(9, 5, t)); for (let k = 0; k < m; k++) { const a = k / m * 6.283 + i * 1.1 + R() * .4, dr = -.42 - R() * .28 + t * .75, out = V(Math.cos(a), dr, Math.sin(a)).normalize(), side = V(-Math.sin(a), (R() - .5) * .5, Math.cos(a)).normalize(); const nr = V(Math.cos(a), .55, Math.sin(a)).normalize(), sh = mix(.55, 1, t) * (.8 + R() * .3), vs = side.clone().cross(out).normalize(); card(V(0, y, 0), side, out, nr, sh, len * .8, len); card(V(0, y, 0), vs.lerp(side, (R() - .5) * .9).normalize(), out, nr, sh * .85, len * .62, len * .97); } }
    card(V(0, .90, 0), V(1, 0, 0), V(0, 1, 0), V(0, 1, 0), 1, .05, .10);
  } else {
    const top = V((R() - .5) * .05, .46, (R() - .5) * .05); wood.push(limb(V(0, -.01, 0), V(0, .2, 0), .026, .018, 8), limb(V(0, .2, 0), top, .018, .010, 7));
    const blobs = [[V(0, .70, 0), V(.25, .26, .25)]]; const nb = 6 + (R() * 3 | 0);
    for (let i = 0; i < nb; i++) { const a = i / nb * 6.283 + R(), r = .15 + R() * .09, y = .43 + R() * .32, e = V(Math.cos(a) * r, y, Math.sin(a) * r); wood.push(limb(V(0, .22 + R() * .2, 0), e, .009, .003, 5)); const s = .115 + R() * .07; blobs.push([e, V(s, s * .85, s)]); }
    for (const [c, s] of blobs) { const m = s.x > .2 ? 210 : 62; for (let i = 0; i < m; i++) { const z = R() * 2 - 1, a = R() * 6.283, q = Math.sqrt(1 - z * z), dir = V(q * Math.cos(a), z, q * Math.sin(a)), rad = .55 + .50 * R(), p = c.clone().add(V(dir.x * s.x * rad, dir.y * s.y * rad, dir.z * s.z * rad)); const nr = p.clone().sub(V(0, .56, 0)).normalize().lerp(dir, .45).normalize(); const r = V(R() - .5, R() - .5, R() - .5).cross(dir).normalize(), up = dir.clone().cross(r).lerp(V(0, 1, 0), .25).normalize(); const w = .075 + R() * .045; card(p, r, up, nr, clamp(.42 + (p.y - .35) * .75 + (rad - .7) * .7, .3, 1.05) * (.86 + R() * .22), w, w); } }
  }
  const w = mergeGeometries(wood.map(g => g.toNonIndexed())), l = new T.BufferGeometry(); l.setAttribute('position', new T.Float32BufferAttribute(P, 3)); l.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); l.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); l.setAttribute('color', new T.Float32BufferAttribute(CO, 3)); l.setIndex(I); return [w, l];
}

const VARIANTS = [[11, 0], [29, 0], [47, 0], [5, 1], [83, 1]], NV = VARIANTS.length, IW = 256, IH = 512, HALF = .30;
export class Trees {
  constructor(r) {
    this.r = r; this.leaf = [leafTexture(false), leafTexture(true)]; this.models = VARIANTS.map(([s, c]) => treeModel(s, c)); this.center = new T.Vector2(1e9, 0); this.near = 110; this.maxNear = 220;
    const wind = ['#include <begin_vertex>', `#include <begin_vertex>
vec3 wo=vec3(instanceMatrix[3].x,0.,instanceMatrix[3].z);float wq=uTime*1.7+wo.x*.13+wo.z*.09;transformed.xz+=vec2(sin(wq),cos(wq*.8))*.004*position.y*position.y+vec2(sin(uTime*4.1+position.y*40.+wo.x),cos(uTime*3.7+position.x*50.))*.0016;`];
    this.woodM = std({ color: 0x4a3c2e, roughness: .95 }, { key: 'wood' });
    this.leafM = this.leaf.map(map => std({ map, alphaTest: .42, side: T.DoubleSide, vertexColors: true, roughness: .72 }, {
      key: 'leaf', v: [['#include <common>', '#include <common>\nuniform float uTime;'], wind], f: [['#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);nonPerturbedNormal=normal;'],
      ['#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor*=.45;'],
      ['#include <lights_fragment_end>', `#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0
{float bk=pow(max(dot(normalize(-vViewPosition),directionalLights[0].direction),0.),3.);reflectedLight.directDiffuse+=directLight.color*diffuseColor.rgb*vec3(1.1,1.05,.45)*(.10+.42*bk)*.20;}
#endif`]]
    }));
    this.depthM = this.leaf.map(map => new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map, alphaTest: .42, side: T.DoubleSide }));
    this.bakeImpostors();
    this.farM = std({ map: this.atlas.texture, alphaTest: .40, roughness: .8 }, {
      key: 'impostor', v: [['#include <common>', '#include <common>\nattribute vec4 inst;attribute vec4 inst2;uniform vec2 uTC;uniform float uNear;varying vec3 vR;varying vec2 vTi;'],
      ['#include <uv_vertex>', `vec3 toC=cameraPosition-inst.xyz;toC.y=0.;float dC=length(toC);vec3 fz=toC/max(dC,.01);vec3 fx=vec3(fz.z,0.,-fz.x);vR=fx;float flip=inst2.y>.5?1.:0.;vec2 q=uv;vMapUv=vec2((inst2.x+mix(q.x,1.-q.x,flip))/${NV}.,q.y);vTi=vec2(inst2.z,flip);`],
      ['#include <beginnormal_vertex>', 'vec3 objectNormal=fz;'],
      ['#include <begin_vertex>', `vec3 transformed=inst.xyz+(fx*(uv.x-.5)*${HALF * 2}+vec3(0.,uv.y,0.)*1.02)*inst.w;if(distance(inst.xz,uTC)<uNear&&inst2.w<.5)transformed=vec3(0.,-9999.,0.);`]],
      f: [['#include <common>', '#include <common>\nvarying vec3 vR;varying vec2 vTi;uniform sampler2D uNA;'],
      ['#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb*=vTi.x;'],
      ['#include <normal_fragment_begin>', 'vec3 nt=texture2D(uNA,vMapUv).xyz*2.-1.;if(vTi.y>.5)nt.x=-nt.x;vec3 fzz=vec3(-vR.z,0.,vR.x);vec3 normal=normalize(mat3(viewMatrix)*(vR*nt.x+vec3(0.,1.,0.)*nt.y+fzz*nt.z));vec3 nonPerturbedNormal=normal;float faceDirection=1.;'],
      ['#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor*=.3;']]
    }, { uNA: { value: this.natlas.texture }, uTC: { value: this.center }, uNear: this.uNear = { value: this.near } });
    this.farM.alphaToCoverage = true;
  }
  bakeImpostors() {
    const o = { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, samples: 4 };
    this.atlas = new T.WebGLRenderTarget(IW * NV, IH, { ...o, colorSpace: T.NoColorSpace }); this.natlas = new T.WebGLRenderTarget(IW * NV, IH, o);
    const sc = new T.Scene(), cam = new T.OrthographicCamera(-HALF, HALF, 1.02, 0, .1, 10); cam.position.z = 5; const r = this.r, cc = r.getClearColor(new T.Color()), ca = r.getClearAlpha();
    const mk = (nm, map, col) => new T.ShaderMaterial({ side: T.DoubleSide, toneMapped: false, uniforms: { map: { value: map }, col: { value: col } }, vertexShader: `varying vec2 u;varying vec3 n,c;${map ? 'attribute vec3 color;' : ''}void main(){u=uv;n=normal;c=${map ? 'color' : 'vec3(1.)'};gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `varying vec2 u;varying vec3 n,c;uniform sampler2D map;uniform vec3 col;void main(){vec4 t=${map ? 'texture2D(map,u)' : 'vec4(col,1.)'};if(t.a<.42)discard;gl_FragColor=${nm ? 'vec4(normalize(n)*.5+.5,1.)' : 'vec4(t.rgb*c,1.)'};}` });
    for (const [t, nm] of [[this.atlas, 0], [this.natlas, 1]]) {
      t.scissorTest = true; this.models.forEach(([w, l], i) => {
        const con = VARIANTS[i][1]; sc.clear(); sc.add(new T.Mesh(w, mk(nm, null, new T.Color(.055, .040, .026))), new T.Mesh(l, mk(nm, this.leaf[con]))); t.viewport.set(i * IW, 0, IW, IH); t.scissor.set(i * IW, 0, IW, IH);
        r.setClearColor(nm ? new T.Color(.5, .75, .75) : con ? new T.Color(.022, .036, .013) : new T.Color(.050, .075, .018), 0); r.setRenderTarget(t); r.clear(); const ac = r.autoClear; r.autoClear = false; r.render(sc, cam); r.autoClear = ac;
      });
    }
    r.setRenderTarget(null); r.setClearColor(cc, ca);
  }
  /** list: [x,y,z,height,variant,tint,rot] */
  populate(list, grp) {
    this.dispose(); this.list = list; const n = list.length, q = new T.PlaneGeometry(1, 1), g = new T.InstancedBufferGeometry(); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('normal', q.attributes.normal); g.setAttribute('uv', q.attributes.uv);
    const a = new Float32Array(n * 4), b = new Float32Array(n * 4); list.forEach((t, i) => { a.set([t[0], t[1], t[2], t[3]], i * 4); b.set([t[4], i & 1, t[5], 0], i * 4); }); g.setAttribute('inst', new T.InstancedBufferAttribute(a, 4)); g.setAttribute('inst2', this.flag = new T.InstancedBufferAttribute(b, 4)); g.instanceCount = n;
    this.far = new T.Mesh(g, this.farM); this.far.frustumCulled = false; grp.add(this.far);
    this.meshes = this.models.map(([w, l], i) => { const c = VARIANTS[i][1], A = new T.InstancedMesh(w, this.woodM, this.maxNear), B = new T.InstancedMesh(l, this.leafM[c], this.maxNear); B.customDepthMaterial = this.depthM[c]; B.setColorAt(0, new T.Color(1, 1, 1)); for (const m of [A, B]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.count = 0; grp.add(m); m.onBeforeShadow = (r, o, c, sc) => { if (sc.right < 20) { m.userData.n = m.count; m.count = m.userData.close || 0; } }; m.onAfterShadow = (r, o, c, sc) => { if (sc.right < 20) m.count = m.userData.n; }; } return [A, B]; });
    this.center.set(1e9, 0);
  }
  update(cam, near) {
    if (!this.list) return; this.uNear.value = near; if (Math.hypot(cam.x - this.center.x, cam.z - this.center.y) < 9 && this.near === near) return; this.near = near; this.center.set(cam.x, cam.z);
    const cnt = this.meshes.map(() => 0), M = new T.Matrix4(), Q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0), S = new T.Vector3(), P = new T.Vector3(), c = new T.Color(); let dirty = false; const close = cnt.slice();
    for (const pass of [0, 1]) this.list.forEach((t, i) => { const dd = Math.hypot(t[0] - cam.x, t[2] - cam.z); if ((dd < 52 ? 0 : 1) !== pass) return; const inR = dd < near, v = t[4]; let over = 0; if (inR) { if (cnt[v] < this.maxNear) { M.compose(P.set(t[0], t[1], t[2]), Q.setFromAxisAngle(Y, t[6]), S.setScalar(t[3])); const [A, B] = this.meshes[v]; A.setMatrixAt(cnt[v], M); B.setMatrixAt(cnt[v], M); B.setColorAt(cnt[v], c.setScalar(t[5])); cnt[v]++; if (!pass) close[v]++; } else over = 1; } if (this.flag.array[i * 4 + 3] !== over) { this.flag.array[i * 4 + 3] = over; dirty = true; } });
    if (dirty) this.flag.needsUpdate = true; this.meshes.forEach(([A, B], i) => { A.count = B.count = cnt[i]; A.userData.close = B.userData.close = close[i]; A.instanceMatrix.needsUpdate = B.instanceMatrix.needsUpdate = true; B.instanceColor.needsUpdate = true; });
  }
  dispose() { if (!this.meshes) return; for (const p of this.meshes) for (const m of p) { m.removeFromParent(); m.dispose(); } this.far.removeFromParent(); this.far.geometry.dispose(); this.meshes = null; }
}

export function plant(tr, F, th, count) {
  const R = rng(tr.selected * 77 + 13), list = [], { road, step } = tr, n = (x, z) => .5 + .25 * (Math.sin(x * .013 + 2) * Math.cos(z * .011 + 1) + Math.sin(x * .0047 - z * .0062 + tr.selected * 3) + .5 * Math.sin(x * .031 + z * .027)); let tries = 0;
  while (list.length < count && tries++ < count * 9) {
    let x, z, edge = R() < .62; if (edge) { const p = road[R() * road.length | 0], sd = R() < .5 ? -1 : 1, l = sd * (21 + R() ** 1.7 * 120), a = (R() - .5) * 4; x = p.x + p.rx * l + Math.sin(p.a) * a; z = p.z + p.rz * l + Math.cos(p.a) * a; } else { x = mix(F.x0 + 8, F.x1 - 8, R()); z = mix(F.z0 + 8, F.z1 - 8, R()); }
    if (x < F.x0 || x > F.x1 || z < F.z0 || z > F.z1) continue; const d = F.dist(x, z), f = F.s(F.f, x, z); if (d < 20 || (f > .02 && d < 63)) continue;
    const den = n(x, z); if (den < th.forest - (edge ? .06 : 0) && R() > .05) continue;
    const con = R() < th.conifer, v = con ? 3 + (R() * 2 | 0) : R() * 3 | 0, h = (con ? 13 + R() * 13 : 8.5 + R() * 9) * (d < 27 ? .78 : 1); list.push([x, F.ground(x, z) - .15, z, h, v, .74 + R() * .42, R() * 6.28]); F.shade(x + U.uSun.value.x * -h * .12, z + U.uSun.value.z * -h * .12, h * .42, con ? .45 : .5);
  }
  return list;
}
