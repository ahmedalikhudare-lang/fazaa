// الاختبارات: تلميح، ماني عارف، ليش، حفظ محلول، أرقام للتنقل، والغلط يرجع آخر الاختبار
import{el,store,mix,count,say,ltr}from'./util.js';
import{api}from'./api.js';
import{gain,forgive}from'./xp.js';
// كلام شاشة الاختبار. مادة الإنجليزي كلها بالإنجليزي، والباقي بالعربي
const AR={tf:['صح','خطأ'],exit:'خروج',of:(a,b)=>`${a} من ${b}`,qof:(a,b)=>`سؤال ${a} من ${b}`,nums:'أرقام الأسئلة',mark:'محدد في الكتاب',why:'ليش؟ ',mem:'احفظ: ',tfq:'صح أو خطأ: ',
 hint:'تلميح',dunno:'ماني عارف',next:'السؤال التالي',prev:'السابق',res:'شوف نتيجتك',yes:'صح عليك',none:'ولا يهمك، هذا جوابه.',no:'غلط، شوف ليش.',none2:'ولا يهمك، هذا جوابه. بيرجع لك آخر الاختبار.',no2:'غلط، وبيرجع لك آخر الاختبار.',done:'جاوبت هذا السؤال.',
 again:n=>'من اللي غلطت فيها، باقي '+n,full:'كاملة، القاعدة صارت عندك.',saved:'اللي غلطت فيها انحفظت في «أخطائي» داخل الاختبارات.',redo:'أعدها',redoBad:n=>'أعد الغلط، '+N(n),badName:'أعد اللي غلطت فيها',ans:'الجواب: ',won:'كسبت ',rank:'شوف المتصدرين',join:'سجّل عشان تنحسب لك',
 line:f=>f===1?'كاملة! هذا القسم في جيبك.':f>=.85?'ممتاز، باقي لمسة بسيطة.':f>=.6?'شغل طيب. راجع اللي تحت وأعدها.':'عادي، الغلط هنا أحسن من الغلط في الورقة. احفظها محلولة وارجع.',
 back:{quiz:'رجوع للاختبارات',drill:'رجوع للتدريبات',video:'رجوع للشرح'},learn:n=>'احفظ: '+n,show:'أظهر الأجوبة',hide:'غطِّ الأجوبة وسمّع لنفسك',tell:'قل الجواب في نفسك، وبعدها اضغط أي خيار يطلع لك الصح.',ready:'حفظتها، اختبرني'};
const EN={tf:['True','False'],exit:'Exit',of:(a,b)=>`${a} of ${b}`,qof:(a,b)=>`Question ${a} of ${b}`,nums:'Question numbers',mark:'From your book',why:'Why? ',mem:'Remember: ',tfq:'True or false: ',
 hint:'Hint',dunno:'I don’t know',next:'Next question',prev:'Back',res:'See your score',yes:'Correct!',none:'No problem. This is the answer.',no:'Not correct. Here is why.',none2:'No problem. This is the answer. You will see it again at the end.',no2:'Not correct. You will see it again at the end.',done:'You answered this question.',
 again:n=>`From your mistakes, ${n} left`,full:'All correct. You know this rule.',saved:'Your mistakes are saved in the tests section.',redo:'Try again',redoBad:n=>`Try my mistakes again (${n})`,badName:'My mistakes',ans:'Answer: ',won:'You earned ',rank:'See the leaderboard',join:'Sign up to keep your points',
 line:f=>f===1?'All correct! You are ready.':f>=.85?'Excellent. You are almost there.':f>=.6?'Good work. Read your mistakes and try again.':'It’s OK. Study the answers first, and then try again.',
 back:{quiz:'Back to tests',drill:'Back to practice',video:'Back to the lesson'},learn:n=>'Study: '+n,show:'Show the answers',hide:'Hide the answers',tell:'Say the answer to yourself, and then press any choice to see it.',ready:'I’m ready. Test me'};
