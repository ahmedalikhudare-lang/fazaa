// ملخص كل وحدة: الجملة مفككة قطع، والأصفر هو اللي ينحفظ
import{el,store,say}from'./util.js';
import{json,fail}from'./study.js';
const S=Object.assign({u:1},store.get('fz-sheet',{})),keep=()=>store.set('fz-sheet',S);
// "*was=was / were" : النجمة يعني تنحفظ، واللي بعد = اسم القطعة
const tile=s=>{const k=s[0]==='*',[w,n]=s.slice(k?1:0).split('=');return el('span',{class:'tl'+(k?' k cv':n?' n':'')},el('b',{},w),n?el('small',{},n):null)};
const sent=([a,s])=>el('li',{},el('span',{class:'lb'},...say(a)),el('span',{class:'tr',dir:'ltr'},s.split('|').flatMap(x=>/[*=]/.test(x)?tile(x):x.split(' ').map(tile))));
const list=([a,s])=>{const k=a[0]==='*';return el('li',{},el('span',{class:'lb'+(k?' k':''),dir:/[A-Za-z]/.test(a)&&k?'ltr':null},...say(k?a.slice(1):a)),el('span',{class:'ws',dir:'ltr'},s))};
const mean=([a,b])=>{const[m,x]=b.split(': ');return el('li',{},el('b',{dir:'ltr'},a),el('span',{class:'cv'},m),x?el('small',{class:'muted',dir:'ltr'},x):null)};
const rule=r=>el('article',{class:'ur'},el('header',{},el('h4',{dir:'ltr'},r.en),el('p',{},el('b',{},...say(r.ar)),el('span',{class:'muted small'},'صفحة '+r.p))),el('p',{class:'uw'},...say(r.w)),
 r.s?el('ul',{class:'us'},r.s.map(sent)):null,r.li?el('ul',{class:'ul'},r.li.map(list)):null,r.mean?el('ul',{class:'um'},r.mean.map(mean)):null,r.z?el('p',{class:'uz'},el('b',{},'انتبه: '),...say(r.z)):null);
const mark=e=>e.split(/(==.+?==|\s\(\w+\)$)/).filter(Boolean).map(x=>x[0]==='='?el('mark',{class:'cv'},x.slice(2,-2)):x[1]==='('?el('span',{class:'muted'},x):x);
const sec=(t,...x)=>el('section',{class:'uq'},el('h3',{},t),...x);
// ورقة وحدة كاملة. نفسها تنطبع في ملف PDF
export function unit(d){
 return[el('div',{class:'ut'},el('b',{class:'no'},d.u),el('div',{},el('p',{},'ملخص الوحدة '+d.u),el('h2',{dir:'ltr'},d.t))),
  sec('إذا شفت كذا، اختر كذا',el('ul',{class:'ue'},d.see.map(([a,b])=>el('li',{},el('span',{},...say(a)),el('b',{class:'cv',dir:/^[^\u0600-\u06ff]/.test(b)?'ltr':null},b))))),
  sec('القواعد',el('p',{class:'ug',dir:'ltr'},[['V1','go'],['V2','went'],['V3','gone'],['V-ing','going']].map(([a,b])=>el('span',{},el('b',{},a),' '+b))),el('div',{class:'urs'},d.r.map(rule))),
  d.words.length?sec('الكلمات المحددة',...d.words.map(w=>el('div',{class:'uwd'},el('p',{class:'muted small'},el('bdi',{class:'en'},w.t),'، صفحة '+w.p),el('ul',{class:'uv'},w.w.map(([a,b,c])=>el('li',{},el('b',{dir:'ltr'},a),el('span',{class:'cv',dir:'ltr'},b),el('span',{class:'cv a'},c))))))):null,
  d.read?sec('القطعة',el('p',{class:'muted small'},el('bdi',{class:'en'},d.read.t),'، صفحة '+d.read.p),el('ol',{class:'up'},d.read.b.map(([a,b])=>el('li',{},el('p',{dir:'ltr'},a),el('p',{class:'muted small'},b))))):null,
  d.ex.length?sec('تمارين الكتاب المحددة، محلولة',el('ol',{class:'ux',dir:'ltr'},d.ex.map(e=>el('li',{},...mark(e))))):null].filter(Boolean)}

export function sheet(it,t){
 const box=el('section',{class:'stack'+(it.visible?'':' draft')});
 json(it.data.src).then(d=>{(function draw(){
  const u=d.units.find(x=>x.u===S.u)||d.units[0],paper=el('div',{class:'paper'},unit(u));let on=false;
  const flip=e=>{const c=on&&e.target.closest('.cv');if(c&&(e.type==='click'||e.key==='Enter'||e.key===' ')){e.preventDefault();c.classList.toggle('on')}};
  paper.addEventListener('click',flip);paper.addEventListener('keydown',flip);
  const help=el('p',{class:'muted small',hidden:true},'اضغط على أي مربع مخفي يطلع لك جوابه.');
  const hide=el('button',{'aria-pressed':'false',onclick:()=>{on=!on;paper.classList.toggle('veil2',on);help.hidden=!on;hide.setAttribute('aria-pressed',String(on));hide.textContent=on?'أظهر الكل':'خبِّ الأجوبة واختبر نفسك';paper.querySelectorAll('.cv').forEach(c=>{c.classList.remove('on');on?c.setAttribute('tabindex','0'):c.removeAttribute('tabindex')})}},'خبِّ الأجوبة واختبر نفسك');
  box.replaceChildren(el('div',{class:'tip',role:'note'},el('b',{},'تنبيه: '),'هذا الملخص ليس من المعلم، فقط من طالب.'),el('div',{class:'bar2'},el('h2',{},it.title),el('div',{class:'row'},hide,el('a',{class:'btn',href:d.pdf,target:'_blank',rel:'noopener'},'كل الوحدات PDF'))),
   el('div',{class:'units',role:'group','aria-label':'الوحدات'},d.units.map(x=>el('button',{'aria-pressed':String(x===u),onclick:()=>{S.u=x.u;keep();draw()}},'الوحدة '+x.u))),help,el('div',{class:'uj',role:'group','aria-label':'روح للقسم'},[...paper.querySelectorAll('.uq')].slice(1).map(q=>el('button',{onclick:()=>q.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})},q.querySelector('h3').textContent.split(' ')[0]))),paper,...[t(it)].filter(Boolean))})()}).catch(e=>{console.error(e);box.append(fail())});
 return box}
