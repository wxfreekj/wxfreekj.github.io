// Shared pieces: shader patches (aerial fog, cascaded sun), noise, baked textures, baked sky.
import * as T from 'three';

export const U = {
  uSky: { value: null }, uSun: { value: new T.Vector3(0, 1, 0) }, uTime: { value: 0 },
  uFogD: { value: .00035 }, uFogMip: { value: 3.5 }, uWet: { value: 0 }, uCamD: { value: new T.Vector3() },
  uField: { value: null }, uBox: { value: new T.Vector4() }, uSunset: { value: 0 }, uHalfPix: { value: new T.Vector2() }
};

export const SKYUV = `
vec2 skyUV(vec3 d){return vec2(atan(d.z,d.x)*.15915494+.5,sqrt(clamp(asin(clamp(d.y,0.,1.))/1.57079633,0.,1.)));}
`;
export const NOISE = `
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,r=0.;for(int i=0;i<4;i++){r+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return r;}
`;

// --- Global shader chunk overrides -----------------------------------------------------------
// Fog samples the baked sky at the horizon, so distant ground dissolves into the exact sky colour behind it.
const C = T.ShaderChunk;
C.fog_pars_vertex = `#ifdef USE_FOG
varying vec3 vFogV;
#endif`;
C.fog_vertex = `#ifdef USE_FOG
vFogV=mvPosition.xyz*mat3(viewMatrix);
#endif`;
C.fog_pars_fragment = `#ifdef USE_FOG
varying vec3 vFogV;uniform sampler2D uSky;uniform float uFogD,uFogMip;${SKYUV}
#endif`;
C.fog_fragment = `#ifdef USE_FOG
{float fd=length(vFogV);vec3 fw=vFogV/fd;float fa=1.-exp(-fd*uFogD);
vec3 fc=textureLod(uSky,skyUV(normalize(vec3(fw.x,max(fw.y,0.)+.012,fw.z))),uFogMip).rgb;gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,fa);}
#endif`;
// One sun, several shadow maps: pick the finest cascade that contains the point.
{
  const s = C.lights_fragment_begin, a = s.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'), b = s.indexOf('#if ( NUM_RECT_AREA_LIGHTS > 0 )');
  if (a < 0 || b < a) throw Error('three.js light chunk changed');
  C.lights_fragment_begin = s.slice(0, a) + `
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
{ DirectionalLight directionalLight=directionalLights[0];
getDirectionalLightInfo(directionalLight,directLight);
float sunVis=1.;
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
bool hit=false;vec3 sc;float ed;
#pragma unroll_loop_start
for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
if(!hit&&receiveShadow){sc=vDirectionalShadowCoord[ i ].xyz;ed=max(abs(sc.x-.5),abs(sc.y-.5));
if(ed<.485&&sc.z<1.){hit=true;sunVis=getShadow(directionalShadowMap[ i ],directionalLightShadows[ i ].shadowMapSize,directionalLightShadows[ i ].shadowIntensity,directionalLightShadows[ i ].shadowBias,directionalLightShadows[ i ].shadowRadius,vDirectionalShadowCoord[ i ]);
#if UNROLLED_LOOP_INDEX == NUM_DIR_LIGHT_SHADOWS - 1
sunVis=mix(sunVis,1.,smoothstep(.40,.485,ed));
#endif
}}
}
#pragma unroll_loop_end
#endif
directLight.color*=sunVis;
RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );}
#endif
` + s.slice(b);
}

/** Attach uniforms and optional source edits: edits = {v:[[find,replace]], f:[[find,replace]], key} */
export function patch(mat, edits = {}, extra = {}) {
  mat.fog = true;
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, extra);
    for (const [k, prop] of [['v', 'vertexShader'], ['f', 'fragmentShader']]) for (const [a, b] of edits[k] || []) {
      if (!s[prop].includes(a)) throw Error('patch target missing: ' + a);
      s[prop] = s[prop].replace(a, () => b);
    }
  };
  const key = 'apex-' + (edits.key || 'plain'); mat.customProgramCacheKey = () => key;
  return mat;
}
export const std = (o, edits, extra) => patch(new T.MeshStandardMaterial(o), edits, extra);