const speak=ids=>ids.length&&ids.every(i=>Q.get(i)?.en)?EN:AR,face=T=>T===EN?{dir:'ltr',lang:'en'}:{},named=(T,n)=>T===EN&&!ltr(n)?'English test':n;
const K='fz-quiz';
export const P=Object.assign({best:{},miss:[],run:null,learn:null,know:{},boss:{},fix:{}},store.get(K,{}));
export const save=()=>store.set(K,P);
// بصمة السؤال من نصه وخياراته
const print=q=>{let a=0xdeadbeef,b=0x41c6ce57;for(const c of q.q+'|'+(q.o?[...q.o].sort().join('|'):q.k)+'|'+(q.img||'')){const x=c.codePointAt(0);a=Math.imul(a^x,2654435761);b=Math.imul(b^x,1597334677)}return((a>>>0)*2097152+(b>>>11)).toString(36)};
const files=new Map();export const Q=new Map();
export async function load(item){
 if(files.has(item.id))return files.get(item.id);
 const src=item.src||item.data?.src,d=src?await fetch(src,{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()}):item.data.quiz;
 d.parts.forEach((p,i)=>{p.q.forEach((q,j)=>{q.id=`${item.id}|${i}|${q.at??j}`;q.html=d.html;q.mk=d.mk;q.en=d.en;q.from=p.t;q.pk=print(q);if(q.v!=null)q.word=`${item.id}|${p.id}|${q.v}`;Q.set(q.id,q)});boards(item,p)});
 if(!P.fix[item.id]){P.fix[item.id]=1;const m=new Set(P.miss);d.parts.forEach(p=>p.q.forEach(q=>m.has(q.id)&&forgive(q.pk)));save()}
 files.set(item.id,d);return d}
// أسئلة وصّل من كلمات القسم المحددة: من 3 إلى 5 كلمات في السؤال، ورقم ثابت لكل سؤال
function boards(item,p){const ws=(p.words||[]).map((w,i)=>({w:w.w,en:w.en,m:w.m,key:`${item.id}|${p.id}|${i}`})).filter(w=>w.m);p.w=[];if(ws.length<3)return;
 const n=Math.ceil(ws.length/5);for(let k=0;k<n;k++){const q={id:`${item.id}|${p.id}|W${k}`,k:'W',en:1,i:'Press a word, and then press its meaning.',q:'Match the words with their meanings',ws:ws.filter((_,i)=>i%n===k)};Q.set(q.id,q);p.w.push(q.id)}}
const put=(n,t,q)=>{q.html?n.innerHTML=t:q.mk?n.replaceChildren(...say(t)):n.textContent=t;if(q.mk&&ltr(t))n.dir='ltr';return n};
const lang=q=>q.en?EN:AR,right=q=>q.k==='W'?q.ws.map(w=>`${w.w}: ${w.en}`).join('. '):q.k==='T'?lang(q).tf[0]:q.k==='F'?lang(q).tf[1]:q.o[0];
// علامة النقاط جنب «صح عليك»، وسطر النقاط في النتيجة
const plus=n=>n?el('span',{class:'xp'},`+${n} XP`):null;
export const won=(n,T=AR)=>n?el('p',{class:'won'},el('span',{},T.won,el('b',{dir:'ltr'},n+' XP')),el('a',{href:api.me()?'#board':'#account-new'},api.me()?T.rank:T.join)):null;
export const N=n=>count(n,'سؤال','سؤالين','أسئلة','سؤال');
export const go=(s,v)=>{const h='#'+s+'-'+v;if(location.hash===h)dispatchEvent(new HashChangeEvent('hashchange'));else location.hash=h};
// البيج بوس طويل، فلو بدأ اختبار ثاني ينحفظ مكانه ويكمله بعدين
const hold=()=>{const r=P.run;if(r?.boss&&r.queue.length)P.boss[r.s]=r};
// يبدأ اختبار أو حفظ من أي مكان في الموقع، و back القسم اللي يرجع له
export function start(s,name,ids,{key,back='quiz',keep,boss}={}){hold();P.run={s,name,ids:keep?[...ids]:mix(ids),ok:[],bad:[],key,back,boss};P.run.queue=[...P.run.ids];save();go(s,'run')}
export function study(s,name,ids,{key,back='quiz',keep}={}){P.learn={s,name,ids,i:0,hide:false,key,back,keep};save();go(s,'learn')}
const known=(q,yes)=>{if(q.word)P.know[q.word]=yes?(P.know[q.word]||0)+1:0};
const note=(id,yes)=>{const q=Q.get(id);known(q,yes);if(!yes&&!P.miss.includes(id))P.miss.push(id)};

