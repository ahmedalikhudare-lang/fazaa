// تحدي صديقك: نفس السؤال للاثنين في نفس الوقت، ولكل واحد 3 قلوب
import{el,mix,count,toast,say}from'./util.js';
import{api}from'./api.js';
import{ICON}from'./icons.js';
import{SUBJECTS,subject}from'./subjects.js';
import*as content from'./content.js';
import*as quiz from'./quiz.js';
import{gain,miss}from'./xp.js';
import*as pulse from'./pulse.js';
import{voice}from'./voice.js';
const{Q,P,save,kit}=quiz,TOP=20,SEC={math:75,phys:75,chem:45},N=quiz.N;
const last={s:null,key:null};
const nice=(s,key,sets)=>key===s+'|mix'?'من كل المادة':sets.find(x=>x.key===key)?.title||'';
const sets=async s=>quiz.sets(s,content.pool((await content.items()).filter(i=>i.subject===s&&i.visible)));
const again=(why)=>({later:'صاحبك اعتذر قبل شوي. انتظر دقيقتين وجرب.',busy:'أرسلت تحديات كثيرة. انتظر شوي.',friend:'ما لقينا هذا الحساب.',auth:'سجل دخولك أول.'})[why]||'ما انرسل التحدي. جرب مرة ثانية.';
async function send(friend,s,key,all){
 const seen=new Set(),pick=key===s+'|mix'?quiz.spread(all.map(x=>x.ids),TOP*3):mix(all.find(x=>x.key===key).ids),ids=pick.filter(i=>{const k=Q.get(i).pk;return!seen.has(k)&&seen.add(k)}).slice(0,TOP);
 let r;try{r=await api.duelNew(friend,key,ids,SEC[s]||30)}catch(e){r={ok:false}}
 if(!r.ok)return toast(again(r.why));location.hash=pulse.link(r.id)}

export function page(root,id){return id?room(root,id):lobby(root)}

function lobby(root){
 const box=el('div',{class:'in slim page stack bd duel'}),subs=el('div',{class:'seg pickl',role:'group','aria-label':'المادة'}),tests=el('div',{class:'tests',role:'group','aria-label':'الاختبار'}),people=el('div',{class:'ppl','aria-live':'polite'}),wait=el('div',{class:'stack'});
 const q=el('input',{type:'search',placeholder:'اكتب اسم صاحبك','aria-label':'اسم صاحبك',autocomplete:'off',oninput:()=>{clearTimeout(tm);tm=setTimeout(find,350)}});let tm,all=[],turn=0,ft=0;
 const step=(n,t,...k)=>el('section',{class:'stepb'},el('h2',{},el('span',{class:'no'},n),t),...k);
 box.append(el('h1',{},'تحدي صديقك'),el('p',{},'نفس السؤال يطلع لكم في نفس الوقت. لكل واحد 3 قلوب، والغلطة بقلب. اللي يصمد ويجاوب أكثر يفوز، ولو تعادلتوا يفوز الأسرع.'),wait,step(1,'اختر المادة',subs),step(2,'اختر الاختبار',tests),step(3,'اختر صاحبك',q,people));root.append(box);
 const off=pulse.watch(S=>wait.replaceChildren(...S.duels.map(d=>el('div',{class:'ask'},el('b',{},d.kind==='ask'?`${d.name} يتحداك في ${subject(d.key.split('|')[0])?.long}`:`تحديك مع ${d.name} جاهز`),el('button',{class:'main',onclick:async()=>{if(d.kind==='ask')await api.duelReply(d.id,true).catch(()=>{});location.hash=pulse.link(d.id)}},d.kind==='ask'?'قبلت التحدي':'ادخل')))));
 async function find(){const my=++ft;try{const a=await api.duelPeople(q.value);if(my!==ft)return;
   people.replaceChildren(...(a.length?a.map(x=>el('button',{class:'who',onclick:async e=>{if(!last.key)return toast('اختر المادة والاختبار أول.');const b=e.currentTarget;b.disabled=true;await send(x.id,last.s,last.key,all);b.disabled=false}},el('i',{class:x.on?'on':''}),el('b',{},x.name),el('span',{class:'muted small'},x.on?'في الموقع الحين':''),el('span',{class:'go'},'تحدّاه'))):[el('p',{class:'muted'},q.value.trim()?'ما لقينا أحد بهذا الاسم. خله يسجل في الموقع أول.':'ما فيه أحد في الموقع الحين. اكتب اسم صاحبك فوق.')]))}
  catch(e){if(my===ft)people.replaceChildren(el('p',{class:'err'},'ما وصلنا للسيرفر. تأكد من النت.'))}}
 function drawTests(){tests.replaceChildren(...[[last.s+'|mix','من كل المادة',all.reduce((a,x)=>a+x.ids.length,0)],...all.map(x=>[x.key,x.title,x.ids.length])].map(([k,t,n])=>el('button',{'aria-pressed':String(last.key===k),onclick:()=>{last.key=k;drawTests()}},el('b',{},t),el('span',{class:'small'},N(Math.min(TOP,n))))))}
 async function pick(s){const my=++turn;last.s=s;[...subs.children].forEach(b=>b.setAttribute('aria-pressed',String(b._s===s)));tests.replaceChildren(el('p',{class:'muted'},'لحظة'));
  try{const a=await sets(s);if(my!==turn)return;all=a;if(!last.key?.startsWith(s+'|'))last.key=s+'|mix';drawTests()}catch(e){console.error(e);if(my===turn)tests.replaceChildren(el('p',{class:'err'},'ما قدرنا نفتح الاختبارات. جرب مرة ثانية.'))}}
 for(const s of SUBJECTS){const b=el('button',{'aria-pressed':'false',onclick:()=>pick(s.id)},s.name);b._s=s.id;subs.append(b)}
 pick(last.s||'chem');find();const iv=setInterval(()=>!document.hidden&&!q.value&&find(),15e3);
 return()=>{off();clearInterval(iv);clearTimeout(tm)}}

