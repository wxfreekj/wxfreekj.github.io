'use strict';
const $=id=>document.getElementById(id),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,mod=(a,b)=>(a%b+b)%b,TAU=Math.PI*2;
// Circuit centerlines: bacinger/f1-circuits, geographic coordinates projected to local meters.
const tracks=[{name:'Monza',country:'ITALY',length:5793,desc:'The temple of speed',color:'#ef5044',points:[[0,0],[37,-429],[53,-609],[55,-617],[60,-621],[66,-622],[74,-621],[82,-620],[89,-621],[93,-625],[97,-630],[98,-635],[98,-640],[72,-738],[68,-765],[67,-789],[69,-815],[78,-943],[82,-964],[87,-984],[94,-1004],[103,-1027],[113,-1049],[129,-1074],[145,-1094],[167,-1117],[190,-1138],[217,-1157],[245,-1173],[277,-1189],[308,-1200],[343,-1210],[383,-1217],[424,-1220],[582,-1234],[775,-1245],[787,-1246],[793,-1250],[798,-1255],[804,-1277],[807,-1284],[812,-1288],[819,-1290],[846,-1295],[874,-1301],[915,-1315],[1096,-1375],[1112,-1379],[1126,-1379],[1141,-1376],[1151,-1372],[1161,-1367],[1170,-1360],[1181,-1348],[1188,-1338],[1192,-1326],[1195,-1312],[1202,-1226],[1217,-1079],[1217,-1066],[1214,-1057],[1211,-1050],[1205,-1045],[1194,-1038],[1075,-973],[979,-920],[919,-886],[890,-870],[857,-847],[834,-829],[813,-811],[708,-721],[634,-653],[476,-514],[381,-431],[368,-418],[363,-409],[362,-401],[362,-391],[366,-369],[366,-357],[366,-340],[365,-330],[361,-318],[356,-304],[347,-290],[334,-275],[320,-263],[308,-254],[302,-247],[298,-238],[294,-221],[284,-141],[274,-57],[196,701],[192,728],[189,741],[183,754],[174,764],[164,774],[149,783],[134,789],[116,792],[101,791],[86,788],[70,782],[54,774],[42,766],[27,755],[11,738],[0,722],[-10,705],[-18,685],[-26,663],[-32,641],[-34,621],[-38,592],[-38,562],[-39,535],[-40,479],[-41,431],[-40,379],[-34,310],[-11,93],[0,0]]},{name:'Silverstone',country:'GREAT BRITAIN',length:5891,desc:'High-speed technical sweepers',color:'#7ec8ed',points:[[0,0],[187,-16],[220,-14],[245,-6],[262,5],[282,28],[294,55],[305,88],[319,144],[333,199],[342,260],[345,298],[350,391],[352,470],[356,501],[367,530],[390,570],[399,593],[399,611],[394,631],[363,715],[361,748],[366,772],[377,793],[408,836],[415,856],[416,880],[411,901],[392,925],[368,942],[334,962],[309,977],[290,995],[269,1030],[228,1108],[1,1526],[-74,1642],[-95,1670],[-112,1685],[-132,1695],[-152,1701],[-171,1699],[-192,1694],[-210,1686],[-226,1674],[-239,1654],[-243,1646],[-264,1602],[-286,1563],[-311,1530],[-327,1510],[-346,1490],[-379,1456],[-452,1368],[-459,1364],[-469,1363],[-479,1367],[-510,1395],[-521,1399],[-531,1398],[-540,1394],[-553,1382],[-566,1368],[-583,1346],[-595,1323],[-603,1299],[-611,1271],[-611,1260],[-609,1249],[-603,1239],[-589,1216],[-365,924],[-315,860],[-305,847],[-286,835],[-264,830],[-247,830],[-222,832],[-153,842],[-130,845],[-107,846],[-80,842],[-56,836],[-34,824],[109,710],[118,704],[129,698],[141,697],[150,701],[158,708],[163,716],[187,801],[194,813],[204,821],[216,821],[229,815],[237,805],[243,794],[253,766],[261,743],[267,719],[270,697],[272,673],[271,649],[266,638],[253,623],[-209,201],[-221,194],[-239,185],[-260,182],[-283,184],[-305,195],[-313,205],[-319,220],[-328,296],[-334,312],[-345,325],[-362,333],[-381,336],[-401,331],[-416,321],[-425,309],[-432,295],[-433,281],[-430,265],[-419,239],[-359,121],[-340,99],[-321,80],[-295,57],[-273,41],[-245,30],[-221,22],[-171,16],[0,0]]},{name:'Spa-Francorchamps',country:'BELGIUM',length:7004,desc:'Forest straights and elevation',color:'#f7d05c',points:[[0,0],[-113,-198],[-115,-207],[-110,-215],[-99,-219],[-87,-216],[-50,-197],[41,-153],[84,-126],[130,-93],[170,-59],[202,-24],[376,183],[388,195],[409,208],[446,232],[463,248],[476,270],[485,290],[491,313],[496,354],[499,369],[504,382],[514,400],[599,537],[654,624],[669,657],[679,681],[690,720],[758,959],[863,1321],[888,1408],[889,1423],[886,1438],[878,1451],[866,1461],[850,1470],[841,1479],[835,1489],[830,1505],[831,1521],[852,1615],[851,1631],[848,1646],[837,1662],[823,1673],[584,1838],[569,1844],[554,1845],[538,1840],[525,1831],[516,1817],[512,1803],[511,1789],[516,1775],[524,1761],[536,1751],[641,1686],[652,1675],[658,1663],[661,1650],[659,1633],[616,1506],[603,1454],[572,1294],[557,1202],[554,1186],[546,1170],[536,1156],[521,1141],[504,1130],[486,1123],[466,1120],[404,1116],[380,1118],[358,1124],[336,1134],[318,1146],[297,1165],[283,1185],[269,1213],[210,1361],[157,1492],[145,1513],[132,1527],[114,1537],[95,1543],[78,1543],[61,1540],[46,1533],[22,1517],[6,1510],[-14,1507],[-33,1509],[-51,1515],[-66,1525],[-75,1537],[-87,1554],[-184,1706],[-194,1715],[-205,1721],[-220,1724],[-236,1723],[-249,1717],[-315,1669],[-353,1641],[-363,1628],[-373,1613],[-379,1598],[-383,1581],[-384,1563],[-381,1542],[-374,1523],[-366,1500],[-353,1464],[-330,1424],[-305,1388],[-267,1346],[-205,1285],[-168,1256],[-136,1237],[26,1153],[49,1138],[72,1121],[92,1101],[110,1080],[126,1058],[148,1018],[166,979],[206,889],[213,870],[217,849],[218,823],[214,799],[190,738],[164,670],[132,586],[124,554],[117,517],[112,482],[109,453],[100,317],[102,308],[107,302],[116,300],[130,302],[145,302],[155,300],[161,292],[163,284],[159,273],[107,188],[0,0]]},{"name":"Las Vegas","country":"UNITED STATES","length":6201,"desc":"Night race · the Strip & Sphere","color":"#b06cff","points":[[0,0],[55,-62],[67,-75],[75,-89],[78,-106],[71,-121],[59,-131],[38,-139],[19,-142],[-1,-141],[-19,-135],[-58,-112],[-94,-76],[-108,-67],[-138,-60],[-155,-60],[-185,-70],[-201,-79],[-216,-92],[-242,-127],[-252,-156],[-259,-1016],[-254,-1029],[-243,-1036],[-66,-1033],[-13,-1033],[15,-1040],[26,-1049],[58,-1080],[72,-1100],[83,-1121],[91,-1140],[95,-1165],[98,-1194],[98,-1211],[88,-1217],[62,-1220],[53,-1226],[45,-1237],[42,-1256],[44,-1270],[69,-1313],[73,-1324],[83,-1344],[80,-1365],[59,-1378],[22,-1382],[-260,-1389],[-364,-1405],[-398,-1421],[-436,-1460],[-468,-1525],[-518,-1643],[-550,-1676],[-583,-1699],[-617,-1712],[-670,-1729],[-730,-1741],[-738,-1739],[-746,-1733],[-752,-1712],[-758,-1698],[-820,-1577],[-859,-1504],[-879,-1468],[-900,-1432],[-936,-1370],[-972,-1287],[-992,-1224],[-1013,-1152],[-1027,-1100],[-1038,-1048],[-1047,-996],[-1056,-919],[-1058,-874],[-1060,-821],[-1059,-677],[-1059,-594],[-1058,-532],[-1070,-205],[-1074,-37],[-1074,47],[-1077,148],[-1072,156],[-1064,159],[-1045,158],[-1032,163],[-1001,194],[-974,210],[-938,217],[-782,220],[-579,218],[-411,219],[-329,217],[-262,208],[-192,195],[-173,186],[-159,177],[-147,166],[0,0]]}];

// Build closed practice courses from measured straights and constant-radius arcs.
// Direction is clockwise from north. The road sampler uses the opposite yaw sign.
function trainingCourse(name,desc,theme,build){
  let x=0,z=0,bearing=0,s=0;
  const points=[[0,0]],bends=[];
  function segment(distance,k=0){
    const count=Math.ceil(distance/6),h=distance/count;
    for(let i=0;i<count;i++){
      const a=bearing+k*h*.5;
      const chord=k?2*Math.sin(k*h*.5)/k:h;
      x+=Math.sin(a)*chord;z-=Math.cos(a)*chord;
      bearing+=k*h;points.push([x,z]);
    }
    s+=distance;
  }
  const line=m=>segment(m);
  function bend(degrees,r){
    const k=Math.sign(degrees)/r,arc=Math.abs(degrees)*Math.PI/180*r;
    bends.push({s,exit:s+arc,dir:k>0?'RIGHT':'LEFT',k:Math.abs(k),speed:Math.min(90,Math.sqrt(26*r))});
    segment(arc,k);
  }
  build(line,bend,()=>({x,z}));
  if(Math.hypot(x,z)>.01)throw Error('Open course '+name);
  points[points.length-1]=[0,0];
  return {name,country:'PRACTICE',desc,theme,points,bends,length:s};
}
tracks.push(
  trainingCourse('Speed Oval','Two long straights and two even arcs',1,(line,bend)=>{
    line(320);bend(-180,200);line(640);bend(-180,200);line(320);
  }),
  trainingCourse('Apex Park','Right–left chicane and a tight hairpin',0,(line,bend,position)=>{
    line(400);bend(48,72);line(32);bend(-48,53);line(193);
    bend(180,48);
    const {x,z}=position();
    line(300-z);bend(180,x/2);line(300);
  }),
  trainingCourse('Ridge Run','Elevation changes and linked esses',2,(line,bend)=>{
    // Repeat the first half with the opposite heading for a closed figure.
    for(let half=0;half<2;half++){
      line(235);bend(-38,128);line(38);bend(72,78);line(38);bend(-34,92);line(122);
      bend(92,103);line(117);bend(88,64);line(235);
    }
  })
);
let practice=false,damageLevel='realistic';
const damageModels={
  off:{scale:0,retire:Infinity,cap:0},
  light:{scale:.22,retire:Infinity,cap:.48},
  reduced:{scale:.55,retire:32,cap:1},
  realistic:{scale:1,retire:22,cap:1}
};
function availableTracks(){
  return tracks.map((t,i)=>i).filter(i=>!!tracks[i].bends===($('mode').value==='practice'&&$('courseSet').value==='training'));
}
function sessionCount(){
  return $('mode').value==='practice'?Number($('competitors').value):$('mode').value==='trial'?0:7;
}
function startLabel(){
  return $('mode').value==='practice'?'START PRACTICE ›':$('mode').value==='trial'?'START TRIAL ›':'START RACE ›';
}
function describeSession(){
  const count=sessionCount();
  return ($('mode').value==='practice'?'Practice':$('mode').value==='trial'?'Time trial':'Grand Prix')+
    '  ·  '+(count?count+' opponent'+(count===1?'':'s'):'Solo')+'  ·  Manual steering';
}

