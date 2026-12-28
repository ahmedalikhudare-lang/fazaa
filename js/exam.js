// اختبارات الكتاب: اختر الفصل، وبعدها صفحة وحدة أو الفصل كامل، ومعها تايمر.
// وقسم المفردات والمفاهيم: وصّل، خيارات، صح أو خطأ، وقائمة للحفظ
import{el,store,mix,count,mmss}from'./util.js';
import*as quiz from'./quiz.js';
import{gain,miss}from'./xp.js';
import{json,zoom}from'./study.js';
const{P,save,load,start,study,head,go,N}=quiz;
const S=Object.assign({ch:1,pages:[],sec:45},store.get('fz-exam',{})),keep=()=>store.set('fz-exam',S);
const SEC={review:'مراجعة الفصل',std:'اختبار مقنن',voc:'مراجعة المفردات',idea:'المفاهيم الرئيسية'},EXAM=['review','std'];
const W=n=>n===1?'مفردة وحدة':count(n,'مفردة','مفردتين','مفردات','مفردة');
const fail=()=>el('p',{class:'err'},'ما قدرنا نفتح هذا القسم. حدّث الصفحة وجرب مرة ثانية.');
const set=(name,list,on,pick)=>el('div',{class:'times',role:'group','aria-label':name},list.map(([v,t])=>el('button',{'aria-pressed':String(v===on),onclick:()=>pick(v)},t)));
const chapters=(d,has,draw)=>el('div',{class:'units nine',role:'group','aria-label':'الفصول'},d.chapters.map(c=>el('button',{'aria-pressed':String(S.ch===c.n),disabled:!has(c.n),onclick:()=>{S.ch=c.n;S.pages=[];keep();draw()}},'الفصل '+c.n)));
const cname=d=>el('p',{class:'uname'},`الفصل ${S.ch}: ${d.chapters.find(c=>c.n===S.ch)?.t||''}`);
const ids=ps=>ps.flatMap(p=>p.q.map(q=>q.id));
// التايمر يركب فوق نفس محرك الاختبارات
function timed(s,name,list,opt){start(s,name,list,opt);if(S.sec){P.run.left=P.run.all=list.length*S.sec*1000;save()}}
const chosen=(d,has)=>{if(!has(S.ch)){S.ch=d.chapters.find(c=>has(c.n))?.n||1;S.pages=[]}};

export function book(it,t,s){
 const box=el('section',{class:'stack'+(it.visible?'':' draft')});
 load(it).then(d=>{
  const parts=d.parts.map((p,i)=>({...p,key:it.id+'|'+i})).filter(p=>EXAM.includes(p.sec)&&p.q.length),has=n=>parts.some(p=>p.ch===n);
  (function draw(){
   chosen(d,has);
   const mine=parts.filter(p=>p.ch===S.ch),pick=mine.filter(p=>S.pages.includes(p.key)),now=pick.length?pick:mine,list=ids(now),one=now.length===1;
   const name=`الفصل ${S.ch}، `+(one?'صفحة '+now[0].p:pick.length?count(now.length,'صفحة','صفحتين','صفحات','صفحة'):'شامل'),key=one?now[0].key:pick.length?null:`${it.id}|ch${S.ch}`,all=ids(parts),miss=P.miss.filter(i=>all.includes(i));
   const card=p=>{const b=P.best[p.key];return el('button',{class:'sec','aria-pressed':String(S.pages.includes(p.key)),onclick:()=>{S.pages=S.pages.includes(p.key)?S.pages.filter(x=>x!==p.key):[...S.pages,p.key];keep();draw()}},el('b',{},'صفحة '+p.p),el('span',{},p.t||SEC[p.sec]),el('span',{class:'muted small'},b==null?N(p.q.length):`أفضل نتيجة ${b} من ${p.q.length}`))};
   const best=P.best[`${it.id}|ch${S.ch}`];
   box.replaceChildren(...[el('div',{},el('h2',{},it.title),el('p',{class:'muted'},'اختر الفصل، وبعدها صفحة وحدة أو كل الصفحات.')),
    P.run?.s===s&&P.run.queue.length?el('button',{class:'main go',onclick:()=>go(s,'run')},'كمّل اختبارك: '+P.run.name):null,
    chapters(d,has,draw),cname(d),
    el('div',{class:'secs'},el('button',{class:'sec all','aria-pressed':String(!pick.length),onclick:()=>{S.pages=[];keep();draw()}},el('b',{},'الفصل كامل، كل الصفحات'),el('span',{},best==null?N(ids(mine).length):`أفضل نتيجة ${best} من ${ids(mine).length}`)),mine.map(card)),
    el('div',{class:'when'},el('h3',{},'الوقت لكل سؤال'),set('الوقت لكل سؤال',[[30,'30 ثانية'],[45,'45 ثانية'],[60,'دقيقة'],[0,'بدون وقت']],S.sec,v=>{S.sec=v;keep();draw()})),
    el('div',{class:'modes duo'},el('button',{class:'mode main',onclick:()=>timed(s,name,list,{key})},el('b',{},'ابدأ الاختبار'),el('span',{},N(list.length)+(S.sec?` في ${mmss(list.length*S.sec*1000)}`:'، بدون وقت'))),
     el('button',{class:'mode',onclick:()=>study(s,name,list,{key})},el('b',{},'احفظها محلولة'),el('span',{},'الجواب ظاهر بالأخضر'))),
    el('div',{class:'row'},el('button',{onclick:()=>timed(s,'شامل كل الفصول',mix(all).slice(0,40))},`شامل كل الفصول، ${N(Math.min(40,all.length))}`),
     el('button',{disabled:!miss.length,onclick:()=>start(s,'مراجعة أخطائي',mix(miss).slice(0,40))},miss.length?'أخطائي، '+N(miss.length):'ما عندك أخطاء للحين')),t(it)].filter(Boolean))})()}).catch(e=>{console.error(e);box.append(fail())});
 return box}

