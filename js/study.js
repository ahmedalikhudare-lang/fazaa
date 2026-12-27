// محتوى المواد الجاهز: صفحات التحديد، شرح القواعد، التدريبات، ولعبة وصّل
import{el,store,mix,say,bidi,ltr,count,toast,mmss}from'./util.js';
import{load,start,study,mini,part,head,go,P,save,Q,N}from'./quiz.js';
const mem=new Map();export const json=async u=>{if(!mem.has(u))mem.set(u,await fetch(u).then(r=>{if(!r.ok)throw 0;return r.json()}));return mem.get(u)};
const W=n=>count(n,'كلمة','كلمتين','كلمات','كلمة');
const S=Object.assign({unit:1,tab:'words',secs:[],extra:false},store.get('fz-study',{})),keep=()=>store.set('fz-study',S);S.mean??='en';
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
 const run=()=>{if(blocked)return out();frames.add(out);fr.replaceChildren(el('iframe',{src:`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0${at?'&start='+at:''}`,title:'مقطع الشرح',allow:'autoplay; encrypted-media; picture-in-picture; fullscreen',allowfullscreen:true,referrerpolicy:'strict-origin-when-cross-origin'}))};
 if(now)run();else fr.append(el('img',{src:`https://i.ytimg.com/vi/${id}/hqdefault.jpg`,alt:'',loading:'lazy',onerror:e=>e.target.remove()}),el('button',{class:'play','aria-label':'شغّل المقطع',onclick:run}));
 return el('article',{class:'vid'},fr,name?el('h3',{},...name):null,el('p',{class:'muted small'},by?by+'، ':'',el('a',{href:url,target:'_blank',rel:'noopener'},'افتحه في يوتيوب')),extra)}

const chips=(n,names,draw)=>el('div',{class:'units',role:'group','aria-label':'الوحدات'},Array.from({length:n},(_,i)=>el('button',{'aria-pressed':String(S.unit===i+1),onclick:()=>{S.unit=i+1;keep();draw()}},'الوحدة '+(i+1))));
const uname=(u,t)=>el('p',{class:'uname'},`الوحدة ${u}: `,el('bdi',{class:'en'},t));