// بطاقة قسم فيها أفضل نتيجة وزر الحفظ وزر الاختبار. keep: الأسئلة بترتيبها الأصلي
export function part({s,name,title,sub,ids,key,back,keep,names=['احفظ','اختبرني']}){const b=P.best[key];return el('div',{class:'part'},el('h3',{dir:ltr(title)?'ltr':null},title),sub?el('p',{class:'small'},sub):null,
 el('p',{class:'muted small'},b==null?N(ids.length):`أفضل نتيجة ${b} من ${ids.length}`),el('div',{class:'bar'},el('i',{style:`width:${(b||0)/ids.length*100}%`})),
 el('div',{class:'row'},el('button',{onclick:()=>study(s,name,ids,{key,back,keep})},names[0]),el('button',{class:'main',onclick:()=>start(s,name,ids,{key,back,keep})},names[1])))}

// الشامل ياخذ من كل قسم بالتساوي
export const spread=(gs,n)=>{const g=gs.map(mix),out=[];while(out.length<n&&g.some(x=>x.length))for(const x of g)if(x.length&&out.length<n)out.push(x.pop());return out};
// اختبار فزعة من المحدد بس: الأسئلة اللي أرقامها متغيرة ما تدخل، والأحياء من صفحات التقويم بس (لها i)، والإنجليزي 100 من تمارين الكتاب المحددة، تتغير كل مرة
const PICK={bio:(f,i,q)=>!!q.i,math:f=>!/\/(units|dawri-drill)\./.test(f),phys:(f,i)=>!/nums/.test(f)||!i,eng:(f,i,q)=>/\/(gram|vocab)\./.test(f)&&q.b};
const DRAW={eng:gs=>{const g=gs.filter(x=>x.f.includes('gram')),v=gs.filter(x=>!x.f.includes('gram'));return[...spread(g.map(x=>x.ids),60),...spread(v.map(x=>x.ids),40)]}};
// البيج بوس: أسئلة المادة مرة وحدة. دمه ينقص مع كل سؤال ينحل، ويوقف متى ما بغى ويكمل بعدين
export async function boss(s,name,pool){
 for(const it of pool)if(it.visible!==false)await load(it).catch(()=>{});
 const seen=new Set(),gs=[],can=PICK[s]||(()=>true);for(const it of pool)if(it.visible!==false)(files.get(it.id)?.parts||[]).forEach((p,i)=>{const f=it.src||it.data?.src||'',g={f,ids:[]};gs.push(g);for(const q of p.q)if(can(f,i,q)&&!seen.has(q.pk)){seen.add(q.pk);g.ids.push(q.id)}});
 const all=gs.flatMap(g=>g.ids),fresh=()=>DRAW[s]?DRAW[s](gs):all,ids=fresh(),ok=new Set(all);
 if(!ids.length)return null;
 const key=(PICK[s]?'boss2|':'boss|')+s,en=speak(ids)===EN,box=el('section',{class:'boss'}),title=en?'Fazaa Test':'اختبار فزعة';
 // اختبار محفوظ من قبل التغيير: نشيل منه اللي طلع من البوس
 for(const r of[P.run?.boss&&P.run.s===s?P.run:null,P.boss[s]])if(r){for(const k of['ids','queue','ok','bad'])r[k]=r[k].filter(i=>ok.has(i));r.name=title;if(DRAW[s]&&r.ids.length!==ids.length){r.queue=[];if(P.run===r)P.run=null}}
 const begin=()=>{delete P.boss[s];if(P.run?.boss&&P.run.s===s)P.run=null;start(s,title,fresh(),{key,boss:1})};
 (function draw(sure){
  let r=P.run?.boss&&P.run.s===s?P.run:P.boss[s];if(!r?.queue.length)r=null;
  const n=r?r.ids.length:ids.length,left=r?r.queue.length:n,b=P.best[key];
  box.replaceChildren(...[el('p',{class:'bt'},'الاختبار الشامل النهائي'),el('h2',{},'اختبار فزعة'),el('p',{},`${DRAW[s]?N(ids.length)+' من تمارين الكتاب المحددة، وتتغير كل مرة':'كل أسئلة '+(s==='bio'?'مراجعة الفصل في كتاب الأحياء':name)+' في اختبار واحد'}. تقدر توقف وتكمل بعدين من نفس المكان.`),
   el('div',{class:'hp'},el('div',{},el('span',{},r?'باقي لك':'عدد الأسئلة'),el('b',{dir:r?'ltr':null},r?`${left} / ${n}`:N(n))),el('div',{class:'bar'},el('i',{style:`width:${left/n*100}%`}))),
   b!=null&&el('p',{},b>=n?'جبتها كاملة!':`أفضل نتيجة لك ${b} من ${ids.length}`),
   el('div',{class:'row'},r?el('button',{class:'gold',onclick:()=>{if(P.run!==r){hold();delete P.boss[s];r.queue=r.queue.filter(i=>Q.has(i));for(const k of['ids','ok','bad'])r[k]=r[k].filter(i=>Q.has(i));P.run=r;save()}go(s,'run')}},'كمّل الاختبار'):el('button',{class:'gold',onclick:begin},'ابدأ الاختبار'),
    r&&el('button',{class:'line',onclick:()=>{if(sure)begin();else{draw(true);setTimeout(()=>box.isConnected&&draw(),3500)}}},sure?'متأكد؟ اضغط مرة ثانية':'ابدأ من جديد'))].filter(Boolean))})();
 return box}