// يشغل الاختبار ومعه التايمر. الوقت يوقف وأنت تقرأ الجواب، وأسئلة الإعادة بدون وقت
export async function run(root,pool,s){
 const r=P.run;if(!r||r.s!==s||r.left==null)return quiz.run(root,pool,s);
 const n=el('b',{}),fill=el('i',{}),msg=el('span',{}),bar=el('div',{class:'timer',role:'timer'},el('div',{},msg,n),el('div',{class:'bar'},fill));
 root.append(el('div',{class:'in slim'},bar));await quiz.run(root,pool,s);
 let last=Date.now(),tick=0;const live=()=>P.run===r&&r.queue.length;
 async function out(){
  clearInterval(id);const rest=r.queue.filter(i=>!r.bad.includes(i));r.bad.push(...rest);for(const i of rest)if(!P.miss.includes(i))P.miss.push(i);
  r.queue=[];save();root.replaceChildren();await quiz.run(root,pool,s);
  root.querySelector('.score')?.after(el('p',{class:'late',role:'status'},`خلص الوقت، وباقي ${N(rest.length)} ما جاوبتها.`))}
 function show(){
  const t=Date.now(),d=t-last;last=t;if(!live()){clearInterval(id);bar.parentNode?.remove();return}
  const again=r.queue.every(i=>r.bad.includes(i)),stop=again||root.querySelector('.quiz .why:not([hidden])');
  if(!stop)r.left-=d;if(++tick%8===0)save();
  bar.className='timer'+(again?' off':r.left<r.all*.2?' low':'');msg.textContent=again?'خلصت الأسئلة، هذي إعادة بدون وقت':stop?'الوقت واقف':'باقي من الوقت';n.textContent=again?'':mmss(r.left);fill.style.width=Math.max(0,r.left/r.all*100)+'%';
  if(r.left<=0&&!stop)out()}
 const id=setInterval(show,250);show();
 return()=>{clearInterval(id);if(live())save()}}

