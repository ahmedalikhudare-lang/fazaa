// خطة المذاكرة: تختار المقاطع، والمؤقت يقسمها على جلسات. إذا خلصت الجلسة يوقف المقطع وترتاح، وبعدها تكمل من نفس الثانية
import{el,store,mmss,count as cnt}from'./util.js';
const count=(n,one,...k)=>n===1?one:cnt(n,one,...k);
import{SUBJECTS}from'./subjects.js';
import*as T from'./pomodoro.js';
import{json,player,clip}from'./study.js';
import{cmd}from'./media.js';
import*as seen from'./seen.js';
import{OUT}from'./outside.js';
const K='fz-plan',P=Object.assign({who:'a',pick:[],rate:1},store.get(K,{})),keep=()=>store.set(K,P);
const sec=t=>t.split(':').reduce((a,b)=>a*60+ +b,0),EST=600,at=s=>mmss(s*1e3),ltr=(...x)=>el('bdi',{dir:'ltr'},...x);
const CLIP={phys:14,chem:17,math:13,bio:18,eng:6,kif:9};
// كل المواد بنفس الشكل: مجموعات فيها مقاطع. k ثابت حتى لو غيرت الشارح
async function groups(s){
 const g=[],add=(t,v)=>g.push({t,v});
 if(s==='math')(await json('data/math/lessons.json')).chapters.forEach(c=>add(`الفصل ${c.n}: ${c.t}`,[...c.l.map(l=>({k:l.n,n:l.n,id:l[P.who][0],t:l.t,len:sec(l[P.who][1]),out:OUT.includes(l.n)})),{k:'r'+c.n,id:c.r[0],t:'مراجعة الفصل كله',len:sec(c.r[1])}]));
 if(s==='chem')(await json('data/chem/videos.json')).ch.forEach((c,i)=>add(`الفصل ${i+1}: ${c.t}`,c.v.map(v=>({k:v.id,id:v.id,t:v.t,len:v.s}))));
 if(s==='eng')(await json('data/eng/lessons.json')).units.forEach(u=>add(`الوحدة ${u.u}: ${u.t}`,u.v.map(v=>({k:v.id,id:v.id,t:v.t.replace(/[{}]/g,''),len:0}))));
 if(CLIP[s])add('مراجعة سريعة',[{k:'clip',id:'clip:'+s,t:'مراجعة الفصل الأول كامل',len:CLIP[s]*60}]);
 let i=0;const o=SUBJECTS.findIndex(x=>x.id===s);g.forEach(x=>x.v.forEach(v=>{v.s=s;v.o=o*1000+i++}));return g}
const long=v=>seen.seen(v.id).d||v.len||EST,rest=v=>seen.seen(v.id).x?0:Math.max(0,long(v)-seen.seen(v.id).t),guess=v=>!v.len&&!seen.seen(v.id).d;
// آخر مادة اخترت منها تصير أول الخطة
const queue=()=>{const q=P.pick.filter(v=>rest(v)>0);return[...q.filter(v=>v.s===P.first),...q.filter(v=>v.s!==P.first)]};
export async function choose(s,test){const v=(await groups(s)).flatMap(g=>g.v).filter(test);P.pick=[...P.pick.filter(x=>x.s!==s),...v].sort((a,b)=>a.o-b.o);T.S.s=P.first=s;keep()}

// التقسيم: الجلسة تخلص مع نهاية مقطع إذا كانت قريبة من مدتك (5 دقايق زيادة أو نقص)، وإلا نقسم المقطع
export function split(list,F,slack=300,first=0){
 const out=[];let q=list.map(x=>({...x}));
 while(q.length){const one=first&&!out.length,f=one?first:F,s=one?Math.min(60,slack):Math.min(slack,F*.4),all=q.reduce((a,x)=>a+x.left,0);let cut=f;
  if(all<=f+s)cut=all;else{let sum=0,best=null;for(const x of q){sum+=x.left;if(Math.abs(sum-f)<=s&&(best===null||Math.abs(sum-f)<Math.abs(best-f)))best=sum;if(sum>f+s)break}if(best)cut=best}
  const parts=[];let need=cut;while(q.length&&need>.5){const x=q[0],n=Math.min(x.left,need);parts.push({v:x.v,a:x.at,b:x.at+n,end:n>=x.left-.5});need-=n;x.at+=n;x.left-=n;if(x.left<=.5)q.shift()}
  if(!parts.length)break;out.push({sec:cut,parts})}
 return out}
