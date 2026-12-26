const Engine=function Engine(){
const D=[[0,-1],[1,0],[0,1],[-1,0]],V={P:35,A:45,C:85,K:10000,S:0},names={P:"Pyramid",A:"Anubis",C:"Scarab",K:"Pharaoh",S:"Sphinx"};
const mod=n=>(n+4)%4,idx=(x,y)=>y*10+x,inside=(x,y)=>x>=0&&x<10&&y>=0&&y<8;
function reserved(x,y){if(x===0||x===8&&(y===0||y===7))return 0;if(x===9||x===1&&(y===0||y===7))return 1;return -1}
function allowed(s,x,y){return inside(x,y)&&(reserved(x,y)===-1||reserved(x,y)===s)}
function setup(layout="classic"){
const b=Array(80).fill(null);
let list=[[0,7,"S",0],[4,7,"K",0],[3,7,"A",0],[5,7,"A",0],[4,4,"C",0],[5,6,"C",1],[0,4,"P",1],[2,6,"P",0],[3,4,"P",3],[5,5,"P",0],[7,5,"P",2],[6,6,"P",0],[2,3,"P",1]];
if(layout==="temple")list=[[0,7,"S",1],[5,7,"K",0],[4,7,"A",0],[6,7,"A",0],[3,5,"C",1],[6,4,"C",0],[2,7,"P",3],[0,5,"P",1],[3,6,"P",0],[7,6,"P",3],[2,4,"P",2],[4,5,"P",1],[7,4,"P",2]];
if(layout==="duel")list=[[0,7,"S",0],[4,7,"K",0],[4,6,"A",0],[5,5,"C",1],[0,3,"P",1],[2,5,"P",0],[7,6,"P",2],[3,4,"P",3]];
if(layout==="fortress")list=[[0,7,"S",0],[5,7,"K",0],[4,7,"A",0],[6,7,"A",0],[4,5,"C",0],[6,5,"C",1],[0,4,"P",1],[2,7,"P",2],[3,6,"P",3],[7,6,"P",0],[8,7,"P",2],[2,5,"P",1],[7,4,"P",2]];
if(layout==="crossfire")list=[[0,7,"S",0],[4,7,"K",0],[3,7,"A",0],[5,7,"A",0],[2,4,"C",1],[6,5,"C",0],[0,5,"P",1],[2,5,"P",3],[4,4,"P",3],[5,5,"P",0],[7,5,"P",0],[8,6,"P",3],[3,3,"P",2]];
if(layout==="labyrinth")list=[[0,7,"S",0],[6,7,"K",0],[5,7,"A",0],[7,7,"A",0],[3,4,"C",0],[5,5,"C",1],[0,5,"P",1],[2,5,"P",3],[2,6,"P",0],[4,6,"P",1],[6,6,"P",3],[7,4,"P",3],[8,5,"P",2]];
if(layout==="flank")list=[[0,7,"S",1],[7,7,"K",0],[6,7,"A",0],[8,7,"A",0],[2,6,"C",0],[7,4,"C",1],[2,7,"P",3],[3,6,"P",0],[4,5,"P",3],[6,5,"P",2],[0,4,"P",0],[8,5,"P",1],[5,6,"P",2]];
if(layout==="open")list=[[0,7,"S",0],[4,7,"K",0],[5,7,"A",0],[3,5,"C",1],[0,4,"P",1],[2,6,"P",0],[6,6,"P",2],[7,4,"P",3],[5,3,"P",1]];
if(layout==="citadel")list=[[0,7,"S",1],[4,6,"K",0],[3,6,"A",3],[5,6,"A",1],[2,5,"C",0],[6,4,"C",1],[2,7,"P",3],[4,7,"P",2],[6,7,"P",1],[0,4,"P",0],[3,4,"P",3],[5,5,"P",0],[8,5,"P",2]];
if(layout==="gauntlet")list=[[0,7,"S",0],[5,7,"K",0],[4,7,"A",0],[6,7,"A",0],[0,5,"C",1],[4,4,"C",1],[2,5,"P",3],[4,5,"P",0],[6,5,"P",2],[8,5,"P",1],[2,3,"P",1],[3,6,"P",1],[7,6,"P",0]];
for(let s=0;s<2;s++)for(const [x,y,t,r] of list){const i=idx(s?9-x:x,s?7-y:y);if(b[i])throw Error("Setup collision "+i);b[i]={s,t,r:mod(r+2*s)}}
return b}
function moves(b,s){let a=[];for(let i=0;i<80;i++){let p=b[i];if(!p||p.s!==s)continue;let x=i%10,y=i/10|0;
if(p.t==="S"){a.push({i,r:s?(p.r===2?3:2):(p.r===0?1:0)});continue}
if(p.t!=="K"){a.push({i,r:mod(p.r+1)});if(p.t!=="C")a.push({i,r:mod(p.r-1)})}
for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;let xx=x+dx,yy=y+dy;if(!allowed(s,xx,yy))continue;let j=idx(xx,yy),q=b[j];if(!q||p.t==="C"&&["P","A"].includes(q.t)&&allowed(q.s,x,y))a.push({i,j})}}
return a}
function trace(b,s){let i=b.findIndex(p=>p&&p.s===s&&p.t==="S");if(i<0)return {path:[],hit:-1,kind:"exit"};let x=i%10,y=i/10|0,d=b[i].r,path=[[x,y]],seen=new Set(),bounces=0;for(let n=0;n<400;n++){x+=D[d][0];y+=D[d][1];path.push([x,y]);if(!inside(x,y))return {path,hit:-1,kind:"exit",bounces};let j=idx(x,y),key=j*4+d;if(seen.has(key))return {path,hit:-1,kind:"loop",bounces};seen.add(key);let p=b[j];if(!p)continue;let entry=mod(d+2),a=p.r,c=mod(a+1);
if(p.t==="C"){let pair=mod(entry-a);d=mod(a+(pair^1));bounces++;continue}
if(p.t==="P"&&(entry===a||entry===c)){d=entry===a?c:a;bounces++;continue}
if(p.t==="S"||p.t==="A"&&entry===p.r)return {path,hit:j,kind:"block",bounces};
return {path,hit:j,kind:"destroy",bounces}}
return {path,hit:-1,kind:"loop",bounces}}
function apply(b,m,s){let c=b.slice(),p=c[m.i];if(m.r!==undefined)c[m.i]={...p,r:m.r};else {c[m.i]=c[m.j];c[m.j]=p}let beam=trace(c,s),dead=beam.kind==="destroy"?c[beam.hit]:null,winner=null;if(dead){c[beam.hit]=null;if(dead.t==="K")winner=1-dead.s}return {b:c,beam,dead,winner}}
function evalB(b,s){let score=0;for(let i=0;i<80;i++){let p=b[i];if(!p)continue;let sign=p.s===s?1:-1,x=i%10,y=i/10|0;score+=sign*(V[p.t]+(["P","C"].includes(p.t)?(4.5-Math.abs(x-4.5))*.7+(3.5-Math.abs(y-3.5))*.8:0));}
for(let side=0;side<2;side++){let z=trace(b,side),sign=side===s?1:-1;score+=sign*(z.bounces*2+Math.min(z.path.length,24)*.23);if(z.kind==="destroy"){let q=b[z.hit];score+=sign*(q.s===side?-1:1)*(q.t==="K"?180:V[q.t]*.35)}}
return score}
function rank(b,s){return moves(b,s).map(m=>{let a=apply(b,m,s);return {m,...a,v:a.winner!==null?(a.winner===s?1000000:-1000000):evalB(a.b,s)}}).sort((a,b)=>b.v-a.v)}
function ai(b,s,level=3){let root=rank(b,s);if(!root.length)return null;if(root[0].winner===s)return root[0].m;let viable=root.filter(a=>a.winner!==1-s);if(!viable.length)viable=root;
if(level===1){let pool=viable.slice(0,Math.min(viable.length,45));return pool[Math.random()*pool.length|0].m}
if(level===2){let pool=viable.slice(0,Math.min(viable.length,8));return pool[Math.random()*pool.length|0].m}
let best=null,bestV=-Infinity,deadline=Date.now()+(level===5?2200:level===4?850:380);
function search(board,side,depth,alpha,beta){if(depth===0||Date.now()>deadline)return evalB(board,s);let list=rank(board,side);if(!list.length)return evalB(board,s);let limit=depth===1?10:7,sign=side===s?1:-1,val=sign===1?-Infinity:Infinity;for(let a of list.slice(0,limit)){let q=a.winner!==null?(a.winner===s?1000000+depth:-1000000-depth):search(a.b,1-side,depth-1,alpha,beta);if(sign===1){val=Math.max(val,q);alpha=Math.max(alpha,val)}else{val=Math.min(val,q);beta=Math.min(beta,val)}if(beta<=alpha)break}return val}
let width=level===3?12:level===4?20:28,depth=level===5?3:level===4?2:1;
for(let a of viable.slice(0,width)){if(best&&Date.now()>deadline)break;let v=a.winner===s?1000000:search(a.b,1-s,depth,-Infinity,Infinity);if(v>bestV){bestV=v;best=a.m}}
return best||viable[0].m}
return {setup,moves,trace,apply,ai,names,reserved,evalB};
};
if(typeof module!=='undefined')module.exports=Engine;