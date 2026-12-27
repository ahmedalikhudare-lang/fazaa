// تحديد الفيزياء: صفحات الكتاب نفسه والمحدد مظلل عليها. ست أرقام للفصول، وتحتها الصفحات بس
import{el,store}from'./util.js';
import{json,fail,zoom}from'./study.js';
export function marks(it,t){
 const box=el('section',{class:'stack ph'+(it.visible?'':' draft')});let k=store.get('fz-marks',{}).c||0;
 json(it.data.src).then(d=>{(function draw(top){
  const c=d.c[k]||d.c[k=0],nx=d.c[k+1],go=i=>()=>{k=i;store.set('fz-marks',{c:k});draw(1)},z=c.p.map(p=>({src:p.src,alt:`صفحة ${p.p} من الكتاب، ${p.l}`,cap:'صفحة '+p.p})),head=el('h3',{class:'pht'},`الفصل ${c.n}: ${c.t}`);
  box.replaceChildren(...[el('div',{class:'pha'},el('h2',{},it.title),el('a',{class:'btn line',href:d.pdf,target:'_blank',rel:'noopener'},'نزّله PDF')),
   el('nav',{class:'phk','aria-label':'الفصول'},d.c.map((x,i)=>el('button',{'aria-pressed':String(i===k),'aria-label':`الفصل ${x.n}: ${x.t}`,onclick:go(i)},x.n))),head,
   el('div',{class:'php'},z.map((x,i)=>el('figure',{},el('button',{'aria-label':'كبّر صفحة '+c.p[i].p,onclick:()=>zoom(z,i)},el('img',{src:x.src,alt:x.alt,loading:i?'lazy':'eager'})),el('figcaption',{},x.cap)))),
   nx?el('button',{class:'main phw',onclick:go(k+1)},`الفصل ${nx.n}: ${nx.t}`):el('a',{class:'btn main phw',href:`#${it.subject}-drill`},'روح للمسائل'),t(it)].filter(Boolean));
  if(top)box.scrollIntoView({block:'start'})})()}).catch(e=>{console.error(e);box.replaceChildren(fail())});
 return box}
