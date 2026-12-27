// الاختبارات: تلميح، ماني عارف، ليش، حفظ محلول، أرقام للتنقل، والغلط يرجع آخر الاختبار
import{el,store,mix,count,say,ltr}from'./util.js';
const K='fz-quiz';
export const P=Object.assign({best:{},miss:[],run:null,learn:null,know:{}},store.get(K,{}));
export const save=()=>store.set(K,P);
const files=new Map();export const Q=new Map();
export async function load(item){
 if(files.has(item.id))return files.get(item.id);
 const src=item.src||item.data?.src,d=src?await fetch(src).then(r=>{if(!r.ok)throw 0;return r.json()}):item.data.quiz;
 d.parts.forEach((p,i)=>p.q.forEach((q,j)=>{q.id=`${item.id}|${i}|${j}`;q.html=d.html;q.mk=d.mk;q.from=p.t;if(q.v!=null)q.word=`${item.id}|${p.id}|${q.v}`;Q.set(q.id,q)}));
 files.set(item.id,d);return d}
const put=(n,t,q)=>{q.html?n.innerHTML=t:q.mk?n.replaceChildren(...say(t)):n.textContent=t;if(q.mk&&ltr(t))n.dir='ltr';return n};
const right=q=>q.k==='T'?'صح':q.k==='F'?'خطأ':q.o[0];
export const N=n=>count(n,'سؤال','سؤالين','أسئلة','سؤال');
export const go=(s,v)=>{const h='#'+s+'-'+v;if(location.hash===h)dispatchEvent(new HashChangeEvent('hashchange'));else location.hash=h};
// يبدأ اختبار أو حفظ من أي مكان في الموقع، و back القسم اللي يرجع له
export function start(s,name,ids,{key,back='quiz'}={}){P.run={s,name,ids:mix(ids),ok:[],bad:[],key,back};P.run.queue=[...P.run.ids];save();go(s,'run')}
export function study(s,name,ids,{key,back='quiz'}={}){P.learn={s,name,ids,i:0,hide:false,key,back};save();go(s,'learn')}
const BACK={quiz:'رجوع للاختبارات',drill:'رجوع للتدريبات',video:'رجوع للشرح'};
const known=(q,yes)=>{if(q.word)P.know[q.word]=yes?(P.know[q.word]||0)+1:0};
const note=(id,yes)=>{const q=Q.get(id);known(q,yes);if(!yes&&!P.miss.includes(id))P.miss.push(id)};

// بطاقة قسم فيها أفضل نتيجة وزر الحفظ وزر الاختبار
export function part({s,name,title,sub,ids,key,back}){const b=P.best[key];return el('div',{class:'part'},el('h3',{dir:ltr(title)?'ltr':null},title),sub?el('p',{class:'small'},sub):null,
 el('p',{class:'muted small'},b==null?N(ids.length):`أفضل نتيجة ${b} من ${ids.length}`),el('div',{class:'bar'},el('i',{style:`width:${(b||0)/ids.length*100}%`})),
 el('div',{class:'row'},el('button',{onclick:()=>study(s,name,ids,{key,back})},'احفظ'),el('button',{class:'main',onclick:()=>start(s,name,ids,{key,back})},'اختبرني')))}

