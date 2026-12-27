// مسائل الفيزياء: الفكرة، والاختصار، والمسألة محلولة، ومثالين بنفس الطريقة، وأرقام جديدة بلا نهاية
import{el,store}from'./util.js';
import{tx,steps}from'./mx.js';
import{IDEAS as L,bookQ,bookS}from'./ideas.js';
import{zoom}from'./study.js';
const S=Object.assign({id:L[0].id},store.get('fz-prob',{}));
const card=(k,q,s,cls='')=>el('article',{class:'phx '+cls},el('h4',{},k),el('p',{class:'phq',html:q}),el('div',{html:s}));
const shots=L.map(d=>({src:`data/phys/x/${d.id}.webp`,alt:`${d.t}، من الكتاب`,cap:`${d.book[0].k}، صفحة ${d.book[0].p}`}));
const shot=d=>{const i=L.indexOf(d);return el('button',{class:'phz','aria-label':'كبّر صورة المسألة من الكتاب',onclick:()=>zoom(shots,i)},el('img',{src:shots[i].src,alt:shots[i].alt,loading:'lazy'}))};
export const idea=d=>[
 el('div',{class:'phf',html:tx('$'+d.f+'$')}),
 el('section',{class:'phi'},el('h3',{},'الفكرة'),el('p',{html:tx(d.idea)})),
 el('section',{class:'phc'},el('h3',{},'الاختصار مع أي رقم'),el('ol',{},d.cut.map(c=>el('li',{html:tx(c)})))),
 el('h3',{class:'phh'},'المسألة من الكتاب'),
 ...d.book.map(b=>{const c=card(`${b.k}، صفحة ${b.p}`,tx(bookQ(d,b)),steps(bookS(d,b)),'bk');c.querySelector('.phq').before(shot(d));if(b.n)c.append(el('p',{class:'muted small',html:tx(b.n)}));return c}),
 el('h3',{class:'phh'},'نفسها بأرقام ثانية'),
 el('div',{class:'ph2'},d.ex.map((v,i)=>card('مثال '+(i+1),tx(d.q(v)),steps(d.s(v)))))];
const fresh=d=>{const box=el('div',{class:'phn'});
 (function draw(on){if(!on)return box.replaceChildren(el('p',{},'تبي تتأكد أنك فهمت؟ خذ أرقام جديدة وحلها بنفسك.'),el('button',{class:'main',onclick:()=>draw(1)},'أعطني أرقام جديدة'));
  const v=d.r(),sol=el('div',{hidden:true,html:steps(d.s(v))}),open=el('button',{class:'main',onclick:()=>{sol.hidden=false;open.remove()}},'شوف الحل');
  box.replaceChildren(el('p',{class:'phq',html:tx(d.q(v))}),sol,el('div',{class:'row'},open,el('button',{onclick:()=>draw(1)},'أرقام ثانية')))})();return box};
export function problems(it,t){
 const box=el('section',{class:'stack ph'+(it.visible?'':' draft')});
 (function draw(top){
  const k=Math.max(0,L.findIndex(d=>d.id===S.id)),d=L[k],go=(i,top=1)=>()=>{S.id=L[i].id;store.set('fz-prob',S);draw(top)},head=el('h2',{class:'pht'},d.t);
  box.replaceChildren(...[el('div',{},el('h2',{},it.title),el('p',{class:'muted'},it.data.note)),
   el('nav',{class:'phm','aria-label':'المسائل'},L.map((x,i)=>el('button',{'aria-pressed':String(i===k),onclick:go(i)},x.t))),
   el('div',{class:'phs'},head,...idea(d),fresh(d),
    el('div',{class:'row end'},k?el('button',{onclick:go(k-1)},'السابقة'):null,L[k+1]?el('button',{class:'main',onclick:go(k+1)},'التالية: '+L[k+1].t):el('a',{class:'btn main',href:`#${it.subject}-quiz`},'خلصتها، اختبرني'))),t(it)].filter(Boolean));
  if(top)head.scrollIntoView({block:'start'})})();
 return box}
