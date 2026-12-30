// محتوى المواد الجاهز: صفحات التحديد، شرح القواعد، والتدريبات
import{el,store,mix,say,bidi,count}from'./util.js';
import{load,start,mini,P,N}from'./quiz.js';
import{watch as onxp,watched,clip as earned,WATCH,VIDS}from'./xp.js';
const mem=new Map();export const json=async u=>{if(!mem.has(u))mem.set(u,await fetch(u,{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()}));return mem.get(u)};
const S=Object.assign({unit:1},store.get('fz-study',{})),keep=()=>store.set('fz-study',S);
export const fail=()=>el('p',{class:'err'},'ما قدرنا نفتح هذا القسم. حدّث الصفحة وجرب مرة ثانية.');

// صورة تكبر، ومعها السابق والتالي
export function zoom(list,i=0){
 const img=el('img',{}),no=el('b',{}),prev=el('button',{onclick:()=>show(i-1)},'السابق'),next=el('button',{onclick:()=>show(i+1)},'التالي');
 const d=el('dialog',{class:'zoom',onclick:e=>{if(e.target===d)d.close()},onclose:()=>d.remove(),onkeydown:e=>{if(e.key==='ArrowLeft'&&i<list.length-1)show(i+1);if(e.key==='ArrowRight'&&i)show(i-1)}},el('div',{class:'zb'},el('button',{onclick:()=>d.close()},'إغلاق'),no,list.length>1?[prev,next]:null),el('div',{class:'zi'},img));
 function show(n){i=n;img.src=list[i].src;img.alt=list[i].alt;no.textContent=list[i].cap||list[i].alt;prev.disabled=!i;next.disabled=i===list.length-1;const b=d.querySelector('.zi');b.scrollTop=0;b.scrollLeft=0}
 show(i);document.body.append(d);d.showModal()}

// مقطع يوتيوب. إذا المكان ما يسمح بتشغيله داخله يطلع زر يفتحه في يوتيوب
let blocked=false;const frames=new Set();
document.addEventListener('securitypolicyviolation',e=>{if(/^(frame|child)-src/.test(e.effectiveDirective||e.violatedDirective)&&/youtube/.test(e.blockedURI)){blocked=true;frames.forEach(f=>f())}});
// at: الثانية اللي يبدأ منها، و now: يشتغل على طول بدون صورة
export function player(id,title,by,extra,at=0,now=false){
 const url='https://youtu.be/'+id+(at?'?t='+at:''),fr=el('div',{class:'fr'}),out=()=>{fr.replaceChildren(el('a',{class:'btn main out',href:url,target:'_blank',rel:'noopener'},'افتح المقطع في يوتيوب'))};
 const name=typeof title==='string'?(title?[title]:null):title;
 const run=()=>{if(blocked)return out();frames.add(out);fr.replaceChildren(el('iframe',{src:`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(location.origin)}${at?'&start='+at:''}`,title:'مقطع الشرح',allow:'autoplay; encrypted-media; picture-in-picture; fullscreen',allowfullscreen:true,referrerpolicy:'strict-origin-when-cross-origin'}))};
 if(now)run();else fr.append(el('img',{src:`https://i.ytimg.com/vi/${id}/hqdefault.jpg`,alt:'',loading:'lazy',onerror:e=>e.target.remove()}),el('button',{class:'play','aria-label':'شغّل المقطع',onclick:run}));
 return el('article',{class:'vid'},fr,name?el('h3',{},...name):null,el('p',{class:'muted small'},by?by+'، ':'',el('a',{href:url,target:'_blank',rel:'noopener'},'افتحه في يوتيوب')),extra)}

