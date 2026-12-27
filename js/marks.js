// تحديد الفيزياء: المحدد من الكتاب مكتوب ومظلل، صفحة صفحة، ومعه صورة الصفحة نفسها
import{el,store}from'./util.js';
import{json,fail,zoom}from'./study.js';
const S=Object.assign({c:0,hide:false,v:'text'},store.get('fz-marks',{})),keep=()=>store.set('fz-marks',S);
const block=b=>typeof b==='string'?el('p',{html:b}):b.q?el('div',{class:'phb'},el('p',{html:b.q}),el('a',{class:'btn main phgo',href:'#phys-drill',onclick:()=>store.set('fz-prob',{id:b.id})},'شوف حلها والاختصار')):b.f?el('div',{class:'phl'},el('b',{},b.n),el('span',{html:b.f}),b.k?el('small',{html:b.k}):null):b.e?el('p',{class:'phe'},el('b',{},'ببساطة: '),el('span',{html:b.e})):
 b.x?el('p',{class:'phw'},el('b',{},'انتبه: '),el('span',{html:b.x})):b.tb?el('div',{class:'pho'},el('table',{},el('thead',{},el('tr',{},b.tb[0].map(c=>el('th',{html:c})))),el('tbody',{},b.tb.slice(1).map(r=>el('tr',{},r.map(c=>el('td',{html:c}))))))):null;
export const chapter=(c,pic)=>c.p.map((p,i)=>el('article',{class:'php'},el('header',{},p.p?el('b',{class:'phg'},'صفحة '+p.p):null,el('h3',{},p.l),pic?el('button',{class:'line','aria-label':'صورة الصفحة من الكتاب: '+p.l,onclick:()=>pic(i)},'الصورة'):null),el('div',{class:'phb'},p.b.map(block))));
export function marks(it,t){
 const box=el('section',{class:'stack ph'+(it.visible?'':' draft')});
 json(it.data.src).then(d=>{(function draw(top){
  const c=d.c[S.c]||d.c[S.c=0],go=i=>()=>{S.c=i;keep();draw(1)},head=el('h2',{class:'pht'},`الفصل ${c.n}: ${c.t}`);
  const book=S.v==='book',P=book?c.p.filter((p,i)=>!p.e||c.p.findIndex(x=>x.e===p.e)===i):c.p,z=P.map(p=>({src:(!book&&p.x?p.img:p.e)||p.img,alt:`${p.l}، من الكتاب`,cap:p.p?'صفحة '+p.p:p.l})),body=el('div',{class:'phs'+(S.hide&&!book?' blind':'')},head,...(book?[el('div',{class:'sheets'},P.map((p,i)=>el('figure',{},el('button',{'aria-label':'كبّر: '+p.l,onclick:()=>zoom(z,i)},el('img',{src:z[i].src,alt:z[i].alt,loading:i?'lazy':'eager'})),el('figcaption',{},el('b',{},p.p?'صفحة '+p.p:p.l),p.p?el('p',{},p.l):null))))]:chapter(c,i=>zoom(z,i))));
  if(S.hide&&!book)body.querySelectorAll('mark').forEach(m=>{m.tabIndex=0;m.setAttribute('role','button');m.setAttribute('aria-label','مغطى، اضغط يطلع');const f=()=>{m.classList.add('on');m.removeAttribute('role');m.removeAttribute('aria-label')};m.onclick=f;m.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f()}}});
  body.append(el('div',{class:'row end'},el('a',{class:'btn main',href:`#${it.subject}-quiz`},'اختبر نفسك'),d.c[S.c+1]?el('button',{onclick:go(S.c+1)},`الفصل ${d.c[S.c+1].n}: ${d.c[S.c+1].t}`):el('a',{class:'btn',href:`#${it.subject}-drill`},'روح للمسائل')));
  box.replaceChildren(...[el('div',{class:'bar2'},el('div',{},el('h2',{},it.title),el('p',{class:'muted'},it.data.note)),el('div',{class:'row'},book?null:el('button',{'aria-pressed':String(S.hide),onclick:()=>{S.hide=!S.hide;keep();draw()}},S.hide?'أظهر المحدد':'غطِّ المحدد وسمّع'),el('a',{class:'btn main',href:book&&d.book||d.pdf,target:'_blank',rel:'noopener'},'الملف كامل PDF'))),
   el('div',{class:'seg',role:'group','aria-label':'طريقة العرض'},[['text','مكتوب'],['book','من الكتاب نفسه']].map(([v,n])=>el('button',{'aria-pressed':String(S.v===v),onclick:()=>{S.v=v;keep();draw()}},n))),
   el('nav',{class:'phk','aria-label':'الفصول'},d.c.map((x,i)=>el('button',{'aria-pressed':String(i===S.c),onclick:go(i)},el('b',{},x.n),el('span',{},x.t)))),
   S.hide&&!book?el('p',{class:'muted'},'قل المغطى في نفسك، وبعدها اضغط عليه يطلع.'):null,body,t(it)].filter(Boolean));
  if(top)head.scrollIntoView({block:'start'})})()}).catch(e=>{console.error(e);box.replaceChildren(fail())});
 return box}