export function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }
export const mix = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), sstep = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

// --- Fullscreen passes -----------------------------------------------------------------------
const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); tri.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
const fsScene = new T.Scene(), fsCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsMesh = new T.Mesh(tri); fsMesh.frustumCulled = false; fsScene.add(fsMesh);
export function pass(frag, uniforms = {}, o = {}) {
  return new T.ShaderMaterial({ uniforms, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'precision highp float;varying vec2 vUv;' + frag, depthTest: false, depthWrite: false, toneMapped: false, ...o });
}
export function draw(r, mat, target) { fsMesh.material = mat; const p = r.getRenderTarget(); r.setRenderTarget(target); r.render(fsScene, fsCam); r.setRenderTarget(p); }

// --- Tiling surface textures, baked on the GPU: rg = slope, b = albedo tone, a = roughness/height ----
const TILE = `
float hp(vec2 p,float n){p=mod(p,n);return h12(p+17.);}
float tn(vec2 p,float n){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hp(i,n),hp(i+vec2(1,0),n),f.x),mix(hp(i+vec2(0,1),n),hp(i+1.,n),f.x),f.y);}
float tf(vec2 p,float n){float a=.5,r=0.;for(int i=0;i<5;i++){r+=a*tn(p*n,n);n*=2.;a*=.5;}return r;}
vec2 tw(vec2 p,float n){p*=n;vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),c=mod(i+g,n);vec2 o=h22(c+3.);float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(a,b);}
float cellId(vec2 p,float n){p*=n;vec2 i=floor(p),f=fract(p);float a=9.,r=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),c=mod(i+g,n);vec2 o=h22(c+3.);float d=length(g+o-f);if(d<a){a=d;r=h12(c+7.);}}return r;}
`;
const SURF = {
  asphalt: `float H(vec2 p){vec2 w=tw(p,58.),x=tw(p+.37,101.);return smoothstep(.02,.55,w.y-w.x)*.6+smoothstep(.0,.5,x.y-x.x)*.3+tf(p,9.)*.35;}
    vec4 S(vec2 p){float id=cellId(p,58.),h=H(p);return vec4(mix(.55,1.35,id)*mix(.55,1.,h)*mix(.86,1.14,tf(p,5.)),h,0.,0.);}`,
  grass: `float bl(vec2 q,float a){return pow(tn(q*vec2(128.,32.)+a,128.),1.5);}
    float H(vec2 p){float r=bl(p,0.);r=max(r,bl(vec2(p.x+p.y,p.y),19.)*.95);r=max(r,bl(vec2(p.x-p.y,p.y),43.)*.95);r=max(r,bl(vec2(p.y,p.x),71.)*.85);return r*.8+tf(p,7.)*.45;}
    vec4 S(vec2 p){float h=H(p);return vec4(mix(.45,1.3,h)*mix(.8,1.2,tf(p+.2,4.)),h,0.,0.);}`,
  gravel: `float H(vec2 p){vec2 w=tw(p,30.),x=tw(p+.31,54.);return max(sqrt(max(0.,1.-w.x*w.x*1.6)),.75*sqrt(max(0.,1.-x.x*x.x*1.6)));}
    vec4 S(vec2 p){float h=H(p);return vec4(mix(.6,1.3,cellId(p,30.))*mix(.35,1.05,h),h,0.,0.);}`,
  concrete: `float H(vec2 p){return tf(p,24.)*.5+tf(p,6.)*.3-smoothstep(.12,.0,tw(p,40.).x)*.5;}
    vec4 S(vec2 p){float h=H(p),st=tn(vec2(p.x*32.,p.y*3.),32.);return vec4(.75+.3*tf(p,4.)+.16*st-.08*h,h,0.,0.);}`
};
export function bakeSurfaces(r, size) {
  const out = {};
  for (const k in SURF) {
    const t = new T.WebGLRenderTarget(size, size, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, depthBuffer: false, anisotropy: Math.min(16, r.capabilities.getMaxAnisotropy()) });
    const m = pass(NOISE + TILE + SURF[k] + `void main(){float e=1./${size}.;vec4 s=S(vUv);float a=H(vUv+vec2(e,0.))-H(vUv-vec2(e,0.)),b=H(vUv+vec2(0.,e))-H(vUv-vec2(0.,e));gl_FragColor=vec4(.5-a*.9,.5-b*.9,s.x*.5,s.y);}`);
    draw(r, m, t); m.dispose(); out[k] = t.texture;
  }
  return out;
}

