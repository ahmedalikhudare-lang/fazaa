// نقاط XP: كل سؤال صح بـ 10 مرة في اليوم، وجلسة التركيز بـ 30، مضروبة في X. الحساب الأخير عند السيرفر
// الدبل: لو تغير X هنا لازم يتغير معه private.xp_x() في السيرفر
import{el,store,count,mmss}from'./util.js';
import{api}from'./api.js';
import*as pulse from'./pulse.js';
export const X=2,ONE=10*X,AGAIN=3*X,FOCUS=30*X,WATCH=15*X,VIDS=true;
// مضاعفة المتجر: تنضرب فوق الدبل لين يخلص وقتها. الحساب الأخير عند السيرفر
export const mul=()=>S.b&&S.b.until>Date.now()?S.b.x:1;
export const left=()=>mul()>1?Math.ceil((S.b.until-Date.now())/1e3):0;
export function boosted(b,total){S.b=b?{x:b.x,until:Date.now()+b.left*1e3}:null;if(total!=null)S.total=total+S.q.length*ONE*mul()+S.h;keep()}
const K='fz-xp',day=()=>new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Riyadh'}),blank=()=>({who:null,day:day(),seen:[],q:[],f:false,v:[],vin:[],h:0,b:null,today:0,total:0});
let S=Object.assign(blank(),store.get(K,{})),busy=null,tm;
const subs=new Set(),keep=()=>{store.set(K,S);subs.forEach(f=>f(S))},fresh=()=>{if(S.day!==day()){S.day=day();S.seen=[];S.today=0}};
export const watch=f=>{subs.add(f);f(S);return()=>subs.delete(f)};
export const pts=n=>n.toLocaleString('en-US')+' XP';
// ما نأجل مع كل جواب جديد: أول جواب يحدد وقت الإرسال، فاللي يحل بسرعة ما تتأخر نقاطه
let due=0;const later=(ms=800)=>{const t=Date.now()+ms;if(tm&&due<=t)return;clearTimeout(tm);due=t;tm=setTimeout(()=>{tm=0;send()},ms)};
// أول حل صح كامل، والثاني (يوم ثاني) أقل، وبعدها ما ينحسب. والغلط ما يضيّع شي: يرجع للسؤال ويحله صح وينحسب له.
// عدد مرات الحل محفوظ لكل حساب في الجهاز، وتسجيل الخروج ما يمسحه. k بصمة السؤال، فالمكرر في قسمين يعتبر سؤال واحد
let T=null;const tkey=()=>'fz-try-'+(api.me()?.id||'x'),tries=()=>T?.k===tkey()?T.m:(T={k:tkey(),m:store.get(tkey(),{})}).m;
function attempt(id,k){fresh();if(S.seen.includes(k)||S.seen.includes(id))return-1;const m=tries(),n=m[k]||0;m[k]=n+1;store.set(tkey(),m);S.seen.push(k);return n}
// يرجع كم نقطة كسب. السيرفر يحسب سؤال كامل، فنقاط الإعادة تتجمع في S.h وتنرسل كل ما كملت سؤال
export function gain(id,k=id){const n=attempt(id,k);if(n<0)return 0;const b=n===0?ONE:n===1?AGAIN:0,p=b*mul();
 if(n===0)S.q.push(id);else if(b){S.h+=b;if(S.h>=ONE){S.h-=ONE;S.q.push(id)}}
 S.today+=p;S.total+=p;keep();if(S.q.length)later();pop(p);return p}
// غلطات قبل هذا النظام كانت تحرق السؤال، فنرجعه له
export function forgive(k){const m=tries();if(k in m){delete m[k];store.set(tkey(),m)}if(S.seen.includes(k)){S.seen=S.seen.filter(x=>x!==k);keep()}}
// ×2 تطلع في وسط الشاشة مع كل كسب، وين ما كان
let popped=null;const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
export function pop(p){if(!p||calm||document.hidden)return;popped?.remove();const b=popped=el('div',{class:'popx','aria-hidden':'true',dir:'ltr'},X*mul()>1?el('b',{},'×'+X*mul()):null,el('span',{},typeof p==='string'?p:`+${p} XP`));document.body.append(b);setTimeout(()=>b.remove(),1300)}
// شريط الدبل فوق كل صفحة
export function strip(){
 const b=el('b',{dir:'ltr'}),t=el('span',{}),a=el('a',{class:'dbx',href:'#shop'},b,t);let was;
 const draw=()=>{const m=mul(),s=left();a.classList.toggle('hot',m>1);b.textContent='×'+X*m;t.textContent=m>1?`مضاعفتك شغالة، باقي ${mmss(s*1e3)}`:`دبل XP شغال. تبي أكثر؟ شوف المتجر`;if(was>1&&m===1)subs.forEach(f=>f(S));was=m};
 draw();const iv=setInterval(()=>a.isConnected?draw():clearInterval(iv),1e3);return a}
