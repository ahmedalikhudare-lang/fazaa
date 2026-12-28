// الوحدة الرابعة في الرياضيات محلولة: أمثلة الكتاب و«تحقق من فهمك»، درس درس. المحتوى من tools/math/build4.py
import{el,store}from'./util.js';
import{json,fail}from'./study.js';
const S=Object.assign({l:0,hide:false},store.get('fz-u4',{})),keep=()=>store.set('fz-u4',S);
const prob=(p,hide)=>{const body=el('div',{class:'u4b'},el('div',{html:p.s}),p.a?el('p',{class:'u4a'},el('b',{},'الجواب: '),el('span',{html:p.a})):null,p.fig?el('div',{class:'u4f',html:p.fig}):null);
 const open=hide?el('button',{class:'line',onclick:()=>{body.hidden=false;open.remove()}},'شوف الحل'):null;body.hidden=!!hide;
 return el('article',{class:'u4p'},p.k||p.q?el('p',{class:'u4q'},p.k?el('b',{class:'no',dir:'ltr'},p.k):null,el('span',{html:p.q})):null,open,body)};
export const lesson=(l,hide)=>[
 el('section',{class:'u4r'},el('h3',{},'الزبدة قبل ما تحل'),el('ul',{},l.r.map(r=>el('li',{html:r})))),
 ...l.ex.map(e=>el('section',{class:'u4x'},
  el('header',{},el('h3',{},`مثال ${e.n}: ${e.t}`),el('span',{class:'muted small'},'صفحة '+e.p)),
  e.g?el('p',{class:'u4g',html:e.g}):null,el('div',{class:'u4ps'},e.parts.map(p=>prob(p))),
  el('div',{class:'u4c'},el('h4',{},'تحقق من فهمك'),e.cg?el('p',{class:'u4g',html:e.cg}):null,el('div',{class:'u4ps'},e.checks.map(p=>prob(p,hide))))))];
export function solved(it,t){
 const box=el('section',{class:'stack u4'+(it.visible?'':' draft')});
 json(it.data.src).then(d=>{(function draw(top){
  const l=d.l[S.l]||d.l[S.l=0],go=i=>()=>{S.l=i;keep();draw(1)},head=el('div',{class:'u4h'},el('b',{dir:'ltr'},l.n),el('h2',{},l.t));
  box.replaceChildren(el('div',{class:'bar2'},el('div',{},el('h2',{},it.title),el('p',{class:'muted'},it.data.note)),
    el('div',{class:'row'},el('button',{'aria-pressed':String(S.hide),onclick:()=>{S.hide=!S.hide;keep();draw()}},S.hide?'أظهر كل الحلول':'خبِّ حل «تحقق» وجرّب'),el('a',{class:'btn main',href:d.pdf,target:'_blank',rel:'noopener'},'الملف كامل PDF'))),
   el('div',{class:'u4l',role:'group','aria-label':'دروس الوحدة'},d.l.map((x,i)=>el('button',{'aria-pressed':String(i===S.l),'aria-label':`الدرس ${x.n}: ${x.t}`,onclick:go(i)},el('b',{dir:'ltr'},x.n),el('span',{},x.t)))),
   el('div',{class:'u4s'},head,...lesson(l,S.hide),
    el('div',{class:'row end'},el('a',{class:'btn main',href:`#${it.subject}-drill`},'تدرّب على الدرس'),d.l[S.l+1]?el('button',{onclick:go(S.l+1)},'الدرس التالي: '+d.l[S.l+1].t):null)),...[t(it)].filter(Boolean));
  if(top)head.scrollIntoView({block:'start'})})()}).catch(()=>box.replaceChildren(fail()));
 return box}

// الاختبارات الدورية محلولة، ورقة ورقة. المحتوى من tools/math/dawri.mjs
const D=Object.assign({p:0,hide:false},store.get('fz-dawri',{}));
export const paper=(x,hide)=>el('div',{class:'u4ps one'},x.q.map(q=>prob(q,hide)));
export function papers(it,t){
 const box=el('section',{class:'stack u4'+(it.visible?'':' draft')});
 json(it.data.src).then(d=>{(function draw(top){
  const x=d.p[D.p]||d.p[D.p=0],nx=d.p[D.p+1],go=i=>()=>{D.p=i;store.set('fz-dawri',D);draw(1)},head=el('div',{class:'u4h'},el('h2',{},x.t));
  box.replaceChildren(...[el('div',{class:'bar2'},el('div',{},el('h2',{},it.title),el('p',{class:'muted'},it.data.note)),
    el('div',{class:'row'},el('button',{'aria-pressed':String(D.hide),onclick:()=>{D.hide=!D.hide;store.set('fz-dawri',D);draw()}},D.hide?'أظهر كل الحلول':'خبِّ الحلول وجرّب'),el('a',{class:'btn main',href:d.pdf,target:'_blank',rel:'noopener'},'كلها PDF'))),
   el('div',{class:'u4l',role:'group','aria-label':'الاختبارات'},d.p.map((p,i)=>el('button',{'aria-pressed':String(i===D.p),onclick:go(i)},el('b',{},'الوحدة '+p.u),el('span',{},p.t)))),
   el('div',{class:'u4s'},head,x.also?el('p',{class:'muted'},x.also):null,paper(x,D.hide),
    el('div',{class:'row end'},el('a',{class:'btn main',href:`#${it.subject}-drill`},'تدرّب بأرقام ثانية'),nx?el('button',{onclick:go(D.p+1)},'التالي: '+nx.t):null)),t(it)].filter(Boolean));
  if(top)head.scrollIntoView({block:'start'})})()}).catch(e=>{console.error(e);box.replaceChildren(fail())});
 return box}
