// وين وصلت في كل مقطع (يوتيوب أو من ملفات الموقع). ينحفظ في الجهاز، والمؤقت يحسب منه الباقي
import{store}from'./util.js';
import{ask,read,ytOf}from'./media.js';
const K='fz-seen',END=15,mem=store.get(K,{}),subs=new Set(),info=new Map();let dirty=false;
export const seen=id=>mem[id]||{t:0,d:0,x:0};
export const on=f=>{subs.add(f);return()=>subs.delete(f)};
export const save=()=>{if(dirty){dirty=false;store.set(K,mem)}};
export function put(id,o){mem[id]={...seen(id),...o};dirty=true;save()}
// نفس المشغل يفتح مقطع ثاني: نتجاهل آخر رسايل المقطع القديم
export const swap=(f,id)=>info.set(f,{id,wait:true});
function say(id,state,rate){subs.forEach(f=>f({id,state,rate}))}
function got(id,t,d,state){const m=mem[id]||(mem[id]={t:0,d:0,x:0});if(d>0)m.d=Math.round(d);if(typeof t==='number'&&(t>0||m.t)&&!(t<1&&m.t>5&&state!==1))m.t=Math.floor(t);if(state===0||(m.d&&m.t>=m.d-END))m.x=1;dirty=true}
addEventListener('message',e=>{const i=read(e)?.info;if(!i||typeof i!=='object')return;const f=[...document.querySelectorAll('#view iframe')].find(f=>f.contentWindow===e.source);if(!f||!ytOf(f))return;
 const o=info.get(f)||{id:ytOf(f)},vid=i.videoData?.video_id,st=i.playerState;info.set(f,o);
 if(o.wait){if(vid?vid!==o.id:![-1,1,3].includes(st))return;o.wait=false}else if(vid&&/^[\w-]{11}$/.test(vid))o.id=vid;
 if(st!==undefined)o.st=st;
 // -1 و 5: ما بدأ للحين، فالثانية صفر ما تمسح مكانك
 got(o.id,o.st===-1||o.st===5||o.st===undefined?undefined:i.currentTime,i.duration,st);say(o.id,st,i.playbackRate)});
setInterval(()=>{document.querySelectorAll('#view iframe').forEach(f=>{if(ytOf(f)&&!info.has(f))ask(f,{event:'listening'})});for(const f of info.keys())if(!f.isConnected)info.delete(f);save()},1000);
addEventListener('pagehide',save);
const EV={play:1,playing:1,pause:2,ended:0,timeupdate:undefined,ratechange:undefined};
for(const k in EV)document.addEventListener(k,e=>{const v=e.target,m=v.tagName==='VIDEO'&&(v.getAttribute('src')||'').match(/^data\/vid\/([\w-]+)\.mp4$/);if(!m||v.closest('.mirror'))return;const id='clip:'+m[1];got(id,v.currentTime,v.duration,k==='ended'?0:undefined);say(id,EV[k],v.playbackRate)},true);
