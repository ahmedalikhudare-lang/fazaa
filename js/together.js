// ذاكر مع خويك: مكالمة صوت تمشي معك في كل الصفحات، وتشوف صفحته في الموقع أو تروح معه
import{el,toast,store}from'./util.js';
import{api}from'./api.js';
import{ICON}from'./icons.js';
import*as pulse from'./pulse.js';
import{link}from'./link.js';
import{where,goTo,anchor,secret,snap,zip,unzip,screen}from'./mirror.js';
import{source,muted}from'./media.js';
import{sfx,ring as bell,unring}from'./sfx.js';
const WHY={later:'خويك مشغول. انتظر دقيقة وجرب.',busy:'اتصلت كثير. انتظر شوي.',friend:'ما لقينا هذا الحساب.',incall:'خويك في مكالمة ثانية الحين.',auth:'سجل دخولك أول.'};
const can=()=>!!(self.RTCPeerConnection&&navigator.mediaDevices?.getUserMedia);
let c=null,bar=null,ring=null,rung='';const no=new Set();
const root=document.documentElement,mine=n=>n?.closest?.('.tog,.mirror,.call,#toast');

export async function call(friend,name){
 if(c)return toast('أنت في مكالمة. أنهها أول.');if(!can())return toast('متصفحك ما يدعم المكالمات. جرب سفاري أو كروم.');
 let r;try{r=await api.studyNew(friend)}catch(e){r={ok:false}}if(!r.ok)return toast(WHY[r.why]||'ما ضبط الاتصال. جرب مرة ثانية.');
 begin(r.id,name,'a','ask')}
async function answer(s){
 if(c)return;if(!can())return toast('متصفحك ما يدعم المكالمات. جرب سفاري أو كروم.');
 let r;try{r=s.kind==='on'?{ok:true}:await api.studyReply(s.id,true)}catch(e){r={ok:false,net:1}}
 if(!r.ok)return toast(r.net?'النت ضعيف. جرب مرة ثانية.':'انتهت المكالمة قبل ترد.');
 let role='b';if(s.kind==='on')try{role=(await api.studyGet(s.id,null,null)).me}catch(e){return toast('النت ضعيف. جرب مرة ثانية.')}
 begin(s.id,s.name,role,'on')}

function begin(id,name,role,st){
 const my=c={id,name,role,st,net:'join',his:null,here:true,known:'',share:true,follow:false,busy:false,at:0,sent:'',scr:null,watched:false,mic:'ask',began:false};
 my.L=link(role,s=>api.studyVoice(id,s),{state:s=>{if(c!==my)return;if(s==='live'&&!my.met){my.met=true;sfx('join')}my.net=s;draw()},data:m=>c===my&&got(m),open(){if(c!==my)return;my.sent='';spot();if(my.scr)my.L.say({t:'watch',on:true})}});
 my.L.mic(true).then(()=>{my.mic='on'},()=>{my.mic='no'}).finally(()=>c===my&&draw());
 build();draw();if(st==='on')go();poll();if(st==='ask')bell('calling');
 my.iv=setInterval(()=>{const gap=my.st==='ask'?1800:my.L.ready()?5000:1300;if(Date.now()-my.at>gap)poll();spot()},400);show()}
function go(){if(c.began)return;c.began=true;if(c.role==='b')c.L.start().catch(()=>{})}
export async function end(quiet,msg){
 const x=c;if(!x)return;c=null;clearInterval(x.iv);unring();sfx('end');x.L.end();x.scr?.end();unwatch();bar?.remove();bar=null;root.style.removeProperty('--tog');root.classList.remove('intog');no.add(x.id);
 if(msg)toast(msg);if(!quiet)await api.studyQuit(x.id).catch(()=>{})}

async function poll(){
 const x=c;if(!x||x.busy)return;x.busy=true;x.at=Date.now();
 try{const r=await api.studyGet(x.id,x.known,here());if(c!==x)return;
  if(!r.ok||r.st==='end'||r.st==='no'){end(true,r.st==='no'?`${x.name} مشغول الحين.`:x.st==='ask'?`${x.name} ما رد.`:'انتهت المكالمة.');return}
  if(r.st==='on'&&x.st!=='on'){x.st='on';unring();navigator.vibrate?.(80);go()}
  if(r.st==='on'&&r.sigh!==x.known){x.known=r.sigh;if(r.sig)x.L.heard(r.sig)}
  x.here=r.here;if(!x.L.ready()&&r.pos)place(r.pos);draw()}catch(e){}finally{x.busy=false}}

