// ملخصات مكتوبة مرتبة على الفصول، ومقاطع مراجعة لكل فصل
import{el,store,say,count,mmss}from'./util.js';
import{json,player,fail}from'./study.js';
const S=Object.assign({ch:1},store.get('fz-notes',{})),keep=()=>store.set('fz-notes',S);
const ORD=['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر'];
const picks=(n,draw,w='الفصل')=>el('div',{class:'units chs',role:'group','aria-label':w==='الفصل'?'الفصول':'الوحدات'},Array.from({length:n},(_,i)=>el('button',{'aria-pressed':String(S.ch===i+1),onclick:()=>{S.ch=i+1;keep();draw()}},w+' '+(i+1))));
const name=(c,x,w)=>el('div',{class:'cname'},el('h3',{},w?`${w} ${S.ch}: ${c.t}`:`الفصل ${ORD[S.ch-1]}: ${c.t}`),el('p',{class:'muted'},x));
const box=it=>el('section',{class:'stack'+(it.visible?'':' draft')});

// المقاطع
export function chapters(it,t){
 const b=box(it);json(it.data.src).then(d=>{S.ch=Math.min(S.ch,d.ch.length);const all=d.ch.reduce((a,c)=>a+c.min,0);(function draw(){const c=d.ch[S.ch-1];
  b.replaceChildren(el('div',{},el('h2',{},it.title),el('p',{class:'muted'},`${it.data.by}. المنهج كله في ${Math.round(all/60)} ساعات تقريبًا.`)),picks(d.ch.length,draw),
   name(c,`${count(c.v.length,'مقطع','مقطعين','مقاطع')}، ${c.min} دقيقة`),el('div',{class:'vids'},c.v.map(v=>player(v.id,v.t,v.d))),...[t(it)].filter(Boolean))})()}).catch(e=>{console.error(e);b.append(fail())});
 return b}

// أول حرف يحدد نوع السطر: ! ملاحظة، ? السبب، > مثال، = قانون، + خطوة
const TAG={'!':['n','ملاحظة'],'?':['w','السبب'],'>':['x','مثال']};
const line=s=>{const g=TAG[s[0]];if(g)return el('li',{class:g[0]},el('b',{class:'tg'},g[1]),el('span',{},...say(s.slice(1))));
 const m=s.match(/^(==.+?==[^:{}]*):\s(.+)$/);return m?el('li',{class:'df'},...say(m[1]+': '),el('span',{class:'d'},...say(m[2]))):el('li',{},...say(s))};
const table=r=>{const w=el('div',{class:'tw',tabindex:r[0].length>3?0:null},el('table',{class:r[0].length>4?'nt big':'nt'},el('thead',{},el('tr',{},r[0].map(x=>el('th',{scope:'col'},...say(x))))),el('tbody',{},r.slice(1).map(q=>el('tr',{},q.map((x,i)=>el(i?'td':'th',i?{}:{scope:'row'},...say(x)))))))),h=el('p',{class:'muted small hint',hidden:true},'اسحب الجدول عشان تشوف باقيه.');
 new ResizeObserver(()=>{h.hidden=w.scrollWidth<=w.clientWidth+1}).observe(w);return el('div',{},w,h)};
export function body(l){
 return l.b.map(([h,...x])=>{const o=[];let list=null,kind='';
  const into=(tag,cls)=>{if(kind!==cls){list=el(tag,{class:cls});o.push(list);kind=cls}return list};
  for(const s of x){if(s.t){o.push(table(s.t));kind=''}else if(s[0]==='='&&s[1]!=='='){o.push(el('p',{class:'law'},...say(s.slice(1))));kind=''}else if(s[0]==='+')into('ol','st').append(el('li',{},...say(s.slice(1))));else into('ul','pt').append(line(s))}
  return el('section',{class:'nb'},el('h4',{},...say(h)),o)})}

export function notes(it,t){
 const b=box(it);json(it.data.src).then(d=>{const K=it.data.laws?it.id:it.subject;if((S.k||'chem')!==K){S.ch=1;S.k=K}S.ch=Math.min(S.ch,d.ch.length);let cover=false;(function draw(){
  const c=d.ch[S.ch-1];
  const lesson=(l,i)=>{const seat=el('div',{});
   const go=(v,k)=>el('button',{onclick:e=>{e.target.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===e.target)));seat.replaceChildren(player(v.id,'','',null,v.at,true))},'aria-pressed':'false'},l.own?`${k?'تكملته':'ملخصه في المقطع'}، من ${mmss(v.at*1e3)}`:`شرح الدرس${l.v.length>1?'، الجزء '+ORD[k]:''}`);
   const n=el('details',{class:'rule nts'},el('summary',{},el('b',{class:'nl',dir:'ltr'},l.n),el('span',{class:'lt'},l.t),l.p?el('span',{class:'muted small'},'صفحة '+l.p):null),
    el('div',{class:'rb'},el('p',{class:'clue'},it.data.laws?null:el('b',{},'الفكرة: '),...say(l.i)),l.own||!l.v||it.data.laws?null:el('p',{class:'muted small'},'ما كتب الأستاذ ملخص بخطه لهذا الدرس، فهذا الملخص من الكتاب.'),l.v?el('div',{class:'row jump'},l.v.map(go)):null,seat,...body(l),it.data.pick?el('div',{class:'row'},el('button',{class:'main',onclick:()=>{store.set('fz-pick',{m:'l',i:d.ch.flatMap(x=>x.l).indexOf(l)});location.hash='#'+it.data.pick}},'اختبرني في هذا الدرس')):null));
   if(!i)n.open=true;return n};
  const list=el('div',{class:'stack ls'},c.l.map(lesson));
  const hide=el('button',{'aria-pressed':'false',onclick:()=>{cover=!cover;list.classList.toggle('veil',cover);list.querySelectorAll('.on').forEach(x=>x.classList.remove('on'));hide.setAttribute('aria-pressed',String(cover));hide.textContent=cover?'أظهر التعاريف':'غطِّ التعاريف وسمّع'}},'غطِّ التعاريف وسمّع');cover=false;
  list.addEventListener('click',e=>{if(cover)e.target.closest('.df')?.classList.add('on')});
  b.replaceChildren(el('div',{class:'tip',role:'note'},el('b',{},'تنبيه: '),'هذا الملخص ليس من المعلم، فقط من طالب.'),el('div',{class:'bar2'},el('div',{},el('h2',{},it.title),el('p',{class:'muted'},it.data.by)),el('a',{class:'btn',href:d.pdf,target:'_blank',rel:'noopener'},it.data.laws?'كل القوانين PDF':'كل الملخص PDF')),
   picks(d.ch.length,draw,d.w),el('div',{class:'bar2'},name(c,it.data.laws?count(c.l.length,'قانون','قانونين','قوانين'):count(c.l.length,'درس','درسين','دروس'),d.w),it.data.laws?null:hide),list,...[t(it)].filter(Boolean))})()}).catch(e=>{console.error(e);b.append(fail())});
 return b}