export async function list(root,items,s,tools,pool=items){
 let all=[];const cards=[];
 for(const it of pool)if(!items.includes(it))await load(it).catch(()=>{});
 for(const it of items){
  let d;try{d=await load(it)}catch(e){cards.push(el('section',{class:'item'},el('h2',{},it.title),el('p',{class:'err'},'ما قدرنا نفتح هذا الاختبار. حدّث الصفحة وجرب مرة ثانية.'),tools(it)));continue}
  const ids=d.parts.map(p=>p.q.map(q=>q.id)),one=d.parts.length===1;if(it.visible)all.push(...ids.flat());
  cards.push(el('section',{class:'item'+(it.visible?'':' draft')},el('div',{},el('h2',{},it.title),el('p',{class:'muted'},it.data.note||'',ids.length>1?[it.data.note?'، ':'',N(ids.flat().length)]:'')),
   el('div',{class:'parts'+(one?' one':'')},d.parts.map((p,i)=>part({s,name:one?it.title:it.title+': '+p.t,title:p.t,ids:ids[i],key:it.id+'|'+i,back:'quiz'}))),tools(it)))}
 const miss=P.miss.filter(i=>Q.has(i)&&pool.some(x=>i.startsWith(x.id+'|')));
 if(!all.length)all=[...Q.keys()].filter(i=>items.some(x=>i.startsWith(x.id+'|')));
 const go40=(name,x)=>()=>start(s,name,mix(x).slice(0,40));
 root.append(el('div',{class:'row'},P.run?.s===s&&P.run.queue.length?el('button',{class:'main',onclick:()=>go(s,'run')},'كمّل اختبارك'):null,
  el('button',{onclick:go40('اختبار شامل',all)},'اختبار شامل، '+N(Math.min(40,all.length))),
  el('button',{disabled:!miss.length,onclick:go40('مراجعة أخطائي',miss)},miss.length?'أخطائي، '+N(miss.length):'ما عندك أخطاء للحين')),...cards)}

const strip=(n,at,cls,pick)=>el('div',{class:'nums',role:'group','aria-label':'أرقام الأسئلة'},Array.from({length:n},(_,i)=>el('button',{class:cls(i),'aria-current':i===at?'true':null,onclick:()=>pick(i)},i+1)));
export const head=(s,name,right,back)=>el('div',{class:'qh'},el('button',{onclick:()=>go(s,back||'quiz')},'خروج'),el('b',{},...say(name)),el('span',{class:'muted'},right));
const figure=q=>q.img?el('img',{class:'qi',src:q.img,alt:'صورة السؤال'}):null;
// خيارات الحروف والأرقام (s) تطلع بترتيبها مو مخلوطة
const order=q=>q.s?[...q.o].sort((a,b)=>a.localeCompare(b,'en',{numeric:true})):mix(q.o);
const lead=q=>q.i||q.b?el('p',{class:'lead'},q.i?el('span',{},...say(q.i)):null,q.b?el('span',{class:'tagb'},'محدد في الكتاب'):null):null;
const title=(q,tag='h1')=>put(el(tag,{class:'q',style:'font-family:inherit',tabIndex:-1}),(q.o||q.i?'':'صح أو خطأ: ')+q.q,q);
const reason=q=>[q.w&&el('p',{},el('b',{},'ليش؟ '),put(el('span'),q.w,q)),q.e&&el('p',{},el('b',{},'احفظ: '),put(el('span'),q.e,q))].filter(Boolean);
const choices=(q,order)=>el('div',{class:'opts'},order.map(t=>{const b=put(el('button',{}),t,q);b._t=t;return b}));
const paint=(opts,q,t)=>[...opts.children].forEach(b=>{b.disabled=true;b.className=b._t===right(q)?'r':b._t===t?'w':'d'});

// أسئلة سريعة تحت الشرح، بدون ما تطلع من الصفحة
export function mini(ids,key){
 const box=el('div',{class:'mini quiz'});let k=0,ok=0;
 function ask(){const id=ids[k],q=Q.get(id),opts=choices(q,q.o?order(q):['صح','خطأ']),tip=el('p',{class:'tip',hidden:true}),why=el('div',{class:'why',hidden:true,'aria-live':'polite'});put(tip,q.h||'',q);
  const hint=el('button',{class:'hint',onclick:()=>{tip.hidden=false;hint.disabled=true}},'تلميح'),dunno=el('button',{class:'dunno',onclick:()=>done(null)},'ماني عارف'),pair=el('div',{class:'pair'},hint,dunno),
   next=el('button',{class:'main',hidden:true,onclick:()=>{k++;k<ids.length?ask():end();box.scrollIntoView({block:'nearest'})}},k===ids.length-1?'شوف نتيجتك':'السؤال التالي');
  function done(t){const yes=t===right(q);if(yes)ok++;note(id,yes);save();paint(opts,q,t);why.className='why'+(yes?' y':'');why.replaceChildren(el('b',{},yes?'صح عليك':t===null?'ولا يهمك، هذا جوابه.':'غلط، شوف ليش.'),...reason(q));why.hidden=false;pair.hidden=true;next.hidden=false}
  for(const b of opts.children)b.onclick=()=>done(b._t);
  box.replaceChildren(...[el('p',{class:'muted small'},`سؤال ${k+1} من ${ids.length}`),lead(q),title(q,'p'),opts,pair,tip,why,next].filter(Boolean))}
 function end(){P.best[key]=Math.max(P.best[key]||0,ok);save();box.replaceChildren(el('p',{class:'q'},`${ok} من ${ids.length}`),el('p',{},ok===ids.length?'كاملة، القاعدة صارت عندك.':'اللي غلطت فيها انحفظت في «أخطائي» داخل الاختبارات.'),el('button',{onclick:()=>{k=ok=0;ask()}},'أعدها'))}
 ask();return box}