let selected=0,track,road=[],length=0,step=3,world,carMesh,player,opponents=[],running=false,paused=false,finished=false,countdown=0,elapsed=0,lapStart=0,best=Infinity,totalLaps=3,trial=false,cameraMode=0,gyro=false,tilt=0,baseline=null,volume=false,audio,osc,gain,keys={},last=performance.now();
const presets={low:{scale:.65,terrain:70,trees:65,distant:45,range:600,detail:0},medium:{scale:.85,terrain:48,trees:40,distant:110,range:1000,detail:1},high:{scale:1,terrain:35,trees:26,distant:230,range:1700,detail:2},ultra:{scale:1.35,terrain:22,trees:16,distant:480,range:2400,detail:3}};
const defaults={quality:'auto',resolution:'auto',fpsLimit:'60',scenery:'auto',distance:'auto',lighting:'auto',sphereShow:'0',weather:'dry',cinematic:'film',cockpitHalo:'clear',cameraSetting:'0',touchSetting:'auto',shadows:true,showFPS:false,showHUD:true,turnHelp:true};
let settings={...defaults};try{const p=JSON.parse(localStorage.getItem('apex-settings-v1')||'{}');for(let k of Object.keys(defaults)){let el=$(k);if(typeof defaults[k]==='boolean'){if(typeof p[k]==='boolean')settings[k]=p[k]}else if(el&&Array.from(el.options).some(o=>o.value===p[k]))settings[k]=p[k]}}catch(e){}
let gpuAvailable=null;const touchDevice=()=>matchMedia('(any-pointer:coarse)').matches;
let autoDrop=0;
function effectiveQuality(){if(settings.quality!=='auto')return settings.quality;const o=['low','medium','high'];return gpuAvailable===false?'low':o[Math.max(0,(touchDevice()?1:2)-autoDrop)]}
function qualityConfig(){return presets[effectiveQuality()]||presets.high}
function sceneryConfig(){return presets[settings.scenery]||qualityConfig()}
function viewRange(){return settings.distance==='auto'?qualityConfig().range:+settings.distance}
let adaptiveScale=qualityConfig().scale,settingsOpen=false,fpsSmooth=60,frameCount=0,fpsSince=performance.now(),nextDraw=0,lastTune=performance.now(),fpsNow=0;
const palettes={day:{fog:[.67,.77,.78],sun:[-.5,.85,.4],tint:[1,1,1],sky:['#487eaa','#b8d1dc','#dce2cc']},sunset:{fog:[.75,.56,.43],sun:[-.82,.30,.22],tint:[1.2,.88,.70],sky:['#496487','#e5a575','#e7c08d']},overcast:{fog:[.58,.64,.69],sun:[-.3,.9,.2],tint:[.89,.96,1.05],sky:['#647789','#a5b2bd','#c3c9c7']}};
const trackLighting=()=>settings.lighting==='auto'?(selected===3?'night':'day'):settings.lighting;palettes.night={fog:[.075,.08,.13],sun:[-.42,.81,.4],tint:[.58,.68,.92],sky:['#080b1c','#202139','#37323c']};const palette=()=>{let p=palettes[trackLighting()]||palettes.day;if(settings.cinematic!=='film'||trackLighting()!=='day')return p;return {...p,fog:[.57,.69,.78],sun:[-.78,.46,.43],tint:[1.20,.96,.78],sky:['#315f98','#a2c5e2','#e2dfcf']}};
// 3D renderer (src/main.js, three.js). If WebGL2 is missing, the canvas-2D compatibility renderer below takes over.
let canvas=$('view'),gfx=null;
try{gfx=window.APEX3D.create(canvas)}catch(e){console.warn('3D renderer unavailable',e);const c=canvas.cloneNode(false);canvas.replaceWith(c);canvas=c}
const fallback=gfx?null:canvas.getContext('2d');gpuAvailable=!!gfx;adaptiveScale=qualityConfig().scale;
const sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{let l=Math.hypot(...a)||1;return a.map(x=>x/l)},id=()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
function mul(a,b){let r=[];for(let c=0;c<4;c++)for(let i=0;i<4;i++)r[c*4+i]=a[i]*b[c*4]+a[4+i]*b[c*4+1]+a[8+i]*b[c*4+2]+a[12+i]*b[c*4+3];return r}function perspective(f,aspect,n,far){let s=1/Math.tan(f/2);return [s/aspect,0,0,0,0,s,0,0,0,0,(far+n)/(n-far),-1,0,0,2*far*n/(n-far),0]}function look(eye,target){let z=norm(sub(eye,target)),x=norm(cross([0,1,0],z)),y=cross(z,x);return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1]}function model(x,y,z,a){let c=Math.cos(a),s=Math.sin(a);return [c,0,-s,0,0,1,0,0,s,0,c,0,x,y,z,1]}
const C={road:[.23,.235,.24],grass:[.24,.37,.20],white:[.91,.94,.92],red:[.83,.07,.09],dark:[.045,.052,.065],metal:[.43,.48,.53]};
class Mesh{constructor(){this.a=[]}tri(a,b,c,col){let n=norm(cross(sub(b,a),sub(c,a)));for(let p of [a,b,c])this.a.push(...p,...n,...col)}quad(a,b,c,d,col){this.tri(a,b,c,col);this.tri(a,c,d,col)}box(x,y,z,w,h,d,c){let a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],e=[x-w/2,y+h,z-d/2],f=[x+w/2,y+h,z-d/2],g=[x-w/2,y+h,z+d/2],j=[x+w/2,y+h,z+d/2],k=[x-w/2,y,z+d/2],l=[x+w/2,y,z+d/2];this.quad(a,e,f,b,c);this.quad(b,f,j,l,c);this.quad(l,j,g,k,c);this.quad(k,g,e,a,c);this.quad(e,g,j,f,c);this.quad(k,a,b,l,c)}cyl(x,y,z,r1,r2,h,col,n=10,axis='y'){function p(r,a,t){return axis==='x'?[x+t,y+r*Math.cos(a),z+r*Math.sin(a)]:[x+r*Math.cos(a),y+t,z+r*Math.sin(a)]}for(let i=0;i<n;i++){let a=i*TAU/n,b=(i+1)*TAU/n;this.quad(p(r1,b,0),p(r1,a,0),p(r2,a,h),p(r2,b,h),col);this.tri(p(0,0,h),p(r2,b,h),p(r2,a,h),col);this.tri(p(0,0,0),p(r1,a,0),p(r1,b,0),col)}}upload(){this.cpu=new Float32Array(this.a);this.a=[];return this}dispose(){this.cpu=null}}

