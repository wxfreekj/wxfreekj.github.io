// HDR pipeline: ambient occlusion, motion blur, bloom, filmic grade.
import * as T from 'three';
import { U, SKYUV, pass, draw } from './core.js';
const IGN = 'float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}';
export class Post {
  constructor(r) {
    this.r = r; this.w = this.h = 0; this.pv = new T.Matrix4(); this.first = true;
    this.uD = { value: null }; this.uH = { value: null }; const px = () => ({ value: new T.Vector2() });
    this.ao = pass(`uniform sampler2D tD;uniform mat4 iP;uniform vec2 px;uniform float sc;${IGN}
vec3 P(vec2 u){vec4 p=iP*vec4(u*2.-1.,textureLod(tD,u,0.).r*2.-1.,1.);return p.xyz/p.w;}
void main(){vec3 p=P(vUv);if(-p.z>140.){gl_FragColor=vec4(1.);return;}
vec3 a=P(vUv+vec2(px.x,0.))-p,b=p-P(vUv-vec2(px.x,0.)),c=P(vUv+vec2(0.,px.y))-p,d=p-P(vUv-vec2(0.,px.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
float R=mix(.35,2.2,smoothstep(3.,60.,-p.z)),rs=min(R*sc/-p.z,.14),o=0.,j=ign(gl_FragCoord.xy);for(int i=0;i<12;i++){float t=(float(i)+.5)/12.,an=(float(i)+j)*2.39996;vec2 u=vUv+vec2(cos(an),sin(an))*rs*t*vec2(px.x/px.y,1.);vec3 v=P(u)-p;float l=dot(v,v);o+=max(0.,dot(v,n)-.012*-p.z*.12-.004)/(l+.0001)*sqrt(l)*smoothstep(R*R,0.,l);}
o=clamp(1.-o/12.*2.1,0.,1.);gl_FragColor=vec4(mix(o,1.,smoothstep(70.,140.,-p.z)),clamp(-p.z/200.,0.,1.),0.,1.);}`, { tD: this.uD, iP: { value: new T.Matrix4() }, px: px(), sc: { value: 1 } });
    this.aob = pass(`uniform sampler2D t;uniform vec2 px;void main(){vec2 c=textureLod(t,vUv,0.).rg;float s=0.,w=0.;for(int y=-2;y<=1;y++)for(int x=-2;x<=1;x++){vec2 q=textureLod(t,vUv+(vec2(x,y)+.5)*px,0.).rg;float k=exp(-abs(q.g-c.g)*600.*(1.-c.g));s+=q.r*k;w+=k;}gl_FragColor=vec4(s/max(w,1e-4));}`, { t: { value: null }, px: px() });
    this.dn = pass(`uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=textureLod(t,vUv,0.).rgb*4.;c+=textureLod(t,vUv+px,0.).rgb+textureLod(t,vUv-px,0.).rgb+textureLod(t,vUv+vec2(px.x,-px.y),0.).rgb+textureLod(t,vUv+vec2(-px.x,px.y),0.).rgb;c*=.125;c=min(c,vec3(30.));if(th>0.){float l=max(c.r,max(c.g,c.b));c*=max(0.,l-th)/max(l,1e-4);}gl_FragColor=vec4(max(c,0.),1.);}`, { t: { value: null }, px: px(), th: { value: 0 } });
    this.up = pass(`uniform sampler2D t;uniform vec2 px;uniform float k;void main(){vec3 c=vec3(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)c+=textureLod(t,vUv+vec2(x,y)*px,0.).rgb*(x==0?2.:1.)*(y==0?2.:1.);gl_FragColor=vec4(c/16.*k,1.);}`, { t: { value: null }, px: px(), k: { value: 1 } }, { blending: T.AdditiveBlending });
    this.out = pass(`uniform sampler2D tH,tD,tB,tA;uniform mat4 iVP,pVP;uniform vec3 cam;uniform vec2 px;uniform vec4 sunS;uniform float mb,ao,bl,ex,film,time,wet;uniform sampler2D uSky;uniform mat4 P,iP,V;${IGN}${SKYUV}
vec3 vpos(vec2 u,float z){vec4 p=iP*vec4(u*2.-1.,z*2.-1.,1.);return p.xyz/p.w;}
vec3 hill(vec3 v){v=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*v;vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.4329510)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.);}
void main(){vec4 s=textureLod(tH,vUv,0.);vec3 c=s.rgb;
#ifdef MB
// Wet road: march the reflected ray through the depth buffer and swap the sky reflection for whatever it hits.
vec3 vp=vpos(vUv,textureLod(tD,vUv,0.).r),gn=normalize(cross(dFdx(vp),dFdy(vp))+1e-9),n=mat3(V)*vec3(0.,1.,0.);
if(wet>.5&&s.a>.52&&s.a<.985){float k=(1.-s.a)/.45*smoothstep(.75,.95,abs(dot(gn,n)))*smoothstep(220.,90.,-vp.z);vec3 e=normalize(vp),j3=vec3(ign(gl_FragCoord.xy),ign(gl_FragCoord.yx+31.),0.)-.5;
vec3 rd=normalize(reflect(e,normalize(n+(1.-k)*.05*j3)));float F=.02+.98*pow(1.-max(dot(-e,n),0.),5.);float t=.25+.2*ign(gl_FragCoord.xy+7.),hit=0.;vec2 hu=vec2(0.);
for(int i=0;i<36;i++){vec3 q=vp+rd*t;vec4 c4=P*vec4(q,1.);vec2 u=c4.xy/c4.w*.5+.5;if(c4.w<0.||u.x<0.||u.x>1.||u.y>1.)break;float zs=vpos(u,textureLod(tD,u,0.).r).z,df=zs-q.z;if(df>.02&&df<.6+t*.22){hit=smoothstep(0.,.06,u.x)*smoothstep(1.,.94,u.x)*smoothstep(1.,.9,u.y)*(1.-float(i)/36.*.4);hu=u;break;}t*=1.165;t+=.02;}
if(hit>0.){vec3 w=rd*mat3(V);vec3 sk=textureLod(uSky,skyUV(vec3(w.x,max(w.y,.02),w.z)),4.).rgb;vec3 o=vec3(0.);for(int i=0;i<3;i++)o+=min(textureLod(tH,hu+vec2(0.,(float(i)-1.+j3.x)*px.y*mix(14.,3.,k)),0.).rgb,vec3(6.));c=max(c+(o/3.-sk)*min(F*1.25,1.)*hit*k,c*.12);}}
if(mb>0.&&s.a>.5){float z=textureLod(tD,vUv,0.).r;vec4 w=iVP*vec4(vUv*2.-1.,z*2.-1.,1.);w/=w.w;vec4 q=pVP*vec4(w.xyz,1.);vec2 v=(vUv-(q.xy/q.w*.5+.5))*mb;float l=length(v);v*=min(1.,.035/max(l,1e-5));if(l>px.x*.75){float n=ign(gl_FragCoord.xy)-.5,W=1.;for(int i=0;i<8;i++){vec4 e=textureLod(tH,vUv+v*((float(i)+.5+n)/8.-.5),0.);float k=step(.5,e.a);c+=e.rgb*k;W+=k;}c/=W;}}
#endif
#ifdef AO
c*=mix(vec3(1.),pow(vec3(textureLod(tA,vUv,0.).r),vec3(1.0,1.03,1.08)),ao);
#endif
vec2 p=vUv-.5;float r2=dot(p,p);c+=textureLod(tB,vUv,0.).rgb*bl;
if(sunS.z>0.){vec2 d=(vUv-sunS.xy)*vec2(px.y/px.x,1.);float g=exp(-dot(d,d)*7.);c+=vec3(1.,.72,.42)*g*.05*sunS.z;}
c*=ex*(1.-film*.34*smoothstep(.12,.62,r2));c=hill(c*1.45);
float y=dot(c,vec3(.2126,.7152,.0722));if(film>.5){c=mix(vec3(y),c,1.06);c=mix(c,c*c*(3.-2.*c),.16);c*=mix(vec3(.99,1.,1.015),vec3(1.018,1.,.975),smoothstep(.08,.6,y));}
c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));c+=(ign(gl_FragCoord.xy+fract(time)*97.)-.5)*mix(1./255.,.016,film);gl_FragColor=vec4(c,1.);}`,
      { tH: this.uH, tD: this.uD, tB: { value: null }, tA: { value: null }, iVP: { value: new T.Matrix4() }, pVP: { value: this.pv }, cam: { value: new T.Vector3() }, px: px(), sunS: { value: new T.Vector4() }, mb: { value: 0 }, ao: { value: .85 }, bl: { value: .5 }, ex: { value: 1 }, film: { value: 1 }, time: U.uTime, wet: U.uWet, uSky: U.uSky, P: { value: null }, iP: { value: null }, V: { value: null } });
  }
  size(w, h, q) {
    const key = [w, h, q.msaa, q.ao, q.mb].join(); if (key === this.key) return; this.key = key; this.dispose(); const H = { type: T.HalfFloatType, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter }; this.w = w; this.h = h; this.q = q;
    this.hdr = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: q.msaa, minFilter: T.LinearFilter, magFilter: T.LinearFilter }); if (q.ao || q.mb) { const d = new T.DepthTexture(w, h, T.UnsignedIntType); d.minFilter = d.magFilter = T.NearestFilter; this.hdr.depthTexture = d; }
    this.uH.value = this.hdr.texture; this.uD.value = this.hdr.depthTexture || null; if (q.ao) { const a = Math.ceil(w / 2), b = Math.ceil(h / 2); this.a0 = new T.WebGLRenderTarget(a, b, { depthBuffer: false }); this.a1 = new T.WebGLRenderTarget(a, b, { depthBuffer: false }); }
    this.mips = []; let a = w, b = h; for (let i = 0; i < q.bloom && Math.min(a, b) > 12; i++) { a = Math.max(1, a >> 1); b = Math.max(1, b >> 1); this.mips.push(new T.WebGLRenderTarget(a, b, H)); }
    this.out.defines = {}; if (q.ao) this.out.defines.AO = 1; if (q.mb) this.out.defines.MB = 1; this.out.needsUpdate = true; this.first = true;
  }
  dispose() { for (const t of [this.hdr, this.a0, this.a1, ...(this.mips || [])]) t?.dispose(); this.hdr?.depthTexture?.dispose(); this.a0 = this.a1 = null; }
  render(scene, cam, o) {
    const r = this.r, u = this.out.uniforms, { w, h, q } = this; r.setRenderTarget(this.hdr); r.render(scene, cam); r.setRenderTarget(null); const ac = r.autoClear; r.autoClear = false;
    if (q.ao) { const a = this.ao.uniforms; a.iP.value.copy(cam.projectionMatrixInverse); a.px.value.set(1 / w, 1 / h); a.sc.value = .5 / Math.tan(cam.fov * Math.PI / 360); draw(r, this.ao, this.a0); this.aob.uniforms.t.value = this.a0.texture; this.aob.uniforms.px.value.set(1 / this.a0.width, 1 / this.a0.height); draw(r, this.aob, this.a1); u.tA.value = this.a1.texture; }
    let src = this.hdr; this.mips.forEach((m, i) => { const d = this.dn.uniforms; d.t.value = src.texture; d.px.value.set(1 / src.width, 1 / src.height); d.th.value = i ? 0 : .9; draw(r, this.dn, m); src = m; });
    for (let i = this.mips.length - 1; i > 0; i--) { const d = this.up.uniforms; d.t.value = this.mips[i].texture; d.px.value.set(1 / this.mips[i].width, 1 / this.mips[i].height); d.k.value = .85; draw(r, this.up, this.mips[i - 1]); }
    u.tB.value = this.mips[0]?.texture || null; u.P.value = cam.projectionMatrix; u.iP.value = cam.projectionMatrixInverse; u.V.value = cam.matrixWorldInverse; const vp = new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); u.iVP.value.copy(vp).invert(); u.px.value.set(1 / w, 1 / h); u.mb.value = this.first || o.cut ? 0 : .42 * Math.min(1.6, 1 / 60 / Math.max(o.dt, 1 / 240)); u.ex.value = o.exposure; u.film.value = o.film ? 1 : 0; u.bl.value = this.mips.length ? (o.film ? .11 : .05) : 0; u.sunS.value.copy(o.sun); draw(r, this.out, null); this.pv.copy(vp); this.first = false; r.autoClear = ac;
  }
}