// --- Sky: single-scattering atmosphere with ray-marched clouds, baked once per lighting change ------
function cloudNoise() {
  const n = 64, d = new Uint8Array(n * n * n * 4), R = rng(991);
  const lat = per => { const a = new Float32Array(per ** 3).map(() => R()); return (x, y, z) => { x *= per / n; y *= per / n; z *= per / n; const i = x | 0, j = y | 0, k = z | 0, s = t => t * t * (3 - 2 * t), u = s(x - i), v = s(y - j), w = s(z - k), g = (a_, b, c) => a[(a_ % per) + per * ((b % per) + per * (c % per))]; return mix(mix(mix(g(i, j, k), g(i + 1, j, k), u), mix(g(i, j + 1, k), g(i + 1, j + 1, k), u), v), mix(mix(g(i, j, k + 1), g(i + 1, j, k + 1), u), mix(g(i, j + 1, k + 1), g(i + 1, j + 1, k + 1), u), v), w); }; };
  const wor = per => { const p = new Float32Array(per ** 3 * 3).map(() => R()), c = n / per; return (x, y, z) => { x /= c; y /= c; z /= c; const i = x | 0, j = y | 0, k = z | 0; let m = 9; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let e = -1; e < 2; e++) { const q = 3 * (((i + a + per) % per) + per * (((j + b + per) % per) + per * ((k + e + per) % per))), dx = i + a + p[q] - x, dy = j + b + p[q + 1] - y, dz = k + e + p[q + 2] - z; m = Math.min(m, dx * dx + dy * dy + dz * dz); } return 1 - Math.min(1, Math.sqrt(m)); }; };
  const v1 = lat(4), v2 = lat(8), v3 = lat(16), w1 = wor(4), w2 = wor(8), w3 = wor(16); let o = 0;
  for (let z = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    d[o++] = 255 * (v1(x, y, z) * .5 + v2(x, y, z) * .3 + v3(x, y, z) * .2); d[o++] = 255 * w1(x, y, z); d[o++] = 255 * w2(x, y, z); d[o++] = 255 * w3(x, y, z);
  }
  const t = new T.Data3DTexture(d, n, n, n); t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.minFilter = t.magFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
