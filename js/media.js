// المقطع اللي يشوفه خويك يشتغل عندك في نفس الثانية، من الموقع أو يوتيوب مباشرة
import{el,store}from'./util.js';
const YT='https://www.youtube-nocookie.com',FILE=/^data\/(vid\/)?[a-z0-9-]{1,40}\.mp4$/i,ID=/^[\w-]{11}$/;
export const ask=(f,o)=>f.contentWindow?.postMessage(JSON.stringify({...o,id:1,channel:'widget'}),YT),cmd=(f,func,...args)=>ask(f,{event:'command',func,args});
export const read=e=>{if(e.origin!==YT)return null;try{const d=typeof e.data==='string'?JSON.parse(e.data):e.data;return d&&typeof d==='object'?d:null}catch(x){return null}};
export const ytOf=f=>(f.getAttribute('src')||'').match(/^https:\/\/www\.youtube-nocookie\.com\/embed\/([\w-]{11})/)?.[1]||null;

// ---- عند اللي يشوف المقطع: نعرف وين وصل
export function source(send){
 let cur=null,iv;const info=new Map();
 const frames=()=>[...document.querySelectorAll('#view iframe')].filter(ytOf);
 const now=()=>{
  if(!cur?.isConnected)cur=null;if(!cur)return null;
  if(cur.tagName==='VIDEO'){const s=cur.getAttribute('src')||'';return FILE.test(s)?{k:'v',s,t:+cur.currentTime.toFixed(2),on:!cur.paused&&!cur.ended}:null}
  const i=info.get(cur);return{k:'y',s:i.id||ytOf(cur),t:+(i.t+(i.on?(performance.now()-i.at)/1e3:0)).toFixed(2),on:i.on}};
 const tell=()=>send(now()),ev=e=>{if(e.target.tagName!=='VIDEO'||e.target.closest('.mirror'))return;if(e.type==='play'||e.type==='playing')cur=e.target;if(e.target===cur)tell()};
 const EV=['play','playing','pause','seeked','ended'];
 const msg=e=>{const d=read(e);if(!d?.info)return;const f=frames().find(f=>f.contentWindow===e.source);if(!f)return;const i=info.get(f)||{t:0,on:false,at:0},was=i.on,p=i.t;
  if(typeof d.info.currentTime==='number'){i.t=d.info.currentTime;i.at=performance.now()}if(ID.test(d.info.videoData?.video_id||''))i.id=d.info.videoData.video_id;if('playerState'in d.info)i.on=d.info.playerState===1;info.set(f,i);
  if(i.on&&cur!==f){cur=f;tell()}else if(cur===f&&(was!==i.on||Math.abs(i.t-p)>3))tell()};
 EV.forEach(t=>document.addEventListener(t,ev,true));addEventListener('message',msg);
 cur=[...document.querySelectorAll('video')].find(v=>!v.paused&&!v.closest('.mirror'))||null;
 const tick=()=>{frames().forEach(f=>info.has(f)||ask(f,{event:'listening'}));tell()};tick();iv=setInterval(tick,1500);
 return{tell,end(){clearInterval(iv);EV.forEach(t=>document.removeEventListener(t,ev,true));removeEventListener('message',msg)}}}

// ---- عندك: نفس المقطع ونفس الثانية
const KEY='fz-share-mute';export const muted=()=>!!store.get(KEY);
export function player(name){
 let p=null,m=null,at=0,mine=0,state=-1,blocked=false;const frame=el('div',{class:'mfr'}),mute=el('button',{class:'mmute',onclick:()=>set(blocked?false:!muted())}),box=el('div',{class:'mdock',hidden:true},frame,mute);
 const label=()=>{mute.textContent=blocked?'شغّل الصوت':muted()?'الصوت مكتوم، شغّله':'اكتم الصوت'};
 const want=()=>m.t+(m.on?(performance.now()-at)/1e3:0);
 async function sync(){
  if(!p||!m)return;const q=blocked||muted();
  if(m.k==='v'){p.muted=q;const w=want();if(p.readyState&&Math.abs(p.currentTime-w)>1.2)p.currentTime=Math.min(w,p.duration||w);
   if(m.on&&p.paused){const x=p;try{await x.play()}catch(e){if(x===p&&e.name==='NotAllowedError'&&!x.muted){blocked=true;x.muted=true;x.play().catch(()=>{});label()}}}else if(!m.on&&!p.paused)p.pause()}
  else{cmd(p,q?'mute':'unMute');if(Math.abs(mine-want())>2)cmd(p,'seekTo',want(),true);if(m.on&&state!==1)cmd(p,'playVideo');else if(!m.on&&state===1)cmd(p,'pauseVideo')}}
 const msg=e=>{if(m?.k!=='y'||e.source!==p?.contentWindow)return;const d=read(e);if(!d)return;if(typeof d.info?.currentTime==='number')mine=d.info.currentTime;if(d.info&&'playerState'in d.info)state=d.info.playerState;if(d.event==='onReady'||d.event==='initialDelivery')sync()};
 addEventListener('message',msg);
 function clear(){if(p?.tagName==='VIDEO'){p.pause();p.removeAttribute('src');p.load()}p=null;m=null;frame.replaceChildren();box.hidden=true}
 function set(v){blocked=false;store.set(KEY,v?1:0);label();sync()}
 label();
 return{box,set,put(n){
   if(!n||!(n.k==='v'?FILE.test(n.s):n.k==='y'&&ID.test(n.s))||!Number.isFinite(n.t)||n.t<0){if(p)clear();return}
   const same=m&&m.k===n.k&&m.s===n.s;if(!same){clear();mine=0;state=-1}m={k:n.k,s:n.s,t:n.t,on:!!n.on};at=performance.now();
   if(!same){box.hidden=false;p=n.k==='v'?el('video',{src:n.s,poster:n.s.replace(/mp4$/,'webp'),playsinline:'',preload:'auto','aria-label':`مقطع ${name}`,onloadedmetadata:()=>sync()})
     :el('iframe',{src:`${YT}/embed/${n.s}?enablejsapi=1&origin=${encodeURIComponent(location.origin)}&autoplay=${n.on?1:0}&playsinline=1&rel=0&start=${Math.floor(n.t)}${muted()?'&mute=1':''}`,title:`مقطع ${name}`,allow:'autoplay; encrypted-media; picture-in-picture',referrerpolicy:'strict-origin-when-cross-origin',onload:e=>ask(e.target,{event:'listening'})});frame.append(p)}
   sync()},end(){clear();removeEventListener('message',msg)}}}
