// صفحة المادة: التحديد والشروحات والملخصات والتدريبات والاختبارات
import{CLIPS,card}from'./tiktok.js';
import{el,toast,DEV}from'./util.js';
import{api,isAdmin}from'./api.js';
import{KINDS,subject}from'./subjects.js';
import*as quiz from'./quiz.js';
import{course}from'./course.js';
import{spec,lessons,drills,player,clip,zoom}from'./study.js';
import*as exam from'./exam.js';
import{notes,chapters}from'./notes.js';
import{sheet}from'./sheet.js';
import{solved,papers}from'./solved.js';
import{marks}from'./marks.js';
import{problems}from'./prob.js';
export const ytid=u=>(String(u).match(/(?:youtu\.be\/|[?&]v=|\/(?:shorts|live|embed)\/)([\w-]{11})(?![\w-])/)||[])[1]||null;
// محتوى ثابت مع ملفات الموقع نفسه، مو في السيرفر، فما له أزرار أدمن
const FIXED=[{id:'math-dawri',kind:'spec',title:'الوحدات 1 و2 و3: الاختبارات الدورية محلولة',data:{src:'data/math/dawri.json',papers:1,note:'نفس أسئلة الملخص، وكل سؤال معه حله. الأرقام ممكن تتغير في النهائي.'}},
 {id:'math-dawri-drill',kind:'drill',title:'بأرقام ثانية',data:{src:'data/math/dawri-drill.json',plain:1}},
 {id:'math-units',kind:'quiz',title:'اختبارات الوحدات',data:{src:'data/math/units.json'}},
 {id:'math-dawri-quiz',kind:'quiz',title:'الاختبارات الدورية',data:{src:'data/math/dawri-quiz.json'}}].map(x=>({subject:'math',visible:true,fixed:true,...x}));