Mesh.prototype.smoothTri=function(a,b,c,na,nb,nc,col){for(const [p,n] of [[a,na],[b,nb],[c,nc]])this.a.push(...p,...norm(n),...col)};
Mesh.prototype.ellipsoid=function(x,y,z,rx,ry,rz,col,segments=12,rings=6){let pt=(i,j)=>{let a=i*TAU/segments,b=-Math.PI/2+j*Math.PI/rings,n=[Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b)];return {p:[x+rx*n[0],y+ry*n[1],z+rz*n[2]],n:[n[0]/rx,n[1]/ry,n[2]/rz]}};for(let j=0;j<rings;j++)for(let i=0;i<segments;i++){let a=pt(i,j),b=pt(i+1,j),c=pt(i+1,j+1),d=pt(i,j+1);this.smoothTri(a.p,d.p,c.p,a.n,d.n,c.n,col);this.smoothTri(a.p,c.p,b.p,a.n,c.n,b.n,col)}};
Mesh.prototype.beam=function(a,b,r,col,n=8){let w=norm(sub(b,a)),ref=Math.abs(w[1])>.9?[1,0,0]:[0,1,0],u=norm(cross(w,ref)),v=cross(w,u);let p=(c,t)=>c.map((x,i)=>x+r*(u[i]*Math.cos(t)+v[i]*Math.sin(t)));for(let i=0;i<n;i++){let t=i*TAU/n,q=(i+1)*TAU/n;this.quad(p(a,t),p(a,q),p(b,q),p(b,t),col)}};
Mesh.prototype.orientedBox=function(p,l,y,w,h,d,col){let point=(x,Y,z)=>[p.x+p.rx*(l+x)+Math.sin(p.a)*z,p.y+y+Y,p.z+p.rz*(l+x)+Math.cos(p.a)*z];let a=point(-w/2,0,-d/2),b=point(w/2,0,-d/2),c=point(w/2,0,d/2),e=point(-w/2,0,d/2),A=point(-w/2,h,-d/2),B=point(w/2,h,-d/2),C1=point(w/2,h,d/2),E=point(-w/2,h,d/2);this.quad(a,A,B,b,col);this.quad(b,B,C1,c,col);this.quad(c,C1,E,e,col);this.quad(e,E,A,a,col);this.quad(A,E,C1,B,col);this.quad(e,a,b,c,col)};
function height(x,z){if(selected===4)return 0;if(selected===6)return 6*Math.sin(z/155)+3*Math.sin(x/130);return selected===3?.20*Math.sin(z/410)+.14*Math.sin(x/310):selected===2?12*Math.sin(z/320)+9*Math.sin((x+z)/240)+8*Math.cos(x/230):selected===1?1.2*Math.sin(z/180):.8*Math.sin(z/220)}
// Arc-length resampling, with centripetal-like Hermite smoothing using distance-weighted tangents.
function buildRoad(){let p=track.points.slice(0,-1),n=p.length,q=[];for(let i=0;i<n;i++){let a=p[mod(i-1,n)],b=p[i],c=p[(i+1)%n],d=p[(i+2)%n],dist=Math.hypot(c[0]-b[0],c[1]-b[1]),k=Math.max(1,Math.ceil(dist/2)),ab=Math.hypot(b[0]-a[0],b[1]-a[1]),cd=Math.hypot(d[0]-c[0],d[1]-c[1]);let m0=c.map((v,j)=>(v-a[j])*dist/(ab+dist||1)),m1=d.map((v,j)=>(v-b[j])*dist/(dist+cd||1));for(let j=0;j<k;j++){let t=j/k,t2=t*t,t3=t2*t;q.push(b.map((v,z)=>(2*t3-3*t2+1)*v+(t3-2*t2+t)*m0[z]+(-2*t3+3*t2)*c[z]+(t3-t2)*m1[z]))}}q.push(q[0]);let ds=[0];for(let i=1;i<q.length;i++)ds.push(ds[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));length=ds.at(-1);let count=Math.ceil(length/3);step=length/count;road=[];let j=1;for(let i=0;i<count;i++){let s=i*step;while(ds[j]<s)j++;let t=(s-ds[j-1])/(ds[j]-ds[j-1]||1),x=mix(q[j-1][0],q[j][0],t),z=mix(q[j-1][1],q[j][1],t);road.push({x,z,y:height(x,z)})}for(let i=0;i<count;i++){let a=road[mod(i-1,count)],b=road[(i+1)%count],p=road[i];p.a=Math.atan2(b.x-a.x,b.z-a.z);p.rx=Math.cos(p.a);p.rz=-Math.sin(p.a)}for(let i=0;i<count;i++){let a=road[mod(i-3,count)].a,b=road[(i+3)%count].a;road[i].curv=mod(b-a+Math.PI,TAU)-Math.PI;road[i].curv/=step*6}}
function sample(s){let f=mod(s,length)/step,i=Math.floor(f),t=f-i,a=road[i%road.length],b=road[(i+1)%road.length];let ang=a.a+(mod(b.a-a.a+Math.PI,TAU)-Math.PI)*t;return {x:mix(a.x,b.x,t),y:mix(a.y,b.y,t),z:mix(a.z,b.z,t),a:ang,rx:Math.cos(ang),rz:-Math.sin(ang),curv:mix(a.curv,b.curv,t)}}function edge(p,l,y=0){return [p.x+p.rx*l,p.y+y,p.z+p.rz*l]}function strip(m,p,q,l,r,h,c){m.quad(edge(p,l,h),edge(q,l,h),edge(q,r,h),edge(p,r,h),c)}function rng(seed){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}
function treeModel(m,x,y,z,h,rand,detail,pine){let col=[.10+rand()*.06,.23+rand()*.12,.075+rand()*.045];m.cyl(x,y,z,.28,.12,h*.68,[.24,.16,.10],6);if(pine||detail<1){for(let i=0;i<(detail>1?4:2);i++){let j=i/(detail>1?4:2);m.cyl(x,y+h*(.25+j*.45),z,h*(.25-j*.14),.02,h*(.53-j*.20),col.map(v=>v*(.84+j*.25)),detail>1?10:7)}}else{m.ellipsoid(x,y+h*.68,z,h*.29,h*.35,h*.25,col,detail>1?10:7,detail>1?5:4);if(detail>1)for(let i=0;i<3;i++){let a=i*TAU/3+rand()*.6;m.ellipsoid(x+Math.cos(a)*h*.15,y+h*(.58+rand()*.15),z+Math.sin(a)*h*.15,h*.19,h*.23,h*.19,col.map(v=>v*(.84+rand()*.23)),8,4)}}}
function buildWorld(){if(gfx){gfx.tier(tierIndex());gfx.look(trackLighting(),settings.weather==='wet',viewRange());gfx.setTrack({road,step,length,selected:track.theme??selected,height},sceneryConfig().detail);world=true;return}buildWorldSoftware()}
const tierIndex=()=>qualityConfig().detail;
function buildWorldSoftware(){if(world)world.dispose();let m=new Mesh(),rand=rng(selected+72),xs=road.map(p=>p.x),zs=road.map(p=>p.z),minx=Math.floor(Math.min(...xs)/60)*60-540,maxx=Math.ceil(Math.max(...xs)/60)*60+540,minz=Math.floor(Math.min(...zs)/60)*60-540,maxz=Math.ceil(Math.max(...zs)/60)*60+540;let tile=sceneryConfig().terrain;for(let x=minx;x<maxx;x+=tile)for(let z=minz;z<maxz;z+=tile){let r=.85+rand()*.25,c=(selected===2?[.17,.32,.15]:selected===1?[.26,.39,.20]:C.grass).map(v=>v*r);m.quad([x,height(x,z)-1.2,z],[x,height(x,z+tile)-1.2,z+tile],[x+tile,height(x+tile,z+tile)-1.2,z+tile],[x+tile,height(x+tile,z)-1.2,z],c)}
m.terrainEnd=m.a.length;for(let i=0;i<road.length;i++){let p=road[i],q=road[(i+1)%road.length],r=.97+rand()*.045;strip(m,p,q,-7,7,.02,C.road.map(v=>v*r));if(sceneryConfig().detail>0){let line=-Math.sign(p.curv)*Math.min(3.7,Math.abs(p.curv)*190),c=C.road.map(v=>v*.90);strip(m,p,q,line-1.0,line+1.0,.025,c);if(Math.abs(p.curv)>.004){for(let z of [-.67,.67])strip(m,p,q,line+z-.12,line+z+.12,.030,C.road.map(v=>v*.74));}}for(let side of [-1,1]){let l=side*7,r=side*8.25;strip(m,p,q,Math.min(l,r),Math.max(l,r),.07,Math.floor(i/2)%2?C.red:C.white);strip(m,p,q,side*6.75-.11,side*6.75+.11,.055,C.white);let a=side*8.25,b=side*12.8;strip(m,p,q,Math.min(a,b),Math.max(a,b),-.015,selected===1?[.20,.36,.29]:[.37,.36,.30]);let c=side*14;if(sceneryConfig().detail>0){let rcol=selected===1?[.16,.31,.25]:[.28,.29,.27];strip(m,p,q,Math.min(side*8.25,side*9.5),Math.max(side*8.25,side*9.5),.015,rcol);for(let y of [1.10,1.75,2.4])m.quad(edge(p,c,y),edge(q,c,y),edge(q,c,y+.035),edge(p,c,y+.035),[.26,.30,.31]);if(i%4===0){let e=edge(p,c);m.box(e[0],e[1],e[2],.085,2.6,.085,[.43,.46,.47]);}if(sceneryConfig().detail>1&&i%2===0){m.beam(edge(p,c,1.10),edge(q,c,2.42),.014,[.33,.37,.37],4);m.beam(edge(p,c,2.42),edge(q,c,1.10),.014,[.33,.37,.37],4);}}for(let y of [.42,.78])m.quad(edge(p,c,y),edge(q,c,y),edge(q,c,y+.22),edge(p,c,y+.22),[.48,.51,.52]);if(i%7===0){let e=edge(p,c);m.box(e[0],e[1],e[2],.18,1.08,.18,C.metal)}}if(i%4===0&&Math.abs(p.curv)<.007){strip(m,p,q,-.14,.14,.045,[.17,.18,.19])}if(i%11===0&&Math.abs(p.curv)>.004){let target=6*Math.sign(p.curv);strip(m,p,q,target-.2,target+.2,.05,[.10,.11,.12])}}
// Start/finish checkerboard and starting grid.
for(let i=0;i<2;i++)for(let j=0;j<14;j++)strip(m,sample(i*1.15),sample((i+1)*1.15),-7+j,-6+j,.085,(i+j)%2?C.white:C.dark);for(let i=0;i<8;i++){let s=-12-i*9,l=i%2?2.7:-2.7;for(let k of [-1,1])strip(m,sample(s-2.1),sample(s+2),l+k*.95-.06,l+k*.95+.06,.08,C.white);strip(m,sample(s-2.1),sample(s-1.95),l-1,l+1,.08,C.white)}
function boxAt(p,l,w,h,d,c){m.orientedBox(p,l,0,w,h,d,c)}
for(let i=0;i<road.length;i+=Math.ceil(sceneryConfig().trees/step)){let p=road[i],side=i%2?1:-1;let dist=22+rand()*32,e=edge(p,side*dist); // avoid placing scenery near another portion of circuit
let safe=true;for(let j=0;j<road.length;j+=5){if(Math.hypot(road[j].x-e[0],road[j].z-e[2])<20){safe=false;break}}if(safe&&(selected!==1||rand()<.56)){let x=e[0],z=e[2],y=height(x,z),h=7+rand()*12; treeModel(m,x,y,z,h,rand,sceneryConfig().detail,selected===2);if(selected===2){m.cyl(x+5,y,z+3,.22,.15,h*.55,[.23,.15,.08],6);m.cyl(x+5,y+h*.22,z+3,h*.2,0,h*.72,[.12,.25,.13],7)}}if(i%4===0){let e=edge(p,-side*15.2);m.box(e[0],e[1],e[2],1.5,1.1,1.5,[.13,.18,.22]);m.box(e[0],e[1]+1.1,e[2],2.1,.5,2.1,[.88,.88,.83])}}
// Grandstands with stepped seats, pit buildings, roof canopies and gantry near start.
for(let s=-150;s<120;s+=12){let p=sample(s);for(let k=0;k<5;k++)boxAt(p,19+k*2.3,10,1.1+k*.65,2.1,k%2?[.24,.30,.37]:[.48,.50,.54]);for(let k=0;k<8;k++){let e=edge(p,20+k%4*2.3);m.box(e[0]+(k%2)*1.5,e[1]+1.3+Math.floor(k/2)*.65,e[2],.4,.55,.4,[rand(),.2+rand()*.6,rand()])}if(s%24===-6||s%24===6)boxAt(p,24,11,7.3,.25,C.metal);let e=edge(p,24);m.orientedBox(p,24,7.2,11.2,.32,12,[.45,.52,.57]);if(sceneryConfig().detail>1){for(let j=0;j<3;j++)m.orientedBox(p,18.6+j*4.8,6.95,.10,.23,12,[.22,.27,.32]);}boxAt(p,-25,11,6,12,[.65,.69,.70]);let pit=edge(p,-24);m.orientedBox(p,-19.55,1,.14,2.9,10.5,[.13,.20,.27]);m.orientedBox(p,-25,5.6,12,.55,13,[.37,.43,.48]);if(sceneryConfig().detail>0){for(let j=-4;j<=4;j+=2)m.orientedBox({...p,x:p.x+Math.sin(p.a)*j,z:p.z+Math.cos(p.a)*j},-19.4,1,.16,2.9,.10,[.53,.58,.61]);m.orientedBox(p,-19.35,4.25,.15,.70,11.4,[.12,.18,.24]);}}
// Pit lane, garage doors, pit wall, timing boards and trackside advertising.
for(let s=-155;s<125;s+=6){let p=sample(s),q=sample(s+6);strip(m,p,q,-20,-15,.021,[.22,.23,.24]);strip(m,p,q,-19.9,-19.75,.035,C.white);strip(m,p,q,-15.2,-15.05,.035,C.white);if(s%12===1||s%12===-11){m.orientedBox(p,-21.3,0,.45,.85,5.7,[.42,.46,.49]);m.orientedBox(p,-19.6,.015,.10,.018,3.1,C.white)}if(sceneryConfig().detail>1){m.orientedBox(p,-21.7,1.3,1.2,.23,4.7,[.06,.09,.12]);m.orientedBox(p,17.7,.9,.22,.17,5.5,[.92,.10,.11]);}}
for(let i=0;i<road.length;i+=Math.ceil(90/step)){let p=road[i],side=i%2?1:-1;let base=edge(p,side*15);m.orientedBox(p,side*15,0,.15,1.7,.16,C.metal);m.orientedBox(p,side*15,1.20,.15,.66,2.5,[[.88,.09,.10],[.06,.24,.44],[.12,.52,.26]][i%3]);if(sceneryConfig().detail>1){m.orientedBox(p,side*15.09,1.44,.04,.10,1.9,C.white);m.orientedBox(p,side*15.09,1.26,.04,.075,1.32,C.white)}}
let g=sample(5);for(let l of [-10,10]){let e=edge(g,l);m.box(e[0],e[1],e[2],.7,7,.7,C.metal)}for(let j=-10;j<10;j++){let e=edge(g,j);m.box(e[0],e[1]+6.3,e[2],1.3,1.1,1.3,[.10,.14,.19]);if(j%2===0)m.box(e[0],e[1]+6.25,e[2],.35,.2,.35,C.red)}
// Distant scenery and marker boards.
for(let i=0;i<sceneryConfig().distant;i++){let x=mix(minx,maxx,rand()),z=mix(minz,maxz,rand()),near=road.some((p,j)=>j%12===0&&Math.hypot(p.x-x,p.z-z)<47);if(near)continue;let y=height(x,z),h=10+rand()*20;treeModel(m,x,y,z,h,rand,Math.min(1,sceneryConfig().detail),selected===2)}if(selected===3){let sx=-76,sz=-1256,sy=height(sx,sz);m.cyl(sx,sy,sz,82,78,5,[.21,.23,.30],64);m.ellipsoid(sx,sy+33,sz,78.5,78.5,78.5,[.27,.57,.86],36,18);for(let j=0;j<40;j++){let p=road[Math.floor(j*road.length/40)],e=edge(p,j%2?42:-42);m.box(e[0],e[1],e[2],25,15+rand()*85,24,[.23,.24,.32])}}world=m.upload()}
function makeCar(color,haloMode='authentic',interior=false){const m=new Mesh(),black=[.025,.029,.036],carbon=[.068,.075,.086],rubber=[.045,.047,.05],silver=[.44,.48,.51],accent=color.map(x=>Math.min(1,x*.70+.22)); 
// Smoothly lofted monocoque and engine cover; tapered sidepods, floor and diffuser.
function loft(sections,col,segments=16){const pt=(s,i)=>{let [z,x,y,w,h]=s,a=i*TAU/segments;return [x+w*Math.cos(a),y+h*Math.sin(a),z]};for(let j=0;j<sections.length-1;j++)for(let i=0;i<segments;i++){let a=pt(sections[j],i),b=pt(sections[j],i+1),c=pt(sections[j+1],i+1),d=pt(sections[j+1],i);let n=(s,k)=>{let t=k*TAU/segments;return norm([Math.cos(t)/s[3],Math.sin(t)/s[4],0])};m.smoothTri(a,b,c,n(sections[j],i),n(sections[j],i+1),n(sections[j+1],i+1),col);m.smoothTri(a,c,d,n(sections[j],i),n(sections[j+1],i+1),n(sections[j+1],i),col)}}
loft([[-2.26,0,.53,.11,.13],[-1.85,0,.69,.32,.34],[-1.15,0,.72,.44,.43],[-.63,0,.65,.47,.35],[-.25,0,.53,.39,.19],[.38,0,.54,.36,.22],[1.02,0,.48,.27,.15],[1.70,0,.40,.19,.10],[2.43,0,.34,.095,.065]],color);
m.box(0,.16,-.04,1.58,.105,4.22,carbon);m.box(0,.13,-1.82,1.65,.085,.58,black);
for(let side of [-1,1]){loft([[-1.83,side*.47,.40,.18,.12],[-1.23,side*.65,.50,.29,.25],[-.56,side*.69,.51,.32,.26],[.06,side*.67,.53,.30,.24],[.48,side*.60,.48,.18,.15]],color,14);m.ellipsoid(side*.65,.49,.47,.19,.15,.035,black,12,6);m.box(side*.78,.20,-.58,.30,.10,2.4,carbon);m.box(side*.52,.31,-2.02,.10,.16,.36,carbon);
for(let z of [-1.49,1.43]){let center=side*.99,x0=center-.225;const profile=[[-.23,.35],[-.205,.425],[-.155,.465],[.155,.465],[.205,.425],[.23,.35]];let N=32;for(let j=0;j<profile.length-1;j++)for(let i=0;i<N;i++){let a=i*TAU/N,b=(i+1)*TAU/N,p=(k,t)=>[center+profile[k][0],.48+profile[k][1]*Math.cos(t),z+profile[k][1]*Math.sin(t)],nn=(t,k)=>norm([k===0?-.65:k===profile.length-1?.65:0,Math.cos(t),Math.sin(t)]);m.smoothTri(p(j,a),p(j,b),p(j+1,b),nn(a,j),nn(b,j),nn(b,j+1),rubber);m.smoothTri(p(j,a),p(j+1,b),p(j+1,a),nn(a,j),nn(b,j+1),nn(a,j+1),rubber)}
for(let sx of [-1,1]){let xx=center+sx*.232;m.cyl(xx,.48,z,.335,.335,.012,black,28,'x');m.cyl(xx+sx*.014,.48,z,.25,.25,.013,silver,24,'x');m.cyl(xx+sx*.030,.48,z,.19,.19,.012,[.12,.14,.16],24,'x');m.cyl(xx+sx*.043,.48,z,.075,.075,.025,silver,18,'x');for(let k=0;k<6;k++){let a=k*TAU/6;m.beam([xx+sx*.04,.48+.07*Math.cos(a),z+.07*Math.sin(a)],[xx+sx*.04,.48+.22*Math.cos(a),z+.22*Math.sin(a)],.022,silver,5)}for(let i=0;i<32;i++){let a=i*TAU/32,b=(i+1)*TAU/32,p=(rr,t)=>[xx+sx*.005,.48+rr*Math.cos(t),z+rr*Math.sin(t)];m.quad(p(.386,a),p(.405,a),p(.405,b),p(.386,b),[.88,.68,.09])}}
for(let end of [-1,1]){m.beam([side*.28,.43,z+end*.32],[side*.87,.48,z],.037,carbon,6);m.beam([side*.31,.63,z+end*.24],[side*.87,.55,z],.026,carbon,6)}}}
// Multi-element wing profiles and end plates.
function wing(z,y,w,depth,rise,col){let p=(x,t)=>[x,y+t*rise,z+t*depth];m.quad(p(-w/2,0),p(-w/2,1),p(w/2,1),p(w/2,0),col);m.quad(p(w/2,0),p(w/2,1),p(-w/2,1),p(-w/2,0),col);m.box(0,y-.022,z+depth*.5,w,.045,Math.abs(depth),col)}
wing(2.0,.21,2.13,.63,.06,color);wing(2.02,.34,2.06,.40,.11,carbon);wing(2.03,.44,1.91,.26,.09,accent);wing(-2.40,.99,1.86,.54,.16,color);wing(-2.33,1.23,1.84,.38,.06,carbon);for(let side of [-1,1]){m.box(side*1.07,.20,2.31,.075,.31,.61,carbon);m.box(side*.96,.91,-2.18,.075,.44,.62,carbon);m.beam([side*.14,.39,-1.85],[side*.32,1.05,-2.19],.045,carbon);m.box(side*.35,.80,.55,.22,.07,.12,accent);m.beam([side*.27,.74,.22],[side*.40,.83,.49],.025,carbon)}
// Cockpit tub, wheel, mirrors, helmet and halo safety structure.
m.ellipsoid(0,interior?.60:.73,-.09,.32,.11,.53,black,18,8);if(!interior){m.ellipsoid(0,.90,-.36,.19,.24,.20,[.91,.75,.10],20,12);m.ellipsoid(0,.95,-.225,.177,.106,.065,[.035,.065,.10],16,8);m.box(0,.75,.41,.31,.10,.085,black);m.box(0,.82,.43,.14,.065,.04,[.06,.32,.38]);for(let x of [-.11,-.055,.055,.11])m.box(x,.83,.455,.019,.025,.012,[.9,.32,.08]);}
if(haloMode!=='open'){let halo=[];for(let i=0;i<=18;i++){let a=i*Math.PI/18;halo.push([.39*Math.cos(a),1.05+.045*Math.sin(a),-.20+.59*Math.sin(a)])}for(let i=0;i<halo.length-1;i++)m.beam(halo[i],halo[i+1],.039,carbon,8);for(let side of [-1,1])m.beam([side*.40,1.05,-.20],[side*.29,.73,-.65],.042,carbon,8);if(haloMode==='authentic')m.beam([0,1.095,.39],[0,.56,.81],.039,carbon,8);}m.ellipsoid(0,1.03,-.88,.14,.19,.23,color,14,8);m.ellipsoid(0,1.075,-.69,.10,.08,.035,black,12,6);m.box(0,.31,-2.27,.24,.11,.06,[1,.035,.02]);m.box(0,.21,-2.24,.58,.08,.10,carbon);return m.upload()}
const mph=v=>Math.round(v*2.23694);
// Car 0 is the player. Same order as LIV in car.js.
const ROSTER=['Norris','Alonso','Antonelli','Piastri','Russell','Leclerc','Hamilton','Verstappen'],TAG=['#ff7600','#1d8a6c','#c3cacf','#ff7600','#c3cacf','#e0121b','#e0121b','#3a5bc0'];
const paints=[[.95,.30,.02],[.03,.24,.19],[.70,.74,.76],[.95,.30,.02],[.70,.74,.76],[.75,.03,.05],[.75,.03,.05],[.05,.11,.30]];let meshes=gfx?[]:paints.map(c=>makeCar(c)),cockpitMeshes=gfx?{}:{clear:makeCar(paints[0],'clear',true),open:makeCar(paints[0],'open',true),authentic:makeCar(paints[0],'authentic',true)};function visibleCar(c){return c===player&&cameraMode===1&&(running||paused||finished)?cockpitMeshes[settings.cockpitHalo]||cockpitMeshes.clear:meshes[c.index]}