const going=()=>T.S.phase==='focus'&&T.S.fit&&T.left()<T.total()-500;
const sessions=()=>split(queue().map(v=>({v,at:seen.seen(v.id).t/P.rate,left:rest(v)/P.rate})),T.S.len.focus*60,300,going()?Math.max(1,T.left()/1e3):0);

export function mount(seat,box){
 let run=false,cur=null,node=null,live=false,dead=false,state,t0=0,was={phase:T.S.phase,on:T.S.on},sub=null,GR=[],timer,more=false;
 const cover=el('div',{class:'pl-rest',hidden:true}),name=el('h3',{}),head=el('p',{class:'muted small'}),list=el('div',{class:'pl-pick'}),sum=el('div',{class:'pl-sum','aria-live':'off'});
 box.append(sum,list);
 const frame=()=>node?.querySelector('iframe'),film=()=>node?.querySelector('video');
 const play=()=>{const f=frame(),v=film();if(f)cmd(f,'playVideo');else v?.play().catch(()=>{})};
 const hush=()=>{const f=frame(),v=film();if(f)cmd(f,'pauseVideo');else v?.pause()};
 // نوقفه، وإذا ما رد علينا المشغل نشيله عشان ما يكمل وقت الراحة
 function stop(){hush();if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});const n=node;clearTimeout(timer);if(frame())setTimeout(()=>{if(node===n&&n&&T.S.phase!=='focus'&&(!live||state===1||state===3)){n.remove();node=null}},1200)}
 // المشغل ما يكلمنا: نحسب بالوقت اللي مر
 function blind(){if(cur&&!live&&t0){const s=seen.seen(cur.id),d=(Date.now()-t0)/1e3;seen.put(cur.id,{t:Math.min(long(cur),s.t+d)});if(rest(cur)<20)seen.put(cur.id,{x:1})}t0=0}
 function open(v){
  const from=seen.seen(v.id).t,f=frame();cur=v;state=undefined;name.replaceChildren(...[v.n?ltr(v.n):null,v.n?' ':null,v.t].filter(Boolean));
  if(f?.isConnected&&live&&!v.id.startsWith('clip:')){seen.swap(f,v.id);cmd(f,'loadVideoById',v.id,from)}
  else{node?.remove();live=false;
   if(v.id.startsWith('clip:')){node=clip(v.s,'',v.t,'');const x=film();node.querySelectorAll(':scope>:not(.fr)').forEach(n=>n.remove());x.addEventListener('loadedmetadata',()=>{if(from)x.currentTime=from},{once:true});x.play().catch(()=>{})}
   else{const p=player(v.id,'','',null,Math.floor(from),true);node=el('div',{class:'vid'},p.querySelector('.fr'))}
   seat.replaceChildren(el('div',{class:'pl-now'},node,cover),name,head);
   clearTimeout(timer);const n=node;timer=setTimeout(()=>{if(run&&node===n&&!live&&T.S.phase==='focus'&&!T.S.on&&frame()){t0=Date.now();T.toggle()}},9000)}}
 function begin(){
  const q=queue();if(!q.length)return;const s=sessions();run=true;
  if(!going())T.fit(s[0].sec/60);else if(T.S.on)T.toggle();
  hide();if(!node||cur?.id!==q[0].id)open(q[0]);else play();
  seat.scrollIntoView({block:'center',behavior:'smooth'});draw()}
 function finish(){run=false;clearTimeout(timer);T.fit(0);node?.remove();node=null;cur=null;seat.replaceChildren(el('div',{class:'pl-done'},el('b',{},'خلصت كل المقاطع اللي اخترتها'),el('span',{},'كفو! حل عليها كم سؤال عشان تثبت.')));draw()}
 const hide=()=>{cover.hidden=true},show=(...k)=>{cover.replaceChildren(...k);cover.hidden=false;if(!cover.isConnected)seat.replaceChildren(el('div',{class:'pl-now'},node,cover),name,head)};
 const left=el('b',{class:'pl-left',dir:'ltr'});
 function onfilm(e){
  if(e.rate&&e.rate!==P.rate&&e.id===cur?.id){P.rate=e.rate;keep()}
  if(run&&cur&&e.id===cur.id){live=true;if(e.state!==undefined)state=e.state;
   if(e.state===1){t0=0;if(T.S.phase!=='focus')hush();else{hide();if(!T.S.on)T.toggle()}}
   else if(e.state===2){if(T.S.phase==='focus'&&T.S.on)T.toggle()}
   else if(e.state===0){if(T.S.phase==='focus'&&T.left()<2e4&&T.S.on){T.S.end=Date.now()-1;T.tick()}const q=queue().filter(v=>v.id!==cur.id);if(!q.length)finish();else if(T.S.phase==='focus')open(q[0])}}
  if(e.state!==undefined)draw();else soft()}
 function tick(){
  const S=T.S,p=was;was={phase:S.phase,on:S.on};
  if(run){
   if(p.phase==='focus'&&S.phase!=='focus'){blind();stop();show(el('b',{},'ارتح شوي'),left,el('span',{},'المقطع واقف، وبتكمل من نفس الثانية.'),el('button',{class:'main',onclick:begin},'كمّل الحين'));draw()}
   else if(p.phase!=='focus'&&S.phase==='focus'){const s=sessions();if(!s.length)return finish();was={phase:'focus',on:false};T.fit(s[0].sec/60);show(el('b',{},'خلصت الراحة'),el('span',{},'المقطع ينتظرك.'),el('button',{class:'main',onclick:begin},'كمّل المقطع'));draw()}
   else if(S.phase==='focus'&&p.on!==S.on){if(S.on){hide();if(!node)begin();else if(state!==1)play()}else if(state!==2)hush()}}
  else if(!p.on&&S.on&&S.phase==='focus'&&queue().length){was.on=false;S.on=false;S.left=S.fit&&S.left<T.total()-1500?S.left:T.total();begin()}
  if(S.phase!=='focus')left.textContent=mmss(T.left());
  if(sub!==S.s)load();soft()}
 async function load(){const s=sub=T.S.s;list.replaceChildren();draw();if(!s)return;try{const g=await groups(s);if(dead||sub!==s)return;GR=g;menu()}catch(e){console.error(e);list.replaceChildren(el('p',{class:'err'},'ما قدرنا نفتح المقاطع. حدّث الصفحة.'))}}
 const has=v=>P.pick.some(x=>x.s===v.s&&x.k===v.k);
 function set(vs,yes){const ks=new Set(vs.map(v=>v.s+v.k));P.pick=P.pick.filter(x=>!ks.has(x.s+x.k));if(yes)P.first=sub;if(yes)P.pick=[...P.pick,...vs].sort((a,b)=>a.o-b.o);keep();changed()}
 // اختيار جاهز: يبدل مقاطع المادة كلها مرة وحدة
 function only(vs){P.first=sub;P.pick=[...P.pick.filter(x=>x.s!==sub),...vs].sort((a,b)=>a.o-b.o);keep();changed();menu()}
 // غيرت الاختيار: الجلسة اللي ما بدأت تنحسب من جديد
 function changed(){const q=queue();if(run&&cur&&!q.some(v=>v.id===cur.id)){if(q.length&&T.S.phase==='focus'&&T.S.on)open(q[0]);else if(!q.length)return finish()}if(!run&&T.S.phase==='focus'&&!T.S.on&&!going()){const s=sessions();T.fit(s.length?s[0].sec/60:0)}draw()}
 function menu(){
  const all=GR.flatMap(g=>g.v),opened=new Set([...list.querySelectorAll('details[open]')].map(d=>d.dataset.i)),fresh=!list.childElementCount;
  const quick=(t,f)=>el('button',{onclick:()=>only(all.filter(f))},t);
  const row=v=>{const m=seen.seen(v.id),c=el('input',{type:'checkbox',checked:has(v),onchange:()=>{set([v],c.checked);menu()}}),half=Math.round(long(v)/2),val=m.x?'x':!m.t?'0':Math.abs(m.t-half)<3?'h':'t';
   const pos=el('select',{'aria-label':'وين وصلت في '+v.t,onchange:()=>{const z={0:{t:0,x:0},h:{t:half,x:0},x:{x:1}}[pos.value];if(z){if(run&&cur?.id===v.id&&T.S.on)T.toggle();seen.put(v.id,z);if(cur?.id===v.id&&!z.x){node?.remove();node=null;cur=null;run=false;seat.replaceChildren()}changed();menu()}}},[['0','ما شفته'],['h','شفت نصه'],val==='t'?['t','وصلت '+at(m.t)]:null,['x','خلصته']].filter(Boolean).map(([k,t])=>el('option',{value:k,selected:k===val},t)));
   return el('li',{class:m.x?'pl-ok':''},el('label',{},c,el('span',{},v.n?el('b',{},ltr(v.n),' '):null,v.t,el('small',{},guess(v)?'المدة تبان أول ما يشتغل':ltr(at(long(v)))))),pos)};
  list.replaceChildren(...[sub==='math'?el('div',{class:'seg',role:'group','aria-label':'الشارح'},[['a','العنبري، سريع'],['h','الحربي، كامل']].map(([w,t])=>el('button',{'aria-pressed':String(P.who===w),onclick:async()=>{if(P.who===w)return;P.who=w;const ks=new Set(P.pick.filter(x=>x.s==='math').map(x=>x.k));GR=await groups('math');P.pick=[...P.pick.filter(x=>x.s!=='math'),...GR.flatMap(g=>g.v).filter(v=>ks.has(v.k))].sort((a,b)=>a.o-b.o);keep();changed();menu()}},t))):null,
   el('div',{class:'seg pl-q'},sub==='math'?quick('دروس برا الحاسبة',v=>v.out):null,quick('كل المقاطع',v=>v.k[0]!=='r'&&v.k!=='clip'||all.length===1),P.pick.length?quick('امسح',()=>false):null),
   ...GR.map((g,i)=>{const n=g.v.filter(has).length;return el('details',{class:'pl-g','data-i':String(i),open:fresh?GR.length===1:opened.has(String(i))},el('summary',{},el('span',{},g.t),n?el('b',{},n+'/'+g.v.length):null),el('ul',{},g.v.map(row)))})].filter(Boolean))}
 const hm=s=>{const m=Math.max(1,Math.round(s/60)),h=Math.floor(m/60),r=m%60,M=count(r,'دقيقة','دقيقتين','دقايق','دقيقة');return h?count(h,'ساعة','ساعتين','ساعات','ساعة')+(r?' و'+M:''):M};
 function draw(){
  if(dead)return;const s=sessions();if(!P.pick.length){sum.replaceChildren(el('p',{class:'muted'},sub?'اختر المقاطع، ونقسمها لك على جلسات.':'اختر المادة، وتطلع لك مقاطعها.'));return}
  if(!s.length){sum.replaceChildren(el('p',{class:'muted'},'كل المقاطع اللي اخترتها خلصتها.'));return}
  const tot=s.reduce((a,x)=>a+x.sec,0),L=T.S.len;let r=T.S.round,brk=0;s.slice(0,-1).forEach(()=>{r=r%4+1;brk+=(r===4?L.long:L.short)*60});
  const fin=new Date(Date.now()+(tot+brk)*1e3+(T.S.phase!=='focus'?T.left():0)).toLocaleTimeString('ar-SA-u-nu-latn',{hour:'numeric',minute:'2-digit'}),about=queue().some(guess);
  sum.replaceChildren(el('h2',{},'خطتك'),el('p',{},`باقي لك ${about?'تقريبًا ':''}${hm(tot)}، على ${count(s.length,'جلسة','جلستين','جلسات','جلسة')}. لو بديت الحين تخلص ${fin}.`),run?null:el('button',{class:'main',onclick:begin},going()?'كمّل الخطة':'ابدأ الخطة'),
   ...(()=>{const li=s.map((x,i)=>el('li',{class:i?'':'on'},el('b',{},`الجلسة ${i+1}`),el('span',{class:'muted'},hm(x.sec)),el('ul',{},x.parts.map(p=>el('li',{},p.v.n?[ltr(p.v.n),' ']:null,p.v.t,p.a>1||!p.end?el('small',{},p.a>1?['من ',ltr(at(p.a*P.rate))]:'من البداية',p.end?' للنهاية':[' لين ',ltr(at(p.b*P.rate))]):null))))),N=4;return[el('ol',{class:'pl-s'},li.slice(0,N)),li.length>N?el('details',{class:'pl-g pl-m',open:more,ontoggle:e=>{more=e.target.open}},el('summary',{},'باقي الجلسات',el('b',{},String(li.length-N))),el('ol',{class:'pl-s'},li.slice(N))):null].filter(Boolean)})());
  head.textContent=run?`باقي في المقطع ${hm(rest(cur||queue()[0]))}`:''}
 let soon=0;function soft(){if(!run||Date.now()<soon)return;soon=Date.now()+15e3;draw()}
 if(T.S.on&&T.S.fit)T.toggle();was={phase:T.S.phase,on:T.S.on};if(!T.S.on&&!going()&&T.S.phase==='focus'&&(T.S.fit||queue().length)){const s=sessions();T.fit(s.length?s[0].sec/60:0)}
 const offs=[seen.on(onfilm),T.watch(tick)],bye=()=>{if(run&&T.S.phase==='focus'&&T.S.on)T.toggle()};addEventListener('pagehide',bye);
 return()=>{blind();bye();dead=true;run=false;clearTimeout(timer);seen.save();offs.forEach(f=>f());removeEventListener('pagehide',bye)}}
