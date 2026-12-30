// Additional geometry is built once per circuit. Vary the landscape by region.
export function installRaceWorld(T,Gfx,U,std){
 const previous=Gfx.prototype.setTrack,priorRender=Gfx.prototype.render;
 const tau=Math.PI*2;
 function populate(renderer,tr,density){
   const world=renderer.world,F=renderer.F,idx=tr.selected,city=idx===3;
   let seed=36523+idx*181;
   const rnd=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
   const road=tr.road, at=s=>road[(Math.round(s/tr.step)%road.length+road.length)%road.length];
   const point=(p,off,ahead=0)=>[p.x+off*p.rx+Math.sin(p.a)*ahead,p.z+off*p.rz+Math.cos(p.a)*ahead];
   const cx=(F.x0+F.x1)*.5,cz=(F.z0+F.z1)*.5;
   const assets={night:{value:0},rotors:[]};
   // Layered three-dimensional ridges, with a broken tree line and sunlit rock faces.
   for(let j=0;j<(density?3:2);j++){
     const N=density>=2?720:360,rows=12,geo=new T.PlaneGeometry(1,1,N,rows);
     const P=geo.attributes.position;
     const radius=Math.max(1850,Math.hypot(F.x1-F.x0,F.z1-F.z0)*.54)+j*890;
     for(let i=0;i<=N;i++){
       const a=i/N*tau,phase=idx*4+j*1.7;
       const wave=(f)=>Math.sin(a*f+phase+Math.sin(a*5+phase)*1.5);
       const mountain=.56+.16*wave(4)+.14*wave(9)+.085*wave(23)+.04*wave(65)+.017*wave(141)+.015*wave(256);
       const height=([175,95,295,300][idx]+[440,65,200,315][idx]*j)*mountain+35;
       for(let k=0;k<=rows;k++){
         const v=k/rows,r=radius-460*v+60*wave(7)+v*55*Math.sin(a*21+v*3)+31*Math.sin(a*42+v*7)+14*Math.sin(a*92+v*4);
         const y=(1-v)*height*(1+.09*v*Math.sin(a*35+v*4))-v*95;
         P.setXYZ(k*(N+1)+i,cx+Math.sin(a)*r,y,cz+Math.cos(a)*r);
       }
     }
     geo.computeVertexNormals();
     const mat=new T.ShaderMaterial({side:2,uniforms:{sun:U.uSun,night:assets.night,layer:{value:j},desert:{value:city?1:0},alpine:{value:idx===0?1:0},sky:U.uSky,fogD:U.uFogD},
       vertexShader:`varying vec3 pos,nm;varying vec2 v;void main(){v=uv;pos=position;nm=normal;gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}`,
       fragmentShader:`varying vec3 pos,nm;varying vec2 v;uniform vec3 sun;uniform float night,layer,desert,alpine,fogD;uniform sampler2D sky;
       float hash(vec2 a){return fract(sin(dot(a,vec2(43.17,97.6)))*3591.63);}
       float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
       void main(){vec3 dir=normalize(pos-cameraPosition);vec3 n=normalize(nm);if(dot(n,dir)>0.)n=-n;
       vec2 p=vec2(v.x*630.,v.y*16.);float textureK=.45*noise(p)+.25*noise(p*2.7)+.20*noise(p*6.)+.10*noise(p*14.);
       float lit=max(0.,dot(sun,n));
       float valley=noise(vec2(v.x*92.+textureK*1.4,v.y*3.7));
       float folds=abs(noise(vec2(v.x*238.+valley*4.,v.y*5.))-.5);
       float canopy=noise(vec2(v.x*1920.,v.y*83.)+textureK*2.);
       float forest=(1.-desert)*(1.-smoothstep(195.,370.,pos.y+valley*65.));
       lit*=.62+valley*.72;
       vec3 base=mix(vec3(.048,.095,.068),vec3(.27,.16,.12),desert);
       base=mix(base,vec3(.235,.27,.305),smoothstep(130.,480.,pos.y)*(1.-desert));
       base=mix(base,vec3(.82,.88,.95),alpine*smoothstep(420.,530.,pos.y+textureK*130.-80.*abs(n.y)));
       base=mix(base,base*vec3(.56,.84,.54),forest*(.5+canopy*.5));
       base*=mix(.42,1.5,textureK)*(.32+lit*1.55)*(.61+folds+valley*.38)*mix(1.,.48+canopy*1.15,forest);
       vec3 horizon=texture2D(sky,vec2(atan(dir.z,dir.x)*.15915494+.5,.065)).rgb;
       float air=clamp(1.-exp(-length(pos-cameraPosition)*fogD*.48)-.15+.09*layer,0.15,.92);
       vec3 c=mix(base,horizon,air); c=mix(c,mix(vec3(.007,.009,.021),vec3(.044,.052,.105),.21*layer+.18*textureK),night);
       gl_FragColor=vec4(c,1.);}`});
     const ridge=new T.Mesh(geo,mat);ridge.renderOrder=1;world.add(ridge);
   }
   const groups=new Map(),dummy=new T.Object3D();
   const box=(x,y,z,w,h,l,tint,a=0,rz=0,kind='solid',rx=0)=>{
     if(!groups.has(kind))groups.set(kind,[]);
     groups.get(kind).push([x,y,z,w,h,l,tint,a,rz,rx]);
   };
   const block=(p,lat,dy,lon,w,h,l,c,k='solid',rz=0,rx=0)=>{
     const [x,z]=point(p,lat,lon);box(x,p.y+dy,z,w,h,l,c,p.a,rz,k,rx);
   };
   const cream=0xece6d6,steel=0x65717d,dark=0x243041,red=0xe13728;
   const glass=0x34596a;
   const trackColor=[0xc42c29,0x2963bf,0xefbb2a,0xc04ab3][idx];
   // Lit hospitality suites, balconies and fabric canopies above the pit complex.
   for(let d=-144;d<132;d+=12){
     const p=at(d),[x,z]=point(p,-26);if(F.dist(x,z)<22)continue;
     block(p,-27,8.69,0,10,2.65,11.93,glass);
     block(p,-26,10.1,0,12.8,.25,12,cream);
     block(p,-21.4,7.48,0,2.7,.22,12,steel);
     for(const h of [7.75,8.24,9.88])block(p,-20.16,h,0,.055,.06,11.95,cream);
     for(let i=-5.8;i<6;i+=2){
       block(p,-21.94,8.7,i,.22,2.65,.12,steel);
       block(p,-20.16,7.86,i,.05,.8,.05,steel);
       if(rnd()>.24){
         block(p,-21,8.18,i,.35,.72,.38,rnd()>.45?cream:trackColor);
         block(p,-21,8.7,i,.27,.29,.26,0x965c42);
       }
     }
     block(p,-20.2,9.8,0,.1,.045,11.55,0xffe6b2,'lights');
     if(d%36===0)block(p,-28,10.84,0,4,1.36,4,0xb0bac3);
   }
   // Roadside race villages, motorhomes, hospitality tents and service vehicles.
   for(let d=180;d<tr.length-155;d+=city?95:124){
     const p=at(d),sd=rnd()>.5?1:-1;
     const [x,z]=point(p,sd*43);if(F.dist(x,z)<36)continue;
     const anchor={...p,y:F.ground(x,z)};
     if(!city)for(let k=0;k<2+density;k++){
       const off=sd*(40+12*(k%2)),lon=(Math.floor(k/2)-1)*14;
       const [tx,tz]=point(p,off,lon);if(F.dist(tx,tz)<33)continue;
       if(k%3===0){
         block(anchor,off,1.85,lon,8,3.5,10,cream);
         for(const sign of [-1,1])block(anchor,off+sign*2,4.21,lon,4.55,.17,10.6,k?0xbcd1dd:cream,'solid',-.35*sign);
         block(anchor,off-sd*4.01,1.96,lon,.15,1.53,8.9,glass);
         block(anchor,off-sd*4.06,3.36,lon,.19,.42,10,trackColor);
       }else{
         block(anchor,off,1.93,lon,2.65,2.9,10.5,rnd()>.36?cream:dark);
         block(anchor,off,2.1,lon,2.72,.76,9.5,glass);
         block(anchor,off,1.1,lon,2.72,.27,10.5,trackColor);
         block(anchor,off,3.53,lon,1.6,.4,2.8,steel);
         for(let dz of [-3.2,3.2])block(anchor,off,.53,lon+dz,2.76,1,1,dark);
       }
     }
     if(density&&d%3===0){
       for(let k=0;k<10;k++){
         const l=sd*17.65,lon=(k-5)*2.7,[u,v]=point(p,l,lon);
         if(F.dist(u,v)<16)continue;
         const perch={...p,y:F.ground(u,v)};
         block(perch,l,4.3,lon,.075,8.6,.075,steel);
         const flag=[cream,trackColor,dark][k%3];
         block(perch,l,7.44,lon+.72,.065,1.95,1.52,flag);
         block(perch,l,7.15,lon+.72,.092,.3,1.52,k%3===0?red:cream);
       }
     }
   }
   // Three-dimensional lattice camera cranes along the straights.
   for(let d=130;d<tr.length;d+=460){
     const p=at(d),sd=d%7<3?1:-1,[x,z]=point(p,sd*35);
     if(F.dist(x,z)<31)continue;
     const a={...p,y:F.ground(x,z)},gold=0xf1ac31;
     block(a,35*sd,1.3,0,4,2.6,7,dark);
     block(a,35*sd,3,0,3.5,1.6,4,gold);
     for(let s of [-1,1]){
       block(a,35*sd,14,s*.56,.22,23,.22,gold);
       block(a,28*sd,25.5,s*.55,28,.28,.26,gold);
     }
     for(let k=0;k<18;k++)block(a,35*sd,4+k*1.18,0,.09,1.75,.11,cream,'solid',0,k%2?.77:-.77);
     block(a,16*sd,24,0,.065,3.2,.065,dark);block(a,16*sd,22,0,1.4,1.4,1.4,dark);
     block(a,40*sd,25,0,3.4,2.4,1.5,steel);
     block(a,35*sd,26.1,0,.24,.24,.24,0xff271a,'lights');
     for(let k=0;k<5;k++)block(a,(17+k*4)*sd,25.48,0,.34,.35,1.3,steel);
   }
   // Regional building clusters with rows of inset glazing, cornices and pitched roofs.
   for(let village=0;village<9+density*4;village++){
     const p=at(tr.length*(village+.35)/(9+density*4)),s=(village%2?1:-1)*(city?200+rnd()*280:120+rnd()*250);
     const [xx,zz]=point(p,s);if(F.dist(xx,zz)<58)continue;
     for(let i=0;i<6+density*3;i++){
       const x=xx+(rnd()-.5)*188,z=zz+(rnd()-.5)*173;
       if(F.dist(x,z)<58||city&&Math.hypot(x+76,z+1256)<176)continue;
       const y=F.ground(x,z),h=city?15+84*rnd():5+13*rnd(),w=city?22:13,l=city?28:10;
       const col=city?[0x495772,0x887f87,0x50667b][i%3]:[0xe2c6a9,0xc6c8bf,0xe6e2d8,0xbe9c7c][i%4];
       box(x,y+h/2-1,z,w,h+2,l,col);
       if(city||idx===1)box(x,y+h+.4,z,w+1,.8,l+1,steel);
       else for(const a of [-1,1])box(x+a*w*.25,y+h+1.23,z,w*.58,.48,l+1,idx===0?0x94442d:0x525461,0,-a*.37);
       for(let k=2;k<h;k+=city?5:3.6){
         box(x,y+k,z,w+.15,city?2.6:1.3,l+.14,city&&rnd()<.55?0xffcb90:glass,0,0,city&&k%3===0?'lights':'solid');
       }
       if(density>0)for(let dx=-w/2;dx<=w/2;dx+=w/5)box(x+dx,y+h/2,z,.64,h,l+.27,col);
     }
   }
   // Signature observation wheel. The spoke assembly rotates around its axle.
   const landmark=at([255,398,305,505][idx]),sd=idx===1?-1:1;
   let site;
   for(const dist of [68,96,128,160]){
     const [x,z]=point(landmark,dist*sd);
     if(F.dist(x,z)>53&&(!city||Math.hypot(x+76,z+1256)>205)){site=[x,F.ground(x,z),z];break}
   }
   if(site){
     const [x,y,z]=site,r=city?62:31,center=y+r+5;
     const hub=new T.Group();hub.position.set(x,center,z);hub.rotation.y=landmark.a+.35;world.add(hub);
     const spin=new T.Group();hub.add(spin);assets.wheel=spin;
     const count=56,instances=new T.InstancedMesh(new T.BoxGeometry(1,1,1),std({roughness:.42}),count*5);
     let m=0;
     function piece(a,b,c,w,h,l,angle,color){
       dummy.position.set(a,b,c);dummy.scale.set(w,h,l);dummy.rotation.set(0,0,angle);dummy.updateMatrix();
       instances.setMatrixAt(m,dummy.matrix);instances.setColorAt(m++,new T.Color(color));
     }
     for(let i=0;i<count;i++){
       const a=tau*i/count,u=Math.cos(a),v=Math.sin(a);
       for(let t of [-1,1]){
         piece(r*u,r*v,1.24*t,.47,2*Math.tan(Math.PI/count)*r+.2,.5,a,cream);
         piece(.5*r*u,.5*r*v,t,.5*r*2,.095,.12,a,steel);
       }
       piece(u*(r+.5),v*(r+.5),0,1.55,1.95,3.8,a,i%2?red:0xf1ede4);
     }
     spin.add(instances);
     if(city){
       const glow=new T.InstancedMesh(new T.BoxGeometry(.9,7.1,3.55),new T.MeshBasicMaterial({color:0xffffff}),count);
       for(let i=0;i<count;i++){const a=tau*i/count;dummy.position.set(r*Math.cos(a),r*Math.sin(a),0);dummy.rotation.set(0,0,a);dummy.scale.setScalar(1);dummy.updateMatrix();glow.setMatrixAt(i,dummy.matrix);glow.setColorAt(i,new T.Color().setRGB(.48+1.8*(1+Math.cos(a)),.61,3.9))}
       spin.add(glow);
     }
     for(const dir of [-1,1])for(const dz of [-2.4,2.4]){
       const mast=new T.Mesh(new T.BoxGeometry(1.25,(r+5)*1.106,1.34),std({color:cream}));
       mast.position.set(dir*(r+5)*.23,-(r+5)*.5,dz);mast.rotation.z=dir*.432;hub.add(mast);
     }
   }
   for(const [kind,batch] of groups){
     const lit=kind==='lights';
     const mat=lit?new T.MeshBasicMaterial({color:0xffffff}):std({roughness:.73,metalness:.13});
     const mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat,batch.length);
     batch.forEach(([x,y,z,w,h,l,c,a,rz,rx],i)=>{
       dummy.position.set(x,y,z);dummy.rotation.set(rx,a,rz,'YXZ');dummy.scale.set(w,h,l);dummy.updateMatrix();
       mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,new T.Color(c));
     });
     mesh.receiveShadow=!lit;mesh.castShadow=false;world.add(mesh);
   }
   return assets;
 }

 function deform(car,d){
   if(car.lastImpact===d.hit)return;
   if(!car.original&&!d.hit){car.lastImpact=0;return}
   car.lastImpact=d.hit;
   car.original ||= car.body.children.slice(0,4).map(mesh=>[mesh,mesh.geometry]);
   for(const [mesh,original] of car.original){
     if(!original)continue;
     if(mesh.geometry!==original)mesh.geometry.dispose();
     mesh.geometry=original;
     if(!d.hit)continue;
     const geom=mesh.geometry=original.clone(),pos=geom.attributes.position;
     for(let i=0;i<pos.count;i++){
       const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
       const side=x*d.side>0?1:.38;
       if(z>2.23){
         const k=d.front*Math.min(1,(z-2.23)*2.8)*side;
         pos.setXYZ(i,x*(1-.38*k),y+k*(.41*Math.abs(x)+.04*Math.sin(20*x)),z-k*(.40+.24*Math.abs(x)));
       }else if(z< -2&&y>.35){
         const k=d.rear*Math.min(1,(-z-2)*5)*side;
         pos.setXYZ(i,x+.18*k*d.side,y-k*(.36+.22*Math.abs(x)),z+.24*k);
       }else if(x*d.side>.5&&Math.abs(z)<1.6){
         const k=d.susp*Math.min(1,(Math.abs(x)-.5)*3);
         pos.setX(i,x*(1-k*(.19+.045*Math.sin(z*32))));
       }
     }
     geom.computeVertexNormals();
   }
   for(const {st,f} of car.wheels)st.rotation.z=(st.position.x*d.side>0?1:.08)*d.side*d.susp*(f?.36:.15);
 }
 function effects(g,q,dt,live){
   const d=q.damage;if(!d)return;
   const car=g.car(q.index),impact=d.hit&&car.lastImpact!==d.hit;
   deform(car,d);
   if(!d.hit)return;
   const P=g.parts,R=P.R;
   const f=Math.sin(q.a),z=Math.cos(q.a),sign=d.side;
   if(impact){
     const k=Math.min(1,d.force),offset=d.front>d.rear?2.25:-2.1;
     const x=q.x+sign*z*.77+f*offset,y=q.y+.36,w=q.z-sign*f*.77+z*offset;
     for(let i=0;i<8+55*k;i++)P.emit(2,x,y,w,q.v*f*.34+(R()-.5)*16,R()*6,q.v*z*.34+(R()-.5)*16,.14+R()*.51,.045+.1*R(),1);
     for(let i=0;i<3+14*k;i++)P.emit(0,x,y,w,(R()-.5)*5,R()*2.1,(R()-.5)*5,.5+R()*.85,.65+R(),.32);
     for(let i=0;i<Math.floor(16*k);i++){
       let chip=g.chips.find(c=>!c.visible);if(!chip)break;
       chip.visible=true;chip.position.set(x,y,w);chip.scale.set(.08+R()*.42,.025,.07+R()*.25);
       chip.userData={vx:(R()-.5)*8+q.v*f*.46,vy:2+R()*6,vz:(R()-.5)*8+q.v*z*.46,ground:q.y+.05,t:3.5};
     }
   }
   if((live||d.wreck)&&d.engine>.38&&R()<dt*12)P.emit(1,q.x-2*f,q.y+.68,q.z-2*z,0,1.35,0,1.3,.84,.44);
   if(live&&d.susp>.4&&q.v>13&&R()<dt*20)P.emit(2,q.x+z*sign,.09+q.y,q.z-sign*f,0,1.8,0,.32,.07,1);
 }
 Gfx.prototype.setTrack=function(tr,dens){
   previous.call(this,tr,dens);
   this.detail=populate(this,tr,dens);
   if(!this.chips){
     const geo=new T.BoxGeometry(1,1,1),mat=std({color:0x232932,roughness:.62});
     this.chips=Array.from({length:54},()=>{const m=new T.Mesh(geo,mat);this.scene.add(m);return m});
   }
   for(const m of this.chips)m.visible=false;
 };
 Gfx.prototype.render=function(s){
   if(this.detail){
     this.detail.night.value=this.lookName==='night'?1:0;
     if(this.detail.wheel)this.detail.wheel.rotation.z=s.time*.025;
     for(const q of s.cars)effects(this,q,s.dt,s.live);
     for(const m of this.chips)if(m.visible){
       const a=m.userData,dt=Math.min(s.dt,.055);
       a.t-=dt;if(a.t<0){m.visible=false;continue}
       a.vy-=9.81*dt;m.position.x+=dt*a.vx;m.position.z+=dt*a.vz;m.position.y+=dt*a.vy;
       if(m.position.y<a.ground){m.position.y=a.ground;a.vy*=-.32;a.vx*=.68;a.vz*=.68}
       if(m.position.y>a.ground+.02){m.rotation.x+=dt*8;m.rotation.z+=dt*11}
     }
   }
   return priorRender.call(this,s);
 };
}
