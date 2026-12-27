/* Fruit Galaxy – original reusable match-three engine */
(function(root){
'use strict';
const W=7,H=8,N=W*H,TYPES=6;
const newTile=t=>({t,s:null}), rnd=(n,random=Math.random)=>Math.floor(random()*n);
const clone=b=>b.map(x=>x?{...x}:null);
const swap=(b,a,c)=>{[b[a],b[c]]=[b[c],b[a]];return b};
function adjacent(a,b){return Number.isInteger(a)&&Number.isInteger(b)&&a>=0&&b>=0&&a<N&&b<N&&Math.abs(a%W-b%W)+Math.abs(Math.floor(a/W)-Math.floor(b/W))===1}
function runs(b){
 const result=[];
 for(let r=0;r<H;r++)for(let c=0;c<W;){const start=c,t=b[r*W+c]?.t;while(++c<W&&b[r*W+c]?.t===t){}if(t!=null&&c-start>=3)result.push({dir:'row',ids:Array.from({length:c-start},(_,i)=>r*W+start+i)})}
 for(let c=0;c<W;c++)for(let r=0;r<H;){const start=r,t=b[r*W+c]?.t;while(++r<H&&b[r*W+c]?.t===t){}if(t!=null&&r-start>=3)result.push({dir:'col',ids:Array.from({length:r-start},(_,i)=>(start+i)*W+c)})}
 return result;
}
function possible(b){
 for(let i=0;i<N;i++){for(const j of [i%W<W-1?i+1:-1,i+W<N?i+W:-1]){
  if(j<0||!b[i]||!b[j]||b[i].t===b[j].t)continue;
  swap(b,i,j);const ok=runs(b).length>0;swap(b,i,j);if(ok)return [i,j]
 }}return null;
}
function generate(random=Math.random){
 for(let tries=0;tries<100;tries++){
  const b=[];
  for(let i=0;i<N;i++){
   let opts=Array.from({length:TYPES},(_,t)=>t);
   if(i%W>=2&&b[i-1].t===b[i-2].t)opts=opts.filter(t=>t!==b[i-1].t);
   if(i>=2*W&&b[i-W].t===b[i-2*W].t)opts=opts.filter(t=>t!==b[i-W].t);
   b.push(newTile(opts[rnd(opts.length,random)]))
  }
  if(possible(b))return b
 }
 throw Error('Unable to generate playable board');
}
function resolve(b,rs,preferred=[]){
 const matched=new Set(rs.flatMap(r=>r.ids)), upgrades=new Map();
 for(const r of [...rs].sort((a,c)=>c.ids.length-a.ids.length)){
  if(r.ids.length<4)continue;
  const p=[...preferred,...r.ids.slice(Math.floor(r.ids.length/2)),...r.ids].find(i=>r.ids.includes(i)&&!b[i]?.s&&!upgrades.has(i));
  if(p!==undefined)upgrades.set(p,r.ids.length>=5?'nova':r.dir);
 }
 const hits=new Set(matched);
 const activated=[];
 const queue=[...hits];
 for(let k=0;k<queue.length;k++){
  const i=queue[k],s=b[i]?.s;if(!s)continue;activated.push(i);
  let extra=[];
  if(s==='row')extra=Array.from({length:W},(_,j)=>Math.floor(i/W)*W+j);
  else if(s==='col')extra=Array.from({length:H},(_,j)=>j*W+i%W);
  else for(let j=0;j<N;j++)if(Math.abs(j%W-i%W)<=1&&Math.abs(Math.floor(j/W)-Math.floor(i/W))<=1)extra.push(j);
  for(const j of extra)if(!hits.has(j)){hits.add(j);queue.push(j)}
 }
 const counts=Array(TYPES).fill(0);
 for(const i of hits){if(upgrades.has(i))continue;if(b[i])counts[b[i].t]++;b[i]=null}
 for(const [i,s] of upgrades)b[i].s=s;
 return {hits:[...hits].filter(i=>!upgrades.has(i)),upgrades:[...upgrades.keys()],counts,activated}
}
function drop(b,random=Math.random){
 const falls={};
 for(let c=0;c<W;c++){
  let write=H-1;
  for(let r=H-1;r>=0;r--){const i=r*W+c;if(b[i]){
   const dest=write*W+c;if(dest!==i){b[dest]=b[i];b[i]=null;falls[dest]=write-r}write--
  }}
  const empty=write+1;
  while(write>=0){const i=write*W+c;b[i]=newTile(rnd(TYPES,random));falls[i]=empty;write--}
 }
 return falls;
}
function level(n){
 const hard=n%5===0;
 const targets=[{t:(n*5+1)%TYPES,n:12+Math.min(12,Math.floor(n/4)*2)}];
 if(n>=5)targets.push({t:(targets[0].t+2+(n%3))%TYPES,n:10+Math.min(10,Math.floor(n/5)*2)});
 let moves=n<=3?23:27+Math.floor(n/12);
 if(hard){
  moves=Math.min(24,18+Math.floor(n/5));
  targets[0].n+=2;targets[1].n+=2;
  // Later challenges add a third collection target; board is always generated playable.
  if(n>=20) {
   const t=Array.from({length:TYPES},(_,i)=>(targets[0].t+i+1)%TYPES).find(t=>targets.every(g=>g.t!==t));
   targets[0].n-=3; targets[1].n-=3;
   targets.push({t,n:8+Math.floor(n/12)});
  }
 }
 return {n,hard,moves,targets,stars:[1800+n*100+(hard?250:0),3400+n*140+(hard?450:0),5200+n*200+(hard?700:0)]}
}
const api={W,H,N,TYPES,newTile,clone,swap,adjacent,runs,possible,generate,resolve,drop,level};
if(typeof module!=='undefined')module.exports=api;else root.FruitEngine=api;
})(typeof window!=='undefined'?window:globalThis)