export function focus(min){if(min<20)return;fresh();S.f=true;const p=FOCUS*mul();S.today+=p;S.total+=p;keep();later(200);pop(p)}
// المقطع ينحسب مرة وحدة. ما نزيد النقاط هنا، ننتظر السيرفر يأكدها
export const watched=id=>S.vin.includes(id)?'in':S.v.includes(id)?'wait':'';
export function clip(id){if(watched(id))return;S.v.push(id);keep();later(200)}
async function clips(){if(!VIDS||!S.v.length)return;const a=[...S.v],r=await api.watch(a);if(r.ok){S.v=S.v.filter(x=>!a.includes(x));S.vin=[...new Set([...S.vin,...a])];pop(r.got)}}
// لو فيه إرسال شغال ننتظره، عشان المتصدرين ما يطلعون بنقاط قديمة
export async function send(sync){
 if(busy)return busy;busy=(async()=>{let ok;do ok=await post(sync);while(ok&&S.q.length);return ok})();let ok;try{ok=await busy}finally{busy=null}
 if(ok===false)later(3e4)}
async function post(sync){
 if(!api.me()||!sync&&!S.q.length&&!S.f&&!(VIDS&&S.v.length))return null;const a=S.q.slice(0,100),f=S.f;
 try{await clips().catch(()=>{});const r=await api.earn(a,f);if(r.ok){S.q=S.q.slice(a.length);if(f)S.f=false;S.b=r.boost?{x:r.boost.x,until:Date.now()+r.boost.left*1e3}:null;const wait=S.q.length*ONE*mul();S.today=r.today+wait;S.total=r.total+wait+S.h;keep();return true}}
 catch(e){}
 return false}
// اللي حل قبل ما يسجل، نقاطه تدخل حسابه. ولو دخل حساب ثاني يبدأ من نقاط ذاك الحساب
function who(){const me=api.me();if(!me){if(S.who){S=blank();keep()}return}
 if(S.who&&S.who!==me.id)S=blank();S.who=me.id;fresh();keep();return send(true)}
api.onme(who);who();
document.addEventListener('visibilitychange',()=>send());addEventListener('online',()=>send());