// Distances are metres, velocity m/s, energy MJ and electric power kW.
const ERS={capacity:4, peak:350, boost:150, lapLimit:8.5, mass:800};
let corners=[],impactClock=0,mapStamp=0,impactId=0,contactLock=new Map(),energyMode=0;
function makeSystems(){
  return {energy:3.2,recovered:0,power:0,boosting:false,front:0,rear:0,susp:0,engine:0,
    side:1,spin:0,angle:0,slide:0,hit:0,force:0,wreck:false,slideV:0};
}
function electric(c,dt,gas,brake,boost,save){
  const d=c.sys,v=c.v;
  d.power=0;d.boosting=false;
  if(v<3||d.wreck)return 0;
  if(brake>.02||gas<.04){
    // Regenerative braking replaces friction braking. Coast recovery adds drag.
    const decel=brake>.02?brake*30:(save?3.4:1.05);
    const available=ERS.mass*Math.max(0,v-.5*decel*dt)*decel*.78/1000;
    const kw=Math.max(0,Math.min(ERS.peak,available,(ERS.capacity-d.energy)*1000/dt,
      (ERS.lapLimit-d.recovered)*1000/dt));
    d.energy+=kw*dt/1000;d.recovered+=kw*dt/1000;d.power=-kw;
    return brake>.02?0:-kw*1000/(.78*ERS.mass*v);
  }
  if(v<13.89||gas<.3||d.energy<=0)return 0;
  const taper=clamp((96-v)/15,0,1);
  const base=save?0:200*clamp((d.energy-.35)/1.4,0,1)*clamp((v-14)/22,0,1);
  const extra=boost?ERS.boost:0;
  const kw=Math.min((base+extra)*gas*taper,ERS.peak,d.energy*1000/dt,(boost?6.7:4.3)*ERS.mass*v/900);
  d.power=kw;d.energy=Math.max(0,d.energy-kw*dt/1000);d.boosting=boost&&kw>1;
  return kw*900/(ERS.mass*v);
}
function resetRace(){
  $('warning').textContent='';impactClock=0;energyMode=0;mapStamp=0;contactLock.clear();
  $('impact').className='';$('impact').textContent='';$('damage').hidden=true;
  $('mapHolder').classList.remove('expanded');$('mapToggle').setAttribute('aria-expanded','false');
  $('message').classList.remove('dnf');$('menutext').textContent=describeSession();
}
function analyseTurns(){
  if(track.bends){corners=track.bends.map(c=>({...c,s:c.s*length/track.length,exit:c.exit*length/track.length}));return}
  const n=road.length;
  const samples=road.map((p,i)=>{
    let k=0;
    for(let j=-5;j<=5;j++)k+=road[mod(i+j,n)].curv*(6-Math.abs(j))/36;
    return k;
  });
  const candidates=[];
  for(let i=0;i<n;i++){
    const k=samples[i],v=Math.abs(k);
    if(v<.0029||v<Math.abs(samples[mod(i-1,n)])||v<=Math.abs(samples[(i+1)%n]))continue;
    let sweep=0,peak=v;
    for(let j=-14;j<=14;j++){
      const t=mod(i+j,n);
      if(Math.sign(samples[t])===Math.sign(k))sweep+=Math.abs(samples[t])*step;
      if(Math.abs(j)<5)peak=Math.max(peak,Math.abs(road[t].curv));
    }
    if(sweep<.20)continue;
    candidates.push({s:i*step,dir:k>0?'LEFT':'RIGHT',k:v,speed:clamp(Math.sqrt(26/peak),15,90)});
  }
  corners=[];
  for(const turn of candidates.sort((a,b)=>b.k-a.k)){
    if(!corners.some(o=>Math.abs(mod(turn.s-o.s+length/2,length)-length/2)<(o.dir===turn.dir?110:25)))corners.push(turn);
  }
  corners.sort((a,b)=>a.s-b.s);
}
function nextTurn(){
  if(!corners.length)return null;
  const here=mod(player.s,length);
  const i=corners.findIndex(c=>(c.exit??c.s)>=here),index=i<0?0:i,c=corners[index];
  return {...c,dist:c.exit&&here>=c.s&&here<=c.exit?0:mod(c.s-here,length),after:corners[(index+1)%corners.length]};
}
function damageCar(c,normal,zone,side){
  if(c.sys.wreck||normal<1.15)return;
  const model=damageModels[damageLevel];
  const d=c.sys,severity=clamp((normal-1)/18,0,1.6),amount=(.08*severity+severity*severity)*model.scale;
  d.force=severity;d.hit=++impactId;d.side=side||1;
  d.front=clamp(d.front+amount*(zone==='front'?1.5:zone==='side'?.45:.06),0,1);
  d.rear=clamp(d.rear+amount*(zone==='rear'?1.45:zone==='side'?.38:.05),0,1);
  d.susp=clamp(d.susp+amount*(zone==='side'?1.25:.43),0,1);
  d.engine=clamp(d.engine+amount*(zone==='rear'?.8:.16),0,1);
  for(const part of ['front','rear','susp','engine'])d[part]=Math.min(model.cap,d[part]);
  if(normal>8){d.spin=Math.min(1.5,(normal-5)*.085);d.angle=d.side*Math.min(1.8,(normal-7)*.15)}
  d.wreck=normal>model.retire||d.susp>=.99||d.engine>.97||(d.front+d.rear+d.susp>2.25);
  if(c===player){
    impactClock=1.6;
    $('impact').className=normal>8?'heavy':'light';
    $('impact').textContent=d.wreck?'RETIRED · IMPACT':normal>8?'HEAVY CONTACT':zone==='side'?'SIDE CONTACT':'CONTACT';
  }
}
function barrier(c){
  const limit=12.82-1.62*Math.abs(Math.sin(c.heading));
  if(Math.abs(c.l)<limit)return;
  const sd=Math.sign(c.l),d=c.sys;
  c.l=sd*(limit-.09);
  if(d.wreck)return;
  const normal=Math.max(0,sd*d.slideV);
  if(normal>.05){
    const key='wall'+c.index;
    if(elapsed>=(contactLock.get(key)||0)){
      damageCar(c,normal,'side',sd);
      contactLock.set(key,elapsed+.45);
    }
    c.v=Math.max(0,Math.min(c.v-normal*.58-.6,c.v*Math.abs(Math.cos(c.heading))*.88));
    d.slide=-sd*Math.min(8,normal*.51);c.heading=-sd*Math.min(.24,normal*.014);
    // Make space for the car's nose and tail as it rotates along the rail.
    c.l=sd*(12.72-1.9*Math.abs(Math.sin(c.heading+d.angle)));
  }
}
function collide(a,b){
  if(a.done||b.done)return;
  const delta=mod(b.s-a.s+length/2,length)-length/2,side=b.l-a.l;
  if(Math.abs(delta)>=5.24||Math.abs(side)>=1.96)return;
  const lead=delta>=0?b:a,follow=delta>=0?a:b,sign=side<0?-1:1;
  const long=5.24-Math.abs(delta),lat=1.96-Math.abs(side);
  const rearEnd=long<lat;
  let normal;
  if(rearEnd){
    normal=Math.max(0,follow.v-lead.v);
    if(!follow.sys.wreck)follow.s-=long*(lead.sys.wreck?1:.55);
    if(!lead.sys.wreck)lead.s+=long*(follow.sys.wreck?1:.45);
    follow.v=Math.max(0,follow.v-normal*(lead.sys.wreck?1:.62));
    if(!lead.sys.wreck)lead.v=Math.min(96,lead.v+.47*normal);
  }else{
    normal=Math.max(0,(a.sys.slideV-b.sys.slideV)*sign)+.11*Math.abs(a.v-b.v);
    const push=Math.min(6,normal*.58);
    if(!a.sys.wreck){a.l-=sign*lat*(b.sys.wreck?1:.5);a.sys.slide=-sign*push}
    if(!b.sys.wreck){b.l+=sign*lat*(a.sys.wreck?1:.5);b.sys.slide=sign*push}
    a.v=Math.max(0,a.v-normal*.12);b.v=Math.max(0,b.v-normal*.12);
  }
  const key=a.index*10+b.index;
  if(normal>1.15&&elapsed>=(contactLock.get(key)||0)){
    const speed=normal*(rearEnd?.78:.9);
    damageCar(a,speed,rearEnd?(a===follow?'front':'rear'):'side',sign);
    damageCar(b,speed,rearEnd?(b===follow?'front':'rear'):'side',-sign);
    contactLock.set(key,elapsed+.42);
  }
}
function recoverSpin(c,dt){
  const d=c.sys;
  d.slide*=Math.exp(-dt*4.3);
  if(d.spin>0){
    d.spin=Math.max(0,d.spin-dt);
    c.v=Math.max(0,c.v-Math.min(c.v*1.3,26)*dt);
  }
  d.angle*=Math.exp(-dt*(d.spin>.32?1.15:6));
  if(d.wreck)c.v=0;
}
function crashOut(){
  $('warning').textContent='';$('mapHolder').classList.remove('expanded');player.v=0;impactClock=0;player.sys.power=0;player.sys.boosting=false;finished=true;running=false;paused=false;keys={};
  $('message').classList.add('dnf');$('message').textContent='DNF · CRASH';
  $('menutext').textContent='Retired after a collision · '+track.name+' · Lap '+(player.lastLap+1)+' of '+totalLaps;
  $('start').textContent=practice?'RESTART PRACTICE ›':trial?'RESTART TRIAL ›':'RESTART RACE ›';$('resume').classList.add('hidden');
  syncEngine();
  setTimeout(()=>{if(finished&&player.sys.wreck){ui(false);$('message').textContent=''}},2300);
}
function fieldContact(dt){
  const field=[player,...opponents];
  for(let i=0;i<field.length;i++){
    for(let j=i+1;j<field.length;j++)collide(field[i],field[j]);
    barrier(field[i]);recoverSpin(field[i],dt);
  }
  if(player.sys.wreck)crashOut();
}
function energySwitch(){if(running&&!paused&&!settingsOpen&&!finished)energyMode=1-energyMode}
function toggleMap(){
  const on=$('mapHolder').classList.toggle('expanded');$('mapToggle').setAttribute('aria-expanded',String(on));mapStamp=0;drawMap();
}
$('mapToggle').onclick=toggleMap;
$('energySwitch').onclick=energySwitch;

function car(s,l,index){return {s,l,index,sys:makeSystems(),v:0,heading:0,wheel:0,lat:0,lastLap:0,done:false,finish:0}}function pose(c){let p=sample(c.s);return {x:p.x+p.rx*c.l,z:p.z+p.rz*c.l,y:p.y,a:p.a+c.heading+(c.sys?.angle||0),curv:p.curv}}
function setTrack(i){selected=i;remembered[tracks[i].bends?1:0]=i;camYaw=null;if(i===3&&settings.lighting==='day')settings.lighting='auto';track=tracks[i];buildRoad();analyseTurns();buildWorld();player=car(-12,0,0);opponents=[];for(let j=0;j<3;j++)opponents.push(car(14+j*12,j%2?2.5:-2.5,j+1));document.querySelectorAll('.track').forEach((e,j)=>e.classList.toggle('sel',j===i));$('trackname').textContent=track.name;drawMap()}
function mapShape(c,pts,markers=false){let ctx=c.getContext('2d'),w=c.width,h=c.height,xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),s=Math.min((w-18)/(x1-x0),(h-18)/(z1-z0)),tx=x=>(x-(x0+x1)/2)*s+w/2,tz=z=>(z-(z0+z1)/2)*s+h/2;ctx.clearRect(0,0,w,h);ctx.lineJoin='round';ctx.lineCap='round';ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(tx(p[0]),tz(p[1])):ctx.moveTo(tx(p[0]),tz(p[1])));ctx.strokeStyle='#050a10';ctx.lineWidth=10;ctx.stroke();ctx.strokeStyle='#c3d3e2';ctx.lineWidth=5;ctx.stroke();ctx.fillStyle='#ff4944';ctx.fillRect(tx(pts[0][0])-3,tz(pts[0][1])-3,6,6);if(markers&&player){for(let v of [...opponents,player]){let p=pose(v);ctx.beginPath();ctx.arc(tx(p.x),tz(p.z),v===player?5:3,0,TAU);ctx.fillStyle=v===player?'#ff5147':'#fff';ctx.fill()}}}
// Rotate the circuit along its principal axis to make long tracks legible.
let mapCache=null;
function drawMap(){
  const c=$('map'),ctx=c.getContext('2d'),w=c.width,h=c.height;
  if(!track||!player)return;
  if(!mapCache||mapCache.track!==track){
    const P=track.points,n=P.length,cx=P.reduce((s,p)=>s+p[0],0)/n,cz=P.reduce((s,p)=>s+p[1],0)/n;
    let a=0,b=0;
    for(const [x,z] of P){a+=(x-cx)**2-(z-cz)**2;b+=2*(x-cx)*(z-cz)}
    const theta=Math.atan2(b,a)/2,co=Math.cos(theta),si=Math.sin(theta);
    const rot=(x,z)=>[x*co+z*si,z*co-x*si],path=road.map(p=>rot(p.x,p.z));
    const X=path.map(p=>p[0]),Z=path.map(p=>p[1]),x0=Math.min(...X),x1=Math.max(...X),z0=Math.min(...Z),z1=Math.max(...Z);
    const scale=Math.min((w-100)/(x1-x0),(h-80)/(z1-z0));
    const plot=([x,z])=>[w/2+(x-(x0+x1)/2)*scale,h/2+(z-(z0+z1)/2)*scale];
    const base=document.createElement('canvas');base.width=w;base.height=h;
    const g=base.getContext('2d');g.lineJoin='round';g.beginPath();
    path.map(plot).forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();
    for(const [color,size] of [['#030c18',22],['#cfdee8',13],['#687e94',6]]){g.strokeStyle=color;g.lineWidth=size;g.stroke()}
    const [x,y]=plot(path[0]);g.fillStyle='#fff';g.fillRect(x-4,y-14,8,28);
    mapCache={track,base,loc:p=>plot(rot(p.x,p.z))};
  }
  ctx.clearRect(0,0,w,h);ctx.drawImage(mapCache.base,0,0);
  const loc=mapCache.loc, turn=nextTurn();
  if(turn){const [tx,ty]=loc(sample(turn.s));ctx.strokeStyle='#ffcf61';ctx.lineWidth=4;ctx.beginPath();ctx.arc(tx,ty,16,0,TAU);ctx.stroke()}
  const dots=[player,...opponents].map(c=>{const [x,y]=loc(pose(c));return {c,x,y}});
  const names=['YOU','ALO','ANT','PIA','RUS','LEC','HAM','VER'];
  const placed=[];
  for(const dot of dots){
    let best=null;
    for(let r=44;r<360;r+=23)for(let i=0;i<16;i++){
      const ang=i*Math.PI/8,px=clamp(dot.x+r*Math.cos(ang),40,w-40),py=clamp(dot.y+r*Math.sin(ang),19,h-19);
      const score=Math.hypot(dot.x-px,dot.y-py)+placed.filter(p=>Math.abs(p.px-px)<80&&Math.abs(p.py-py)<40).length*1000+
        dots.filter(p=>Math.abs(p.x-px)<53&&Math.abs(p.y-py)<30).length*500;
      if(!best||score<best.score)best={px,py,score};
    }
    placed.push({...dot,...best});
  }
  for(const {c,x,y,px,py} of placed){
    ctx.strokeStyle=c===player?'#70fadd':'#b7cddd';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(px,py);ctx.stroke();
  }
  ctx.font='bold 26px Arial';ctx.textAlign='center';ctx.textBaseline='middle';
  for(const {c,x,y,px,py} of placed.reverse()){
    const color=c.sys.wreck?'#838994':c===player?'#69ffda':TAG[c.index];
    ctx.beginPath();ctx.arc(x,y,c===player?12:8,0,TAU);ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='#07101b';ctx.lineWidth=3;ctx.stroke();
    ctx.fillStyle=c===player?color:'#0c1729';ctx.fillRect(px-37,py-18,74,36);
    ctx.fillStyle=color;ctx.fillRect(px-37,py-18,6,36);
    ctx.fillStyle=c===player?'#031825':c.sys.wreck?'#9299a3':'white';ctx.fillText(names[c.index],px+2,py+1);
  }
}
function energyReading(d){
  const percent=Math.round(100*d.energy/ERS.capacity),watts=Math.round(Math.abs(d.power));
  const state=d.wreck?'OFFLINE':d.boosting?'BOOST':d.power<-.5?'HARVEST':d.power>.5?'DEPLOY':d.energy<.005?'EMPTY':'READY';
  return {percent,watts,state};
}
// A single instrument face for the wheel texture and the compatibility renderer.
const wheelDisplay={canvas:document.createElement('canvas'),key:null};
wheelDisplay.canvas.width=480;wheelDisplay.canvas.height=264;
function refreshWheel(){
  const {percent,watts,state}=energyReading(player.sys);
  const v=player.v,gear=v<1?'N':String(Math.min(8,Math.floor(v/12)+1));
  const speed=mph(v),place=trial?1:racePosition(),lap=Math.min(totalLaps,player.lastLap+1);
  const key=[gear,speed,place,lap,percent,watts,state,energyMode].join('|');
  if(wheelDisplay.key===key)return;
  wheelDisplay.key=key;
  const x=wheelDisplay.canvas.getContext('2d');
  const color=({OFFLINE:'#ff5359',EMPTY:'#ff5359',HARVEST:'#43ffa1',BOOST:'#ffd345',DEPLOY:'#58d5ff'})[state]||'#b7ddff';
  function rect(left,top,width,height,tint){x.fillStyle=tint;x.fillRect(left,top,width,height)}
  function label(value,cx,y,size,tint,max){
    x.font='900 '+size+'px Arial';x.fillStyle=tint;x.fillText(value,cx,y,max);
  }
  x.textAlign='center';x.textBaseline='middle';
  rect(0,0,480,264,'#020509');
  rect(4,4,160,117,'#0b1a26');rect(316,4,160,117,'#0b1a26');
  label(speed,84,46,72,'#fff',154);label('MPH',84,98,34,'#b9d5e4',152);
  label(gear,240,68,135,'#fff',145);
  label('P'+place,396,43,60,'#92ffb5',150);
  label('L'+lap,396,98,38,'#c6e1f4',152);
  rect(6,128,468,23,'#334757');
  rect(6,128,Math.round(4.68*percent),23,color);
  for(let i=1;i<10;i++)rect(5+Math.round(i*46.8),128,3,23,'#021019');
  label('ERS '+percent+'%',128,185,49,color,242);
  label(watts+' kW',365,185,49,'#fff',211);
  label(state,128,239,42,color,242);
  label(energyMode?'SAVE':'AUTO',365,239,40,'#d0e2f1',206);
}
function drawSimpleWheel(ctx,w,h){
  const scale=Math.min(w*.38,h*.53);
  ctx.save();ctx.translate(w*.5,h*.826);ctx.rotate(-player.wheel*.65);
  ctx.scale(scale/800,scale/800);
  ctx.fillStyle='#0b111a';ctx.beginPath();ctx.roundRect(-400,-162,800,324,65);ctx.fill();
  ctx.fillStyle='#243441';
  for(const s of [-1,1]){
    ctx.beginPath();ctx.roundRect(331*s-48,-108,96,216,35);ctx.fill();
  }
  ctx.drawImage(wheelDisplay.canvas,-240,-132);ctx.restore();
}
function updateRaceHUD(){
  const d=player.sys,{percent,watts,state}=energyReading(d);
  $('energyBar').style.width=percent+'%';
  $('energyPct').textContent=percent+'%';
  $('energyState').textContent=state+(watts?' · '+watts+' kW':'');
  $('energy').dataset.state=state;
  $('energySwitch').textContent=energyMode?'SAVE':'AUTO';
  $('energy').title=d.energy.toFixed(2)+' / 4 MJ · '+d.recovered.toFixed(2)+' MJ recovered this lap';
  const damage=[['F WING',d.front],['R WING',d.rear],['SUSP',d.susp],['ENGINE',d.engine]].filter(a=>a[1]>.01);
  $('damage').hidden=damage.length===0;
  $('damage').textContent=damage.map(([key,v])=>key+' '+Math.round(v*100)+'%').join('  ·  ');
  $('damage').classList.toggle('critical',damage.some(a=>a[1]>.55));
  if(!impactClock){$('impact').textContent='';$('impact').className=''}
  const turn=nextTurn();
  $('corner').hidden=!turn||!settings.turnHelp||countdown>0||finished;
  if(!$('corner').hidden){
    const speed=turn.speed*Math.sqrt(1-.32*d.front-.18*d.rear-.14*d.susp);
    const need=Math.max(0,(player.v**2-speed**2)/42)+player.v*.37;
    const brake=player.v>speed+2&&turn.dist<need+12;
    const point=turn.dist<Math.max(22,player.v*.6);
    const gap=mod(turn.after.s-(turn.exit??turn.s),length);
    $('corner').dataset.kind=brake?'brake':point?'turn':'approach';
    $('cueArrow').textContent=turn.dir==='LEFT'?'↰':'↱';
    $('cueName').textContent=(turn.k>.029?'TIGHT ':turn.k<.007?'FAST ':'')+turn.dir;
    $('cueDistance').textContent=Math.round(turn.dist)+' m';
    $('cueAction').textContent=(brake?'BRAKE':point?(turn.exit&&!turn.dist?'HOLD':'TURN IN'):'TARGET')+' · '+mph(speed)+' MPH';
    $('cueNext').textContent=gap<125?'THEN '+turn.after.dir:'';
  }
  if(performance.now()-mapStamp>60){drawMap();mapStamp=performance.now()}
}