// ---- مكاني وصفحتي
const here=()=>c.share||document.hidden?where():{off:1};
function spot(){const x=c;if(!x||x.st!=='on'||!x.L.ready())return;const p=here(),s=JSON.stringify(p);if(s!==x.sent&&x.L.say({t:'pos',p}))x.sent=s}
let src=null,mo=null,st=0,ys=0,prev='';
const later=()=>{if(!st)st=setTimeout(shoot,450)};
async function shoot(){st=0;const x=c;if(!x?.watched||document.hidden)return;const o=x.share?snap():{off:'موقف الشير'},s=JSON.stringify(o);
 if(s!==prev){try{if(await x.L.bin({},await zip(o)))prev=s;else return later()}catch(e){console.error(e);return}}y()}
const y=()=>{if(c?.watched)c.L.say({t:'y',y:anchor()})};
const onscroll=()=>{if(!ys)ys=setTimeout(()=>{ys=0;y()},120)};
function watch(){prev='';c.watched=true;draw();src?.end();src=source(m=>{if(c?.watched)c.L.say({t:'med',m:c.share&&!document.hidden&&!secret()?m:null})});if(!mo){mo=new MutationObserver(l=>{if(l.some(r=>!mine(r.target.nodeType===1?r.target:r.target.parentElement)))later()});mo.observe(document.documentElement,{subtree:true,childList:true,attributes:true,characterData:true});
  addEventListener('scroll',onscroll,{passive:true,capture:true});addEventListener('input',later);addEventListener('resize',later)}later()}
function unwatch(){if(c)c.watched=false;src?.end();src=null;mo?.disconnect();mo=null;clearTimeout(st);st=0;removeEventListener('scroll',onscroll,{capture:true});removeEventListener('input',later);removeEventListener('resize',later)}
document.addEventListener('visibilitychange',()=>{if(!c)return;spot();src?.tell();if(document.hidden){setFollow(false)}else{poll();if(c.watched)later()}});

// ---- صفحته عندي
function got(m){
 if(m.t==='pos'&&m.p&&typeof m.p==='object')place(m.p);
 else if(m.t==='watch')m.on?watch():(unwatch(),draw());
 else if(m.t==='fol'){if(c.follow)setFollow(false);sfx('note');toast(`${c.name} يمشي معك.`)}
 else if(m.t==='y')c.scr?.scroll(m.y);
 else if(m.t==='med')c.scr?.vid.put(c.his?.away||c.his?.off?null:m.m);
 else if(m.b&&c.scr){const x=c;unzip(m.b).then(o=>c===x&&x.scr?.put(o)).catch(e=>console.error(e))}}
