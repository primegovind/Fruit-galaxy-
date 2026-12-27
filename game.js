'use strict';
const E=window.FruitEngine, $=id=>document.getElementById(id);
const fruits=['berry','orange','lime','plum','blueberry','starfruit'];
const names=['Strawberry','Orange','Lime','Plum','Blueberry','Starfruit'];
const asset=name=>window.FRUIT_ASSETS?.[name]||'assets/'+name+'.png';
const MAX=36, SAVE='fruit-galaxy-save-v1';
const delay=ms=>new Promise(r=>setTimeout(r,ms));
let stored={levels:{},sound:true};
try{const s=JSON.parse(localStorage.getItem(SAVE)||'null');if(s&&typeof s==='object'){stored.levels=s.levels&&typeof s.levels==='object'?s.levels:{};stored.sound=s.sound!==false}}catch(_){}
const save=()=>{try{localStorage.setItem(SAVE,JSON.stringify(stored))}catch(_){}};
let state=null, serial=0, audio=null, pointer=null, music=null, nativePaused=false;
const reducedMotion=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fruitColors=['#ff69a1','#ffb45c','#8cf2a2','#c68bff','#6bd7ff','#ffe47d'];
function syncMusic(){
 const shouldPlay=!!state&&!state.over&&stored.sound&&!document.hidden&&!nativePaused;
 if(!shouldPlay){music?.pause();return}
 try {
  if(!music){music=new Audio('assets/galaxy-loop.mp3');music.loop=true;music.preload='auto';music.volume=.48}
  music.play().catch(()=>{});
 }catch(_){}
}
document.addEventListener('visibilitychange',syncMusic);
window.addEventListener('pagehide',()=>music?.pause());
window.pauseFruitGalaxy=()=>{nativePaused=true;music?.pause();if(audio?.state==='running')audio.suspend().catch(()=>{})};
window.resumeFruitGalaxy=()=>{nativePaused=false;syncMusic()};
function clearFX(){
 $('particleLayer')?.replaceChildren();
 $('celebration')?.replaceChildren();
 $('board')?.classList.remove('blast','shake');
}
function spawnParticles(indices,colors,big=false){
 if(reducedMotion())return;
 const container=$('particleLayer'),cells=$('board').children;
 if(!container)return;
 const bounds=container.getBoundingClientRect();
 const ids=indices.length>24?indices.filter((_,i)=>i%2===0):indices;
 for(const idx of ids){
  const cell=cells[idx];if(!cell)continue;
  const rect=cell.getBoundingClientRect();
  for(let k=0;k<(big?4:3);k++){
   const a=k*Math.PI*2/(big?4:3)+Math.random()*.9, distance=16+Math.random()*(big?48:25);
   const p=document.createElement('i');p.className='fruit-particle'+(k%2?' star-particle':'');
   p.style.left=(rect.left-bounds.left+rect.width/2)+'px';p.style.top=(rect.top-bounds.top+rect.height/2)+'px';
   p.style.setProperty('--dx',Math.cos(a)*distance+'px');p.style.setProperty('--dy',Math.sin(a)*distance+'px');
   p.style.setProperty('--spin',Math.floor(Math.random()*500-250)+'deg');
   p.style.setProperty('--spark',fruitColors[colors[idx]]||'#ffe1a2');p.style.setProperty('--size',(4+Math.random()*6)+'px');
   container.append(p);setTimeout(()=>p.remove(),650)
  }
 }
}
function boardEffect(cls){
 const b=$('board');b.classList.remove(cls);void b.offsetWidth;b.classList.add(cls);
 setTimeout(()=>b.classList.remove(cls),430)
}
function celebrate(){
 if(reducedMotion())return;
 const layer=$('celebration'); if(!layer)return; layer.replaceChildren();
 for(let i=0;i<34;i++){
  const conf=document.createElement('i');conf.className='confetti'+(i%3===0?' twinkle-confetti':'');
  conf.style.setProperty('--x',(4+Math.random()*92)+'%');
  conf.style.setProperty('--dx',(Math.random()*130-65)+'px');
  conf.style.setProperty('--spin',(Math.random()*800-400)+'deg');
  conf.style.setProperty('--delay',(Math.random()*.45)+'s');
  conf.style.setProperty('--spark',fruitColors[i%fruitColors.length]);
  layer.append(conf);setTimeout(()=>conf.remove(),2100)
 }
}
function sound(which='tap'){
 if(!stored.sound)return;
 try{
  const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
  audio ||= new Audio();if(audio.state==='suspended')audio.resume().catch(()=>{});
  const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
  o.type=which==='invalid'?'triangle':'sine';o.frequency.setValueAtTime({tap:430,match:690,invalid:150,win:850}[which]||430,t);o.frequency.exponentialRampToValueAtTime(which==='invalid'?90:which==='match'?1200:which==='win'?1500:260,t+.085);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.045,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+.12);
  o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.13)
 }catch(_){}
}
function syncSound(){$('homeSound').textContent=$('gameSound').textContent=stored.sound?'♫':'♪̸';for(const id of ['homeSound','gameSound'])$(id).setAttribute('aria-pressed',String(stored.sound))}
function toggleSound(){stored.sound=!stored.sound;save();syncSound();syncMusic();sound()}
const completed=n=>Math.max(0,Math.min(3,Number(stored.levels[n]?.stars)||0));
function unlocked(){let n=1;while(n<MAX&&completed(n))n++;return n}
function home(){
 serial++;state=null;pointer=null;clearFX();syncMusic();closeModal();$('game').classList.add('hidden');$('home').classList.remove('hidden');
 const n=unlocked(), clear=Array.from({length:MAX},(_,i)=>completed(i+1)).filter(Boolean).length, stars=Array.from({length:MAX},(_,i)=>completed(i+1)).reduce((a,b)=>a+b,0);
 $('currentLevel').textContent=n;$('journey').textContent=clear+' / '+MAX+' levels cleared';$('starTotal').textContent=stars;$('progressBar').style.width=(clear/MAX*100)+'%';
 $('levels').replaceChildren();
 for(let i=1;i<=MAX;i++){
  const s=completed(i),hard=E.level(i).hard,b=document.createElement('button');b.className='level'+(s?' completed':'')+(i===n?' current':'')+(hard?' hard':'');b.disabled=i>n;b.setAttribute('aria-label','Level '+i+(hard?', hard challenge':'')+(s?', '+s+' stars':i>n?', locked':''));
  const number=document.createElement('span');number.textContent=i;b.append(number);if(hard){const tag=document.createElement('span');tag.className='level-mode';tag.textContent='HARD';b.append(tag)}
  const info=document.createElement('span');info.className=i>n?'lock':'level-stars';info.textContent=i>n?'◆':s?'★'.repeat(s)+'·'.repeat(3-s):'•';b.append(info);b.addEventListener('click',()=>start(i));$('levels').append(b)
 }
 window.scrollTo(0,0)
}
function start(n){
 if(n<1||n>unlocked())return;
 serial++;closeModal();clearFX();pointer=null;const level=E.level(n);
 state={id:serial,n,board:E.generate(),moves:level.moves,goals:level.targets.map(x=>({...x})),score:0,selected:null,hint:[],busy:false,over:false,shuffles:1,level};
 $('home').classList.add('hidden');$('game').classList.remove('hidden');$('levelNum').textContent=n;$('game').classList.toggle('hard-game',level.hard);$('levelKind').textContent=level.hard?'⚡ HARD CHALLENGE':'ORCHARD NEBULA';
 $('combo').classList.remove('show');$('tip').textContent=level.hard?'Hard challenge: fewer moves, more fruit goals.':'Swipe or tap two neighboring fruits.';buildBoard();hud();syncMusic();sound();window.scrollTo(0,0)
}
function buildBoard(){
 $('board').replaceChildren();
 for(let i=0;i<E.N;i++){
  const b=document.createElement('button');b.type='button';b.className='tile';b.dataset.i=i;b.setAttribute('role','gridcell');
  const img=document.createElement('img');img.alt='';img.draggable=false;b.append(img);
  b.addEventListener('click',e=>{if(e.detail===0)tap(i)});$('board').append(b)
 }
 render()
}
function render(falls={}){
 if(!state)return;
 const cells=$('board').children;
 state.board.forEach((tile,i)=>{
  const b=cells[i],img=b.firstChild;
  b.className='tile'+(state.selected===i?' selected':'')+(state.hint.includes(i)?' hint':'')+(tile?.s?' special '+tile.s:'');
  if(tile){
   img.hidden=false;const src=asset(fruits[tile.t]);if(img.getAttribute('src')!==src)img.src=src;
   b.setAttribute('aria-label',names[tile.t]+(tile.s?', special '+tile.s:'')+', row '+(Math.floor(i/E.W)+1)+', column '+(i%E.W+1));
  }else{img.hidden=true;b.setAttribute('aria-label','Empty')}
  b.setAttribute('aria-selected',String(state.selected===i));
  if(falls[i]){b.style.setProperty('--fall',falls[i]);b.classList.add('fall')}
 });
}
function hud(){
 if(!state)return;const s=state;
 $('moves').textContent=s.moves;$('moves').classList.toggle('low-moves',s.moves<=5);$('score').textContent=s.score.toLocaleString('en-US');
 $('goals').replaceChildren();$('goals').classList.toggle('three',s.goals.length===3);
 s.goals.forEach(g=>{const el=document.createElement('div');el.className='goal'+(!g.n?' done':'');const img=document.createElement('img');img.src=asset(fruits[g.t]);img.alt=names[g.t];const num=document.createElement('span');num.textContent=g.n||'✓';el.append(img,num);$('goals').append(el)});
 const thresholds=s.level.stars;const score=s.score;let progress=0;
 if(score<thresholds[0])progress=score/thresholds[0]*33;
 else if(score<thresholds[1])progress=33+(score-thresholds[0])/(thresholds[1]-thresholds[0])*33;
 else progress=66+Math.min(1,(score-thresholds[1])/(thresholds[2]-thresholds[1]))*34;
 $('meter').style.width=progress+'%';document.querySelectorAll('.star-meter span').forEach((el,i)=>el.classList.toggle('earned',score>=thresholds[i]));
 $('shuffleCount').textContent=s.shuffles?'1 available':'Used';$('shuffleBtn').disabled=s.busy||s.over||!s.shuffles;$('hintBtn').disabled=s.busy||s.over;$('restartBtn').disabled=s.busy||s.over;$('backBtn').disabled=s.busy;
}
function combo(text){let c=$('combo');c.textContent=text;c.classList.remove('show');void c.offsetWidth;c.classList.add('show')}
function tap(i){
 if(!state||state.busy||state.over||!state.board[i])return;
 const s=state;s.hint=[];
 if(s.selected===i){s.selected=null;render();return}
 if(s.selected!==null&&E.adjacent(s.selected,i)){attempt(s.selected,i);return}
 s.selected=i;sound();render()
}
const board=$('board');
board.addEventListener('pointerdown',e=>{
 if(!state||state.busy||state.over||e.button>0)return;const b=e.target.closest('.tile');if(!b)return;
 pointer={id:e.pointerId,i:Number(b.dataset.i),x:e.clientX,y:e.clientY};board.setPointerCapture(e.pointerId);e.preventDefault()
});
board.addEventListener('pointerup',e=>{
 if(!pointer||pointer.id!==e.pointerId)return;const p=pointer;pointer=null;
 const dx=e.clientX-p.x,dy=e.clientY-p.y,threshold=Math.max(13,board.clientWidth/E.W*.28);
 if(Math.max(Math.abs(dx),Math.abs(dy))>threshold){
  let j=p.i;if(Math.abs(dx)>Math.abs(dy))j+=dx>0?1:-1;else j+=dy>0?E.W:-E.W;
  if(E.adjacent(p.i,j))attempt(p.i,j);else tap(p.i)
 }else tap(p.i);e.preventDefault()
});
board.addEventListener('pointercancel',()=>pointer=null);
board.addEventListener('keydown',e=>{
 const cell=e.target.closest('.tile');if(!cell)return;const i=Number(cell.dataset.i);
 let j=i;if(e.key==='ArrowLeft')j--;else if(e.key==='ArrowRight')j++;else if(e.key==='ArrowUp')j-=E.W;else if(e.key==='ArrowDown')j+=E.W;else return;e.preventDefault();if(E.adjacent(i,j))board.children[j].focus()
});
async function animateSwap(a,b,id){
 const c=board.children, aa=c[a].getBoundingClientRect(),bb=c[b].getBoundingClientRect(),dx=bb.left-aa.left,dy=bb.top-aa.top;
 try{
  const options={duration:135,easing:'ease-out'};const p1=c[a].firstChild.animate([{transform:'translate(0,0)'},{transform:'translate('+dx+'px,'+dy+'px)'}],options);
  const p2=c[b].firstChild.animate([{transform:'translate(0,0)'},{transform:'translate('+(-dx)+'px,'+(-dy)+'px)'}],options);
  await Promise.all([p1.finished.catch(()=>{}),p2.finished.catch(()=>{})]);
 }catch(_){await delay(130)}
 if(state?.id!==id)return false;E.swap(state.board,a,b);render();return true
}
async function attempt(a,b){
 const s=state;if(!s||s.busy||s.over||!E.adjacent(a,b))return;
 s.busy=true;s.selected=null;s.hint=[];render();hud();const id=s.id;
 if(!await animateSwap(a,b,id))return;
 let rs=E.runs(s.board);
 if(!rs.length){
  sound('invalid');boardEffect('shake');$('tip').textContent='Those fruits do not make a match.';
  await delay(80);if(state?.id!==id)return;if(!await animateSwap(a,b,id))return;
  s.busy=false;hud();return
 }
 s.moves--;hud();let cascade=0;
 while(rs.length&&state?.id===id){
  cascade++;
  const colors=s.board.map(tile=>tile?.t);const action=E.resolve(s.board,rs,cascade===1?[b,a]:[]);
  action.hits.forEach(i=>board.children[i].classList.add('pop'));const power=action.upgrades.length>0||action.activated.length>0||cascade>1;spawnParticles(action.hits,colors,power);if(power)boardEffect('blast');
  if(cascade>=2)combo(cascade>=4?cascade+'× GALAXY COMBO!':cascade+'× COMBO!');else if(action.activated.length)combo('COSMIC BLAST!');else if(action.upgrades.length)combo('POWER FRUIT!');
  sound('match');s.score+=action.counts.reduce((x,y)=>x+y,0)*60*cascade+action.upgrades.length*120;
  s.goals.forEach(g=>g.n=Math.max(0,g.n-action.counts[g.t]));hud();
  await delay(225);if(state?.id!==id)return;
  const falls=E.drop(s.board);render(falls);
  await delay(285);if(state?.id!==id)return;
  rs=E.runs(s.board);
 }
 if(state?.id!==id)return;
 if(s.goals.every(g=>g.n===0)){finish(true);return}
 if(s.moves<=0){finish(false);return}
 if(!E.possible(s.board)){
  combo('FRESH FRUITS!');$('tip').textContent='No more matches. Board refreshed.';s.board=E.generate();render();await delay(120);if(state?.id!==id)return;
 }else $('tip').textContent=cascade>1?'Nice combo! Keep going.':'Match 4 or 5 to create a power fruit.';
 s.busy=false;hud();
}
function hint(){
 if(!state||state.busy||state.over)return;let p=E.possible(state.board);
 if(!p){state.board=E.generate();p=E.possible(state.board)}
 state.selected=null;state.hint=p||[];render();$('tip').textContent='Try swapping the glowing fruits.';sound();
}
function shuffle(){
 if(!state||state.busy||state.over||!state.shuffles)return;state.shuffles--;state.board=E.generate();state.selected=null;state.hint=[];render();hud();combo('SHUFFLED!');$('tip').textContent='New fruits, same moves and goals.';sound()
}
function openModal(icon,title,html,buttons){
 $('modalIcon').textContent=icon;$('modalTitle').textContent=title;$('modalContent').innerHTML=html;$('modalButtons').replaceChildren();
 buttons.forEach((x,i)=>{const b=document.createElement('button');b.className=i?'secondary':'primary';b.textContent=x.text;b.addEventListener('click',()=>{sound();x.action()});$('modalButtons').append(b)});
 $('modal').classList.remove('hidden');$('modalButtons').firstChild?.focus()
}
function closeModal(){$('modal').classList.add('hidden')}
function finish(win){
 if(!state)return;const s=state;s.over=true;s.busy=false;hud();syncMusic();
 if(win){
  let stars=Math.max(1,s.level.stars.filter(t=>s.score>=t).length);
  const old=stored.levels[s.n]||{};stored.levels[s.n]={stars:Math.max(stars,completed(s.n)),score:Math.max(s.score,Number(old.score)||0)};save();sound('win');celebrate();
  openModal('✦','Level '+s.n+' complete!', '<div class="result-stars">'+'★'.repeat(stars)+'<span class="off">'+'★'.repeat(3-stars)+'</span></div><p>Score: <b>'+s.score.toLocaleString('en-US')+'</b><br>'+s.moves+' moves remaining</p>',[
   {text:s.n===MAX?'Level map':'Next level',action:()=>s.n===MAX?home():start(s.n+1)},
   {text:'Level map',action:home},{text:'Play again',action:()=>start(s.n)}
  ])
 }else openModal('✧','Out of moves','<p>Almost there! Collect all your target fruits before you run out of moves.</p><p>Score: <b>'+s.score.toLocaleString('en-US')+'</b></p>',[{text:'Try again',action:()=>start(s.n)},{text:'Level map',action:home}])
}
$('homeSound').onclick=$('gameSound').onclick=toggleSound;
$('playBtn').onclick=()=>start(unlocked());$('hintBtn').onclick=hint;$('shuffleBtn').onclick=shuffle;
$('backBtn').onclick=()=>{if(!state)return;if(state.over){home();return}openModal('◈','Leave this level?','<p>Your current board will be reset. Your completed levels are safe.</p>',[{text:'Continue playing',action:closeModal},{text:'Leave level',action:home}])};
$('restartBtn').onclick=()=>{if(!state)return;openModal('↻','Restart level?','<p>Your current score and board will be reset.</p>',[{text:'Restart',action:()=>start(state.n)},{text:'Cancel',action:closeModal}])};
$('helpBtn').onclick=()=>openModal('✦','How to play','<ul><li>Swipe or tap two neighboring fruits to swap them.</li><li>Match at least 3 identical fruits in a line.</li><li>Match 4 for a row or column power fruit; match 5 for a burst fruit. Match it again to activate its blast.</li><li>Collect the displayed fruits before your moves run out.</li><li>Complete levels to unlock more. Every fifth level is a hard challenge with fewer moves and tougher goals.</li><li>Hints and one shuffle can help each round. Tap the music button to mute sounds.</li></ul>',[{text:'Got it',action:closeModal}]);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('modal').classList.contains('hidden')&&!state?.over)closeModal()});
window.handleNativeBack=()=>{if(!$('modal').classList.contains('hidden')&&!state?.over)closeModal();else if(state)$('backBtn').click();else return false;return true};
syncSound();home();
if('serviceWorker' in navigator && location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