// اختبار على مزاجك: صفحة من الملخص أو درس أو وحدة، وصورة الصفحة قبل ما تبدأ
export const PICK_KEY='fz-pick';
function chooser(it,d,s,back){
 const all=d.parts.flatMap(p=>p.q),names=[...new Set(all.map(q=>q.l))],on=f=>all.filter(f).map(q=>q.id),leaf=ls=>[...new Set(ls.flatMap(l=>d.at[l]))].sort((a,b)=>a-b);
 const M={p:['صفحة',d.pages.map(([n,t])=>({t:`${n}. ${t}`,f:`صفحة ${n}: ${t}`,ids:on(q=>q.pg.includes(n)),pg:[n],key:'p'+n}))],l:['درس',names.map(n=>({t:n,f:n,ids:on(q=>q.l===n),pg:leaf([n]),key:'l'+n}))],u:['وحدة',d.parts.map((p,i)=>({t:p.t,f:p.t,ids:p.q.map(q=>q.id),pg:leaf(p.q.map(q=>q.l)),key:String(i)}))]};
 const S=Object.assign({m:'p',i:0},store.get(PICK_KEY,{})),box=el('div',{class:'choose'});if(!M[S.m]?.[1][S.i]){S.m='p';S.i=0}
 function draw(){store.set(PICK_KEY,S);const list=M[S.m][1],x=list[S.i],key=it.id+'|'+x.key,b=P.best[key],opt={key,back},name='الكفايات، '+x.f,modes=Object.keys(M);
  const chips=(o,on,f,c)=>el('div',{class:'pk '+c,role:'group'},o.map((t,i)=>el('button',{'aria-pressed':String(on(i)),onclick:()=>{f(i);draw()}},t)));
  const pics=x.pg.map(n=>({src:`${d.img}${n}.webp`,alt:`صفحة ${n} من ملخص الكفايات`,cap:'صفحة '+n}));
  const paper=el('div',{class:'pgs',tabindex:0,role:'region','aria-label':'معاينة '+x.f},pics.map((p,i)=>el('button',{class:'pgv','aria-label':'كبّر '+p.cap,onclick:()=>import('./study.js').then(m=>m.zoom(pics,i))},el('img',{src:p.src,alt:p.alt,width:1075,height:1521,loading:i?'lazy':'eager'}))));
  box.replaceChildren(el('div',{class:'kpick'},el('p',{class:'pq'},'وش تبغى تختبر فيه؟'),chips(modes.map(m=>M[m][0]),i=>modes[i]===S.m,i=>{S.m=modes[i];S.i=0},'md'),chips(list.map(o=>o.t),i=>i===S.i,i=>{S.i=i},'it')),
   el('div',{class:'pv'},el('p',{class:'ph'},x.pg.length>1?`المعاينة: صفحات ${x.pg[0]} إلى ${x.pg.at(-1)} من الملخص`:`المعاينة: صفحة ${x.pg[0]} من الملخص`,el('span',{class:'muted'},'، اضغطها تكبر')),paper),
   el('div',{class:'go'},el('p',{},el('b',{},N(x.ids.length)),b==null?'':`، أفضل نتيجة لك ${b}`),el('div',{class:'row'},el('button',{class:'main',onclick:()=>start(s,name,x.ids,opt)},'ابدأ الاختبار'),el('button',{onclick:()=>study(s,name,x.ids,opt)},'احفظ'))))}
 draw();return box}