// التحديد محلول: ورق الكتاب نفسه محدد ومظلل، أو الأسئلة مكتوبة بترتيب خيارات الكتاب والجواب بالأخضر
const num=q=>+(q.i.match(/السؤال (\d+)/)||[])[1]||0;
export function marked(it,t){
 const box=el('section',{class:'stack'+(it.visible?'':' draft')});
 json(it.data.src).then(d=>{
  const parts=d.parts.map(p=>({...p,q:p.q.filter(q=>q.o)})).filter(p=>p.q.length).sort((a,b)=>a.p-b.p||num(a.q[0])-num(b.q[0])),has=n=>parts.some(p=>p.ch===n);
  const one=q=>{const o=q.o.slice(1);o.splice(q.a,0,q.o[0]);
   return el('li',{class:'bkq'},el('p',{class:'bkt'},el('b',{class:'bkn'},String(num(q))),el('span',{},q.q)),q.img?el('img',{src:q.img,alt:'صورة السؤال '+num(q),loading:'lazy'}):null,
    el('ul',{class:'bko'+(q.s?' few':'')},o.map((x,i)=>el('li',{class:i===q.a?'r':null},el('span',{},x),i===q.a?el('b',{role:'img','aria-label':'الجواب الصح'},'✓'):null))))};
  (function draw(top){
   chosen(d,has);
   const paper=d.sheets?.length&&S.view!=='list',sheets=(d.sheets||[]).filter(x=>x.ch===S.ch),z=sheets.map(x=>({src:x.img,alt:`صفحة ${x.p} من الكتاب محددة ومحلولة`,cap:'صفحة '+x.p}));
   const mine=parts.filter(p=>p.ch===S.ch),next=d.chapters.find(c=>c.n>S.ch&&has(c.n)),nav=chapters(d,has,()=>draw());
   box.replaceChildren(...[el('div',{class:'bar2'},el('div',{},el('h2',{},it.title),el('p',{class:'muted'},paper?'ورق الكتاب نفسه، والجواب الصح مظلل بالأخضر. اضغط على الصفحة تكبر.':'كل سؤال محدد من الكتاب، والجواب الصح مظلل بالأخضر.')),d.pdf?el('a',{class:'btn',href:d.pdf,target:'_blank',rel:'noopener'},'كل الصفحات PDF'):null),
    d.sheets?.length?set('طريقة العرض',[['book','ورق الكتاب'],['list','أسئلة مكتوبة']],paper?'book':'list',v=>{S.view=v;keep();draw()}):null,nav,cname(d),
    paper?el('div',{class:'sheets'},sheets.map((x,i)=>el('figure',{},el('button',{'aria-label':'كبّر صفحة '+x.p,onclick:()=>{zoom(z,i);document.querySelector('dialog.zoom .zi').style.direction='rtl'}},el('img',{src:x.img,alt:z[i].alt,width:x.w,height:x.h,loading:i?'lazy':'eager'})),el('figcaption',{},el('b',{},'صفحة '+x.p),el('p',{},x.t))))):null,
    ...(paper?[]:mine).map(p=>el('section',{class:'bkp'},el('h3',{},`صفحة ${p.p}، ${p.t||SEC[p.sec]}`),el('ol',{},p.q.map(one)))),
    el('div',{class:'row'},el('a',{class:'btn main',href:`#${it.subject}-quiz`},'اختبر نفسك في الفصل '+S.ch),next?el('button',{onclick:()=>{S.ch=next.n;S.pages=[];keep();draw(true)}},'الفصل '+next.n):null),t(it)].filter(Boolean));
   if(top)nav.scrollIntoView({block:'center'})})()}).catch(e=>{console.error(e);box.append(fail())});
 return box}

export function words(it,t,s){
 const src=it.data.sets[0],box=el('section',{class:'stack'+(it.visible?'':' draft')});
 load(src).then(d=>{
  const all=d.words||[],has=n=>all.some(w=>w.ch===n)||d.parts.some(p=>p.ch===n&&!EXAM.includes(p.sec)&&p.q.length);
  (function draw(){
   chosen(d,has);
   const whole=S.whole,ws=all.map((w,i)=>({...w,key:`${src.id}|w${i}`})).filter(w=>whole||w.ch===S.ch),ps=d.parts.filter(p=>!EXAM.includes(p.sec)&&(whole||p.ch===S.ch)),qs=ps.flatMap(p=>p.q),tf=qs.filter(q=>!q.o).map(q=>q.id),mc=qs.filter(q=>q.o).map(q=>q.id),ideas=(d.ideas||[]).filter(x=>whole||x.ch===S.ch),fix=d.parts.filter(p=>p.sec==='review'&&(whole||p.ch===S.ch)).flatMap(p=>p.q.map(q=>q.id));
   const name=whole?'مفردات كل الفصول':'مفردات الفصل '+S.ch,cut=x=>whole?mix(x).slice(0,40):x,back={back:'drill'};
   const rows=el('ul',{class:'wl defs'},ws.map(w=>{const m=el('span',{class:'m'},w.d);return el('li',{onclick:()=>m.classList.add('on')},el('b',{class:'w'},w.w),m)}));
   const hide=el('button',{'aria-pressed':'false',onclick:()=>{const on=rows.classList.toggle('masked');hide.setAttribute('aria-pressed',String(on));rows.querySelectorAll('.on').forEach(x=>x.classList.remove('on'));hide.textContent=on?'أظهر المعاني':'غطِّ المعاني وسمّع'}},'غطِّ المعاني وسمّع');
   const mode=(b,x,f,n,main)=>el('button',{class:'mode'+(main?' main':''),disabled:!n,onclick:f},el('b',{},b),el('span',{},x));
   box.replaceChildren(...[el('div',{},el('h2',{},it.title),el('p',{class:'muted'},'هذا القسم ضروري. ممكن يجيك مزاوجة أو صح وخطأ أو خيارات.')),
    set('المفردات',[[false,'فصل فصل'],[true,'كل الفصول مع بعض']],!!whole,v=>{S.whole=v;keep();draw()}),...(whole?[]:[chapters(d,has,draw),cname(d)]),
    el('div',{class:'modes'},mode('وصّل','كل مفردة مع معناها، '+W(ws.length),()=>{store.set('fz-pairs',{s,name,words:ws});go(s,'pairs')},ws.length>1,true),
     mode('مراجعة المفردات','خيارات، '+N(cut(mc).length),()=>start(s,name,cut(mc),back),mc.length),mode('تثبيت المفاهيم','خيارات، '+N(cut(fix).length),()=>start(s,whole?'مفاهيم كل الفصول':'مفاهيم الفصل '+S.ch,cut(fix),back),fix.length),mode('صح أو خطأ',N(cut(tf).length),()=>start(s,name,cut(tf),back),tf.length),
     mode('محلولة للحفظ','الجواب ظاهر بالأخضر',()=>study(s,name,[...qs.map(q=>q.id),...fix],back),qs.length)),
    ...(ideas.length?[el('h3',{},'المفاهيم الرئيسية'),el('ul',{class:'ideas'},ideas.map(x=>el('li',{},x.t)))]:[]),
    ...(ws.length?[el('div',{class:'bar2'},el('h3',{},'المفردات ومعانيها'),hide),rows]:[]),t(it)].filter(Boolean))})()}).catch(e=>{console.error(e);box.append(fail())});
 return box}