// اختبار سابق كان عن بعد، بنفس أسئلته وترتيب خياراته. له تبويب لحاله (test35) غير اختبارات الفصول
FIXED.push({id:'chem-35',subject:'chem',kind:'test35',title:'اختبار 35 سؤال',visible:true,fixed:true,data:{src:'data/chem/ikhtibar35.json',exam:1,note:'أسئلة اختبار سابق كان عن بعد، من الفصول 1 و2 و3 و5.'}});
FIXED.push({id:'chem-laws',subject:'chem',kind:'laws',title:'قوانين الكيمياء ومسائلها',visible:true,fixed:true,data:{src:'data/chem/laws.json',by:'كل قانون ومعه مسألة محلولة خطوة خطوة، ومسألة تجربها أنت',laws:1}});
FIXED.push({id:'chem-quiz',subject:'chem',kind:'quiz',title:'اختبارات الفصول',visible:true,fixed:true,data:{src:'data/chem/quiz.json'}});
// ملخص الكفايات مدموج من ملخصات الطلاب، والاختبار مبني عليه
FIXED.push({id:'kif-sum',subject:'kif',kind:'sum',title:'ملخص الكفايات كامل',visible:true,fixed:true,data:{src:'data/kif/sum.json',pick:'kif-quiz',by:'نفس ملخصات الطلاب الخمسة وأمثلتها، مرتبة في مكان واحد'}});
FIXED.push({id:'kif-quiz',subject:'kif',kind:'quiz',title:'اختبار صفحات الملخص',visible:true,fixed:true,data:{src:'data/kif/quiz.json',note:'مبني على الملخص'}});
// تجربة في نسخة المطور بس: دروس الرياضيات اللي ما تنحل كاملة بالآلة
if(DEV)FIXED.push({id:'math-focus',subject:'math',kind:'focus',title:'نقاط تركيزي',visible:true,fixed:true,data:{src:'data/math/lessons.json'}},{id:'math-out',subject:'math',kind:'out',title:'دروس برا الحاسبة',visible:true,fixed:true,data:{src:'data/math/lessons.json'}},{id:'math-calc4',subject:'math',kind:'calc4',title:'الوحدة الرابعة كلها بالآلة',visible:true,fixed:true,data:{}});
// مراجعات الفصل، مقطع لكل مادة. الملف في data/vid، و tk رقمه في تيك توك
FIXED.push(...CLIPS.map(c=>({id:'tt-'+c[4],subject:c[0],kind:'video',title:c[2],visible:true,fixed:true,data:{tt:c}})));
FIXED.push(...[['phys','7723923564407164161',14],['chem','7723923347905596692',17],['math','7723923970780695828',13],['bio','7723924581865491733',18],['eng','7723924204432723220',6],['kif','7723924387329576212',9]].map(([subject,tk,m])=>({id:'tk-'+subject,subject,kind:'video',title:'مراجعة الفصل الأول كامل',visible:true,fixed:true,data:{vid:subject,tk,by:`حساب مصدر، ${m} ${m>10?'دقيقة':'دقايق'}`}})));
let cache=null;export const items=async(fresh)=>cache&&!fresh?cache:cache=[...FIXED,...await api.items()];
export const forget=()=>cache=null;
// نص بسيط: # عنوان، - نقطة، ==تحديد==
export function rich(t){const inline=s=>s.split(/(==.+?==)/).map(x=>/^==.+==$/.test(x)?el('mark',{},x.slice(2,-2)):x);
 return el('div',{class:'body'},String(t||'').split('\n').map(l=>l.trim()).filter(Boolean).map(l=>l[0]==='#'?el('h3',{},inline(l.replace(/^#+\s*/,''))):l[0]==='-'?el('p',{},'• ',inline(l.replace(/^-\s*/,''))):el('p',{},inline(l))))}
export function sure(label,f){let on=false,t;const b=el('button',{type:'button',onclick:async()=>{if(!on){on=true;b.textContent='متأكد؟ اضغط مرة ثانية';t=setTimeout(()=>{on=false;b.textContent=label},3500);return}clearTimeout(t);b.disabled=true;try{await f()}catch(e){toast('ما ضبطت. جرب مرة ثانية.');b.disabled=false}}},label);return b}
export const tools=redraw=>it=>!isAdmin()||it.fixed?null:el('div',{class:'adm'},el('b',{},it.visible?'منشور للكل':'مسودة، ما يشوفها إلا أنت'),
 el('button',{class:it.visible?'':'main',onclick:async e=>{e.target.disabled=true;try{await api.editItem(it.id,{visible:!it.visible});forget();toast(it.visible?'انخفى عن الطلاب.':'انتشر للكل.')}catch(x){toast('ما ضبطت. جرب مرة ثانية.')}redraw()}},it.visible?'أخفِه':'انشر'),sure('احذف',async()=>{await api.dropItem(it.id);forget();toast('انحذف.');redraw()}));
const doc=t=>it=>{const z=(it.data.images||[]).map((s,i)=>({src:s,alt:`${it.title}، صفحة ${i+1}`,cap:it.data.caps?.[i]||`صفحة ${i+1}`}));return el('section',{class:'item'+(it.visible?'':' draft')},el('h2',{},it.title),it.data.body?rich(it.data.body):null,
 z.length?el('div',{class:'pages'},z.map((x,i)=>el('figure',{},el('button',{'aria-label':'كبّر '+x.cap,onclick:()=>zoom(z,i)},el('img',{src:x.src,alt:x.alt,loading:'lazy'})),it.data.caps?el('figcaption',{},el('b',{},x.cap)):null))):null,
 it.data.files?.map(f=>el('a',{class:'btn',href:f,target:'_blank',rel:'noopener',style:'justify-self:start'},'افتح ملف PDF')),t(it))};
const video=t=>it=>{if(it.data.vid)return clip(it.data.vid,it.data.tk,it.title,it.data.by);const id=ytid(it.data.url);return id?player(id,it.title,it.data.by,t(it)):el('p',{class:'err'},'رابط المقطع ما هو مضبوط: '+it.title)};

export const poolOf=all=>[...all.filter(i=>i.kind==='quiz'||i.data.plain||i.data.exam),...new Map(all.flatMap(i=>i.data.sets||[]).map(x=>[x.id,x])).values()];
export{poolOf as pool};
export async function page(root,id,part){
 const s=subject(id),kinds=s.tabs?Object.entries(s.tabs).map(([k,v])=>({...KINDS.find(x=>x.id===k),...v})):DEV&&id==='math'?[...KINDS.slice(0,2),...(isAdmin()?[{id:'focus',name:'نقاط تركيزي'}]:[]),{id:'out',name:'برا الحاسبة'},{id:'calc4',name:'الوحدة 4 بالآلة'},...KINDS.slice(2)]:KINDS;let all;
 try{all=(await items()).filter(i=>i.subject===id)}catch(e){root.append(el('div',{class:'in page'},el('p',{class:'err'},'ما وصلنا للسيرفر. تأكد من النت وحدّث الصفحة.')));return}
 const pool=poolOf(all);
 if(part==='pairs')return exam.pairs(root,id);
 if(part==='run')return exam.run(root,pool,id);if(part==='learn')return quiz.learn(root,pool,id);
 const tabs=kinds.filter(k=>all.some(i=>i.kind===k.id)),k=tabs.find(k=>k.id===(part||s.first))||tabs[0],box=el('div',{class:'in stack'});
 root.append(...[el('section',{class:'head'},el('div',{class:'in'},el('h1',{},s.long),el('div',{class:'pic',html:s.art()}))),
  tabs.length>1&&el('nav',{class:'in tabs','aria-label':'أقسام المادة'},tabs.map(x=>el('a',{href:`#${id}-${x.id}`,'aria-current':x===k?'page':null},x.name))),el('div',{class:'ruled page'},box)].filter(Boolean));
 const cur=root.querySelector('.tabs [aria-current]'),bar=cur?.parentNode;if(bar?.scrollWidth>bar?.clientWidth)requestAnimationFrame(()=>{const c=cur.getBoundingClientRect(),r=bar.getBoundingClientRect();bar.scrollLeft+=c.left+c.width/2-r.left-r.width/2});
 if(!k)return box.append(el('div',{class:'empty'},el('p',{},'هذي المادة ما نزلت للحين. أول ما تجهز بتلقاها هنا.'),el('a',{class:'btn main',href:isAdmin()?'#admin':'#'},isAdmin()?'أضف أول شي':'شوف باقي المواد')));
 async function draw(){
  const mine=(await items()).filter(i=>i.subject===id&&i.kind===k.id),t=tools(draw);box.replaceChildren();
  if(!mine.length){box.append(el('div',{class:'empty'},el('p',{},k.empty),isAdmin()?el('a',{class:'btn main',href:'#admin'},'أضف '+k.one):k.id!=='spec'?el('a',{class:'btn',href:`#${id}-spec`},'شوف التحديدات'):el('a',{class:'btn',href:'#pomodoro'},'ذاكر بالبومودورو')));return}
  if(k.id==='focus')return box.append((await import('./focus.js')).focus(mine[0]));
  if(k.id==='out')return box.append((await import('./out.js')).out(mine[0]));
  if(k.id==='calc4')return box.append((await import('./calc4.js')).calc4(mine[0]));
  if(k.id==='quiz'){const[b,q]=[mine.filter(i=>i.data.book),mine.filter(i=>!i.data.book)],B=await quiz.boss(id,s.long,pool).catch(()=>null);if(B)box.append(B);box.append(...b.map(i=>exam.book(i,t,id)));if(q.length||!b.length)await quiz.list(box,q,id,t,pool);return}
  if(mine[0].data.exam)return quiz.list(box,mine,id,t,mine,k.id);
  if(k.id==='drill'&&mine.some(i=>i.data.plain))return quiz.list(box,mine,id,t,pool,'drill');
  if(k.id==='drill')return box.append(...mine.map(i=>i.data.prob?problems(i,t):i.data.book?exam.words(i,t,id):drills(i,t,id)));
  if(k.id==='video'){const own=mine.filter(i=>i.data.tt),[big,plain]=[mine.filter(i=>i.data.src),mine.filter(i=>!i.data.src&&!i.data.tt)];if(own.length)box.append(el('div',{class:'vids'},own.map(i=>card(i.data.tt))));box.append(...big.map(i=>(i.data.course?course:i.data.sets?lessons:chapters)(i,t)),...(plain.length?[el('div',{class:'vids'},plain.map(video(t)))]:[]));return}
  box.append(el('div',{class:'stack'},mine.map(i=>i.data.book?exam.marked(i,t):i.data.src?(i.data.laws?notes:i.data.papers?papers:i.data.solved?solved:i.data.marks?marks:k.id==='sum'?i.data.sheet?sheet:notes:spec)(i,t):doc(t)(i))))}
 await draw()}