// التحديد: صفحات الكتاب محددة ومحلولة
export function spec(it,t){
 const box=el('section',{class:'stack'+(it.visible?'':' draft')});
 json(it.data.src).then(d=>{(function draw(){
  const list=d.pages.filter(p=>p.u===S.unit),z=list.map(p=>({src:p.img,alt:`صفحة ${p.p} محددة ومحلولة`,cap:'صفحة '+p.p}));
  box.replaceChildren(el('div',{class:'bar2'},el('div',{},el('h2',{},it.title),el('p',{class:'muted'},`${count(d.pages.length,'صفحة','صفحتين','صفحات','صفحة')} من الكتاب. اضغط على الصفحة تكبر.`)),el('a',{class:'btn',href:d.pdf,target:'_blank',rel:'noopener'},'كل الصفحات PDF')),
   chips(d.names.length,d.names,draw),uname(S.unit,d.names[S.unit-1]),
   el('div',{class:'sheets'},list.map((p,i)=>el('figure',{},el('button',{'aria-label':'كبّر صفحة '+p.p,onclick:()=>zoom(z,i)},el('img',{src:p.img,alt:z[i].alt,width:1364,height:1754,loading:i?'lazy':'eager'})),el('figcaption',{},el('b',{},'صفحة '+p.p),el('p',{},...bidi(p.t)))))),...[t(it)].filter(Boolean))})()}).catch(()=>box.append(fail()));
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

// الكلمات المختارة من الأقسام
const vkey=(set,p,i)=>`${set.id}|${p.id}|${i}`,sure=k=>(P.know[k]||0)>1;
function chosen(d,set){const secs=S.secs.filter(x=>d.parts.some(p=>p.id===x)),out=[];d.parts.forEach((p,pi)=>{if(secs.length&&!secs.includes(p.id))return;p.words.forEach((w,i)=>{if(w.m||S.extra)out.push({...w,key:vkey(set,p,i),qs:p.q.filter(q=>q.v===i).map(q=>q.id)})})});return out}
const one=w=>w.qs[Math.random()*w.qs.length|0];

export function drills(it,t,s){
 const[vs,rs,gs]=it.data.sets,box=el('section',{class:'stack'+(it.visible?'':' draft')});
 Promise.all([load(vs),load(rs),load(gs)]).then(([v,r,g])=>{
  const words=()=>{const pickd=chosen(v,vs),secs=S.secs,name=secs.length===1?(p=>`${p.t}, page ${p.p}`)(v.parts.find(p=>p.id===secs[0])||v.parts[0]):secs.length?'My sections':'All vocabulary',ids=()=>pickd.map(one);
   const sec=p=>{const ws=p.words.map((w,i)=>[w,i]).filter(([w])=>w.m||S.extra),k=ws.filter(([,i])=>sure(vkey(vs,p,i))).length;return el('button',{class:'sec','aria-pressed':String(secs.includes(p.id)),onclick:()=>{S.secs=secs.includes(p.id)?secs.filter(x=>x!==p.id):[...secs,p.id];keep();draw()}},el('b',{dir:'ltr'},p.t),el('span',{},`الوحدة ${p.u}، صفحة ${p.p}`),el('span',{class:'muted small'},k?`حافظ ${k} من ${ws.length}`:W(ws.length)))};
   const rows=el('ul',{class:'wl'},pickd.map(w=>{const m=el('span',{class:'m'},el('b',{},w.ar),el('small',{class:'muted',dir:'ltr'},w.en),el('small',{},...say(w.tip)));return el('li',{onclick:()=>m.classList.add('on')},el('b',{class:'w',dir:'ltr'},w.w),m)}));
   const hide=el('button',{'aria-pressed':'false',onclick:()=>{const on=rows.classList.toggle('veil');hide.setAttribute('aria-pressed',String(on));rows.querySelectorAll('.on').forEach(x=>x.classList.remove('on'));hide.textContent=on?'أظهر المعاني':'غطِّ المعاني وسمّع'}},'غطِّ المعاني وسمّع');
   return[el('div',{},el('h3',{},'اختر قسم، أو خلها كلها مع بعض'),el('p',{class:'muted small'},'تقدر تختار أكثر من قسم.')),
    el('div',{class:'secs'},el('button',{class:'sec all','aria-pressed':String(!secs.length),onclick:()=>{S.secs=[];keep();draw()}},el('b',{},'الكل مع بعض'),el('span',{},W(chosenAll(v)))),v.parts.map(sec)),
    el('label',{class:'chk'},el('input',{type:'checkbox',checked:S.extra,onchange:e=>{S.extra=e.target.checked;keep();draw()}}),'أضف باقي كلمات التمرين اللي ما تحددت'),
    el('div',{class:'modes'},el('button',{class:'mode main',onclick:()=>{store.set('fz-match',{s,name,words:pickd.map(({w,ar,en,key})=>({w,ar,en,key}))});go(s,'match')}},el('b',{},'لعبة وصّل'),el('span',{},'كل كلمة مع معناها')),
     el('button',{class:'mode',onclick:()=>start(s,name,ids(),{back:'drill'})},el('b',{},'خيارات'),el('span',{},W(pickd.length)+'، وكل مرة أسئلة غير')),
     el('button',{class:'mode',onclick:()=>study(s,name,ids(),{back:'drill'})},el('b',{},'محلولة للحفظ'),el('span',{},'الجواب ظاهر بالأخضر')),
     el('a',{class:'mode btn',href:`#${s}-quiz`},el('b',{},'الاختبار النهائي'),el('span',{},'شامل لكل المفردات'))),
    el('div',{class:'bar2'},el('h3',{},'قائمة الكلمات'),hide),rows]};
  const chosenAll=v=>v.parts.reduce((a,p)=>a+p.words.filter(w=>w.m||S.extra).length,0);
  const reading=()=>[el('div',{class:'stack'},r.parts.map((p,i)=>el('section',{class:'item'},el('h3',{class:'big',dir:'ltr'},p.t),el('p',{class:'muted'},`الوحدة ${p.u}، صفحة ${p.p}`),el('p',{},...say(p.say)),
    part({s,name:p.t,title:'أسئلة القطعة',ids:p.q.map(q=>q.id),key:rs.id+'|'+i,back:'drill'})))),
   el('button',{class:'main wide',onclick:()=>start(s,'After Reading: all texts',r.parts.flatMap(p=>p.q.map(q=>q.id)),{back:'drill'})},'القطع كلها مع بعض')];
  const rules=()=>{const mine=g.parts.map((p,i)=>[p,i]).filter(([p])=>p.u===S.unit),n=Math.max(...g.parts.map(p=>p.u)),allu=mine.flatMap(([p])=>p.q.map(q=>q.id));
   return[chips(n,null,draw),el('div',{class:'parts'},mine.map(([p,i])=>part({s,name:p.t,title:p.t,sub:say(p.ar),ids:p.q.map(q=>q.id),key:gs.id+'|'+i,back:'drill'}))),
    el('div',{class:'row'},el('button',{class:'main',onclick:()=>start(s,'Grammar, Unit '+S.unit,allu,{back:'drill'})},`كل قواعد الوحدة ${S.unit}، ${N(allu.length)}`),el('button',{onclick:()=>start(s,'All grammar',mix(g.parts.flatMap(p=>p.q.map(q=>q.id))).slice(0,40),{back:'drill'})},'40 سؤال من كل القواعد'))]};
  const T=[['words','{Vocabulary}','الكلمات',words],['read','{After Reading}','القطع',reading],['gram','{Grammar}','القواعد',rules]];
  function draw(){const cur=T.find(x=>x[0]===S.tab)||T[0];box.replaceChildren(el('div',{class:'trio',role:'group','aria-label':'أقسام التدريبات'},T.map(x=>el('button',{'aria-pressed':String(x===cur),onclick:()=>{S.tab=x[0];keep();draw()}},el('b',{},...say(x[1])),el('span',{},x[2])))),...cur[3](),...[t(it)].filter(Boolean))}
  draw()}).catch(e=>{console.error(e);box.append(fail())});
 return box}

// لعبة وصّل: خمس كلمات كل جولة
export function match(root,s){
 const M=store.get('fz-match',null);if(!M||M.s!==s||!M.words?.length)return go(s,'drill');
 const box=el('div',{class:'in slim quiz'});root.append(box);let alive=true,tm;
 const MA={go:'وصّل: ',tap:'اضغط الكلمة، وبعدها معناها.',ok:w=>'صح: '+w.w+'، '+w.ar,no:'لا، جرب معنى ثاني.',of:(a,b)=>`${a} من ${b}`,ar:'المعنى بالعربي',en:'المعنى بالإنجليزي',bad:t=>`صح من أول مرة، وخلصتها في ${t}. أعد اللي غلطت فيها وبتثبت.`,all:t=>`كلها صح من أول مرة، في ${t}.`,redo:n=>'أعد الغلط، '+W(n),again:'العبها مرة ثانية',back:'رجوع للتدريبات'},
  ME={go:'Match: ',tap:'Press a word, and then press its meaning.',ok:w=>`Correct: ${w.w}, ${w.en}`,no:'No. Try another meaning.',of:(a,b)=>`${a} of ${b}`,ar:'Arabic meaning',en:'English meaning',bad:t=>`Correct the first time. Your time: ${t}. Try your mistakes again.`,all:t=>`All correct the first time. Your time: ${t}.`,redo:n=>`Try my mistakes again (${n})`,again:'Play again',back:'Back to practice'};
 const tongue=()=>{const e=S.mean==='en';box.dir=e?'ltr':'';box.lang=e?'en':'';return e?ME:MA};
 function play(words){
  const deck=mix(words),R=[];for(let i=0;i<deck.length;i+=5)R.push(deck.slice(i,i+5));if(R.length>1&&R.at(-1).length<3){const x=R.pop();x.forEach((w,i)=>R[i%R.length].push(w))}
  const wrong=new Map(),t0=Date.now();let k=0,done=0;
  function round(){
   if(!alive)return;const T=tongue(),ws=R[k];let sel=null,left=ws.length;const text=w=>S.mean==='en'?w.en:w.ar;
   const side=(list,f,d)=>el('div',{class:'mc'},list.map(w=>{const b=el('button',{dir:d||(ltr(f(w))?'ltr':null),'aria-pressed':'false'},f(w));b._w=w;b._v=f===text;b.onclick=()=>tap(b);return b}));
   const a=side(ws,w=>w.w,'ltr'),b=side(mix(ws),text),live=el('p',{class:'muted small','aria-live':'polite'},T.tap),meter=el('i',{style:`width:${done/words.length*100}%`});
   function tap(n){if(n.classList.contains('bad'))return;if(!sel||sel._v===n._v){sel?.setAttribute('aria-pressed','false');sel=sel===n?null:n;sel?.setAttribute('aria-pressed','true');return}
    const w=n._v?sel._w:n._w,v=n._v?n._w:sel._w,x=sel;sel=null;x.setAttribute('aria-pressed','false');
    // كلمتين لهم نفس المعنى بالضبط (air و broadcast) كلها صح
    if(text(w)===text(v)){[x,n].forEach(z=>{z.className='ok';z.disabled=true});left--;done++;if(!wrong.has(w.key))P.know[w.key]=(P.know[w.key]||0)+1;save();live.textContent=T.ok(w);meter.style.width=done/words.length*100+'%';if(!left)tm=setTimeout(()=>{k++;k<R.length?round():end()},650)}
    else{[x,n].forEach(z=>z.classList.add('bad'));wrong.set(w.key,w);P.know[w.key]=0;save();live.textContent=T.no;setTimeout(()=>[x,n].forEach(z=>z.classList.remove('bad')),520)}}
   box.replaceChildren(head(s,T.go+M.name,T.of(k+1,R.length),'drill',S.mean==='en'),el('div',{class:'bar'},meter),
    el('div',{class:'two'},[['en',T.en],['ar',T.ar]].map(([v,t])=>el('button',{'aria-pressed':String(S.mean===v),onclick:()=>{if(S.mean===v)return;S.mean=v;keep();done-=ws.length-left;round()}},t))),el('div',{class:'match'},a,b),live);scrollTo(0,0)}
  function end(){if(!alive)return;const T=tongue(),bad=[...wrong.values()],sec=Date.now()-t0,n=words.length-bad.length;
   box.replaceChildren(...[el('p',{class:'muted'},...say(T.go+M.name)),el('h1',{class:'score'},T.of(n,words.length)),el('p',{},(bad.length?T.bad:T.all)(mmss(sec))),
    el('div',{class:'row'},bad.length?el('button',{class:'main',onclick:()=>play(bad)},T.redo(bad.length)):null,el('button',{class:bad.length?'':'main',onclick:()=>play(words)},T.again),el('button',{onclick:()=>go(s,'drill')},T.back)),
    bad.length?el('ul',{class:'wl'},bad.map(w=>el('li',{},el('b',{class:'w',dir:'ltr'},w.w),el('span',{class:'m'},S.mean==='en'?el('b',{},w.en):[el('b',{},w.ar),el('small',{class:'muted',dir:'ltr'},w.en)])))):null].filter(Boolean));scrollTo(0,0)}
  round()}
 play(M.words);return()=>{alive=false;clearTimeout(tm)}}