// المزاوجة: أربع مفردات كل جولة
export function pairs(root,s){
 const M=store.get('fz-pairs',null);if(!M||M.s!==s||!M.words?.length)return go(s,'drill');
 const box=el('div',{class:'in slim quiz'});root.append(box);let alive=true,tm;
 function play(words){
  const deck=mix(words),R=[];for(let i=0;i<deck.length;i+=4)R.push(deck.slice(i,i+4));if(R.length>1&&R.at(-1).length<2)R.at(-2).push(...R.pop());
  const wrong=new Map(),t0=Date.now();let k=0,done=0,xp=0;
  function round(){
   if(!alive)return;const ws=R[k];let sel=null,left=ws.length;
   const side=(list,f)=>el('div',{class:'mc'},list.map(w=>{const b=el('button',{'aria-pressed':'false'},w[f]);b._w=w;b._f=f;b.onclick=()=>tap(b);return b}));
   const a=side(ws,'w'),b=side(mix(ws),'d'),live=el('p',{class:'muted small','aria-live':'polite'},'اضغط المفردة، وبعدها معناها.'),meter=el('i',{style:`width:${done/words.length*100}%`});
   function tap(n){if(!sel||sel._f===n._f){sel?.setAttribute('aria-pressed','false');sel=sel===n?null:n;sel?.setAttribute('aria-pressed','true');return}
    const x=sel,w=(n._f==='w'?n:x)._w;sel=null;x.setAttribute('aria-pressed','false');
    if(x._w===n._w){[x,n].forEach(z=>{z.className='ok';z.disabled=true});left--;done++;if(!wrong.has(w.key))xp+=gain(w.key);P.know[w.key]=wrong.has(w.key)?0:(P.know[w.key]||0)+1;save();live.textContent='صح: '+w.w;meter.style.width=done/words.length*100+'%';if(!left)tm=setTimeout(()=>{k++;k<R.length?round():end()},650)}
    else{[x,n].forEach(z=>z.classList.add('bad'));wrong.set(w.key,w);miss(w.key);live.textContent='لا، جرب معنى ثاني.';setTimeout(()=>[x,n].forEach(z=>z.classList.remove('bad')),520)}}
   box.replaceChildren(head(s,'وصّل: '+M.name,`${k+1} من ${R.length}`,'drill'),el('div',{class:'bar'},meter),el('div',{class:'match defs'},a,b),live);scrollTo(0,0)}
  function end(){if(!alive)return;const bad=[...wrong.values()],time=mmss(Date.now()-t0);
   box.replaceChildren(...[el('p',{class:'muted'},'وصّل: '+M.name),el('h1',{class:'score'},`${words.length-bad.length} من ${words.length}`),el('p',{},bad.length?`صح من أول مرة، وخلصتها في ${time}. أعد اللي غلطت فيها وبتثبت.`:`كلها صح من أول مرة، في ${time}.`),quiz.won(xp),
    el('div',{class:'row'},bad.length?el('button',{class:'main',onclick:()=>play(bad)},'أعد الغلط، '+W(bad.length)):null,el('button',{class:bad.length?'':'main',onclick:()=>play(words)},'العبها مرة ثانية'),el('button',{onclick:()=>go(s,'drill')},'رجوع للمفردات')),
    bad.length?el('ul',{class:'wl defs'},bad.map(w=>el('li',{},el('b',{class:'w'},w.w),el('span',{class:'m'},w.d)))):null].filter(Boolean));scrollTo(0,0)}
  round()}
 play(M.words);return()=>{alive=false;clearTimeout(tm)}}