function place(p){c.his=p;c.scr?.away(p.away?`${c.name} طلع من الموقع، ووقف الشير.`:p.off?`${c.name} موقف الشير.`:null);draw();if(c.follow)walk()}
const okHash=h=>typeof h==='string'&&/^(#[a-z0-9-]{0,79})?$/i.test(h),norm=h=>h==='#home'||h==='#'?'':h;
let auto=0,wt;
function walk(){const p=c?.his;if(!c?.follow||!p||p.away||p.off||p.h===''&&p.f==null||!okHash(p.h))return;clearTimeout(wt);
 if(norm(p.h)!==norm(location.hash)){auto=Date.now();location.hash=p.h||'#home';wt=setTimeout(walk,500);later2();return}
 goTo(p)}
// المحتوى ينزل بعد الصفحة بشوي، فنعيد الوصول للمكان
const later2=()=>[1000,2000].forEach(t=>setTimeout(()=>c?.follow&&walk(),t));
function setFollow(v){if(!c||c.follow===v)return;if(v&&(!c.his||c.his.away||c.his.off||!okHash(c.his.h)||c.his.f==null))return toast(c.his?.away?`${c.name} طلع من الموقع.`:c.his?.off?`${c.name} موقف الشير.`:`${c.name} في صفحة ما تنفتح لك.`);
 c.follow=v;if(v){close();c.L.say({t:'fol'});walk();later2()}draw()}
const hand=e=>{if(c?.follow&&!mine(e.target)){setFollow(false);toast('وقفت المشي معه. اضغط «روح معه» ترجع.')}};
for(const t of['wheel','touchmove'])addEventListener(t,hand,{passive:true});
addEventListener('hashchange',()=>{if(c?.follow&&Date.now()-auto>400)setFollow(false);spot()});
function close(){if(!c?.scr)return;c.scr.end();c.scr=null;c.L.say({t:'watch',on:false});draw()}
function open(){if(c.scr)return close();if(!c.L.ready())return toast('ننتظر الاتصال بينكم أول.');setFollow(false);c.scr=screen(c.name,close);c.scr.go.onclick=()=>setFollow(true);document.body.append(c.scr.box);if(c.his)place(c.his);c.L.say({t:'watch',on:true});draw()}

// ---- الشريط
let B={};
function build(){
 const b=(k,ic,f)=>{const n=el('button',{html:ICON[ic]+'<span></span>',onclick:f});B[k]=n;return n};B={};
 B.name=el('b',{});B.txt=el('span',{'aria-live':'polite'});B.dot=el('i',{class:'dot'});
 B.head=el('button',{class:'th','aria-expanded':'true',onclick:()=>{const f=bar.classList.toggle('fold');B.head.setAttribute('aria-expanded',String(!f));size()}},B.dot,el('span',{class:'tt'},B.name,B.txt),el('span',{class:'ar',html:ICON.go}));
 bar=el('section',{class:'tog','aria-label':'المكالمة'},B.head,B.row=el('div',{class:'tb'},
  b('mic','mic',async()=>{B.mic.disabled=true;const x=c;if(x.L.hasMic()){await x.L.mic(false).catch(()=>{});x.mic='off';sfx('mute')}else try{await x.L.mic(true);x.mic='on';sfx('unmute')}catch(e){x.mic='no';toast('المتصفح ما سمح بالمايك. اسمح له من إعدادات الموقع.')}if(c===x)draw()}),
  b('see','eye',open),b('fol','walk',()=>setFollow(!c.follow)),b('share','share',()=>{B.set.hidden=!B.set.hidden;draw()}),b('end','hang',()=>end())),
  B.set=el('div',{class:'tset',hidden:true},B.him=el('button',{role:'switch',onclick:()=>{c.deaf=!c.deaf;c.L.quiet(c.deaf);sfx(c.deaf?'mute':'unmute');draw()}},el('span',{},'صوت خويك',el('small',{},'طفّه وما تسمع مايكه')),el('i',{})),
   B.mute=el('button',{role:'switch',onclick:()=>{const v=!muted();store.set('fz-share-mute',v?1:0);c.scr?.vid.set(v);sfx(v?'mute':'unmute');draw()}},el('span',{},'صوت الشير',el('small',{},'صوت المقاطع اللي يشوفها خويك')),el('i',{})),
   B.mine=el('button',{role:'switch',onclick:()=>{c.share=!c.share;prev='';spot();src?.tell();if(c.watched)later();draw()}},el('span',{},'خويك يشوف صفحتي',el('small',{},'طفّه وتبقى المكالمة شغالة')),el('i',{}))),
  B.again=el('button',{class:'main ag',hidden:true,onclick:()=>c.L.retry()},'جرب الاتصال مرة ثانية'));
 document.body.append(bar);root.classList.add('intog');new ResizeObserver(size).observe(bar)}
const size=()=>bar&&root.style.setProperty('--tog',bar.offsetHeight+'px');
const label=(n,t,on)=>{n.querySelector('span').textContent=t;if(on!=null)n.setAttribute('aria-pressed',String(on))};
function draw(){
 if(!c||!bar)return;const x=c,p=x.his,live=x.net==='live',gone=p?.away||!x.here;
 B.name.textContent=x.st==='ask'?`نتصل على ${x.name}`:x.name;B.dot.className='dot '+(x.st==='ask'?'w':gone?'o':live?'g':'w');
 B.txt.textContent=x.st==='ask'?'يطلع له الاتصال لو هو داخل الموقع.':x.net==='fail'?'ما اتصل الصوت بين الشبكتين. جربوا الواي فاي.':gone?'طلع من الموقع، ووقف الشير':!live?'نوصل الصوت بينكم':!x.share?'شيرك طافي، ما يشوف صفحتك':x.follow?`تمشي معه: ${p?.p||''}`:p?.off?'موقف الشير':p?.p||'معك';
 B.again.hidden=x.net!=='fail'||x.st==='ask';B.mic.disabled=false;const on=x.st==='on';for(const k of['see','fol','share'])B[k].hidden=!on;
 label(B.mic,x.L.hasMic()?'المايك':'المايك طافي',x.L.hasMic());B.mic.classList.toggle('bad',!x.L.hasMic());label(B.see,x.scr?'اقفل صفحته':'شوف صفحته',!!x.scr);label(B.fol,x.follow?'وقف':'روح معه',x.follow);
 if(!on)B.set.hidden=true;label(B.share,'الإعدادات',!B.set.hidden);B.him.setAttribute('aria-checked',String(!x.deaf));B.mute.setAttribute('aria-checked',String(!muted()));B.mine.setAttribute('aria-checked',String(x.share));label(B.end,x.st==='ask'?'الغِ':'إنهاء');size()}

// الاتصال اللي يوصلك
export function show(){
 ring?.remove();ring=null;const s=pulse.S.study;if(!s||c||no.has(s.id)||pulse.S.busy){if(rung&&!c)unring();rung='';return}const on=s.kind==='on';if(on){if(rung)unring();rung=''}else if(rung!==s.id){rung=s.id;bell('incoming')}
 ring=el('div',{class:'call',role:'alert'},el('div',{},el('b',{},on?`مكالمتك مع ${s.name} شغالة`:`${s.name} يبغى يذاكر معك`),el('span',{},on?'ارجع وكملوا.':'مكالمة صوت، ويشوف صفحتك في فزعة بس.')),
  el('div',{class:'row'},el('button',{class:'main',onclick:e=>{e.currentTarget.disabled=true;unring();answer(s).finally(show)}},on?'ارجع للمكالمة':'رد'),el('button',{onclick:()=>{no.add(s.id);(on?api.studyQuit(s.id):api.studyReply(s.id,false)).catch(()=>{});show()}},on?'أنهِ المكالمة':'مو الحين')));
 document.body.append(ring)}
pulse.watch(()=>{if(c&&!api.me())end(true);show()});

export function page(root){
 const people=el('div',{class:'ppl','aria-live':'polite'});let tm,ft=0;
 const q=el('input',{type:'search',placeholder:'اكتب اسم خويك','aria-label':'اسم خويك',autocomplete:'off',oninput:()=>{clearTimeout(tm);tm=setTimeout(find,350)}});
 root.append(el('div',{class:'in slim page stack bd duel'},el('h1',{},'ذاكر مع خويك'),el('p',{},'اتصل عليه بالنت، وكل واحد يتنقل في الموقع عادي. تشوف صفحته وهو يذاكر، أو تروح معه لنفس المكان.'),el('p',{class:'muted'},'الشير لفزعة بس، والشات وحسابك ما ينشافون. أول ما تطلع من الموقع يوقف.'),el('section',{class:'stepb'},q,people)));
 async function find(){const my=++ft;try{const a=await api.duelPeople(q.value);if(my!==ft)return;
   people.replaceChildren(...(a.length?a.map(x=>el('button',{class:'who',onclick:async e=>{const b=e.currentTarget;b.disabled=true;await call(x.id,x.name);b.disabled=false}},el('i',{class:x.on?'on':''}),el('b',{},x.name),el('span',{class:'muted small'},x.on?'في الموقع الحين':''),el('span',{class:'go'},'اتصل'))):[el('p',{class:'muted'},q.value.trim()?'ما لقينا أحد بهذا الاسم.':'ما فيه أحد في الموقع الحين. اكتب اسم خويك فوق.')]))}
  catch(e){if(my===ft)people.replaceChildren(el('p',{class:'err'},'ما وصلنا للسيرفر. تأكد من النت.'))}}
 find();const iv=setInterval(()=>!document.hidden&&!q.value&&find(),15e3);return()=>{clearInterval(iv);clearTimeout(tm)}}