const row=(x,max)=>el('li',{class:x.me?'me':null},el('b',{class:'n'},x.n),el('span',{class:'nm'},x.name,x.me?el('small',{},' (أنت)'):null),el('b',{class:'pt',dir:'ltr'},pts(x.pts)),el('i',{style:`width:${Math.max(2,x.pts/max*100)}%`}));
// أول ثلاثة واقفين على كتب: كل ما زاد ترتيبه زادت الكتب تحته
const COVER=['#1b55e2','#0c7a48','#6a32c9','#c8440c'];
const pod=(x,i)=>el('li',{class:'p'+(i+1)+(x.me?' me':'')},el('b',{class:'nm'},x.name),el('span',{class:'pt',dir:'ltr'},pts(x.pts)),el('div',{class:'st','aria-hidden':'true'},Array.from({length:4-i},(_,k)=>el('i',{style:`background:${COVER[(k+i)%4]};margin-inline:${[0,7,3,9][k]}px ${[6,0,8,2][k]}px`}))),el('b',{class:'pl'},['الأول','الثاني','الثالث'][i]));
const how=()=>el('section',{class:'how'},el('h2',{},'قاعدة النقاط'),el('ul',{},el('li',{},el('b',{dir:'ltr'},ONE+' XP'),'لكل سؤال تحله صح، في أي مادة. ولو غلطت ورجعت حليته صح ينحسب لك كامل.'),el('li',{},el('b',{dir:'ltr'},AGAIN+' XP'),'لو حليت نفس السؤال مرة ثانية في يوم ثاني. وبعدها ما ينحسب.'),el('li',{},el('b',{dir:'ltr'},'0 XP'),'لو غلطت أو ضغطت «ماني عارف»، لين ترجع وتحله صح.'),el('li',{},el('b',{dir:'ltr'},FOCUS+' XP'),'لكل جلسة تركيز كاملة في البومودورو، 20 دقيقة أو أكثر.'),VIDS?el('li',{},el('b',{dir:'ltr'},WATCH+' XP'),'لكل مقطع شرح تشوفه كامل، مرة وحدة لكل مقطع.'):null,el('li',{},el('b',{dir:'ltr'},(30000*X).toLocaleString('en-US')+' XP'),'أعلى شي ينحسب لك في اليوم، ومعه المضاعفة.'),el('li',{},el('b',{},'السلسلة'),'تزيد واحد كل 12 ساعة لو كسبت نقاط، وتنقطع لو مرت 24 ساعة بدون ولا نقطة.')));
export async function page(root){
 const me=api.me(),box=el('div',{class:'in slim page stack bd'},el('h1',{},'المتصدرين'));root.append(box);
 if(!me){box.append(el('p',{},S.total?`جمعت ${pts(S.total).replace(' XP','')} نقطة على هذا الجهاز. سجّل وتدخل حسابك، وتنافس دفعتك.`:'سجّل وابدأ حل، وكل سؤال صح يرفعك في الترتيب.'),el('div',{class:'row'},el('a',{class:'btn main',href:'#account-new'},'أنشئ حسابك'),el('a',{class:'btn',href:'#account'},'عندي حساب')),how());return}
 let today=false,my=0;const seg=el('div',{class:'two',role:'group','aria-label':'الفترة'},[[false,'من البداية'],[true,'اليوم']].map(([v,t])=>el('button',{onclick:()=>{today=v;draw()}},t))),out=el('div',{class:'stack','aria-live':'polite'},el('p',{class:'muted'},'لحظة'));
 const fire=pulse.streak(),offF=fire.on();box.append(fire.box,el('a',{class:'btn main',href:'#shop'},'المتجر: ضاعف نقاطك'),how(),seg,out);
 async function draw(quiet){
  const k=++my;[...seg.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(!!i===today)));let r;
  try{await send();r=await api.board(today);if(!r.ok)throw 0}catch(e){if(k===my&&quiet!==true)out.replaceChildren(el('p',{class:'err'},'ما وصلنا للسيرفر. تأكد من النت وجرب مرة ثانية.'),el('button',{onclick:()=>draw()},'جرب مرة ثانية'));return}
  if(k!==my)return;const max=r.top[0]?.pts||1;
  if(!r.top.length)return out.replaceChildren(el('div',{class:'empty'},el('p',{},today?'ما أحد حل شي اليوم. حل سؤال واحد وتصير الأول.':'ما فيه أحد للحين. حل سؤال واحد وتصير الأول.'),el('a',{class:'btn main',href:'#home'},'اختر مادتك')));
  out.replaceChildren(...[r.me?el('p',{class:'mine'},'ترتيبك ',el('b',{},r.me.n),' من ',r.count,r.me.n>1&&r.top[r.me.n-2]?`، وباقي لك ${r.top[r.me.n-2].pts-r.me.pts+10} نقطة وتتعدى ${r.top[r.me.n-2].name}`:r.me.n===1?'. أنت الأول، حافظ عليها':''):el('p',{class:'mine'},'ما عندك نقاط هنا للحين. حل سؤال واحد وتدخل الترتيب.'),
   el('ol',{class:'pod'},r.top.slice(0,3).map(pod)),r.top.length>3?el('ol',{class:'bl',start:4},r.top.slice(3).map(x=>row(x,max))):null,r.me?.n>50?el('ol',{class:'bl'},row({...r.me,name:me.name,me:true},max)):null].filter(Boolean))}
 // تتحدث لحالها كل نص دقيقة ما دامت مفتوحة
 const iv=setInterval(()=>{if(!box.isConnected){offF();return clearInterval(iv)}if(!document.hidden)draw(true)},3e4);
 await draw()}