export const LOOKS = {
  day: { az: -1.02, el: .66, cover: .47, dens: 1, mie: 1, sun: [4.7, 4.25, 3.6], exp: 1.12 },
  sunset: { az: -.55, el: .15, cover: .46, dens: 1, mie: 2.2, sun: [5.4, 3.05, 1.4], exp: 1.42 },
  overcast: { az: -.4, el: .85, cover: .15, dens: 1.5, mie: 2.5, sun: [.55, .57, .6], exp: 1.27 }
};
export class Sky {
  constructor(r, w) {
    this.r = r; this.w = w; this.noise = null;
    this.rt = new T.WebGLRenderTarget(w, w / 4, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping, wrapT: T.ClampToEdgeWrapping, depthBuffer: false });
    U.uSky.value = this.rt.texture;
    this.dome = new T.Mesh(new T.SphereGeometry(1, 48, 24), new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, depthTest: true, toneMapped: false, uniforms: { ...U, uDisk: { value: 1 } },
      vertexShader: 'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}',
      fragmentShader: `precision highp float;varying vec3 vD;uniform sampler2D uSky;uniform vec3 uSun;uniform float uDisk;${SKYUV}
      void main(){vec3 d=normalize(vD);vec4 s=textureLod(uSky,skyUV(d),0.);vec3 c=s.rgb;float k=max(dot(d,uSun),0.);
      c+=uDisk*s.a*(vec3(1.,.86,.66)*(smoothstep(.99994,.99998,k)*60.+pow(k,1800.)*2.5+pow(k,90.)*.10));
      if(d.y<0.)c*=mix(1.,.55,smoothstep(0.,-.3,d.y));gl_FragColor=vec4(c,1.);}` }));
    this.dome.frustumCulled = false; this.dome.renderOrder = 5;
    this.envScene = new T.Scene();
    const ed = this.dome.material.clone(); ed.uniforms = { ...U, uDisk: { value: 0 }, uGr: { value: new T.Color(.115, .108, .085) } };
    ed.fragmentShader = `precision highp float;varying vec3 vD;uniform sampler2D uSky;uniform vec3 uGr;${SKYUV}
      void main(){vec3 d=normalize(vD);vec3 c=textureLod(uSky,skyUV(d),1.).rgb;vec3 a=textureLod(uSky,vec2(.5,.7),7.).rgb;c=min(c,vec3(9.));c=mix(vec3(dot(c,vec3(.25,.6,.15))),c,.72);
      c=mix(c,(a*1.6+.12)*uGr*2.2,smoothstep(.02,-.10,d.y));gl_FragColor=vec4(c,1.);}`; ed.vertexShader = 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
    ed.depthTest = false; const em = new T.Mesh(this.dome.geometry, ed); em.scale.setScalar(20); this.envScene.add(em);
    this.pm = new T.PMREMGenerator(r); this.env = null;
  }
  bake(name, wet, steps) {
    this.noise ||= cloudNoise();
    const L = LOOKS[name], y = Math.sin(L.el), c = Math.cos(L.el); U.uSun.value.set(Math.sin(L.az) * c, y, Math.cos(L.az) * c).normalize();
    const cover = wet ? Math.min(L.cover, .2) : L.cover;
    this.mat ||= pass(NOISE + `
uniform vec3 uSun,uSunC;uniform float uCover,uDens,uMie;uniform highp sampler3D uN;uniform int uSteps;
const float R0=6360e3,R1=6430e3;
float ray(vec3 o,vec3 d,float r){float b=dot(o,d),c=dot(o,o)-r*r,h=b*b-c;return h<0.?-1.:-b+sqrt(h);}
const vec3 bR=vec3(5.8e-6,13.5e-6,33.1e-6),bO=vec3(.65e-6,1.88e-6,.085e-6);
vec3 optical(vec3 o,vec3 d,int n){float l=ray(o,d,R1),s=l/float(n);vec3 r=vec3(0.);for(int i=0;i<n;i++){float h=length(o+d*s*(float(i)+.5))-R0;h=max(h,0.);r+=vec3(exp(-h/8000.),exp(-h/1200.),max(0.,1.-abs(h-25e3)/15e3))*s;}return r;}
vec3 ext(vec3 od){return exp(-(bR*od.x+uMie*4.4e-6*od.y+bO*od.z));}
vec3 atmos(vec3 d){vec3 o=vec3(0.,R0+60.,0.);float l=ray(o,d,R1);const int N=28;vec3 od=vec3(0.),sr=vec3(0.),sm=vec3(0.),ms=vec3(0.);float pt=0.;
for(int i=0;i<N;i++){float a=float(i+1)/float(N),t=l*a*a*a,s=t-pt;vec3 p=o+d*(pt+s*.5);pt=t;float h=length(p)-R0;vec3 q=vec3(exp(-h/8000.),exp(-h/1200.),max(0.,1.-abs(h-25e3)/15e3))*s;od+=q;vec3 tr=ext(od+optical(p,uSun,6));sr+=q.x*tr;sm+=q.y*tr;ms+=(q.x*bR+q.y*uMie*4e-6)*ext(od);}
float m=dot(d,uSun),g=.77,pr=.0597*(1.+m*m),pm=.1194*((1.-g*g)*(1.+m*m))/((2.+g*g)*pow(1.+g*g-2.*g*m,1.5));
vec3 amb=ext(optical(o,normalize(uSun+vec3(0.,.25,0.)),6));
return 21.*(sr*bR*pr+sm*uMie*4e-6*min(pm,3.))+ms*amb*.62;}
float dens(vec3 p,float hf,bool fine){vec3 q=p*vec3(1.,1.4,1.);vec4 a=textureLod(uN,q/9200.,0.);float cov=textureLod(uN,vec3(p.x,900.,p.z)/21000.+.31,0.).r;
float b=a.r*.55+(a.g*.6+a.b*.4)*.5;b+=(cov-.5)*.75;float sh=smoothstep(0.,.10,hf)*smoothstep(1.,.25,hf);float v=b*mix(.72,1.,sh)-uCover-.10+(sh-1.)*.45;
if(fine&&v>0.){vec4 e=textureLod(uN,q/1500.+.17,0.);vec4 e2=textureLod(uN,q/420.,0.);v-=(1.-(e.g*.5+e.b*.3+e2.g*.2))*.20;}return clamp(v*4.5,0.,1.);}
void main(){float el=vUv.y*vUv.y*1.57079633,az=(vUv.x-.5)*6.2831853;vec3 d=vec3(cos(el)*cos(az),sin(el),cos(el)*sin(az));
vec3 c=atmos(d);float T1=1.;vec3 L=vec3(0.);float m=dot(d,uSun);
if(d.y>.004){vec3 o=vec3(0.,R0,0.);float a=ray(o,d,R0+1500.),b=ray(o,d,R0+3300.);b=min(b,a+9000.);float s=(b-a)/float(uSteps),t=a+s*h12(gl_FragCoord.xy);
vec3 amb=mix(vec3(.30,.42,.62),vec3(.55,.6,.68),smoothstep(.3,.1,uCover))*(.35+uSun.y*1.05);vec3 low=vec3(.19,.20,.19)*(.3+uSun.y);
float hg=.55*pow(1.+.36-1.2*m,-1.5)*.64+.45*pow(1.+.04+.4*m,-1.5)*.96;
float wt=0.,dt=0.;for(int i=0;i<uSteps;i++){if(T1<.02)break;vec3 p=o+d*t;float h=length(p)-R0,hf=(h-1500.)/1800.;vec3 w=vec3(p.x,h,p.z)+vec3(4200.,0.,1700.);float q=dens(w,hf,true);
if(q>.003){float od=0.,ls=70.;vec3 lp=w;for(int j=0;j<6;j++){lp+=uSun*ls;od+=dens(lp,(lp.y-1500.)/1800.,j<2)*ls;ls*=1.55;}
float k=.0085*uDens,be=exp(-od*k),bs=exp(-od*k*.22)*.42;vec3 S=uSunC*(max(be,bs)*(.32+hg*.75))*(1.-exp(-q*3.5-.35))*.78+mix(low,amb,clamp(hf*1.3,0.,1.));float e=exp(-q*k*s);L+=T1*(1.-e)*S;wt+=T1*(1.-e);dt+=T1*(1.-e)*t;T1*=e;}
t+=s;}
float D=wt>0.?dt/wt:0.;float hz=exp(-D/38000.);c=mix(c,c*T1+L,hz);T1=mix(1.,T1,hz);}
gl_FragColor=vec4(min(c,vec3(40.)),T1);}`, { uSun: U.uSun, uSunC: { value: new T.Vector3() }, uCover: { value: .5 }, uDens: { value: 1 }, uMie: { value: 1 }, uN: { value: this.noise }, uSteps: { value: 40 } });
    const u = this.mat.uniforms, sc = name === 'overcast' ? [1.9, 1.95, 2.05] : L.sun; u.uSunC.value.set(...sc); u.uCover.value = cover; u.uDens.value = L.dens; u.uMie.value = L.mie; u.uSteps.value = steps;
    // Drawn in vertical slices so a slow phone GPU never stalls long enough to reset.
    const n = 12, h = this.w / 4; this.rt.texture.generateMipmaps = false; this.rt.scissorTest = true;
    for (let i = 0; i < n; i++) { if (i === n - 1) this.rt.texture.generateMipmaps = true; const x = Math.floor(this.w * i / n); this.rt.scissor.set(x, 0, Math.floor(this.w * (i + 1) / n) - x, h); draw(this.r, this.mat, this.rt); this.r.getContext().flush(); }
    this.rt.scissorTest = false; const old = this.env; this.env = this.pm.fromScene(this.envScene, 0, .1, 100); old?.dispose(); return L;
  }
}
