// APEX 3D renderer. The game loop owns physics and HUD; this draws the world from its state.
import * as T from 'three';
import { installRaceWorld } from './race-world.js';
import { U, LOOKS, Sky, bakeSurfaces, rng, clamp, mix, std, pass, draw } from './core.js';
import { THEME, analyse, Field, groundMaterials, buildGround, buildHorizon, makeGrass } from './track.js';
import { Trees, plant } from './trees.js';
import { buildScenery } from './scenery.js';
import { Car, mirrorMat } from './car.js';
import { Post } from './post.js';
import { installVegas } from './vegas.js';

const TIER = [
  { shadows: [], size: 0, msaa: 0, ao: 0, mb: 0, bloom: 0, grass: 0, near: 26, sky: 1024, steps: 26, tex: 512 },
  { shadows: [13, 75], size: 1536, msaa: 4, ao: 0, mb: 0, bloom: 5, grass: 7000, near: 60, sky: 2048, steps: 34, tex: 512 },
  { shadows: [10, 42, 170], size: 2048, msaa: 4, ao: 1, mb: 1, bloom: 6, grass: 26000, near: 100, sky: 3072, steps: 46, tex: 1024 },
  { shadows: [10, 46, 210], size: 3072, msaa: 4, ao: 1, mb: 1, bloom: 6, grass: 60000, near: 150, sky: 4096, steps: 64, tex: 1024 }
];
const TREES = [900, 3200, 7500, 14000];

class Particles {
  constructor(scene) {
    const n = this.n = 700; this.p = new Float32Array(n * 3); this.v = new Float32Array(n * 3); this.a = new Float32Array(n * 4); this.life = new Float32Array(n); this.max = new Float32Array(n).fill(1); this.kind = new Uint8Array(n); this.i = 0; this.R = rng(9);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(this.p, 3)); g.setAttribute('aD', new T.BufferAttribute(this.a, 4)); this.scale = { value: 500 };
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, uniforms: { uSc: this.scale, uL: this.light = { value: new T.Vector3(1, 1, 1) } }, vertexShader: 'attribute vec4 aD;uniform float uSc;varying vec4 d;void main(){d=aD;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(aD.x*uSc/max(-p.z,.4),420.);if(aD.y<=0.)gl_Position=vec4(2.,2.,2.,1.);}', fragmentShader: 'varying vec4 d;uniform vec3 uL;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;if(d.z>1.5){float k=(1.-r)*d.y;gl_FragColor=vec4(vec3(9.,3.6,.9)*k,k*.4);}else{float a=pow(1.-r,1.6)*d.y;vec3 c=d.z>.5?vec3(.30,.23,.15):vec3(.62,.66,.70);gl_FragColor=vec4(c*uL*a,a);}}' });
    this.m = new T.Points(g, m); this.m.frustumCulled = false; this.m.renderOrder = 9; scene.add(this.m);
  }
  emit(k, x, y, z, vx, vy, vz, life, size, al) { const i = this.i = (this.i + 1) % this.n; this.p.set([x, y, z], i * 3); this.v.set([vx, vy, vz], i * 3); this.life[i] = this.max[i] = life; this.kind[i] = k; this.a.set([size, al, k, al], i * 4); }
  step(dt) { for (let i = 0; i < this.n; i++) { if (this.life[i] <= 0) { this.a[i * 4 + 1] = 0; continue; } this.life[i] -= dt; const t = clamp(this.life[i] / this.max[i], 0, 1), k = this.kind[i], j = i * 3; const dr = Math.exp(-dt * (k === 2 ? .8 : 2.2)); this.v[j] *= dr; this.v[j + 2] *= dr; this.v[j + 1] -= dt * (k === 2 ? 9 : .25); for (let q = 0; q < 3; q++) this.p[j + q] += this.v[j + q] * dt; if (k !== 2) this.a[i * 4] += dt * 3.2; this.a[i * 4 + 1] = this.a[i * 4 + 3] * (k === 2 ? t : t * t); } this.m.geometry.attributes.position.needsUpdate = this.m.geometry.attributes.aD.needsUpdate = true; }
}

