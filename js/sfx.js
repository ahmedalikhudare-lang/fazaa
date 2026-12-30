// مؤثرات المكالمة والإشعار: تنبيهات إلكترونية على نغمة وحدة، بدون لحن ولا إيقاع. الملفات في data/sfx
const NAMES=['incoming','calling','join','end','mute','unmute','note'],buf={};let x=null,ringer=0,now=null,got=null;
const wake=()=>{try{x=x||new(self.AudioContext||self.webkitAudioContext)();if(x.state!=='running')x.resume().catch(()=>{});return x}catch(e){return null}};
const load=()=>got=got||Promise.all(NAMES.map(async n=>{try{const r=await fetch(`data/sfx/${n}.mp3`);if(r.ok)buf[n]=await wake().decodeAudioData(await r.arrayBuffer())}catch(e){got=null}}));
// المتصفح ما يسمح بالصوت إلا بعد أول لمسة
for(const t of['pointerdown','keydown'])addEventListener(t,()=>{if(wake())load()},{passive:true,capture:true});
export async function sfx(n){const c=wake();if(!c)return;const t=Date.now();if(!buf[n])await load();if(c.state!=='running')await Promise.race([c.resume().catch(()=>{}),new Promise(r=>setTimeout(r,600))]);
 if(c.state!=='running'||!buf[n]||Date.now()-t>1500)return;const s=c.createBufferSource();s.buffer=buf[n];s.connect(c.destination);s.start();return s}
// رنة تتكرر لين ترد أو توقف
export function ring(n){unring();const my=now={};let i=0;const go=()=>sfx(n).then(s=>{if(now===my)my.s=s;else s?.stop()});go();ringer=setInterval(()=>++i>60?unring():go(),n==='incoming'?2600:3000)}
export function unring(){clearInterval(ringer);ringer=0;try{now?.s?.stop()}catch(e){}now=null}