export async function run(root,items,s){
 for(const it of items)await load(it).catch(()=>{});
 const r=P.run;if(!r||r.s!==s||r.ids.some(i=>!Q.has(i))){P.run=null;save();return go(s,'quiz')}
 const box=el('div',{class:'in slim quiz'});root.append(box);const bad=i=>r.bad.includes(i);
 function ask(id){
  if(!id){if(!r.queue.length)return finish();id=r.queue[0]}
  const k=r.queue.indexOf(id);
  if(k>=0){const x=[...r.queue.slice(k+1),...r.queue.slice(0,k)];r.queue=[id,...x.filter(i=>!bad(i)),...x.filter(bad)]}
  save();const q=Q.get(id),pos=r.ids.indexOf(id),done=k<0,again=!done&&bad(id);
  const opts=choices(q,q.o?order(q):['صح','خطأ']),tip=el('p',{class:'tip',hidden:true}),why=el('div',{class:'why',hidden:true,'aria-live':'polite'});put(tip,q.h||'',q);
  for(const b of opts.children)b.onclick=()=>answer(b._t);
  const hint=el('button',{class:'hint',onclick:()=>{tip.hidden=false;hint.disabled=true}},'تلميح'),pair=el('div',{class:'pair'},hint,el('button',{class:'dunno',onclick:()=>answer(null)},'ماني عارف'));
  const next=el('button',{class:'main',disabled:r.queue.length<2,onclick:()=>step()},'السؤال التالي'),prev=el('button',{disabled:!pos,onclick:()=>ask(r.ids[pos-1])},'السابق');
  let fresh=!done;
  // «التالي» قبل ما يجاوب: السؤال ينتظر دوره ولا يضيع
  function step(){if(fresh&&r.queue[0]===id&&r.queue.length>1){r.queue.push(r.queue.shift());const a=r.queue.filter(i=>!bad(i)),z=r.queue.filter(bad);r.queue=[...a,...z]}ask()}
  function answer(t){fresh=false;const yes=t===right(q);
   if(yes){r.queue=r.queue.filter(i=>i!==id);if(!bad(id)){r.ok.push(id);known(q,true)}P.miss=P.miss.filter(i=>i!==id||bad(id))}
   else{if(!bad(id))r.bad.push(id);note(id,false);r.queue=[...r.queue.filter(i=>i!==id),id]}
   save();show(t,yes?'صح عليك':t===null?'ولا يهمك، هذا جوابه. بيرجع لك آخر الاختبار.':'غلط، وبيرجع لك آخر الاختبار.',yes);nums.replaceWith(nums=numbers());meter.firstChild.style.width=(r.ids.length-r.queue.length)/r.ids.length*100+'%'}
  const show=(t,head,yes)=>{paint(opts,q,t);why.className='why'+(yes?' y':'');why.replaceChildren(el('b',{},head),...reason(q));
   why.hidden=false;pair.hidden=true;next.disabled=false;next.textContent=r.queue.length?'السؤال التالي':'شوف نتيجتك'};
  const numbers=()=>strip(r.ids.length,pos,i=>{const x=r.ids[i];return r.queue.includes(x)?bad(x)?'b':'':'g'},i=>ask(r.ids[i]));let nums=numbers();
  const meter=el('div',{class:'bar'},el('i',{style:`width:${(r.ids.length-r.queue.length)/r.ids.length*100}%`}));
  box.replaceChildren(...[head(s,r.name,`${pos+1} من ${r.ids.length}`,r.back),meter,again&&el('p',{class:'again'},'من اللي غلطت فيها، باقي '+r.queue.filter(bad).length),figure(q),lead(q),title(q),opts,pair,tip,why,el('div',{class:'nav'},prev,next),nums].filter(Boolean));
  if(done)show(null,'جاوبت هذا السؤال.',true);scrollTo(0,0)}
 function finish(){
  const n=r.ok.length,t=r.ids.length,bads=[...r.bad],back=r.back||'quiz';if(r.key)P.best[r.key]=Math.max(P.best[r.key]||0,n);P.run=null;save();
  const f=n/t,line=f===1?'كاملة! هذا القسم في جيبك.':f>=.85?'ممتاز، باقي لمسة بسيطة.':f>=.6?'شغل طيب. راجع اللي تحت وأعدها.':'عادي، الغلط هنا أحسن من الغلط في الورقة. احفظها محلولة وارجع.';
  box.replaceChildren(...[el('p',{class:'muted'},...say(r.name)),el('h1',{class:'score'},`${n} من ${t}`),el('p',{},line),
   el('div',{class:'row'},bads.length?el('button',{class:'main',onclick:()=>start(s,'أعد اللي غلطت فيها',bads,{back})},'أعد الغلط، '+N(bads.length)):null,el('button',{class:bads.length?'':'main',onclick:()=>go(s,back)},BACK[back]||BACK.quiz)),
   bads.length?el('ul',{class:'miss'},bads.map(i=>{const q=Q.get(i);return el('li',{},put(el('p',{}),q.q,q),el('p',{},el('mark',{},'الجواب: ',put(el('bdi'),right(q),q))),q.w?put(el('p',{class:'muted'}),q.w,q):null)})):null].filter(Boolean));scrollTo(0,0)}
 ask()}