export async function list(root,items,s,tools,pool=items,back='quiz'){
 let all=[];const cards=[];
 for(const it of pool)if(!items.includes(it))await load(it).catch(()=>{});
 for(const it of items){
  let d;try{d=await load(it)}catch(e){cards.push(el('section',{class:'item'},el('h2',{},it.title),el('p',{class:'err'},'ما قدرنا نفتح هذا الاختبار. حدّث الصفحة وجرب مرة ثانية.'),tools(it)));continue}
  const ids=d.parts.map(p=>p.q.map(q=>q.id)),one=d.parts.length===1;if(it.visible)all.push(...ids);
  cards.push(el('section',{class:'item'+(it.visible?'':' draft')},el('div',{},el('h2',{},it.title),el('p',{class:'muted'},it.data.note||'',ids.length>1?[it.data.note?'، ':'',N(ids.flat().length)]:'')),
   d.pages?chooser(it,d,s,back):el('div',{class:'parts'+(one?' one':'')},d.parts.map((p,i)=>part({s,name:d.en?(one?d.name:p.t):one?it.title:it.title+': '+p.t,title:p.t,ids:ids[i],key:it.id+'|'+i,back,...(it.data.exam?{keep:1,names:['مع الإجابة','بدون إجابة']}:{})}))),tools(it)))}
 const miss=P.miss.filter(i=>Q.has(i)&&pool.some(x=>i.startsWith(x.id+'|')));
 if(!all.length)all=[[...Q.keys()].filter(i=>items.some(x=>i.startsWith(x.id+'|')))];
 const go40=(name,en,x)=>()=>start(s,speak(x.flat())===EN?en:name,x===all?spread(all,40):mix(x).slice(0,40),{back});
 root.append(el('div',{class:'row'},P.run?.s===s&&P.run.queue.length?el('button',{class:'main',onclick:()=>go(s,'run')},'كمّل اختبارك'):null,
  back!=='drill'?null:el('button',{onclick:go40('تدريب شامل','Mixed test',all)},'تدريب شامل، '+N(Math.min(40,all.flat().length))),
  el('button',{disabled:!miss.length,onclick:go40('مراجعة أخطائي','My mistakes',miss)},miss.length?'أخطائي، '+N(miss.length):'ما عندك أخطاء للحين')),...cards)}