tracks.forEach((t,i)=>{let b=document.createElement('button');b.className='track';b.innerHTML=`<canvas width="240" height="140"></canvas><b>${t.name}</b><small>${t.country} · ${(t.length/1000).toFixed(3)} KM<br>${t.desc}</small>`;b.onclick=()=>{if(!running||paused){$('start').textContent=startLabel();running=false;paused=false;finished=false;$('resume').classList.add('hidden');$('menutext').textContent=describeSession();busy(()=>setTrack(i))}};$('cards').append(b);mapShape(b.querySelector('canvas'),t.bends?t.points.map(([x,z])=>[-z,x]):t.points)});

const sessions=[...document.querySelectorAll('[data-session]')];
const remembered=[0,4];
function refreshSetup(changeTrack=false){
  const training=$('mode').value==='practice',ids=availableTracks(),standard=ids[0]===0;
  sessions.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.session===$('mode').value)));
  $('courseSet').hidden=!training;
  $('countLabel').hidden=!training;
  $('difficultyLabel').hidden=!sessionCount();
  $('cards').classList.toggle('training',!standard);
  Array.from($('cards').children).forEach((card,i)=>card.hidden=!ids.includes(i));
  $('start').textContent=startLabel();
  $('menutext').textContent=describeSession();
  $('damageHelp').textContent={
    off:'Contact still slows the car. No damage or retirements.',
    light:'Minor performance loss. Damage is capped and cannot end a run.',
    reduced:'Reduced wear from impacts. Severe crashes can end a run.',
    realistic:'Full impact damage. Broken suspension or engine failure can end a run.'
  }[$('damageLevel').value];
  if(changeTrack&&!ids.includes(selected)){
    const index=remembered[standard?0:1];
    $('cards').children[index].click();
  }
}
sessions.forEach(b=>b.onclick=()=>{
  if($('mode').value===b.dataset.session)return;
  $('mode').value=b.dataset.session;
  refreshSetup(true);
});
$('courseSet').onchange=()=>refreshSetup(true);
$('competitors').onchange=()=>refreshSetup();
$('damageLevel').onchange=()=>{
  try{localStorage.setItem('apex.damage.v1',$('damageLevel').value)}catch{}
  refreshSetup();
};
try{
  const saved=localStorage.getItem('apex.damage.v1');
  if(Object.hasOwn(damageModels,saved))$('damageLevel').value=saved;
}catch{}
refreshSetup();

function ui(show){for(let n of ['hud','buttons','telemetry','touch'])$(n).classList.toggle('hidden',!show);$('menu').classList.toggle('hidden',show);placeSpeed()}
function start(){
  resetRace();camYaw=null;
  totalLaps=+$('laps').value;trial=$('mode').value==='trial';practice=$('mode').value==='practice';
  damageLevel=$('damageLevel').value;
  const count=sessionCount();
  player=car(count?-12-count*9:-5,count?(count%2?2.7:-2.7):0,0);
  opponents=[];
  for(let i=0;i<count;i++){let c=car(-12-i*9,i%2?2.7:-2.7,i+1);c.factor=+$('difficulty').value*(.96+i*.011);c.base=c.l;opponents.push(c)}running=true;paused=false;finished=false;countdown=3.5;elapsed=0;lapStart=0;best=Infinity;player.lastLap=0;keys={};$('resume').classList.add('hidden');$('pause').textContent='PAUSE';$('best').textContent='BEST —';ui(true);syncEngine();updateHUD()}
function timefmt(t){let m=Math.floor(t/60),s=(t%60).toFixed(3).padStart(6,'0');return `${m}:${s}`}

// Plan passes in track coordinates, including lapped cars and stopped cars over the line.
function traffic(c,target,field){
  let goal=c.base,nearest=Infinity,block=null;
  for(const o of field){
    if(c===o||o.done)continue;
    const gap=mod(o.s-c.s+length/2,length)-length/2;
    const closing=Math.max(0,c.v-o.v);
    if(gap>0&&gap<nearest&&gap<17+closing*1.65&&Math.abs(o.l-c.base)<2.45){
      nearest=gap;block=o;
    }
  }
  if(block){
    goal=block.l+Math.sign(c.base)*2.65;
    if(Math.abs(goal)>5.65)goal=block.l-Math.sign(c.base)*2.65;
  }
  // Leave lateral room until clear. Slow down if the chosen lane is occupied.
  let lo=-5.75,hi=5.75;
  for(const o of field){
    if(c===o||o.done)continue;
    const gap=mod(o.s-c.s+length/2,length)-length/2;
    const sep=o.l-c.l,closing=Math.max(0,c.v-o.v);
    if(gap>-8&&gap<9+closing*.42&&Math.abs(sep)>1.88){
      if(sep>0)hi=Math.min(hi,o.l-2.26);
      else lo=Math.max(lo,o.l+2.26);
    }
    if(gap>0&&gap<180&&Math.abs(sep)<2.14){
      const safe=Math.max(0,gap-6.9);
      const vmax=o.v+Math.min(1.35*safe,Math.sqrt(32*safe));
      target=Math.min(target,vmax);
    }
  }
  return {goal:lo>hi?c.l:clamp(goal,lo,hi),target};
}
function targetSpeed(c){let curv=0;for(let d=4;d<Math.min(140,20+c.v*c.v/38);d+=8){let k=Math.abs(sample(c.s+d).curv);let allowed=Math.sqrt(29/Math.max(k,.0035));let future=Math.sqrt(allowed*allowed+2*17*d);if(!curv||future<curv)curv=future}return Math.min(91*c.factor,curv*c.factor)}

// Advance the car in world space. Project back onto the local road only for
// scoring, surface tests and collisions. The road never supplies steering.
function driveManual(p,steer,dt,grass){
  const c=player,d=c.sys,v=c.v;
  const grip=(1-.32*d.front-.18*d.rear-.14*d.susp)*(grass?.46:1);
  const maxK=Math.min(.139,(18+Math.min(20,v*.39))*grip/Math.max(1,v*v));
  const response=steer?9:18;
  c.wheel=mix(c.wheel,-steer,1-Math.exp(-dt*response));
  if(!steer&&Math.abs(c.wheel)<.0005)c.wheel=0;
  const curvature=clamp(c.wheel*(1-.23*d.susp-.16*d.front)+d.side*d.susp*.055,-1,1)*maxK;
  const delta=curvature*v*dt,yaw=p.a+c.heading,mid=yaw+.5*delta;
  const x=p.x+p.rx*(c.l+d.slide*dt)+Math.sin(mid)*v*dt;
  const z=p.z+p.rz*(c.l+d.slide*dt)+Math.cos(mid)*v*dt;
  let q=p,ds=0;
  // Local projection prevents jumps to another straight across a hairpin.
  for(let i=0;i<4;i++){
    const correction=(-(x-q.x)*q.rz+(z-q.z)*q.rx)/Math.max(.36,1-q.curv*c.l);
    if(Math.abs(correction)<.00001)break;
    ds=clamp(ds+correction,-4.8,4.8);
    q=sample(c.s+ds);
  }
  c.s+=ds;
  c.l=(x-q.x)*q.rx+(z-q.z)*q.rz;
  c.heading=angleTo(q.a,yaw+delta);
  c.lat=curvature*v*v;
  d.slideV=v*Math.sin(c.heading)+d.slide;
  return Math.abs(q.curv)*v*v/(29*grip);
}