export async function learn(root,items,s){
 for(const it of items)await load(it).catch(()=>{});
 const L=P.learn;if(!L||L.s!==s||!L.ids?.length||L.ids.some(i=>!Q.has(i)))return go(s,'quiz');
 const box=el('div',{class:'in slim quiz'});root.append(box);
 (function draw(){
  const q=Q.get(L.ids[L.i]);save();let open=!L.hide;
  const opts=choices(q,q.s?order(q):q.o?q.o.map((t,i)=>[t,(i*7+L.i*3+q.q.length)%q.o.length+i/9]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]):['صح','خطأ']);
  const why=el('div',{class:'why y'},...reason(q));
  const color=()=>{[...opts.children].forEach(b=>{b.disabled=open;b.className=open?b._t===right(q)?'r':'d':'';b.onclick=()=>{open=true;color()}});why.hidden=!open||!why.children.length};color();
  const move=n=>()=>{L.i=n;draw();scrollTo(0,0)},last=L.i===L.ids.length-1;
  box.replaceChildren(...[head(s,'احفظ: '+L.name,`${L.i+1} من ${L.ids.length}`,L.back),
   el('button',{onclick:()=>{L.hide=!L.hide;draw()}},L.hide?'أظهر الأجوبة':'غطِّ الأجوبة وسمّع لنفسك'),
   L.hide&&!open?el('p',{class:'muted small'},'قل الجواب في نفسك، وبعدها اضغط أي خيار يطلع لك الصح.'):null,figure(q),lead(q),title(q),opts,why,
   el('div',{class:'nav'},el('button',{disabled:!L.i,onclick:move(L.i-1)},'السابق'),
    last?el('button',{class:'main',onclick:()=>start(s,L.name,L.ids,{key:L.key,back:L.back})},'حفظتها، اختبرني'):el('button',{class:'main',onclick:move(L.i+1)},'السؤال التالي')),
   strip(L.ids.length,L.i,()=>'',i=>move(i)())].filter(Boolean))})()}