const strip=(n,at,cls,pick,T=AR)=>el('div',{class:'nums',role:'group','aria-label':T.nums},Array.from({length:n},(_,i)=>el('button',{class:cls(i),'aria-current':i===at?'true':null,onclick:()=>pick(i)},i+1)));
export const head=(s,name,right,back,en)=>el('div',{class:'qh'},el('button',{onclick:()=>go(s,back||'quiz')},(en?EN:AR).exit),el('b',{},...say(name)),el('span',{class:'muted'},right));
const figure=q=>q.img?el('img',{class:'qi',src:q.img,alt:'صورة السؤال'}):null;
// خيارات الحروف والأرقام (s) تطلع بترتيبها مو مخلوطة
// r: مكان الجواب الصح في الورقة الأصلية، والخيارات تطلع بنفس ترتيبها ومعها أ ب ج د
const order=q=>q.r!=null?[...q.o.slice(1,q.r+1),q.o[0],...q.o.slice(q.r+1)]:q.s?[...q.o].sort((a,b)=>a.localeCompare(b,'en',{numeric:true})):mix(q.o);
const lead=q=>q.i||q.b?el('p',{class:'lead'},q.i?el('span',{},...say(q.i)):null,q.b?el('span',{class:'tagb'},lang(q).mark):null):null;
const title=(q,tag='h1')=>put(el(tag,{class:'q',style:'font-family:inherit',tabIndex:-1}),(q.o||q.i?'':lang(q).tfq)+q.q,q);
// pg: صورة الصفحة من الكتاب، تطلع بعد الجواب
const reason=q=>[q.w&&el('p',{},el('b',{},lang(q).why),put(el('span'),q.w,q)),q.e&&el('p',{},el('b',{},lang(q).mem),put(el('span'),q.e,q)),q.pg&&el('button',{class:'line pg',onclick:()=>import('./study.js').then(m=>m.zoom([{src:q.pg,alt:'صورة السؤال من الكتاب',cap:'من الكتاب'}]))},'شوفها في الكتاب')].filter(Boolean);
const choices=(q,order)=>el('div',{class:'opts'},order.map((t,i)=>{const b=q.r!=null?el('button',{},el('b',{class:'abc'},'أبجد'[i]),put(el('span'),t,q)):put(el('button',{}),t,q);b._t=t;return b}));
// لوحة وصّل. تخلص لما تتوصل كل الكلمات، وصح إذا ما غلط ولا مرة
function board(q,end){
 const col=(list,f)=>el('div',{class:'mc'},list.map(w=>{const b=el('button',{dir:'ltr','aria-pressed':'false'},w[f]);b._w=w;b._f=f;b.onclick=()=>tap(b);return b})),box=el('div',{class:'match'},col(q.ws,'w'),col(end?mix(q.ws):q.ws,'en'));let sel=null,left=q.ws.length,bad=0;
 if(!end)box.querySelectorAll('button').forEach(b=>{b.className='ok';b.disabled=true});
 function tap(n){if(n.classList.contains('bad'))return;if(!sel||sel._f===n._f){sel?.setAttribute('aria-pressed','false');sel=sel===n?null:n;sel?.setAttribute('aria-pressed','true');return}
  const x=sel,[w,m]=n._f==='w'?[n._w,x._w]:[x._w,n._w];sel=null;x.setAttribute('aria-pressed','false');
  if(w.en===m.en){[x,n].forEach(z=>{z.className='ok';z.disabled=true});P.know[w.key]=(P.know[w.key]||0)+1;if(!--left)end(!bad)}
  else{bad++;P.know[w.key]=0;[x,n].forEach(z=>z.classList.add('bad'));setTimeout(()=>[x,n].forEach(z=>z.classList.remove('bad')),520)}}
 return box}
const paint=(opts,q,t)=>q.k==='W'?t===null&&opts.replaceChildren(...board(q).children):[...opts.children].forEach(b=>{b.disabled=true;b.className=b._t===right(q)?'r':b._t===t?'w':'d'});

// أسئلة سريعة تحت الشرح، بدون ما تطلع من الصفحة
export function mini(ids,key){
 const T=speak(ids),box=el('div',{class:'mini quiz',...face(T)});let k=0,ok=0;
 function ask(){const id=ids[k],q=Q.get(id),opts=choices(q,q.o?order(q):T.tf),tip=el('p',{class:'tip',hidden:true}),why=el('div',{class:'why',hidden:true,'aria-live':'polite'});put(tip,q.h||'',q);
  const hint=el('button',{class:'hint',onclick:()=>{tip.hidden=false;hint.disabled=true}},T.hint),dunno=el('button',{class:'dunno',onclick:()=>done(null)},T.dunno),pair=el('div',{class:'pair'},hint,dunno),
   next=el('button',{class:'main',hidden:true,onclick:()=>{k++;k<ids.length?ask():end();box.scrollIntoView({block:'nearest'})}},k===ids.length-1?T.res:T.next);
  function done(t){const yes=t===right(q),xp=yes?gain(id,q.pk):0;if(yes)ok++;note(id,yes);save();paint(opts,q,t);why.className='why'+(yes?' y':'');why.replaceChildren(...[el('b',{},yes?T.yes:t===null?T.none:T.no),plus(xp),...reason(q)].filter(Boolean));why.hidden=false;pair.hidden=true;next.hidden=false}
  for(const b of opts.children)b.onclick=()=>done(b._t);
  box.replaceChildren(...[el('p',{class:'muted small'},T.qof(k+1,ids.length)),lead(q),title(q,'p'),opts,pair,tip,why,next].filter(Boolean))}
 function end(){P.best[key]=Math.max(P.best[key]||0,ok);save();box.replaceChildren(el('p',{class:'q'},T.of(ok,ids.length)),el('p',{},ok===ids.length?T.full:T.saved),el('button',{onclick:()=>{k=ok=0;ask()}},T.redo))}
 ask();return box}