function update(dt){if(countdown>0){countdown-=dt;$('message').textContent=countdown>0?Math.ceil(countdown):'GO!';return}if(elapsed<.8)$('message').textContent='GO!';else $('message').textContent='';elapsed+=dt;let p=sample(player.s),gas=keys.gas?1:racePad.gas,brake=keys.brake?1:racePad.brake,steer=clamp((keys.right?1:0)-(keys.left?1:0)+racePad.steer+(gyro&&!racePad.active?tilt:0),-1,1),off=Math.abs(player.l)>7,grass=Math.abs(player.l)>8.4;const d=player.sys;
impactClock=Math.max(0,impactClock-dt);
const boost=!!(keys.boost||racePad.boost);
if(d.spin>.12)gas*=.12;
const drive=electric(player,dt,gas,brake,boost,energyMode);
const max=96-12*d.rear-23*d.engine;
let a=gas*(14.8*(1-player.v/86)+.93)*(1-.48*d.engine)-brake*(30-7*d.susp)-.30-.000135*player.v*player.v+drive;
a-=player.v*player.v*(.0002*d.front+.00024*d.rear+.00028*d.susp);
if(grass)a-=9+player.v*.16;if(!gas&&!brake)a-=.75;player.v=clamp(player.v+a*dt,0,max);if(grass&&player.v>47)player.v=Math.max(47,player.v-11*dt);
const drift=driveManual(p,steer,dt,grass);
if(player.s>=0&&player.lastLap===0&&lapStart===0)lapStart=elapsed;let completed=Math.max(0,Math.floor(player.s/length));if(completed>player.lastLap){let lap=elapsed-lapStart;if(lap<best){best=lap;$('best').textContent='BEST '+timefmt(best);try{let k='apex-best-'+track.name;let old=+localStorage.getItem(k)||Infinity;if(lap<old)localStorage.setItem(k,lap)}catch(e){}}lapStart=elapsed;player.lastLap=completed;d.recovered=0;if(completed>=totalLaps){player.done=true;player.finish=elapsed;finishRace();return}}
const field=[player,...opponents];for(let c of opponents){if(c.done||c.sys.wreck)continue;
const sys=c.sys,lap=Math.max(0,Math.floor(c.s/length));
if(lap!==c.lastLap){c.lastLap=lap;sys.recovered=0}
let cp=sample(c.s),target=targetSpeed(c)*(1-.2*sys.susp-.18*sys.front-.15*sys.rear-.28*sys.engine);
const plan=traffic(c,target,field);const demand=clamp((plan.target-c.v)*(plan.target<c.v?4.8:2),-25,11.5);
const power=electric(c,dt,clamp(demand/9,0,1),clamp(-demand/24,0,1),player.s>c.s&&player.s-c.s<52,false);
const accel=demand>0?Math.min(demand,9+power):demand;
c.v=clamp(c.v+accel*dt,0,93);const goal=plan.goal;sys.slideV=clamp((goal-c.l)*2.3,-5.6,5.6)+sys.slide;c.l+=dt*sys.slideV;c.s+=c.v*dt/Math.max(.75,1-cp.curv*c.l);if(c.s>=totalLaps*length){c.done=true;c.finish=elapsed}}
fieldContact(dt);if(finished)return;$('warning').textContent=grass?'OFF TRACK · GRIP LOSS':off?'TRACK LIMITS':Math.abs(drift)>1.15?'BRAKE · CORNER SPEED':'';if(volume&&osc){osc.frequency.setTargetAtTime(45+player.v*2.0+(player.v%12)*4,audio.currentTime,.10);gain.gain.setTargetAtTime(gas?.055:.022,audio.currentTime,.1)}}
function racePosition(){return 1+opponents.filter(c=>player.done?(c.done&&c.finish<=player.finish):c.done||c.s>player.s).length}function finishRace(){finished=true;running=false;paused=false;syncEngine();player.sys.power=0;player.sys.boosting=false;let place=racePosition(),msg=practice?'PRACTICE COMPLETE':trial?'TIME TRIAL COMPLETE':place===1?'RACE WINNER!':`FINISHED P${place}`;$('message').textContent=msg;$('menutext').textContent=msg+'  ·  Total '+timefmt(elapsed)+(best<Infinity?'  ·  Best '+timefmt(best):'');$('start').textContent=practice?'PRACTICE AGAIN ›':trial?'TRY AGAIN ›':'RACE AGAIN ›';$('resume').classList.add('hidden');setTimeout(()=>{if(finished){ui(false);$('message').textContent=''}},1800)}
// Keep the speed readout clear of the instrument panel in every camera.
function placeSpeed(){const b=document.body;b.classList.add('cam-out');const box=$('hud').firstElementChild.getBoundingClientRect();if(box.height)b.style.setProperty('--under',Math.round(box.bottom+8)+'px')}
const tagEls=ROSTER.map((n,i)=>{const e=document.createElement('div');e.className='tag';e.textContent=n;e.style.borderColor=TAG[i];e.hidden=true;$('tags').append(e);return e});
function drawTags(cars){const on=(running||paused)&&!finished&&settings.showHUD&&$('menu').classList.contains('hidden'),w=canvas.clientWidth,h=canvas.clientHeight,m=gfx.cam.matrixWorldInverse.elements,P=gfx.cam.projectionMatrix.elements;const seen=new Set(),put=[],ey=gfx.cam.position,near=[...cars].sort((a,b)=>Math.hypot(a.x-ey.x,a.z-ey.z)-Math.hypot(b.x-ey.x,b.z-ey.z));if(on)for(const c of near){if(c.player)continue;const y=c.y+1.45,vx=m[0]*c.x+m[4]*y+m[8]*c.z+m[12],vy=m[1]*c.x+m[5]*y+m[9]*c.z+m[13],d=-(m[2]*c.x+m[6]*y+m[10]*c.z+m[14]);if(d<3||d>110)continue;const X=vx*P[0]/d,Y=vy*P[5]/d;if(Math.abs(X)>1||Math.abs(Y)>1)continue;const px=(X+1)*w/2,py=(1-Y)*h/2,tw=20+ROSTER[c.index].length*7;/* nearest car wins when labels would overlap */if(put.some(q=>Math.abs(q[0]-px)<(q[2]+tw)/2&&Math.abs(q[1]-py)<20))continue;put.push([px,py,tw]);const e=tagEls[c.index];seen.add(c.index);e.hidden=false;e.style.opacity=Math.min(1,(110-d)/30);e.style.zIndex=200-Math.round(d);e.style.transform=`translate(${((X+1)*w/2).toFixed(1)}px,${((1-Y)*h/2).toFixed(1)}px) translate(-50%,-100%)`}tagEls.forEach((e,i)=>{if(!seen.has(i))e.hidden=true})}
function updateHUD(){if(!player)return;$('pos').innerHTML=trial?'TT':practice&&!opponents.length?'SOLO':`${String(racePosition()).padStart(2,'0')}<span class="small"> / ${String(opponents.length+1).padStart(2,"0")}</span>`;$('lap').textContent=`${Math.min(totalLaps,player.lastLap+1)} / ${totalLaps}`;$('clock').textContent=timefmt(Math.max(0,elapsed-lapStart));$('speed').textContent=mph(player.v);let g=player.v<1?0:Math.min(8,Math.floor(player.v/12)+1);$('gear').textContent=g||'N';$('rpm').style.width=(g?25+75*(player.v%12)/12:0)+'%';$('status').textContent=practice?'DMG · '+damageLevel.toUpperCase():racePad.active?'GAMEPAD · '+(trial?'TIME TRIAL':'GRAND PRIX'):gyro?'TILT STEERING ON':trial?'NORRIS · TIME TRIAL':'NORRIS · CAR 1';updateRaceHUD()}
function resize(){let scale=settings.resolution==='auto'?adaptiveScale:+settings.resolution;let r=Math.min(devicePixelRatio||1,gfx?2:1)*scale,w=Math.max(1,Math.round(canvas.clientWidth*r)),h=Math.max(1,Math.round(canvas.clientHeight*r));let cap=gfx?3840:1280,ratio=Math.min(1,cap/w,cap/h);w=Math.max(1,Math.round(w*ratio));h=Math.max(1,Math.round(h*ratio));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}}let eyeSm=null,lookSm=null;
let camYaw=null,camBump=0;
function angleTo(a,b){return mod(b-a+Math.PI,TAU)-Math.PI}
function render(dt){resize();if(!player||!world)return;let p=pose(player),f=[Math.sin(p.a),0,Math.cos(p.a)],e,t,lean=0,cut=false;const racing=running||finished||paused,now=performance.now()*.001,v=player.v,rush=Math.min(1,v/92);
if(!racing){let a=now*.10+2.4,q=sample(player.s+4);e=[q.x+Math.sin(a)*8.6,q.y+1.35+.5*Math.sin(now*.13),q.z+Math.cos(a)*8.6];t=[q.x,q.y+.55,q.z];camYaw=null}
else if(cameraMode===1){let s=settings.cockpitHalo==='authentic',k=.0022*rush,h=p.y+.905+k*Math.sin(now*71)+k*Math.sin(now*47),z=-.30,road=sample(player.s+16+v*.55),a=p.a;e=[p.x+f[0]*z,h,p.z+f[2]*z];t=[p.x+Math.sin(a)*40,h-2.6+(road.y-p.y)*.8,p.z+Math.cos(a)*40];lean=clamp(player.lat*.001,-.03,.03)}
else{let road=sample(player.s+10+v*.18),want=p.a;if(camYaw===null){camYaw=want;cut=true}camYaw+=angleTo(camYaw,want)*(1-Math.exp(-dt*6.5));let tv=cameraMode===2,d=tv?17:6.7+rush*.9,g=[Math.sin(camYaw),0,Math.cos(camYaw)],back=sample(player.s-d),shake=tv?0:rush*rush*.006;e=[p.x-g[0]*d,Math.max(back.y,p.y-1)+(tv?9.5:1.86),p.z-g[2]*d];e[1]+=shake*Math.sin(now*57);e[0]+=shake*Math.sin(now*49);t=[p.x+g[0]*(tv?16:12),p.y+(tv?.4:.82)+(road.y-p.y)*.5,p.z+g[2]*(tv?16:12)]}
if(impactClock>1.15&&racing&&!paused){const k=(impactClock-1.15)*Math.min(.4,player.sys.force*.38);e[1]+=Math.sin(now*87)*k;e[0]+=Math.cos(now*109)*k}eyeSm=e;lookSm=t;const inCar=racing&&cameraMode===1;if(inCar)refreshWheel();if(!gfx){renderSoftware(e,t);if(inCar)drawSimpleWheel(fallback,canvas.width,canvas.height);return}
const portrait=canvas.height>canvas.width,base=!racing?38:cameraMode===1?66:cameraMode===2?46:47+rush*9,fov=portrait?Math.min(84,base*1.35):base,wet=settings.weather==='wet',lap=player.lastLap+1,place=trial||!racing?1:racePosition();
gfx.tier(tierIndex());gfx.look(trackLighting(),wet,viewRange());
const cars=[...opponents,player].map(c=>{const q=pose(c),me=c===player,g=sample(c.s+3),b=sample(c.s-3),acc=dt>0?clamp((c.v-(c.pv??c.v))/dt,-45,20):0;if(dt>0)c.pv=c.v;if(!me){const dl=(c.l-(c.pl??c.l))/Math.max(dt,.001);c.pl=c.l;c.yaw=mix(c.yaw||0,clamp(dl/Math.max(c.v,8),-.12,.12),.1)}const gear=c.v<1?'N':String(Math.min(8,Math.floor(c.v/12)+1));
return {damage:c.sys,index:c.index,x:q.x,y:q.y,z:q.z,a:q.a+(me?0:c.yaw),v:running&&!paused&&!settingsOpen&&countdown<=0?c.v:0,slope:-Math.atan2(g.y-b.y,6),player:me,steer:me?c.wheel:clamp(q.curv*16+c.yaw*4,-1.1,1.1),acc,lat:me?c.lat:q.curv*c.v*c.v,brake:acc<-9,off:Math.abs(c.l)>8.4,gear,mph:mph(c.v),rpm:c.v<1?.12:.25+.75*(c.v%12)/12,pos:place,lap}});
gfx.render({wheelDisplay,live:running&&!paused&&!settingsOpen,sphereShow:settings.sphereShow,eye:e,target:t,fov,lean,cut,dt:dt||.016,time:performance.now()*.001,cockpit:racing&&cameraMode===1,halo:settings.cockpitHalo,cars,style:settings.cinematic,wet,shadows:settings.shadows,lights:running&&countdown>0&&countdown<3.2});drawTags(cars)}

// CPU compatibility renderer: spatially index static geometry; camera-space clip + painter sort.
let softwareWorld=null,softwareIndex=null;
function renderSoftware(eye,target){const ctx=fallback,w=canvas.width,h=canvas.height,forward=norm(sub(target,eye)),right=norm(cross(forward,[0,1,0])),up=cross(right,forward),f=h/(2*Math.tan((cameraMode===1?78:settings.cinematic==='film'?62:66)*Math.PI/360)),near=.16;let gradient=ctx.createLinearGradient(0,0,0,h);let pal=palette();gradient.addColorStop(0,pal.sky[0]);gradient.addColorStop(.55,pal.sky[1]);gradient.addColorStop(1,pal.sky[2]);ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);if(softwareWorld!==world){softwareWorld=world;softwareIndex=new Map();let a=world.cpu;for(let i=0;i<a.length;i+=27){let x=(a[i]+a[i+9]+a[i+18])/3,z=(a[i+2]+a[i+11]+a[i+20])/3,k=Math.floor(x/45)+','+Math.floor(z/45);if(!softwareIndex.has(k))softwareIndex.set(k,[]);softwareIndex.get(k).push(i)}}let tris=[];function cv(x,y,z){let d=[x-eye[0],y-eye[1],z-eye[2]];return [dot(d,right),dot(d,up),dot(d,forward)]}function collect(a,i,mat){let pts=[];for(let j=0;j<3;j++){let k=i+j*9,x=a[k],y=a[k+1],z=a[k+2];if(mat){let X=mat[0]*x+mat[8]*z+mat[12],Z=mat[2]*x+mat[10]*z+mat[14];x=X;z=Z;y+=mat[13]}pts.push(cv(x,y,z))}if(pts.every(p=>p[2]<near)||pts.every(p=>p[2]>Math.min(qualityConfig().detail<1?440:650,viewRange())))return;let clipped=[];for(let j=0;j<3;j++){let p=pts[j],q=pts[(j+1)%3],pin=p[2]>=near,qin=q[2]>=near;if(pin)clipped.push(p);if(pin!==qin){let t=(near-p[2])/(q[2]-p[2]);clipped.push([mix(p[0],q[0],t),mix(p[1],q[1],t),near])}}if(clipped.length<3)return;let scr=clipped.map(p=>[w/2+p[0]*f/p[2],h/2-p[1]*f/p[2]]);if(scr.every(p=>p[0]<-3)||scr.every(p=>p[0]>w+3)||scr.every(p=>p[1]<-3)||scr.every(p=>p[1]>h+3))return;let depth=clipped.reduce((s,p)=>s+p[2],0)/clipped.length,n=[a[i+3],a[i+4],a[i+5]],light=.58+.42*Math.max(0,dot(n,norm(pal.sun))),fog=clamp((depth-100)/Math.min(650,viewRange()*.75),0,1)**2,col=[0,1,2].map(j=>Math.round(255*clamp(mix(a[i+6+j]*light*pal.tint[j],pal.fog[j],fog),0,1)));tris.push({scr,depth,terrain:!mat&&i<world.terrainEnd,col:'rgb('+col.join(',')+')'})}
let xx=Math.floor(eye[0]/45),zz=Math.floor(eye[2]/45),radius=Math.ceil(Math.min(750,viewRange())/45);for(let dx=-radius;dx<=radius;dx++)for(let dz=-radius;dz<=radius;dz++){let ix=xx+dx,iz=zz+dz,cx=(ix+.5)*45,cz=(iz+.5)*45,d=cv(cx,eye[1],cz);if(d[2]<-60||d[2]>Math.min(750,viewRange())||Math.abs(d[0])>Math.max(90,d[2]*1.9+70))continue;let list=softwareIndex.get(ix+','+iz);if(list)for(let i of list)collect(world.cpu,i,null)}for(let c of [...opponents,player]){let q=pose(c),m=model(q.x,q.y+.07,q.z,q.a),a=visibleCar(c).cpu;for(let i=0;i<a.length;i+=27)collect(a,i,m)}tris.sort((a,b)=>Number(b.terrain)-Number(a.terrain)||b.depth-a.depth);for(let t of tris){ctx.beginPath();t.scr.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fillStyle=t.col;ctx.fill();ctx.strokeStyle=t.col;ctx.lineWidth=.35;ctx.stroke()}}