// مقطع من ملفات الموقع. نسجل الأجزاء اللي انشافت فعلًا (كل 5 ثواني)، والتقديم ما ينحسب
export function clip(id,tk,title,by){
 const url='https://www.tiktok.com/@massder1/video/'+tk,K='fz-vid',all=()=>store.get(K,{}),fr=el('div',{class:'fr'}),msg=el('p',{class:'vp small'});
 const v=el('video',{src:`data/vid/${id}.mp4`,poster:`data/vid/${id}.webp`,controls:true,playsinline:'',preload:'none','aria-label':title},el('track',{kind:'captions',src:`data/vid/${id}.vtt`,srclang:'ar',label:'العربية'}));
 let got=new Set(all()[id]||[]),last=-1;
 const say=()=>{const s=watched(id);msg.replaceChildren(s?'خلصت المقطع. ':'',s==='in'?el('b',{},`انحسبت لك ${WATCH} نقطة`):s?'نقاطك بتنحسب أول ما يوصل النت.':`شوف المقطع كامل وتاخذ ${WATCH} نقطة.`)};
 const see=()=>{const n=Math.floor(v.currentTime/5);if(v.seeking||n===last||!v.duration)return;last=n;if(got.has(n))return;got.add(n);store.set(K,{...all(),[id]:[...got]});if(got.size>=Math.floor(v.duration/5)*.9)earned(id)};
 v.addEventListener('timeupdate',see);v.addEventListener('error',()=>fr.replaceChildren(el('iframe',{src:`https://www.tiktok.com/player/v1/${tk}?rel=0&description=0`,title,allow:'autoplay; encrypted-media; picture-in-picture; fullscreen',allowfullscreen:true})));
 fr.append(v);if(VIDS){const off=onxp(()=>{if(!msg.isConnected&&msg.dataset.on)return off();if(msg.isConnected)msg.dataset.on=1;say()})}
 return el('article',{class:'vid clip'},fr,el('h3',{},title),el('p',{class:'muted small'},by+'، ',el('a',{href:url,target:'_blank',rel:'noopener'},'المقطع في تيك توك')),VIDS?msg:null)}

const chips=(n,names,draw)=>el('div',{class:'units',role:'group','aria-label':'الوحدات'},Array.from({length:n},(_,i)=>el('button',{'aria-pressed':String(S.unit===i+1),onclick:()=>{S.unit=i+1;keep();draw()}},'الوحدة '+(i+1))));
const uname=(u,t)=>el('p',{class:'uname'},`الوحدة ${u}: `,el('bdi',{class:'en'},t));

// التحديد: صفحات الكتاب محددة ومحلولة، وتحت الصفحة ملاحظاتها أو ترجمة كلماتها
const under=n=>el('div',{class:'bn'},el('h4',{},n.t),n.s?el('p',{class:'muted small'},n.s):null,el('ul',{class:n.w?'w':null},n.e.map(([a,b])=>el('li',{},el('span',{dir:'ltr'},a),b?el('span',{class:'a'},b):null))));
export function spec(it,t){
 const box=el('section',{class:'stack'+(it.visible?'':' draft')});
 json(it.data.src).then(d=>{(function draw(){
  const list=d.pages.filter(p=>p.u===S.unit),z=list.map(p=>({src:p.img,alt:`صفحة ${p.p} محددة ومحلولة`,cap:'صفحة '+p.p}));
  box.replaceChildren(el('div',{class:'bar2'},el('div',{},el('h2',{},it.title),el('p',{class:'muted'},`${count(d.pages.filter(p=>!p.h).length,'صفحة','صفحتين','صفحات','صفحة')} من الكتاب. اضغط على الصفحة تكبر.`)),el('a',{class:'btn',href:d.pdf,target:'_blank',rel:'noopener'},'كل الصفحات PDF')),
   chips(d.names.length,d.names,draw),uname(S.unit,d.names[S.unit-1]),
   el('div',{class:'sheets'},list.map((p,i)=>el('figure',{},el('button',{'aria-label':'كبّر صفحة '+p.p,onclick:()=>zoom(z,i)},el('img',{src:p.img,alt:z[i].alt,width:1364,height:p.h||1754,loading:i?'lazy':'eager'})),el('figcaption',{},el('b',{},'صفحة '+p.p),el('p',{},...bidi(p.t)),p.n?.map(under))))),...[t(it)].filter(Boolean))})()}).catch(()=>box.append(fail()));
 return box}