class Gfx {
  constructor(canvas) {
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false }); if (!r.capabilities.isWebGL2) throw Error('WebGL2 needed');
    if (!r.extensions.has('EXT_color_buffer_float') && !r.extensions.has('EXT_color_buffer_half_float')) throw Error('HDR targets unavailable'); r.extensions.get('OES_texture_float_linear');
    r.setPixelRatio(1); r.toneMapping = T.NoToneMapping; r.outputColorSpace = T.LinearSRGBColorSpace; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.info.autoReset = false; r.debug.checkShaderErrors = !!window.APEX_DEBUG;
    this.maxS = r.capabilities.maxSamples; this.scene = new T.Scene(); this.scene.fog = new T.FogExp2(0xffffff, .001); this.cam = new T.PerspectiveCamera(60, 1, .3, 9500); this.post = new Post(r); this.world = null; this.cars = []; this.lights = []; this.tick = 0; this.lookKey = ''; this.parts = new Particles(this.scene); this.sunS = new T.Vector4(); this.canvas = canvas; this.lost = false;
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; }); canvas.addEventListener('webglcontextrestored', () => location.reload());
  }
  tier(i) { if (this.ti === i) return; this.ti = i; const t = this.t = TIER[i]; for (const l of this.lights) { this.scene.remove(l, l.target); l.shadow.map?.dispose(); l.dispose(); } this.lights = [];
    (t.shadows.length ? t.shadows : [0]).forEach((R, k) => { const l = new T.DirectionalLight(0xffffff, 1); if (R) { l.castShadow = true; const s = l.shadow, c = s.camera; s.mapSize.set(t.size, t.size); c.left = c.bottom = -R; c.right = c.top = R; c.near = 1; c.far = 900; s.normalBias = [.012, .05, .22][k] * (t.shadows.length < 3 && k ? 1.6 : 1); s.bias = -.00006 * (k + 1); s.radius = [1.6, 1.4, 1.1][k]; s.autoUpdate = false; c.updateProjectionMatrix(); } l.userData.R = R; this.scene.add(l, l.target); this.lights.push(l); });
    if (!this.tex) { this.tex = bakeSurfaces(this.r, t.tex); this.trees = new Trees(this.r); } this.grassN = -1; this.lookKey = ''; if (this.world) this.makeGrass(); }
  look(name, wet, range) {
    const key = name + wet + this.t.sky; U.uWet.value = wet ? 1 : 0; U.uFogD.value = .40 / range * (wet ? 2.3 : name === 'sunset' ? 1.35 : name === 'overcast' ? 1.5 : 1); if (key === this.lookKey) return; this.lookKey = key; const nm = wet && name === 'day' ? 'overcast' : name;
    if (!this.sky || this.sky.w !== this.t.sky) { if (this.sky) { this.scene.remove(this.sky.dome); this.sky.rt.dispose(); this.sky.env?.dispose(); } this.sky = new Sky(this.r, this.t.sky); this.scene.add(this.sky.dome); }
    const L = this.L = this.sky.bake(nm, wet, this.t.steps); this.scene.environment = this.sky.env.texture; this.lookName = nm; const k = wet ? .35 : 1.35; for (const l of this.lights) l.color.setRGB(L.sun[0] * k, L.sun[1] * k, L.sun[2] * k); const g = nm === 'overcast' || wet ? .55 : 1; this.parts.light.value.set(g * L.sun[0] * .28 + .3, g * L.sun[1] * .28 + .32, g * L.sun[2] * .28 + .36); for (const l of this.lights) l.shadow.needsUpdate = true;
  }
  makeGrass() { if (this.grassN === this.t.grass || !this.gm) return; this.grassN = this.t.grass; this.blades?.mesh.removeFromParent(); this.blades = null; if (!this.t.grass) return; const b = this.blades = makeGrass(this.t.grass, this.th); b.attach(this.gm.ex); this.world.add(b.mesh); }
  setTrack(tr, dens) {
    if (this.world) { this.trees.dispose(); this.scene.remove(this.world); const seen = new Set(); this.world.traverse(o => { o.geometry?.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.material && !seen.has(o.material)) { seen.add(o.material); if (o.material !== this.trees.farM) { o.material.map?.dispose(); o.material.dispose(); } } }); U.uField.value?.dispose(); }
    const g = this.world = new T.Group(), th = this.th = THEME[tr.selected]; this.scene.add(g); analyse(tr); const F = this.F = new Field(tr), list = tr.selected === 3 ? [] : plant(tr, F, th, TREES[dens]); F.texture(); this.gm = groundMaterials(this.tex, th, tr.length); buildGround(tr, F, this.gm, g); buildHorizon(tr, F, this.gm, g, th); this.mats = buildScenery(tr, F, this.tex, g, dens, th); this.trees.populate(list, g); this.grassN = -1; this.makeGrass(); this.cut = true; for (const l of this.lights) l.shadow.needsUpdate = true;
  }
  car(i) { while (this.cars.length <= i) { const c = new Car(this.cars.length); this.scene.add(c.group); this.cars.push(c); } return this.cars[i]; }
  fx(q, dt, wet) { if (dt <= 0 || q.v < 12) return; const P = this.parts, R = P.R, f = [Math.sin(q.a), Math.cos(q.a)], rt = [Math.cos(q.a), -Math.sin(q.a)]; const at = (l, z) => [q.x + rt[0] * l + f[0] * z, q.z + rt[1] * l + f[1] * z], d = Math.hypot(q.x - this.cam.position.x, q.z - this.cam.position.z); if (d > 160) return;
    if (wet && R() < q.v * dt * 1.1) { const s = R() < .5 ? .8 : -.8, [x, z] = at(s + (R() - .5) * .3, -2.1); P.emit(0, x, q.y + .3, z, f[0] * q.v * .45 + (R() - .5) * 4, 1.5 + R() * 2.4, f[1] * q.v * .45 + (R() - .5) * 4, .7 + R() * .5, .7, .20); }
    if (q.off && R() < q.v * dt * 1.2) { const [x, z] = at(R() < .5 ? .8 : -.8, -1.8); P.emit(1, x, q.y + .15, z, f[0] * q.v * .3 + (R() - .5) * 3, 1 + R() * 2, f[1] * q.v * .3 + (R() - .5) * 3, .8 + R() * .7, .6, .30); }
    if (!wet && q.v > 72 && Math.sin(U.uTime.value * 1.9 + q.index * 2.4) > .93) for (let k = 0; k < 3; k++) { const [x, z] = at((R() - .5) * .5, -1.6 - R() * .6); P.emit(2, x, q.y + .06, z, f[0] * q.v * .55 + (R() - .5) * 5, .8 + R() * 3, f[1] * q.v * .55 + (R() - .5) * 5, .25 + R() * .35, .035 + R() * .03, 1); } }
  render(s) {
    if (this.lost || !this.world) return; const { r, cam, t } = this, w = this.canvas.width, h = this.canvas.height, film = s.style === 'film', off = s.style === 'off'; r.setViewport(0, 0, w, h); r.info.reset(); U.uTime.value = s.time % 3600;
    this.post.size(w, h, off ? { msaa: Math.min(this.maxS, t.msaa), ao: 0, mb: 0, bloom: 0 } : { msaa: Math.min(this.maxS, t.msaa), ao: t.ao, mb: t.mb, bloom: t.bloom });
    cam.fov = s.fov; cam.aspect = w / h; cam.near = s.cockpit ? .06 : .25; cam.position.set(...s.eye); cam.up.set(s.lean || 0, 1, 0).normalize(); cam.lookAt(...s.target); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); const f = U.uCamD.value.set(s.target[0] - s.eye[0], 0, s.target[2] - s.eye[2]).normalize();
    let me = null; const used = new Set(); for (const q of s.cars) { const c = this.car(q.index); used.add(q.index); c.group.visible = true; if (q.player) { me = q; c.cockpit(); if (s.cockpit) c.screen(q.gear, q.mph, q.rpm, q.pos, q.lap); } c.set({ ...q, wet: s.wet }, s.dt, { cockpit: q.player && s.cockpit, halo: s.halo }); this.fx(q, s.dt, s.wet); } this.cars.forEach((c, i) => { if (!used.has(i)) c.group.visible = false; }); this.parts.step(s.dt); this.parts.scale.value = h / (2 * Math.tan(s.fov * Math.PI / 360));
    this.trees.update(cam.position, t.near); if (this.mats.start) this.mats.start.emissiveIntensity = s.lights ? 9 : 0;
    // Shadow cascades: snapped to texels so edges do not crawl; the wide one refreshes every third frame.
    this.tick++; const sun = U.uSun.value, X = new T.Vector3(0, 1, 0).cross(sun).normalize(), Y = sun.clone().cross(X); this.lights.forEach((l, k) => { const R = l.userData.R; if (R) { l.castShadow = s.shadows; if (k === 2 && !this.cut && this.tick % 3) return; const c = new T.Vector3(); if (k === 0 && me) c.set(me.x + f.x * 2, me.y, me.z + f.z * 2); else c.copy(cam.position).addScaledVector(f, R * .80); const tx = 2 * R / t.size, a = Math.round(c.dot(X) / tx) * tx, b = Math.round(c.dot(Y) / tx) * tx, d = c.dot(sun); c.set(0, 0, 0).addScaledVector(X, a).addScaledVector(Y, b).addScaledVector(sun, d); l.target.position.copy(c); l.shadow.needsUpdate = true; } else l.target.position.copy(cam.position); l.position.copy(l.target.position).addScaledVector(sun, 420); l.updateMatrixWorld(); l.target.updateMatrixWorld(); });
    // Working mirrors: a small rear view, refreshed every other frame in the cockpit.
    if (s.cockpit && me && !off && this.ti > 1) { this.mrt ||= new T.WebGLRenderTarget(512, 112, { type: T.HalfFloatType, samples: 4 }); this.mcam ||= new T.PerspectiveCamera(13, 512 / 112, .5, 3000); if (this.tick % 2 || this.cut) { const a = me.a, c = this.mcam, g = this.cars[me.index].group, b = this.blades?.mesh; c.position.set(me.x, me.y + 1.0, me.z).addScaledVector(new T.Vector3(Math.sin(a), 0, Math.cos(a)), -2.2); c.up.set(0, 1, 0); c.lookAt(c.position.x - Math.sin(a) * 40, c.position.y - 1.2, c.position.z - Math.cos(a) * 40); c.updateMatrixWorld(); g.visible = false; if (b) b.visible = false; const e = r.shadowMap.enabled, au = this.lights.map(l => l.shadow.needsUpdate); this.lights.forEach(l => l.shadow.needsUpdate = false); r.setRenderTarget(this.mrt); r.render(this.scene, c); r.setRenderTarget(null); this.lights.forEach((l, i) => l.shadow.needsUpdate = au[i]); g.visible = true; if (b) b.visible = true; } const m = mirrorMat(); if (!m.map) { m.map = this.mrt.texture; m.color.set(0xd8dde0); m.needsUpdate = true; } }
    const v = sun.clone().multiplyScalar(4000).add(cam.position).project(cam), fr = f.dot(sun) > 0 && Math.abs(v.x) < 1.3 && Math.abs(v.y) < 1.3 && v.z < 1; this.sunS.set(v.x * .5 + .5, v.y * .5 + .5, fr && film && !s.wet && this.lookName !== 'overcast' && this.lookName !== 'night' ? 1 : 0, 0);
    this.post.render(this.scene, cam, { dt: s.dt, cut: this.cut || s.cut, film, exposure: this.L.exp, sun: this.sunS }); this.cut = false; this.stats = r.info.render;
  }
}
installVegas(T,Gfx,Sky,U,THEME,std,pass,draw);
installRaceWorld(T,Gfx,U,std);
window.APEX3D = { create: c => new Gfx(c) };
