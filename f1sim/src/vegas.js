// Las Vegas: geographically placed architectural approximations, original procedural LED art.
// The Exosphere is a spherical cap, 157 m across and 111.5 m tall, widest at y=33 m.
export function installVegas(T,Gfx,Sky,U,THEME,std,pass,draw){
  const CENTER=[-76,-1256], R=78.5, CY=33, TOP=111.5;
  THEME[3]={grass:[.095,.082,.072],dry:[.15,.13,.115],kerb:[[.48,.025,.025],[.72,.72,.70]],asphalt:.105,forest:0,conifer:0,hill:.03};
  const nightBake=Sky.prototype.bake;
  Sky.prototype.bake=function(name,wet,steps){
    this.dome.material.uniforms.uDisk.value=name==='night'?0:1;
    if(name!=='night')return nightBake.call(this,name,wet,steps);
    U.uSun.value.set(-.42,.81,.40).normalize();
    this.vegasSky ||= pass(`
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
      void main(){float el=vUv.y*vUv.y*1.57079633,az=(vUv.x-.5)*6.2831853;float y=sin(el);
      vec3 c=mix(vec3(.075,.048,.085),vec3(.004,.009,.025),smoothstep(0.,.8,y));
      float haze=exp(-y*8.);c+=haze*vec3(.043,.025,.018)*(0.65+.35*cos(az+1.));
      c+=vec3(.012,.015,.027)*n(vec2(az*10.,el*20.))*smoothstep(.03,.25,y);
      vec2 p=vec2(vUv.x*1600.,vUv.y*460.);float star=step(.9985,hash(floor(p)))*(1.-smoothstep(.06,.23,length(fract(p)-.5)))*smoothstep(.25,.65,y);
      c+=star*.32;gl_FragColor=vec4(c,0.);}`);
    draw(this.r,this.vegasSky,this.rt);const old=this.env;this.env=this.pm.fromScene(this.envScene,0,.1,100);old?.dispose();
    return {sun:[1.85,1.95,2.25],exp:1.18};
  };
  const noiseGL=`
float h(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float r=0.,a=.5;for(int i=0;i<5;i++){r+=a*n(p);p=p*2.03+13.;a*=.5;}return r;}
`;
  const shellMat=new T.ShaderMaterial({toneMapped:false,uniforms:{uTime:U.uTime,uNight:{value:1},uShow:{value:0}},vertexShader:`
varying vec3 vDir;varying vec2 vUv;varying vec3 vWorld;
void main(){vDir=normalize(position);vUv=uv;vWorld=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:noiseGL+`
uniform float uTime,uNight,uShow;varying vec3 vDir;varying vec2 vUv;varying vec3 vWorld;
vec3 moon(vec3 d){float b=fb(d*9.+17.);float high=fb(d*46.+9.);float maria=smoothstep(.39,.60,fb(d*4.5+vec3(8.,3.,12.)));float c=.66+.33*b+.13*high-.34*maria;
vec3 p=d*13.;vec3 cell=floor(p);float cr=0.;for(int j=0;j<3;j++){vec3 q=p+vec3(float(j)*5.73);vec3 i=floor(q);vec3 o=vec3(h(i+1.),h(i+7.),h(i+19.));float r=length(fract(q)-o);float size=.14+.13*h(i+31.);cr+=(-.12*(1.-smoothstep(size*.5,size,r))+.10*exp(-pow((r-size)*26.,2.)))*.55;}
float relief=.92+.08*dot(d,normalize(vec3(-.5,.8,.6)));return vec3(c+cr)*vec3(.93,.96,1.04)*relief;}
vec3 earth(vec3 d,float time){float a=time*.055;d.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*d.xz;float land=fb(d*3.2+vec3(2.,12.,9.));float coast=smoothstep(.46,.49,land);float detail=fb(d*17.);vec3 sea=mix(vec3(.015,.09,.32),vec3(.035,.32,.61),smoothstep(.37,.47,land));vec3 soil=mix(vec3(.05,.24,.085),vec3(.65,.49,.22),smoothstep(.49,.70,detail+abs(d.y)*.13));vec3 c=mix(sea,soil,coast);c=mix(c,vec3(.86,.94,1.),smoothstep(.80,.95,abs(d.y)));float cloud=smoothstep(.53,.68,fb(d*13.+vec3(time*.015,0.,0.)));return mix(c,vec3(.92,.96,1.),cloud*.80);}
vec3 eye(vec3 d,float time){vec3 axis=normalize(vec3(cos(time*.12),.08+sin(time*.3)*.07,sin(time*.12)));float a=acos(clamp(dot(d,axis),-1.,1.));float iris=1.-smoothstep(.48,.52,a),pupil=1.-smoothstep(.22,.245,a);vec3 e=normalize(cross(axis,vec3(0,1,0))),f=cross(e,axis);float angle=atan(dot(d,f),dot(d,e));float str=fb(vec3(angle*18.,a*16.,3.));float str2=.5+.5*sin(angle*135.+str*8.);vec3 c=mix(vec3(.90,.80,.73),mix(vec3(.045,.15,.11),vec3(.20,.73,.82),str*.75+str2*.25),iris);c=mix(c,vec3(.008,.012,.022),pupil);c+=vec3(1.)*exp(-pow((a-.17)*80.,2.))*smoothstep(.65,.94,sin(angle+1.))*iris*.8;return c;}
vec3 waves(vec3 d,float t){float p=sin(d.y*15.+sin(d.z*7.+t*.4)*2.8+t*.7)+sin(d.x*13.+d.z*5.-t*.5);return mix(vec3(.08,.025,.60),vec3(.9,.07,.18),smoothstep(-1.,1.,p))+vec3(.0,.42,.7)*pow(.5+.5*sin(p*5.),6.);}
void main(){vec3 d=normalize(vDir);float tm=uTime*.09;float phase=mod(floor(tm),4.);float blend=smoothstep(.86,1.,fract(tm));vec3 a=phase<.5?earth(d,uTime):phase<1.5?moon(d):phase<2.5?eye(d,uTime):waves(d,uTime);vec3 b=phase<.5?moon(d):phase<1.5?eye(d,uTime):phase<2.5?waves(d,uTime):earth(d,uTime);
vec3 art=mix(a,b,blend);if(uShow>.5){art=uShow<1.5?earth(d,uTime):uShow<2.5?moon(d):uShow<3.5?eye(d,uTime):waves(d,uTime);}
vec2 grid=vec2(vUv.x*2350.,vUv.y*730.);grid.x+=mod(floor(grid.y),2.)*.5;vec2 q=fract(grid)-.5;float aa=max(length(fwidth(grid)),.035);float puck=1.-smoothstep(.32-aa*.5,.37+aa*.5,length(q));float mask=mix(.21+.98*puck,1.,smoothstep(.6,1.8,aa));float led=mask*(.96+.08*h(vec3(floor(grid),1.)));float scan=.98+.02*sin(grid.y*.045+uTime*4.);float seams=1.-.12*(1.-smoothstep(.015,.08,abs(fract(vUv.x*96.)-.5)))*(1.-smoothstep(.3,1.8,aa));
vec3 c=art*led*scan*seams*mix(1.1,3.3,uNight);float dist=length(vWorld-cameraPosition);float haze=1.-exp(-dist*.00030);c=mix(c,vec3(.045,.055,.085),haze*.55);gl_FragColor=vec4(c,1.);}
`});
  function build(tr,F,g,dens){
    const city=new T.Group();city.name='Las Vegas Strip / Exosphere';g.add(city);let seed=817;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
    const basic=(c,k=1)=>new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),toneMapped:false,fog:false});
    const solid=(c,rough=.65,metal=.12)=>std({color:c,roughness:rough,metalness:metal});
    const base=solid(0x202733),steel=solid(0x555a60,.52,.64),dark=solid(0x12151c),concrete=solid(0x7d7771),lit=basic(0xffe6b8,2.8),white=basic(0xe4f1ff,4.5),cyan=basic(0x26bfff,2.1),pink=basic(0xff216a,2.4),gold=basic(0xffbb55,1.7);
    const add=(geo,mat,x,y,z,shadow=false)=>{let m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=shadow;m.receiveShadow=shadow;city.add(m);return m};
    const box=(w,h,d,x,y,z,mat,shadow=false)=>add(new T.BoxGeometry(w,h,d),mat,x,y+h/2,z,shadow);
    const cy=(rt,rb,h,x,y,z,mat,n=32)=>add(new T.CylinderGeometry(rt,rb,h,n),mat,x,y+h/2,z);
    const [sx,sz]=CENTER,ground=F.ground(sx,sz);let plaza=cy(82,86,4,sx,ground-1,sz,concrete,96);cy(78,82,3,sx,ground+2,sz,dark,96);cy(73,75,1.4,sx,ground+4.7,sz,steel,96);
    const geo=new T.SphereGeometry(R,[96,144,208,256][dens],[48,72,104,128][dens],0,Math.PI*2,0,Math.acos((3-CY)/R));
    const shell=add(geo,shellMat.clone(),sx,ground+CY,sz);shell.material.uniforms.uTime=U.uTime;shell.name='Sphere animated LED Exosphere';shell.renderOrder=0;
    cy(72,73,2.5,sx,ground,sz,dark,96);
    // East entry plaza, bridge and service structures.
    box(20,9,50,sx+77,ground,sz+12,base,true);box(19,2,51,sx+77,ground+9,sz+12,steel);box(18,.25,49,sx+77,ground+11,sz+12,cyan);
    box(112,5,8,sx-130,ground+7,sz-8,base);for(let i=0;i<4;i++)box(1.6,7,1.6,sx-84-i*30,ground,sz-8,steel);box(112,.22,.3,sx-130,ground+11.9,sz-4.1,white);
    // Procedural hotel window facades: correct building scale, lit room variation, glass bands.
    const facade=new T.ShaderMaterial({toneMapped:false,uniforms:{uTint:{value:new T.Color(.24,.27,.32)},uSeed:{value:0},uFloors:{value:30},uCols:{value:24}},vertexShader:'varying vec2 vUv;varying vec3 vN;void main(){vUv=uv;vN=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
uniform vec3 uTint;uniform float uSeed,uFloors,uCols;varying vec2 vUv;varying vec3 vN;
float h(vec2 p){p=fract(p*.1031);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
void main(){vec2 p=vUv*vec2(uCols,uFloors),q=fract(p),i=floor(p);float frame=step(.13,q.x)*step(q.x,.87)*step(.20,q.y)*step(q.y,.84);float r=h(i+uSeed*29.);vec3 wall=uTint*(.55+.15*h(i));vec3 window=mix(vec3(.014,.027,.06),mix(vec3(1.4,.58,.17),vec3(.75,1.05,1.3),h(i+19.)),step(.61,r));window*=.72+.28*h(i+8.);float band=step(.94,q.y);vec3 c=mix(wall,window,frame);c+=uTint*band*.18;if(abs(vN.y)>.8)c=uTint*.45;gl_FragColor=vec4(c,1.);}
`});
    const tower=(x,z,w,d,h,tint,seed,trim)=>{let y=F.ground(x,z),m=facade.clone();m.uniforms.uTint.value.setRGB(...tint);m.uniforms.uSeed.value=seed;m.uniforms.uFloors.value=Math.max(4,Math.round(h/3.6));m.uniforms.uCols.value=Math.max(4,Math.round(w/3.3));box(w,h,d,x,y,z,m,true);box(w+1.7,1.4,d+1.7,x,y+h,z,trim);box(w*.68,4,d*.65,x,y+h+1.4,z,dark);box(w*.9,.35,d*.9,x,y+h+5.4,z,trim);return y};
    const clear=(x,z,r)=>{if(Math.hypot(x-sx,z-sz)<r+101)return false;for(let j=0;j<tr.road.length;j+=5){let p=tr.road[j];if(Math.hypot(p.x-x,p.z-z)<r+21)return false;}return true};
    // recognizable silhouettes (not scans): Venetian / Palazzo, Wynn & Encore, Paris and Strip hotels.
    const landmarks=[[-823,-1360,118,46,125,[.48,.38,.25],gold],[-908,-1304,93,45,155,[.54,.42,.28],gold],[-870,-1645,108,40,170,[.38,.20,.11],gold],[-957,-1550,90,44,150,[.31,.16,.10],gold],[-920,-740,108,60,117,[.33,.38,.49],cyan],[-1190,-400,130,70,105,[.44,.38,.32],gold],[-920,-130,103,60,130,[.49,.36,.42],pink],[-1174,-940,110,50,114,[.48,.43,.34],gold]];
    landmarks.forEach(([x,z,w,d,h,c,m],i)=>{if(clear(x,z,Math.hypot(w,d)*.48))tower(x,z,w,d,h,c,20+i,m)});
    let count=[32,55,85,110][dens];for(let j=0,tries=0;j<count&&tries<count*18;tries++){let x=-1300+rand()*1580,z=-1900+rand()*2190,w=25+rand()*48,d=24+rand()*42,h=12+Math.pow(rand(),2)*105;if(!clear(x,z,Math.hypot(w,d)*.55)||landmarks.some(p=>Math.hypot(p[0]-x,p[1]-z)<95))continue;let c=[.16+rand()*.19,.17+rand()*.14,.21+rand()*.14];tower(x,z,w,d,h,c,100+j,[gold,cyan,pink,white][j%4]);j++}
    // The Paris-style lattice tower near the Strip (simplified structural silhouette).
    const ex=-946,ez=-235;if(clear(ex,ez,22)){let ey=F.ground(ex,ez);const beam=(a,b,r,m)=>{let v=new T.Vector3(...b).sub(new T.Vector3(...a));let mesh=add(new T.CylinderGeometry(r,r,v.length(),6),m,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())};for(let k=0;k<10;k++){let y=k*15,y2=(k+1)*15,r=18*(1-k/11)**1.8+1,r2=18*(1-(k+1)/11)**1.8+1;for(let j=0;j<4;j++){let a=j*Math.PI/2+Math.PI/4,b=(j+1)*Math.PI/2+Math.PI/4,p=[ex+Math.cos(a)*r,ey+y,ez+Math.sin(a)*r],q=[ex+Math.cos(a)*r2,ey+y2,ez+Math.sin(a)*r2],v=[ex+Math.cos(b)*r2,ey+y2,ez+Math.sin(b)*r2];beam(p,q,.36,gold);beam(p,v,.18,gold)}}cy(.15,1,17,ex,ey+150,ez,white,12)}
    // Instanced race floodlight pylons; no hundreds of actual shadow-casting lights.
    const lamps=[];for(let j=0;j<tr.road.length;j+=Math.max(1,Math.round(46/tr.step))){const p=tr.road[j],side=(j%2)?1:-1;let x=p.x+p.rx*17*side,z=p.z+p.rz*17*side;lamps.push({x,y:p.y,z,a:p.a,side});}
    const inst=(geo,mat,list,fn)=>{let m=new T.InstancedMesh(geo,mat,list.length),o=new T.Object3D();list.forEach((p,i)=>{fn(o,p);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();city.add(m);return m};
    inst(new T.CylinderGeometry(.14,.23,12,8),steel,lamps,(o,p)=>{o.position.set(p.x,p.y+6,p.z);o.rotation.set(0,0,0);o.scale.set(1,1,1)});
    inst(new T.BoxGeometry(2.9,.32,.65),white,lamps,(o,p)=>{o.position.set(p.x,p.y+12.1,p.z);o.rotation.set(0,p.a,0);o.scale.set(1,1,1)});
    // Roadside light pools, projected geometry under the track's visible roadway surface shader.
    const glowGeo=new T.PlaneGeometry(35,48),glowMat=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,toneMapped:false,uniforms:{uNight:{value:1}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 vUv;uniform float uNight;void main(){vec2 p=(vUv-.5)*2.;float a=exp(-dot(p,p)*3.8)*(1.-smoothstep(.72,1.,length(p)));gl_FragColor=vec4(.32,.40,.54,a*.23*uNight);}'});
    inst(glowGeo,glowMat,lamps,(o,p)=>{o.position.set(p.x-Math.cos(p.a)*p.side*11,p.y+.12,p.z+Math.sin(p.a)*p.side*11);o.rotation.set(-Math.PI/2,0,p.a);o.scale.set(1,1,1)}).renderOrder=2;
    // Signage is baked on a canvas, no outside assets.
    const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=160;let ctx=canvas.getContext('2d');ctx.fillStyle='#07101c';ctx.fillRect(0,0,1024,160);ctx.strokeStyle='#ff267d';ctx.lineWidth=8;ctx.strokeRect(8,8,1008,144);ctx.fillStyle='#f4f7ff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='italic 900 84px Arial';ctx.fillText('LAS VEGAS',512,82);const tex=new T.CanvasTexture(canvas);tex.colorSpace='srgb';let sign=new T.MeshBasicMaterial({map:tex,color:new T.Color(1.8,1.8,1.8),toneMapped:false,fog:false,side:2});for(let k of [0,Math.round(tr.road.length*.27),Math.round(tr.road.length*.65)]){let p=tr.road[k],x=p.x+p.rx*15.5,z=p.z+p.rz*15.5;let m=add(new T.PlaneGeometry(11,1.72),sign,x,p.y+4.2,z);m.rotation.y=p.a+Math.PI/2;}
    return {shell,glowMat,city,night:{value:1}};
  }
  const oldSet=Gfx.prototype.setTrack,oldLook=Gfx.prototype.look,oldGrass=Gfx.prototype.makeGrass,oldRender=Gfx.prototype.render;
  Gfx.prototype.makeGrass=function(){if(this.vegasTrack){this.blades?.mesh.removeFromParent();this.blades=null;return}return oldGrass.call(this)};
  Gfx.prototype.setTrack=function(tr,dens){this.vegasTrack=tr.selected===3;this.vegas=null;oldSet.call(this,tr,dens);if(this.vegasTrack){this.vegas=build(tr,this.F,this.world,dens);const night=this.vegas.night;for(const mat of [this.gm.road,this.gm.kerb,this.gm.paved]){if(!mat)continue;const previous=mat.onBeforeCompile,key=mat.customProgramCacheKey.bind(mat);mat.onBeforeCompile=shader=>{previous.call(mat,shader);shader.uniforms.uVegasNight=night;shader.uniforms.uVegasTime=U.uTime;shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float uVegasNight,uVegasTime;').replace('#include <opaque_fragment>',`#ifdef USE_FOG\n{vec3 wp=vFogV+cameraPosition;float d=length(wp.xz-vec2(-76.,-1256.));float a=exp(-max(0.,d-78.)*.019)*uVegasNight;vec3 tint=mix(vec3(.21,.44,.88),vec3(.78,.21,.45),.5+.5*sin(uVegasTime*.09));outgoingLight+=a*tint*diffuseColor.rgb*.55;}\n#endif\n#include <opaque_fragment>`)};mat.customProgramCacheKey=()=>key()+'-vegas-spill';mat.needsUpdate=true;}}};
  Gfx.prototype.look=function(name,wet,range){let r=oldLook.call(this,name,wet,range);if(this.vegas){this.vegas.shell.material.uniforms.uNight.value=name==='night'?1:0;this.vegas.glowMat.uniforms.uNight.value=name==='night'?1:0;this.vegas.night.value=name==='night'?1:0;}return r};
  Gfx.prototype.render=function(s){if(this.vegas){this.vegas.shell.material.uniforms.uShow.value=Number(s.sphereShow)||0;}return oldRender.call(this,s)};
}