// للتحدي: نفس شكل السؤال، وأقسام المادة اللي تنفع
export const kit={put,right,speak,face,order,lead,title,reason,choices,paint,figure};
export async function sets(s,pool){
 for(const it of pool)await load(it).catch(()=>{});
 const seen=new Set(),m=new Map(),can=PICK[s]||(()=>true);
 for(const it of pool)(files.get(it.id)?.parts||[]).forEach((p,i)=>{const f=it.src||it.data?.src||'',d=files.get(it.id),ch=p.ch||p.u,g=ch?(p.ch?'c':'u')+ch:i,key=`${s}|${it.id}|${g}`;
  for(const q of p.q)if(can(f,i,q)&&!seen.has(q.pk)){seen.add(q.pk);if(!m.has(key))m.set(key,{key,ids:[],title:p.ch?`الفصل ${ch}: ${d.chapters?.find(c=>c.n===ch)?.t||''}`:p.u?`الوحدة ${ch}: ${/gram/.test(f)?'القواعد':'الكلمات'}`:/nums/.test(f)?'المسائل':p.t||it.title});m.get(key).ids.push(q.id)}});
 return[...m.values()].filter(x=>x.ids.length>=5)}

export async function run(root,items,s){
 for(const it of items)await load(it).catch(()=>{});
 const r=P.run;if(!r||r.s!==s||r.ids.some(i=>!Q.has(i))){P.run=null;save();return go(s,'quiz')}
 const T=speak(r.ids),box=el('div',{class:'in slim quiz',...face(T)});root.append(box);const bad=i=>r.bad.includes(i);
 function ask(id){
  if(!id){if(!r.queue.length)return finish();id=r.queue[0]}
  const k=r.queue.indexOf(id);
  if(k>=0){const x=[...r.queue.slice(k+1),...r.queue.slice(0,k)];r.queue=[id,...x.filter(i=>!bad(i)),...x.filter(bad)]}
  save();const q=Q.get(id),pos=r.ids.indexOf(id),done=k<0,again=!done&&bad(id);
  const W=q.k==='W',opts=W?board(q,done?null:ok=>answer(ok?right(q):'')):choices(q,q.o?order(q):T.tf),tip=el('p',{class:'tip',hidden:true}),why=el('div',{class:'why',hidden:true,'aria-live':'polite'});put(tip,q.h||'',q);
  if(!W)for(const b of opts.children)b.onclick=()=>answer(b._t);
  const hint=el('button',{class:'hint',onclick:()=>{tip.hidden=false;hint.disabled=true}},T.hint),pair=el('div',{class:'pair'},W?null:hint,el('button',{class:'dunno',onclick:()=>answer(null)},T.dunno));
  const next=el('button',{class:'main',disabled:r.queue.length<2,onclick:()=>step()},T.next),prev=el('button',{disabled:!pos,onclick:()=>ask(r.ids[pos-1])},T.prev);
  let fresh=!done;
  // «التالي» قبل ما يجاوب: السؤال ينتظر دوره ولا يضيع
  function step(){if(fresh&&r.queue[0]===id&&r.queue.length>1){r.queue.push(r.queue.shift());const a=r.queue.filter(i=>!bad(i)),z=r.queue.filter(bad);r.queue=[...a,...z]}ask()}
  function answer(t){fresh=false;const yes=t===right(q),xp=yes?gain(id,q.pk):0;r.xp=(r.xp||0)+xp;
   if(yes){r.queue=r.queue.filter(i=>i!==id);if(!bad(id)){r.ok.push(id);known(q,true)}P.miss=P.miss.filter(i=>i!==id||bad(id))}
   else{if(!bad(id))r.bad.push(id);note(id,false);r.queue=[...r.queue.filter(i=>i!==id),id]}
   save();show(t,yes?T.yes:t===null?T.none2:T.no2,yes,xp);nums.replaceWith(nums=numbers());meter.firstChild.style.width=(r.ids.length-r.queue.length)/r.ids.length*100+'%'}
  const show=(t,head,yes,xp)=>{paint(opts,q,t);why.className='why'+(yes?' y':'');why.replaceChildren(...[el('b',{},head),plus(xp),...reason(q)].filter(Boolean));
   why.hidden=false;pair.hidden=true;next.disabled=false;next.textContent=r.queue.length?T.next:T.res};
  const strips=()=>strip(r.ids.length,pos,i=>{const x=r.ids[i];return r.queue.includes(x)?bad(x)?'b':'':'g'},i=>ask(r.ids[i]),T);
  // البوس أسئلته كثيرة، فالأرقام مطوية
  const numbers=()=>r.boss?el('details',{class:'fold',open:nums?.open||false},el('summary',{},T.nums),strips()):strips();let nums;nums=numbers();
  const meter=el('div',{class:'bar'},el('i',{style:`width:${(r.ids.length-r.queue.length)/r.ids.length*100}%`}));
  box.replaceChildren(...[head(s,named(T,r.name),T.of(pos+1,r.ids.length),r.back,T===EN),meter,again&&el('p',{class:'again'},T.again(r.queue.filter(bad).length)),figure(q),lead(q),title(q),opts,pair,tip,why,el('div',{class:'nav'},prev,next),nums].filter(Boolean));
  if(done)show(null,T.done,true);scrollTo(0,0)}
 function finish(){
  const n=r.ok.length,t=r.ids.length,bads=[...r.bad],back=r.back||'quiz';if(r.key)P.best[r.key]=Math.max(P.best[r.key]||0,n);P.run=null;if(r.boss)delete P.boss[s];save();
  const line=T.line(n/t);
  box.replaceChildren(...[el('p',{class:'muted'},...say(named(T,r.name))),el('h1',{class:'score'},T.of(n,t)),el('p',{},line),won(r.xp,T),
   el('div',{class:'row'},bads.length?el('button',{class:'main',onclick:()=>start(s,T.badName,bads,{back})},T.redoBad(bads.length)):null,el('button',{class:bads.length?'':'main',onclick:()=>go(s,back)},T.back[back]||T.back.quiz)),
   bads.length?el('ul',{class:'miss'},bads.map(i=>{const q=Q.get(i);return el('li',{},put(el('p',{}),q.q,q),el('p',{},el('mark',{},T.ans,put(el('bdi'),right(q),q))),q.w?put(el('p',{class:'muted'}),q.w,q):null)})):null].filter(Boolean));scrollTo(0,0)}
 ask()}