// الشرح: مقاطع الوحدة، ثم كل قاعدة وأسئلتها تحتها
const code=t=>t.split(' | ').map(x=>el('span',{class:'fx',dir:'ltr'},x));
const table=(rows,label)=>el('dl',{class:'fxs'},rows.map(([a,b])=>[el('dt',{},...say(a)),el('dd',{},label?el('span',{},...say(b)):code(b))]));
export function lessons(it,t){
 const box=el('section',{class:'stack'+(it.visible?'':' draft')});
 Promise.all([json(it.data.src),load(it.data.sets[0])]).then(([d,g])=>{(function draw(){
  const u=d.units[S.unit-1];
  const rule=(r,i)=>{const p=g.parts[r.n],key=it.data.sets[0].id+'|'+r.n,ids=p.q.map(q=>q.id),marked=p.q.filter(q=>q.b).length;let made=false;const hold=el('div',{});
   const make=()=>{if(made)return;made=true;hold.append(mini(ids,key))};
   const n=el('details',{class:'rule',ontoggle:()=>n.open&&make()},el('summary',{},el('span',{class:'en',dir:'ltr'},r.en),el('span',{class:'ar'},...say(r.ar)),el('span',{class:'muted small'},'صفحة '+r.p)),
    el('div',{class:'rb'},el('p',{class:'exp'},...say(r.say)),el('h4',{},'التركيبة'),table(r.f),r.g?[el('h4',{},'احفظ معانيها'),el('dl',{class:'fxs g'},r.g.map(([a,b])=>[el('dt',{dir:'ltr'},...say(a)),el('dd',{},...say(b))]))]:null,
     el('h4',{},'أمثلة الكتاب'),el('ul',{class:'exs',dir:'ltr'},r.x.map(([e,m])=>el('li',{},el('span',{},...say(e)),m?el('small',{dir:'rtl'},m):null))),
     el('p',{class:'clue'},el('b',{},'كيف تعرفها؟ '),...say(r.k)),el('p',{class:'trap'},el('b',{},'انتبه: '),...say(r.z)),
     el('div',{class:'bar2'},el('h4',{},'أسئلة القاعدة'),el('p',{class:'muted small'},marked?`${N(ids.length)}، منها ${marked} محددة في الكتاب`:N(ids.length))),hold));
   if(!i){n.open=true;make()}return n};
  box.replaceChildren(el('h2',{},it.title),chips(d.units.length,null,draw),uname(u.u,u.t),
   el('div',{class:'vids'},u.v.map(v=>player(v.id,say(v.t),v.p?'صفحة '+v.p:it.data.by))),
   el('div',{class:'stack'},u.r.map(rule)),...[t(it)].filter(Boolean))})()}).catch(e=>{console.error(e);box.append(fail())});
 return box}

// تدريبات الإنجليزي: أقسام بس. تضغط القسم وتجيك كل أنواع الأسئلة مخلوطة (وصّل، خيارات، صح أو خطأ، أكمل)
const CAP=20,pick=(a,n)=>mix(a).slice(0,n);
export function drills(it,t,s){
 const[vs,rs,gs]=it.data.sets,box=el('section',{class:'stack dr'+(it.visible?'':' draft')});
 Promise.all([load(vs),load(rs),load(gs)]).then(([v,r,g])=>{
  // كل كلمة محددة لها سؤال واحد عشوائي، ومعها أسئلة وصّل
  const words=p=>[...p.w,...p.words.map((w,i)=>w.m?pick(p.q.filter(q=>q.v===i),1).map(q=>q.id):[]).flat()],ids=p=>p.q.map(q=>q.id);
  const row=(name,sub,key,n,make)=>{const b=P.best[key];return el('button',{class:'dn',onclick:()=>start(s,name,make(),{key,back:'drill'})},el('b',{dir:'ltr'},name),el('span',{class:'muted'},sub),el('span',{class:'dc'},b==null?N(n):`أفضل نتيجة ${b} من ${n}`))};
  const group=(en,ar,rows)=>el('section',{class:'dg'},el('h3',{},el('bdi',{class:'en'},en),el('span',{},ar)),el('div',{class:'ds'},rows));
  const units=[...new Set(g.parts.map(p=>p.u))].map(u=>[u,g.parts.filter(p=>p.u===u).flatMap(ids)]);
  const all=()=>[...pick(v.parts.flatMap(p=>p.w),3),...pick(v.parts.flatMap(p=>words(p).filter(i=>!p.w.includes(i))),9),...pick(r.parts.flatMap(ids),8),...pick(units.flatMap(u=>u[1]),10)];
  box.replaceChildren(...[el('div',{},el('h2',{},it.title),el('p',{class:'muted'},'اختر القسم وابدأ على طول. الأسئلة تجيك من كل الأنواع.')),
   el('button',{class:'main wide',onclick:()=>start(s,'Mixed practice',all(),{back:'drill'})},'خلطة من كل الأقسام، 30 سؤال'),
   group('Vocabulary','الكلمات',v.parts.map((p,i)=>row(p.t,`الوحدة ${p.u}، صفحة ${p.p}`,vs.id+'|'+i,words(p).length,()=>words(p)))),
   group('After Reading','القطع',r.parts.map((p,i)=>row(p.t,`الوحدة ${p.u}، صفحة ${p.p}`,rs.id+'|'+i,p.q.length,()=>ids(p)))),
   group('Grammar','القواعد',units.map(([u,q])=>row('Unit '+u,'كل قواعد الوحدة '+u,gs.id+'|u'+u,Math.min(CAP,q.length),()=>pick(q,CAP)))),t(it)].filter(Boolean))
 }).catch(e=>{console.error(e);box.append(fail())});
 return box}
