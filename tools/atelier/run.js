import {build} from './optics';
import {canvasPreview} from './canvas';
import {choreography,duration} from './choreography';
import {studies,names} from './stories';
export function mount(root, media) {
const controller=new AbortController(), signal=controller.signal;
const $=id=>root.getElementById(id);
const hero=$('hero'), hit=$('hit'), shot=$('shot'), surface=$('revealCanvas'),copy=$('copy'), menu=$('looks'), story=$('story'), ch=$('chapters'), resume=$('resume'), close=$('close'), advance=$('scroll'), status=$('status');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const key='vp-real-glass-v3',ns='http://www.w3.org/2000/svg';
const safeCanvas=surface.cloneNode();safeCanvas.id='compatibleCanvas';surface.after(safeCanvas);
const replay=document.createElement('button');replay.className='link';replay.hidden=true;replay.type='button';status.after(replay);
let active=surface, force2d=new URLSearchParams(location.search).has('compatible');
let decodedAssets;let phase='intact',i=null,elapsed=0,raf=0,prev=null,saveLast=0,opener,engine,assets,leaving=false,lost=false;
const dbg=root.host.atelierState={phase,selected:null,elapsed:0,frames:0,deltas:[],fallback:false,renderer:null,angle:0};
function save(){
 try{if(phase==='playing'||phase==='paused')sessionStorage.setItem(key,JSON.stringify({i,t:elapsed}));else sessionStorage.removeItem(key);}catch{}
}
function img(src){const a=new Image();a.src=src;return a.decode().then(()=>a);}
function images(){return assets??=(async()=>{
 const [studio,...photos]=await Promise.all([media.studio,...media.arrive,...media.cloth].map(img));
 return decodedAssets={studio,arrive:photos.slice(0,5),cloth:photos.slice(5)};
})();}
function update(p){
 phase=dbg.phase=p;root.host.dataset.phase=p;
 hero.classList.toggle('playing',p==='playing');hero.classList.toggle('paused',p==='paused');
 copy.classList.toggle('waiting',p==='playing'||p==='paused');
 copy.classList.toggle('revealed',p==='done');
 hit.style.display=p==='intact'?'':'none';menu.hidden=p!=='intact';
 resume.hidden=p!=='paused';advance.hidden=p!=='done';close.hidden=p!=='done';
 replay.hidden=p!=='done'||(!reduced&&dbg.renderer!=='webgl');
 if(!replay.hidden)replay.textContent=dbg.renderer==='still'?'Play the turn':'Replay in compatibility mode';
 if(p==='intact'){
  story.hidden=true;status.textContent='';$('kicker').textContent='The Atelier';
  $('headline').innerHTML='The Making<br>of a Presence.';$('description').textContent='Choose a shard to see how a look is made.';
  shot.style.visibility='';surface.hidden=safeCanvas.hidden=true;shot.src=media.poster;
  shot.alt='The original cracked glass, with photographs visible beneath the five shards.';
 }
 if(p==='paused'&&!document.hidden)resume.focus({preventScroll:true});
 if(p==='done'){
  $('kicker').textContent='The Atelier / 0'+(i+1);$('headline').textContent=studies[i][0];$('description').textContent=studies[i][1];
  paintStory(i);story.hidden=false;advance.focus({preventScroll:true});save();
 }
}
function paintStory(idx){
 const d=studies[idx], art=media.art[idx], book=media.wardrobe[idx];
 ch.replaceChildren();
 const photo=(url,alt)=>{
  const f=document.createElement('figure'),im=new Image(1254,1254);
  im.src=url;im.alt=alt;im.loading='lazy';im.decoding='async';
  f.append(im);return f;
 };
 const cover=photo(art[3].url,'Finished '+d[0]+' look, from head to shoes');
 const lead=document.createElement('section');lead.className='wardrobe-lead';lead.setAttribute('aria-label','The finished look');
 cover.className='wardrobe-cover';
 const leadCopy=document.createElement('div'),eyebrow=document.createElement('p'),title=document.createElement('h2'),sub=document.createElement('p');
 eyebrow.className='small';eyebrow.textContent=d[0];title.textContent='This is the look.';
 sub.textContent='How do we get there? It starts with you.';
 leadCopy.append(eyebrow,title,sub);lead.append(cover,leadCopy);ch.append(lead);
 for(let j=0;j<4;j++){
  const row=document.createElement('section');row.className='editorial';row.dataset.stage=names[j].toLowerCase();
  const descriptions=['The client being measured in their original outfit.','The garment being sewn off the body.','The client tries on the new outfit, including shoes.','The client arrives in the finished outfit.'];
  const f=photo(art[j].url,descriptions[j]);
  if(j===0){
   const before=photo(book.before,'The same client arrives at the atelier in their original outfit.');
   const seq=document.createElement('div');seq.className='wardrobe-measure-sequence';seq.append(before,f);row.append(seq);
  }else row.append(f);
  const text=document.createElement('div');text.className='text';const l=document.createElement('p');l.className='small';l.textContent=names[j];
  const name=document.createElement('h2');name.textContent=d[2+j*2];const sub=document.createElement('p');sub.textContent=d[3+j*2];
  text.append(l,name,sub);row.append(text);ch.append(row);
 }
}
function render(t){
 active.hidden=false;
 try{engine.pose(i,media.poses[i],t/duration);}
 catch(error){
  if(active!==surface||!decodedAssets)throw error;
  force2d=true;surface.hidden=true;engine=make(decodedAssets);active.hidden=false;engine.pose(i,media.poses[i],t/duration);
 }
 dbg.frames++;
 dbg.angle=choreography(i,media.poses[i],t/duration)[i].angle;
 // Keep the exact approved rendered still until the live pose is ready. During the
 // stationary opening, blend only the final few frames of the handoff.
 const mix=Math.min(1,Math.max(0,(t-68)/132));
 active.style.opacity=String(mix);
 shot.style.visibility=mix===1?'hidden':'';
 dbg.elapsed=t;
}
function pause(){
 if(phase==='loading'){leaving=true;return;}
 if(phase!=='playing')return;
 cancelAnimationFrame(raf);prev=null;update('paused');save();
}
function tick(t){
 if(phase!=='playing')return;
 if(document.hidden||(prev!==null&&t-prev>1500)){pause();return;}
 if(prev!==null){dbg.deltas.push(Math.round(t-prev));elapsed=Math.min(duration,elapsed+Math.min(t-prev,76));}
 prev=t;render(elapsed);
 if(elapsed-saveLast>175){saveLast=elapsed;save();}
 if(elapsed===duration){prev=null;update('done');return;}
 raf=requestAnimationFrame(tick);
}
function fall(){
 dbg.fallback=true;dbg.renderer='still';shot.style.visibility='';surface.hidden=safeCanvas.hidden=true;update('done');
}
function make(a){
 if(!force2d&&!lost){
  try{
   active=surface;const candidate=build(surface,media.scene,a);
   candidate.prepare();dbg.renderer='webgl';return candidate;
  }catch(error){console.warn('Trying compatible motion');surface.hidden=true;}
 }
 active=safeCanvas;dbg.renderer='canvas';return canvasPreview(active,media.scene,a);
}
async function queue(){
 leaving=false;update('loading');status.textContent='Opening the glass…';try{
  if(!engine){const a=await images();if(signal.aborted)return;engine=make(a);}
  status.textContent='';
  if(leaving||document.hidden){update('paused');save();return;}
  render(elapsed);update('playing');prev=null;save();raf=requestAnimationFrame(tick);
 }catch(err){
  console.warn('Glass motion unavailable',err);
  status.textContent='';
  if(leaving||document.hidden){update('paused');save();}else fall();
 }
}
function start(n,who,manual=false){
 if(phase!=='intact')return;i=dbg.selected=n;opener=who;elapsed=0;saveLast=0;dbg.deltas=[];dbg.frames=0;
 dbg.fallback=false;if(reduced&&!manual){fall();return;}queue();
}
for(const [j,points] of media.scene.hits.entries()){
 const name=studies[j][0],p=document.createElementNS(ns,'polygon');
 p.setAttribute('points',points.map(v=>v.join(',')).join(' '));p.setAttribute('tabindex','0');p.setAttribute('role','button');p.setAttribute('aria-label','Select '+name);
 p.onclick=()=>start(j,p);p.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();start(j,p);}};
 const b=document.createElement('button');b.className='link';b.type='button';b.textContent=name;b.onclick=()=>start(j,b);hit.append(p);menu.append(b);
 for(const a of [p,b])a.addEventListener('pointerenter',()=>{if(!reduced&&phase==='intact'&&!navigator.connection?.saveData)images().catch(()=>{});},{once:true});
}
function reset(){
 if(phase!=='done')return;
 update('intact');i=dbg.selected=null;elapsed=0;dbg.elapsed=0;save();hero.scrollIntoView({block:'start',behavior:'instant'});opener?.focus({preventScroll:true});
}
resume.onclick=()=>{if(phase==='paused'&&!document.hidden)queue();};
replay.onclick=()=>{
 if(phase!=='done')return;
 const chosen=i,control=opener;
 if(dbg.renderer==='webgl'){force2d=true;engine.gl?.dispose();engine=null;}
 update('intact');hero.scrollIntoView({block:'start',behavior:'instant'});start(chosen,control,true);
};
advance.onclick=()=>story.scrollIntoView({block:'start'});close.onclick=reset;$('return').onclick=reset;
root.addEventListener('keydown',e=>{if(e.key==='Escape'&&phase==='done')reset();},{signal});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else if(phase==='paused')resume.focus({preventScroll:true});},{signal});
document.addEventListener('freeze',pause,{signal});addEventListener('blur',pause,{signal});addEventListener('pagehide',pause,{signal});
addEventListener('pageshow',()=>{if(phase==='paused')resume.focus({preventScroll:true});},{signal});
surface.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;engine=null;pause();});
surface.addEventListener('webglcontextrestored',()=>{lost=false;});
addEventListener('resize',()=>{if(engine&&(phase==='paused'||phase==='done')&&i!==null&&!dbg.fallback)render(elapsed);},{passive:true,signal});
update('intact');
try{const p=JSON.parse(sessionStorage.getItem(key)||'null');
 if(p&&Number.isInteger(p.i)&&p.i>=0&&p.i<5&&Number.isFinite(p.t)&&p.t>=0&&p.t<duration){
  i=dbg.selected=p.i;elapsed=dbg.elapsed=p.t;update('paused');
 }
}catch{}

return ()=>{
 if(phase==='playing')pause();
 controller.abort();
 cancelAnimationFrame(raf);
 engine?.gl?.dispose();
};
}