export async function learn(root,items,s){
 for(const it of items)await load(it).catch(()=>{});
 const L=P.learn;if(!L||L.s!==s||!L.ids?.length||L.ids.some(i=>!Q.has(i)))return go(s,'quiz');
 const T=speak(L.ids),box=el('div',{class:'in slim quiz',...face(T)});root.append(box);
 (function draw(){
  const q=Q.get(L.ids[L.i]);save();let open=!L.hide;
  const opts=choices(q,q.s||q.r!=null?order(q):q.o?q.o.map((t,i)=>[t,(i*7+L.i*3+q.q.length)%q.o.length+i/9]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]):T.tf);
  const why=el('div',{class:'why y'},...reason(q));
  const color=()=>{[...opts.children].forEach(b=>{b.disabled=open;b.className=open?b._t===right(q)?'r':'d':'';b.onclick=()=>{open=true;color()}});why.hidden=!open||!why.children.length};color();
  const move=n=>()=>{L.i=n;draw();scrollTo(0,0)},last=L.i===L.ids.length-1;
  box.replaceChildren(...[head(s,T.learn(named(T,L.name)),T.of(L.i+1,L.ids.length),L.back,T===EN),
   el('button',{onclick:()=>{L.hide=!L.hide;draw()}},L.hide?T.show:T.hide),
   L.hide&&!open?el('p',{class:'muted small'},T.tell):null,figure(q),lead(q),title(q),opts,why,
   el('div',{class:'nav'},el('button',{disabled:!L.i,onclick:move(L.i-1)},T.prev),
    last?el('button',{class:'main',onclick:()=>start(s,L.name,L.ids,{key:L.key,back:L.back,keep:L.keep})},T.ready):el('button',{class:'main',onclick:move(L.i+1)},T.next)),
   strip(L.ids.length,L.i,()=>'',i=>move(i)(),T)].filter(Boolean))})()}