function room(root,id){
 const doc=document.documentElement,box=el('div',{class:'in slim quiz duel'},el('p',{class:'muted'},'لحظة'));root.append(box);
 let d=null,at=0,all=[],over=false,poll,tick,known='',shown='',mine=null,v=null,vs='off',hissig=null,fails=0,busy=false,xp=0;
 const hearts=a=>{const l=3-a.filter(x=>!x).length;return el('span',{class:'hs','aria-label':`باقي ${l} من 3 قلوب`},[0,1,2].map(i=>el('i',{class:i<l?'':'x',html:ICON.heart})))},pts=a=>a.filter(Boolean).length;
 const me=()=>d.names[d.me],foe=()=>d.names[d.me==='a'?'b':'a'];
 const top=el('div',{class:'vs'}),mic=el('div',{class:'mic'}),bar=el('div',{class:'bar tm'},el('i')),clock=el('b',{class:'ck',dir:'ltr'}),body=el('div',{class:'stack'}),state=el('p',{class:'st','aria-live':'polite'});
 const leaveB=content.sure('انسحب',async()=>{await api.duelQuit(d.id);await get()});
 function drawMic(){const sup=navigator.mediaDevices?.getUserMedia&&self.RTCPeerConnection;if(!sup||!d?.yes){mic.replaceChildren();return}const on=v?.on();
  const t={off:hissig?.n?`${foe()} مشغل المايك. شغّله وتسمعون بعض.`:'سولف مع صاحبك وأنتم تحلون.',wait:`المايك شغال. ننتظر ${foe()} يشغل مايكه.`,join:'نوصل الصوت بينكم.',live:'الصوت شغال بينكم.',fail:'ما اتصل الصوت بين الشبكتين. جربوا الواي فاي، أو طفوا المايك وشغلوه.',no:'المتصفح ما سمح بالمايك. اسمح له من إعدادات الموقع وجرب.'}[vs];
  mic.replaceChildren(el('button',{class:on?'on':'line',html:ICON.mic+'<span></span>',onclick:async e=>{e.currentTarget.disabled=true;if(on)await v.stop();else{v=v||voice(d.me,s=>api.duelVoice(d.id,s),s=>{vs=s;drawMic()});try{await v.start(hissig)}catch(x){vs='no'}}drawMic()}}),el('span',{class:'small'},t));mic.querySelector('button span').textContent=on?'طفّ المايك':'شغّل المايك'}
 function drawTop(){const side=(n,a,done,c)=>el('div',{class:'pl '+c},el('span',{class:'nm'},n),el('b',{class:'sc'},pts(a)),hearts(a),el('span',{class:'now small'},done||''));
  const open=d.st==='on'&&at<=performance.now();top.replaceChildren(side('أنت',d.mine,open&&d.mine.length>d.r?'جاوبت':'','me'),el('div',{class:'mid'},clock,el('span',{class:'muted small'},d.st==='end'?'':`سؤال ${d.r+1} من ${d.qs.length}`)),side(foe(),d.his,open?d.hisdone?'جاوب':d.here?'يفكر':'طلع من الصفحة':'','he'))}
 async function take(r){
  if(over)return;if(!r?.ok){if(r?.why==='none'){stop();box.replaceChildren(el('h1',{},'هذا التحدي مو موجود'),el('p',{},'يمكن انتهى، أو الرابط لشخص ثاني.'),el('a',{class:'btn main',href:'#duel'},'سوِّ تحدي جديد'))}return}
  fails=0;const first=!d,old=d;
  // رد قديم وصل متأخر ما يرجعنا ورا
  if(old&&(r.r<old.r||r.r===old.r&&r.mine.length<old.mine.length||old.st==='end'&&r.st!=='end'))return;
  d={...r,id};if(r.in!=null)at=performance.now()+r.in;
  if(first){const s=d.key.split('|')[0];doc.dataset.s=s;try{all=await sets(s)}catch(e){}if(over)return;box.replaceChildren(top,bar,mic,state,body)}
  if(r.sigh!==known){known=r.sigh;hissig=r.sig||null;v?.heard(hissig);drawMic()}
  if(first||old.yes!==d.yes)drawMic();draw()}
 async function get(){if(busy)return;busy=true;try{await take(await api.duelGet(id,known))}catch(e){if(++fails>3)state.textContent='النت ضعيف، نحاول نوصل.'}busy=false}
 const name=()=>`${subject(d.key.split('|')[0])?.long}، ${nice(d.key.split('|')[0],d.key,all)}`;
 function draw(){
  leaveB.hidden=d.st!=='on';const b=d.st==='on';if(pulse.S.busy!==b){pulse.S.busy=b;pulse.show()}
  if(d.st==='wait'){top.replaceChildren();bar.hidden=true;state.textContent='';const k='wait'+d.yes+d.here;if(shown===k)return;shown=k;
   if(d.me==='b'&&!d.yes)return body.replaceChildren(el('h1',{},`${foe()} يتحداك`),el('p',{},`${name()}، ${N(d.qs.length)}. لكل واحد 3 قلوب، والغلطة بقلب.`),el('div',{class:'row'},el('button',{class:'main',onclick:async()=>{await api.duelReply(id,true).catch(()=>{});get()}},'قبلت التحدي'),el('button',{onclick:async()=>{await api.duelReply(id,false).catch(()=>{});location.hash='#duel'}},'مو الحين')));
   const url=location.origin+location.pathname.replace('dev.html','')+'#duel-'+id;
   return body.replaceChildren(...[el('h1',{},`ننتظر ${foe()}`),el('p',{},`${name()}، ${N(d.qs.length)}.`),el('p',{},d.yes?'قبل التحدي. أول ما يكون فاتح الصفحة معك يبدأ لحاله.':'وصله إشعار داخل الموقع. لو مو فاتح الموقع، أرسل له الرابط.'),
    el('div',{class:'row'},el('a',{class:'btn main',target:'_blank',rel:'noopener',href:'https://wa.me/?text='+encodeURIComponent(`أتحداك في ${subject(d.key.split('|')[0])?.long} على فزعة! ادخل واقبل:\n${url}`)},'أرسله في الواتساب'),el('button',{onclick:async()=>{try{await navigator.clipboard.writeText(url);toast('انتسخ الرابط.')}catch(e){toast(url)}}},'انسخ الرابط'),el('button',{class:'line',onclick:async()=>{await api.duelQuit(id).catch(()=>{});location.hash='#duel'}},'ألغِ التحدي'))].filter(Boolean))}
  if(d.st==='no'){stop();top.replaceChildren();bar.hidden=true;mic.replaceChildren();state.textContent='';return body.replaceChildren(el('h1',{},'ما تم التحدي'),el('p',{},'انلغى، أو صاحبك مشغول الحين.'),el('a',{class:'btn main',href:'#duel'},'اختر تحدي ثاني'))}
  if(d.st==='end')return end();
  bar.hidden=false;turn()}
 function turn(){
  if(!d||d.st!=='on')return;const wait=at-performance.now(),secs=d.secs*1e3;
  if(wait>0){clock.textContent=Math.ceil(wait/1e3);bar.firstChild.style.width='100%';drawTop();
   if(!d.r){if(shown!=='go'){shown='go';body.replaceChildren(el('h1',{},'استعد'),el('p',{},`${name()}. ${count(d.secs,'ثانية','ثانيتين','ثواني','ثانية')} لكل سؤال.`))}state.textContent='';return}
   const i=d.r-1,k='why'+i;if(shown!==k){shown=k;question(i,true);const a=d.mine[i],b=d.his[i];state.textContent=(a?'أنت صح':'أنت غلط')+(a===b?'، و':'، بس ')+foe()+(b?' صح.':' غلط.')}return}
  const l=Math.max(0,secs+wait);clock.textContent=Math.ceil(l/1e3);bar.firstChild.style.width=l/secs*100+'%';bar.classList.toggle('hot',l<8e3);drawTop();
  if(shown!=='q'+d.r){shown='q'+d.r;mine=null;question(d.r)}
  state.textContent=d.mine.length>d.r||mine?`ننتظر ${foe()} يجاوب.`:''}
 function question(i,done){
  const qid=d.qs[i],q=Q.get(qid);if(!q)return body.replaceChildren(el('p',{class:'err'},'هذا السؤال ما انفتح عندك. حدّث الصفحة.'));
  const T=kit.speak([qid]),f=kit.face(T);body.dir=f.dir||'rtl';
  if(done&&body._i===i&&body._o){kit.paint(body._o,q,mine?mine.t:null);const why=el('div',{class:'why'+(d.mine[i]?' y':'')},...kit.reason(q));if(why.children.length)body.append(why);return}
  const o=kit.choices(q,q.o?kit.order(q):T.tf);body._i=i;body._o=o;
  const was=d.mine.length>i;if(done||was)kit.paint(o,q,null);
  else for(const b of o.children)b.onclick=()=>answer(i,q,qid,b._t,o);
  body.replaceChildren(...[kit.figure(q),kit.lead(q),kit.title(q),o,el('div',{class:'row'},leaveB)].filter(Boolean));scrollTo(0,0)}
 function answer(i,q,qid,t,o){
  if(mine||d.r!==i)return;const ok=t===kit.right(q);mine={t,ok};kit.paint(o,q,t);
  if(ok)xp+=gain(qid,q.pk);else{miss(qid,q.pk);if(!P.miss.includes(qid))P.miss.push(qid);save()}
  state.textContent=`ننتظر ${foe()} يجاوب.`;
  // النت يقطع؟ نعيد الإرسال لين يوصل أو يروح السؤال
  (async()=>{while(!over&&d.r===i&&d.st==='on'){try{return await take(await api.duelAnswer(id,i,ok))}catch(e){await new Promise(r=>setTimeout(r,900))}}})()}
 function end(){
  stop(true);if(shown==='end')return;shown='end';bar.hidden=true;state.textContent='';clock.textContent='';drawTop();const win=d.win===d.me,tie=d.win==='x',bad=d.qs.filter((_,i)=>i<d.mine.length&&!d.mine[i]);body.dir='rtl';
  const s=d.key.split('|')[0],same=pts(d.mine)===pts(d.his);
  body.replaceChildren(...[el('h1',{class:'res'},tie?'تعادل':win?'فزت!':`فاز ${foe()}`),el('p',{},tie?'نفس النقاط ونفس السرعة.':same?d.mine.length===d.his.length&&d.mine.length?`نفس النقاط، ${win?'وأنت الأسرع':'وصاحبك الأسرع'}.`:'':win?'صمدت أكثر منه.':'المرة الجاية عليه.'),quiz.won(xp),
   el('div',{class:'row'},el('button',{class:'main',onclick:async e=>{e.target.disabled=true;await send(d.foe,s,all.some(x=>x.key===d.key)?d.key:s+'|mix',all);e.target.disabled=false}},'تحدي ثاني معه'),el('a',{class:'btn',href:'#duel'},'غيّر الاختبار')),
   bad.length?el('div',{class:'stack'},el('h2',{},'اللي غلطت فيها'),el('ul',{class:'miss'},bad.map(i=>{const q=Q.get(i);return q&&el('li',{},kit.put(el('p'),q.q,q),el('p',{},el('mark',{},'الجواب: ',kit.put(el('bdi'),kit.right(q),q))),q.w?kit.put(el('p',{class:'muted'}),q.w,q):null)}))):null].filter(Boolean));scrollTo(0,0)}
 // بعد النهاية نكمل نبضة خفيفة عشان الصوت يبقى شغال
 function stop(soft){clearInterval(poll);clearInterval(tick);if(!soft){over=true;pulse.S.busy=false;v?.end();v=null}}
 poll=setInterval(()=>!document.hidden&&get(),1200);tick=setInterval(turn,200);get();
 return()=>{const n=v;stop();n?.end();delete doc.dataset.s}}