const rainCanvas=$('rainView'),rainCtx=rainCanvas.getContext('2d');let drops=[],rainSeed=rng(126);
function renderRain(dt){if(settings.weather!=='wet'){rainCanvas.style.display='none';return}rainCanvas.style.display='block';let w=Math.max(1,rainCanvas.clientWidth),h=Math.max(1,rainCanvas.clientHeight);if(rainCanvas.width!==w||rainCanvas.height!==h){rainCanvas.width=w;rainCanvas.height=h;drops=[]}let count=[75,130,220,320][qualityConfig().detail],speed=player?player.v:0;while(drops.length<count)drops.push([rainSeed()*w,rainSeed()*h,.4+rainSeed()*.9]);drops.length=count;rainCtx.clearRect(0,0,w,h);rainCtx.strokeStyle='rgba(205,223,236,.36)';rainCtx.lineWidth=.8;rainCtx.beginPath();for(let d of drops){let fall=(270+speed*4)*d[2],wind=(80+speed*.6)*d[2],len=(12+speed*.13)*d[2];d[0]-=wind*dt;d[1]+=fall*dt;if(d[1]>h+40||d[0]<-40){d[0]=rainSeed()*(w+50);d[1]=-30}rainCtx.moveTo(d[0],d[1]);rainCtx.lineTo(d[0]+len*.23,d[1]-len)}rainCtx.stroke()}
const fsBt = {raw:null, key:"", custom:null, capture:null, test:false, note:"", model:""};
const fsBtLabels=["A","B","X","Y","LB","RB","LT","RT","− / View","+ / Menu","LS","RS","↑","↓","←","→"];
function fsBtId(p){return [p.id,p.mapping,p.axes.length,p.buttons.length].join("|")}
function fsBtModel(p){
  if(p.mapping==="standard")return "Standard";
  if(/8bitdo|2dc8/i.test(p.id)){
    if(p.axes.length>=10&&p.buttons.length>=15)return "8BitDo Bluetooth";
    if(p.axes.length>=6&&p.buttons.length>=15)return "8BitDo compact";
  }
  if(!p.mapping&&p.axes.length===4&&p.buttons.length>=16)return "Xbox layout";
  return "";
}
function fsBtButton(v){
  const value=Math.max(0,Math.min(1,Number(v)||0));
  return {value,pressed:value>.5};
}
function fsBtRead(p,model,custom){
  if(!custom&&(model==="Standard"||model==="Xbox layout"))return p;
  const axes=[0,0,0,0],buttons=Array.from({length:16},()=>fsBtButton(0));
  if(custom){
    for(let i=0;i<20;i++){
      const b=custom[i];if(!b)continue;
      const v=p.axes[b.i]||0;
      const n=b.type==="button"?p.buttons[b.i]?.value||0:
        b.type==="hat"?Number(Math.abs(v-b.end)<.095):
        (v-b.base)/(b.end-b.base);
      if(i<4)axes[i]=Math.max(-1,Math.min(1,n));
      else buttons[i-4]=fsBtButton(n);
    }
  }else if(model){
    const windows=model==="8BitDo Bluetooth";
    axes.splice(0,4,...[0,1,2,windows?5:3].map(i=>p.axes[i]||0));
    [0,1,3,4,6,7,8,9,10,11,13,14].forEach((n,i)=>{if(p.buttons[n])buttons[i]=p.buttons[n]});
    const lt=p.axes[windows?3:5],rt=p.axes[4];
    if(lt!==0||rt!==0||p.axes[9]>1){
      buttons[6]=fsBtButton((lt+1)/2);
      buttons[7]=fsBtButton((rt+1)/2);
    }
    if(windows){
      const h=p.axes[9];
      if(h!==0&&h>=-1&&h<=1){
        const d=Math.round((h+1)*3.5);
        [0,4,6,2].forEach((angle,i)=>{
          const delta=Math.abs(d-angle);
          buttons[12+i]=fsBtButton(delta<=1||delta===7);
        });
      }
    }else if(p.axes.length>=8){
      [p.axes[7]<-.5,p.axes[7]>.5,p.axes[6]<-.5,p.axes[6]>.5].forEach((v,i)=>buttons[12+i]=fsBtButton(v));
    }else if(p.buttons.length>=19){
      for(let i=0;i<4;i++)buttons[12+i]=p.buttons[15+i];
    }
  }
  return {axes,buttons,id:p.id,index:p.index,mapping:p.mapping};
}
function fsBtSync(){
  if(!$("btTools"))return;
  const busy=!!fsBt.capture, off=!fsBt.raw;
  for(const id of ["btLearn","btReset","btTest"]){
    $(id).hidden=busy||fsBt.test&&id!=="btTest";
    $(id).disabled=off||id==="btReset"&&!fsBt.custom;
  }
  $("btTest").textContent=fsBt.test?"Done testing":"Test inputs";
  $("btCancel").hidden=$("btSkip").hidden=!busy;
  $("btMessage").textContent=fsBt.note;
  if(off)$("btReadout").textContent="Waiting for a controller";
}
function fsBtUpdate(p){
  if(!$("btReadout"))return;
  const pct=n=>Math.abs(n)<.06?0:Math.round(n*100);
  const [x,y,z,w]=p.axes.map(pct);
  const keys=fsBtLabels.filter((_,i)=>p.buttons[i]?.pressed).join(" ");
  const str="L "+x+" / "+y+"    R "+z+" / "+w+"\nButtons   "+(keys||"—");
  if($("btReadout").textContent!==str)$("btReadout").textContent=str;
}
function fsBtFinish(note){
  fsBt.capture=null;fsBt.test=false;fsBt.note=note;racePad.rearm=true;fsBtSync();
}
function fsBtSave(data){
  fsBt.custom=data;
  let stored=true;
  try{
    const key="f1sim.bindings.1:"+fsBt.key;
    if(data)localStorage.setItem(key,JSON.stringify(data));else localStorage.removeItem(key);
  }catch{stored=false}
  fsBtFinish((data?"Mapping saved":"Default layout restored")+(stored?".":" for this session only."));
  racePad.status="";
}
function fsBtStep(){
  const c=fsBt.capture;
  if(c.list.length>=20){fsBtSave(c.list);return}
  c.ready=false;c.start=0;
  fsBt.note="Release all controls…";fsBtSync();
}
function fsBtSample(p){
  const c=fsBt.capture;
  if(!c)return;
  const now=performance.now(),i=c.list.length;
  const buttons=p.buttons.findIndex(b=>b.pressed||b.value>.65);
  const axes=Array.from(p.axes);
  if(!c.ready){
    const neutral=buttons<0&&(!c.rest||axes.every((v,k)=>Math.abs(v-c.rest[k])<.24));
    if(!neutral){c.start=0;return}
    if(!c.start)c.start=now;
    if(now-c.start<250)return;
    c.rest=axes;c.ready=true;
    const prompt=["Move left stick fully right","Pull left stick fully down","Move right stick fully right","Pull right stick fully down"][i]||
      (i>=16?"Press D-pad ":i===10||i===11?"Squeeze fully · ":"Press ")+fsBtLabels[i-4];
    fsBt.note=(i+1)+" / 20   "+prompt;fsBtSync();return;
  }
  let binding=null;
  if(i>=4&&buttons>=0)binding={type:"button",i:buttons};
  if(i<4||i===10||i===11||i>=16){
    for(let j=0;j<axes.length;j++){
      const base=c.rest[j],v=axes[j],delta=Math.abs(v-base);
      if(i>=16&&delta>.12&&(Math.abs(base)>1||j===9)){
        binding={type:"hat",i:j,base,end:v};break;
      }
      if(delta<(Math.abs(base)>.75?1.6:.82)&&!((i===10||i===11)&&delta>.4&&buttons>=0))continue;
      binding={type:"axis",i:j,base,end:Math.sign(v-base)};break;
    }
  }
  if(!binding)return;
  if(c.list.some(b=>b&&b.i===binding.i&&b.type===binding.type&&b.end===binding.end)){
    fsBt.note="Already mapped. Release and try again.";c.ready=false;c.start=0;fsBtSync();return;
  }
  c.list.push(binding);fsBtStep();
}
document.addEventListener("click",event=>{
  const id=event.target.closest?.("#btTools button")?.id;
  if(!id||!fsBt.raw)return;
  clearPadFocus();
  if(id==="btLearn"){
    fsBt.capture={list:[],rest:null};fsBtStep();
  }else if(id==="btCancel")fsBtFinish("Mapping canceled.");
  else if(id==="btReset")fsBtSave(null);
  else if(id==="btSkip"&&fsBt.capture){fsBt.capture.list.push(null);fsBtStep()}
  else if(id==="btTest"){
    if(fsBt.test)fsBtFinish("");
    else{fsBt.test=true;fsBt.exitTime=0;fsBt.note="Move sticks and press buttons. Hold Menu for one second or select Done testing to finish.";fsBtSync()}
  }
});

// Race controls use normalized Gamepad values. Read once per display frame,
// then keep the same pedal pressure through all physics substeps.
const racePad={id:null,status:"",active:false,mask:0,rearm:false,blocked:0,dir:0,repeat:0,
  lost:false,focus:null,screen:"",steer:0,gas:0,brake:0,sleep:false,center:false};
const padPanel=$("padPanel");
function clearPadFocus(){
  racePad.focus?.classList.remove("padFocus");
  racePad.focus=null;
}
function padFocus(el){
  clearPadFocus();
  if(!el)return;
  racePad.focus=el;
  el.classList.add("padFocus");
  el.focus({preventScroll:true});
  el.scrollIntoView({block:"nearest",inline:"nearest"});
}
function clearPedals(){racePad.boost=false;racePad.gas=racePad.brake=racePad.steer=0}
function openPad(){
  if(padPanel.open||settingsOpen)return;
  if(running&&!paused)togglePause();
  clearPadFocus();clearPedals();keys={};
  fsBt.note="";fsBtSync();padPanel.showModal();padPanel.scrollTop=0;
  racePad.rearm=true;
}
function closePad(){
  clearPadFocus();fsBtFinish("");padPanel.close();keys={};
}
$("padMenu").onclick=openPad;
$("padClose").onclick=closePad;
padPanel.oncancel=e=>{e.preventDefault();closePad()};
document.addEventListener("pointerdown",clearPadFocus,true);
for(const id of ["padCurve","padZone"]){
  const el=$(id),key="apex-"+id;
  try{const v=localStorage.getItem(key);if(Array.from(el.options).some(o=>o.value===v))el.value=v}catch{}
  el.onchange=()=>{try{localStorage.setItem(key,el.value)}catch{}};
}
function padHelp(status){
  const connected=racePad.id!==null;
  $("padMenu").classList.toggle("live",connected);
  $("padConnection").textContent=status;
  const help=$("padHelp");
  help.hidden=!connected&&!racePad.lost;
  help.classList.toggle("lost",!connected);
  help.textContent=!connected?"Controller disconnected. Reconnect and press a button to continue.":
    !fsBt.model&&!fsBt.custom?"Controller detected. Open Gamepad and select Map controls.":
    "LB / RB  Circuit   ·   ↑ ↓  Navigate   ·   ← →  Adjust   ·   A  Select   ·   Y  Gamepad   ·   +  Start / resume";
  fsBtSync();
}
function padSelect(el,step){
  el.selectedIndex=(el.selectedIndex+step+el.options.length)%el.options.length;
  el.dispatchEvent(new Event("change",{bubbles:true}));
}
function padNodes(root){
  return Array.from(root.querySelectorAll("button,select,input")).filter(el=>!el.disabled&&!el.hidden&&el.getClientRects().length);
}
function padNavigate(hit,dir,screen){
  const side=dir===15?1:dir===14?-1:0, vertical=dir===13?1:dir===12?-1:0;
  const main=screen==="menu",panel=screen==="pad";
  if(panel&&(hit(1)||hit(9)||hit(3))){closePad();return}
  if(screen==="settings"){
    if(hit(1)||hit(9)){closeConfig(false);return}
    if(hit(3)){closeConfig(true);return}
  }
  if(main){
    if(hit(3)){openPad();return}
    if(hit(2)){openConfig();return}
    if(hit(9)||hit(1)&&paused){$(paused?"resume":"start").click();return}
    if(hit(1)){clearPadFocus();return}
  }
  const list=main?padNodes($("menu")).filter(el=>!el.classList.contains("track")):
    padNodes(panel?padPanel:$("config"));
  const el=list.includes(racePad.focus)?racePad.focus:null;
  if(main&&!paused&&(hit(4)||hit(5)||!el&&side)){
    const delta=hit(4)?-1:hit(5)?1:side;
    const ids=availableTracks();
    const card=$("cards").children[ids[mod(ids.indexOf(selected)+delta,ids.length)]];
    card.scrollIntoView({block:"nearest"});card.click();return;
  }
  if(vertical||side&&el?.tagName!=="SELECT"){
    const delta=vertical||side;
    const first=main?$(paused?"resume":vertical<0?($("difficultyLabel").hidden?"damageLevel":"difficulty"):"start"):panel?$("btTest"):$("quality");
    const index=el?list.indexOf(el)+delta:Math.max(0,list.indexOf(first));
    padFocus(list[(index+list.length)%list.length]);return;
  }
  if(el?.tagName==="SELECT"&&(side||hit(0))){padSelect(el,side||1);return}
  if(hit(0)){
    if(el)el.click();
    else if(main)$(paused?"resume":"start").click();
    else padFocus(panel&&!$("btTest").disabled?$("btTest"):list[0]);
  }
}
function padMeters(steer,gas,brake){
  const pc=v=>Math.round(v*100)+"%";
  $("padTurnVal").textContent=pc(steer);
  $("padSteer").style.left=pc((steer+1)/2);
  $("padGasVal").textContent=$("padGas").style.width=pc(gas);
  $("padBrakeVal").textContent=$("padBrake").style.width=pc(brake);
}
function padSteering(v){
  const d=+$("padZone").value;
  return Math.sign(v)*Math.pow(clamp((Math.abs(v)-d)/(1-d),0,1),+$("padCurve").value);
}
function padPedal(b){return clamp(((b?.value??(b?.pressed?1:0))-.035)/.965,0,1)}
function padSuspend(){
  racePad.sleep=true;racePad.rearm=true;clearPedals();
  if(racePad.active&&running&&!paused&&!finished)togglePause();
}
window.addEventListener("blur",padSuspend);
window.addEventListener("focus",()=>{racePad.sleep=false;racePad.rearm=true});
document.addEventListener("visibilitychange",()=>{if(document.hidden)padSuspend();else racePad.sleep=false});
function pollRacePad(now){
  clearPedals();
  let pads=[],blocked=!navigator.getGamepads;
  try{pads=navigator.getGamepads?.()||[]}catch{blocked=true}
  let first=null,raw=null,active=null;
  const engaged=p=>p.buttons.some(b=>b.pressed||b.value>.5)||Math.abs(p.axes[0]||0)>.45;
  for(const p of pads){
    if(!p||p.connected===false||!fsBtModel(p)&&p.buttons.length<4)continue;
    first??=p;
    if(p.index===racePad.id&&fsBtId(p)===fsBt.key)raw=p;
    if(engaged(p))active??=p;
  }
  if(!raw&&racePad.id!==null){
    if(racePad.active&&running&&!paused&&!finished)togglePause();
    racePad.id=null;racePad.lost=true;racePad.active=false;racePad.mask=0;
    fsBt.raw=fsBt.custom=null;fsBtFinish("");clearPadFocus();padMeters(0,0,0);
  }
  if(!raw||active&&active!==raw&&!engaged(raw)&&!fsBt.test&&!fsBt.capture&&(!racePad.active||!running||paused))raw=active||raw||first;
  const changed=raw&&raw.index!==racePad.id;
  if(changed){
    racePad.id=raw.index;racePad.mask=racePad.blocked=racePad.dir=0;
    racePad.rearm=!!racePad.lost;racePad.lost=false;
    fsBt.key=fsBtId(raw);fsBt.model=fsBtModel(raw);fsBt.custom=null;fsBt.note="";
    try{
      const saved=JSON.parse(localStorage.getItem("f1sim.bindings.1:"+fsBt.key));
      if(Array.isArray(saved)&&saved.length===20)fsBt.custom=saved;
    }catch{}
  }
  fsBt.raw=raw;
  const status=blocked?"Gamepad access unavailable. Open F1Sim directly over HTTPS.":
    raw?(fsBt.custom?"Custom":fsBt.model||"Mapping needed")+" · "+(raw.id||"Gamepad"):
    "Pair your 8BitDo or Xbox controller, then press a button with this page in focus.";
  if(changed||racePad.status!==status){racePad.status=status;padHelp(status)}
  if(!raw||document.hidden||racePad.sleep)return;
  const pad=fsBtRead(raw,fsBt.model,fsBt.custom);
  const screen=padPanel.open?"pad":settingsOpen?"settings":!$("menu").classList.contains("hidden")?"menu":running&&!finished?"race":"finish";
  const x=pad.axes[0]||0,y=pad.axes[1]||0;
  const steer=padSteering(x),gas=padPedal(pad.buttons[7]),brake=padPedal(pad.buttons[6]);
  let mask=0;
  for(let i=0;i<16;i++)if(pad.buttons[i]?.pressed||pad.buttons[i]?.value>.5)mask|=1<<i;
  if(screen!==racePad.screen){
    if(racePad.screen)racePad.rearm=true;
    clearPadFocus();racePad.screen=screen;
  }
  if(screen==="pad"){
    fsBtUpdate(pad);padMeters(steer,gas,brake);
    if(fsBt.capture){fsBtSample(raw);return}
    if(fsBt.test){
      if(mask&(1<<9)){
        if(!fsBt.exitTime)fsBt.exitTime=now;
        if(now-fsBt.exitTime>1000)fsBtFinish("");
      }else fsBt.exitTime=0;
      return;
    }
    if(Math.abs(pad.axes[3]||0)>.3)padPanel.scrollTop+=pad.axes[3]*10;
  }
  if(!fsBt.model&&!fsBt.custom)return;
  if(racePad.rearm||!$("loading").hidden){
    racePad.rearm=false;racePad.mask=racePad.blocked=mask;racePad.dir=0;
    racePad.center=Math.abs(x)>.45||Math.abs(y)>.45;return;
  }
  const edges=mask&~racePad.mask;
  racePad.mask=mask;racePad.blocked&=mask;
  const held=i=>!!(mask&~racePad.blocked&(1<<i)),hit=i=>!!(edges&(1<<i));
  if(Math.max(Math.abs(x),Math.abs(y))<.3)racePad.center=false;
  if(edges||steer||gas||brake)racePad.active=true;
  if(screen==="finish")return;
  if(screen!=="race"){
    const dir=[12,13,14,15].find(held)||(!racePad.center&&Math.max(Math.abs(x),Math.abs(y))>.6?
      Math.abs(x)>Math.abs(y)?x>0?15:14:y>0?13:12:0);
    const repeat=dir&&(dir!==racePad.dir||now>=racePad.repeat);
    if(repeat)racePad.repeat=now+(dir===racePad.dir?180:425);
    racePad.dir=dir;
    if(edges||repeat)padNavigate(hit,repeat?dir:0,screen);
    return;
  }
  if(hit(9)){togglePause();return}
  if(hit(8)){openConfig();return}
  if(hit(3))$("cam").click();
  if(hit(2)){settings.showHUD=!settings.showHUD;applyDisplay();saveSettings()}
  racePad.boost=held(5);if(hit(4))energySwitch();if(hit(11))toggleMap();racePad.gas=held(0)?1:gas;
  racePad.brake=held(1)?1:brake;
  racePad.steer=clamp((racePad.center?0:steer)+Number(held(15))-Number(held(14)),-1,1);
}
fsBtSync();

function loop(now){requestAnimationFrame(loop);pollRacePad(now);const limit=+settings.fpsLimit;if(limit){const interval=1000/limit;if(nextDraw&&now<nextDraw-1.2)return;nextDraw=nextDraw&&now-nextDraw<interval*2?nextDraw+interval:now+interval}else nextDraw=0;let dt=clamp((now-last)/1000,0,.25);last=now;if(running&&!paused&&!finished&&!settingsOpen){let remaining=dt;while(remaining>0&&!finished){const stepDt=Math.min(remaining,1/60);update(stepDt);remaining-=stepDt}updateHUD()}render(Math.min(dt,.10));renderRain(dt);frameCount++;if(now-fpsSince>=750){fpsNow=frameCount*1000/(now-fpsSince);fpsSmooth=fpsSmooth*.55+fpsNow*.45;frameCount=0;fpsSince=now;let info=Math.round(fpsNow)+' FPS · '+canvas.width+'×'+canvas.height+' · '+effectiveQuality().toUpperCase()+' · '+(gfx?'three.js · '+(gfx.stats?gfx.stats.calls+' draws · '+Math.round(gfx.stats.triangles/1000)+'k tris':''):'CPU fallback');$('perf').textContent=info;$('configStats').textContent=info}if(settings.resolution==='auto'&&now-lastTune>1600&&!settingsOpen){lastTune=now;let target=Math.min(limit||60,60),top=qualityConfig().scale;if(fpsSmooth<target*.82){if(adaptiveScale<=.56&&settings.quality==='auto'&&fpsSmooth<target*.6&&effectiveQuality()!=='low'&&running){autoDrop++;adaptiveScale=qualityConfig().scale;applyDisplay()}else adaptiveScale=Math.max(.5,adaptiveScale*.86)}else if(fpsSmooth>target*.96)adaptiveScale=Math.min(top,adaptiveScale+.06)}}
function togglePause(){if(!running||finished)return;paused=!paused;keys={};$('resume').classList.toggle('hidden',!paused);$('menutext').textContent=paused?'Race paused · '+track.name:describeSession();ui(!paused);if(paused)$('message').textContent='';syncEngine()}
$('start').onclick=()=>{eyeSm=null;start()};$('resume').onclick=()=>{if(paused)togglePause()};$('pause').onclick=togglePause;$('cam').onclick=()=>{cameraMode=(cameraMode+1)%3;settings.cameraSetting=String(cameraMode);saveSettings();eyeSm=null;$('cam').textContent=['CHASE','COCKPIT','TV CAM'][cameraMode];placeSpeed()};
function orient(e){if(!gyro)return;let angle=screen.orientation?.angle??window.orientation??0;let axis=angle===90?e.beta:angle===270||angle===-90?-e.beta:e.gamma;if(axis==null)return;if(baseline===null)baseline=axis;let delta=axis-baseline;tilt=clamp(delta/24,-1,1)}window.addEventListener('deviceorientation',orient);window.addEventListener('orientationchange',()=>{baseline=null;tilt=0});$('gyro').onclick=async()=>{if(gyro){gyro=false;tilt=0;$('gyro').textContent='TILT OFF';return}try{if(typeof DeviceOrientationEvent==='undefined')throw Error('unsupported');if(typeof DeviceOrientationEvent.requestPermission==='function'&&await DeviceOrientationEvent.requestPermission()!=='granted')throw Error('denied');racePad.active=false;gyro=true;baseline=null;tilt=0;$('gyro').textContent='TILT ON';setTimeout(()=>{if(gyro&&baseline===null){gyro=false;$('gyro').textContent='NO SENSOR';}},2000)}catch(e){$('gyro').textContent='TILT UNAVAILABLE'}};
// Keep sound enabled across runs, but only run the engine while driving.
function syncEngine(){
  if(!audio)return;
  const on=volume&&running&&!finished&&!paused&&!settingsOpen;
  const now=audio.currentTime;
  if(!on&&osc){
    // Cancel pending throttle changes, fade click-free to exact zero, then
    // release these nodes. A quick restart gets a separate oscillator.
    const source=osc,level=gain;
    osc=gain=null;
    const value=level.gain.value;
    level.gain.cancelScheduledValues(now);
    level.gain.setValueAtTime(value,now);
    level.gain.linearRampToValueAtTime(0,now+.035);
    source.onended=()=>{source.disconnect();level.disconnect()};
    source.stop(now+.04);
  }else if(on&&!osc){
    osc=audio.createOscillator();
    gain=audio.createGain();
    osc.type='sawtooth';
    osc.frequency.value=55;
    gain.gain.value=0;
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start();
    gain.gain.setTargetAtTime(.02,now,.04);
  }
}
$('sound').onclick=async()=>{
  try{
    if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();
    await audio.resume();
    volume=!volume;
    syncEngine();
    $('sound').textContent=volume?'SOUND ON':'SOUND OFF';
  }catch(e){$('sound').textContent='NO AUDIO'}
};
const mapKey={Shift:'boost',ArrowUp:'gas',w:'gas',ArrowDown:'brake',s:'brake',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',' ':'brake'};window.addEventListener('keydown',e=>{if(padPanel.open)return;if(settingsOpen&&e.key!=='Escape'&&e.key.toLowerCase()!=='o')return;let k=mapKey[e.key]||mapKey[e.key.toLowerCase()];if(k){e.preventDefault();racePad.active=false;keys[k]=true}if(e.repeat)return;if(e.key.toLowerCase()==='f')toggleFull();if(e.key.toLowerCase()==='o'){settingsOpen?closeConfig(false):openConfig();return}if(settingsOpen){if(e.key==='Escape')closeConfig(false);return}if(e.key.toLowerCase()==='e')energySwitch();if(e.key.toLowerCase()==='m'&&running&&!paused)toggleMap();if(e.key.toLowerCase()==='h'){settings.showHUD=!settings.showHUD;applyDisplay();saveSettings()}if(e.key.toLowerCase()==='c')$('cam').click();if(e.key.toLowerCase()==='p'||e.key==='Escape')togglePause()});window.addEventListener('keyup',e=>{let k=mapKey[e.key]||mapKey[e.key.toLowerCase()];if(k)keys[k]=false});document.querySelectorAll('[data-key]').forEach(b=>{let k=b.dataset.key;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);racePad.active=false;keys[k]=true;b.classList.add('active')};let off=()=>{keys[k]=false;b.classList.remove('active')};b.onpointerup=b.onpointercancel=b.onlostpointercapture=off});window.addEventListener('blur',()=>{keys={}});document.addEventListener('visibilitychange',()=>{if(document.hidden&&running&&!paused)togglePause()});function saveSettings(){try{localStorage.setItem('apex-settings-v1',JSON.stringify(settings))}catch(e){}}
function applyDisplay(){const pal=palette();$('rendererNotice').textContent=gfx?'Physically based renderer · '+effectiveQuality().toUpperCase()+' quality':'CPU compatibility renderer · turn on hardware acceleration for full graphics';canvas.style.background='linear-gradient('+pal.sky[0]+','+pal.sky[1]+' 65%,'+pal.sky[2]+')';document.body.classList.toggle('touch-off',settings.touchSetting==='off'||settings.touchSetting==='auto'&&!touchDevice());document.body.classList.toggle('hud-off',!settings.showHUD);$('perf').hidden=!settings.showFPS;cameraMode=+settings.cameraSetting;$('cam').textContent=['CHASE','COCKPIT','TV CAM'][cameraMode];eyeSm=null;placeSpeed()}
function fillConfig(v){for(const k of Object.keys(defaults)){if(typeof defaults[k]==='boolean')$(k).checked=!!v[k];else $(k).value=v[k]}}
function openConfig(){if(settingsOpen)return;settingsOpen=true;keys={};fillConfig(settings);$('config').hidden=false;$('configClose').focus();syncEngine()}
function closeConfig(apply){if(!settingsOpen)return;if(apply){const oldScenery=sceneryConfig(),oldLight=settings.lighting;autoDrop=0;for(const k of Object.keys(defaults))settings[k]=typeof defaults[k]==='boolean'?$(k).checked:$(k).value;adaptiveScale=qualityConfig().scale;applyDisplay();saveSettings();if(oldScenery!==sceneryConfig()||gfx&&oldLight!==settings.lighting)busy(buildWorld);fpsSince=performance.now();nextDraw=0;frameCount=0;fpsSmooth=+settings.fpsLimit||60;lastTune=fpsSince}settingsOpen=false;$('config').hidden=true;keys={};syncEngine()}
function syncFull(){let active=!!(document.fullscreenElement||document.webkitFullscreenElement);for(let id of ['menuFull','raceFull','configFull'])$(id).textContent=active?(id==='raceFull'?'EXIT FULL':'⛶ EXIT FULLSCREEN'):(id==='raceFull'?'FULL':'⛶ FULLSCREEN')}
async function toggleFull(){try{let active=document.fullscreenElement||document.webkitFullscreenElement;if(active){let exit=document.exitFullscreen||document.webkitExitFullscreen;if(!exit)throw Error('unsupported');await exit.call(document)}else{let root=document.documentElement,enter=root.requestFullscreen||root.webkitRequestFullscreen;if(!enter)throw Error('unsupported');await enter.call(root)}$('fullnote').textContent='';syncFull()}catch(e){$('fullnote').textContent='Native fullscreen is unavailable here. Try opening the game in Chrome or adding it to your home screen.';if(!settingsOpen)openConfig()}}
for(let k of ['menuFull','raceFull','configFull'])$(k).onclick=toggleFull;document.addEventListener('fullscreenchange',syncFull);document.addEventListener('webkitfullscreenchange',syncFull);for(let k of ['menuSettings','raceSettings'])$(k).onclick=openConfig;$('configClose').onclick=()=>closeConfig(false);$('applySettings').onclick=()=>closeConfig(true);$('resetSettings').onclick=()=>fillConfig(defaults);window.addEventListener('resize',()=>{applyDisplay()});
// Building a circuit takes a moment: paint the loading card first, then do the work.
function busy(fn){$('loading').hidden=false;requestAnimationFrame(()=>setTimeout(()=>{try{fn();render(0)}catch(e){console.error(e);$('error').textContent='Graphics could not start: '+e.message;$('error').style.display='block'}last=performance.now();fpsSince=lastTune=last;frameCount=0;$('loading').hidden=true},30))}
applyDisplay();syncFull();busy(()=>{setTrack(0);requestAnimationFrame(loop)});
