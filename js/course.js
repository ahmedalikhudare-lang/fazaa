// شرح الكتاب كامل من يوتيوب: لكل درس شرح كامل، وشرح سريع، وحل «قيم نفسك»، وآخر الفصل مراجعة
import{el,store,count}from'./util.js';
import{player}from'./study.js';
const S=Object.assign({ch:1},store.get('fz-course',{}));
const WHO=[['h','محمد الحربي','الحربي، كامل'],['a','علي العنبري','العنبري، سريع'],['q','محمد الحربي','قيّم نفسك']];
const mins=list=>Math.round(list.reduce((n,t)=>{const p=t.split(':').map(Number);return n+(p.length>2?p[0]*60+p[1]:p[0])+p.at(-1)/60},0));
const M=n=>count(n,'دقيقة','دقيقتين','دقايق','دقيقة');

export function lesson(l,first='h'){
 const box=el('div',{class:'les'});
 (function show(k,move){
  const[id,len]=l[k],by=WHO.find(w=>w[0]===k)[1];
  const pick=el('div',{class:'pick',role:'group','aria-label':'مقاطع '+l.t},WHO.map(([w,,t])=>el('button',{'aria-pressed':String(w===k),onclick:()=>{if(w!==k)show(w,true)}},el('b',{},t),el('span',{},l[w][1]))));
  box.replaceChildren(player(id,[el('bdi',{class:'ln',dir:'ltr'},l.n),l.t],`${by}، ${len}، صفحة ${l.p} في الكتاب`,pick));
  if(move)pick.querySelector('[aria-pressed=true]').focus()})(first);
 return box}

export function course(it,t){
 const box=el('section',{class:'stack'+(it.visible?'':' draft')});
 fetch(it.data.src,{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{(function draw(move){
  const c=d.chapters.find(c=>c.n===S.ch)||d.chapters[0],total=d.chapters.reduce((n,c)=>n+c.l.length,0);
  const chs=el('div',{class:'secs chaps',role:'group','aria-label':'الفصول'},d.chapters.map(x=>el('button',{class:'sec','aria-pressed':String(x===c),onclick:()=>{S.ch=x.n;store.set('fz-course',S);draw(true)}},el('b',{},'الفصل '+x.n),el('span',{},x.t))));
  box.replaceChildren(...[el('div',{},el('h2',{},it.title),el('p',{class:'muted'},`${count(total,'درس','درسين','دروس','درس')} بترتيب الكتاب. كل درس له شرح كامل من محمد الحربي، وشرح سريع من علي العنبري إذا وقتك ضيق.`)),chs,
   el('p',{class:'uname'},`الفصل ${c.n}: ${c.t}`),
   el('p',{class:'muted small'},`${count(c.l.length,'درس','درسين','دروس','درس')}. الكامل ${M(mins(c.l.map(l=>l.h[1])))}، والسريع ${M(mins(c.l.map(l=>l.a[1])))}.`),
   el('div',{class:'vids'},c.l.map(lesson)),
   el('h3',{class:'uname'},'خلصت الفصل؟ راجعه كله بمقطع واحد'),el('div',{class:'vids rev'},player(c.r[0],`مراجعة الفصل ${c.n}: ${c.t}`,'محمد الحربي، '+c.r[1])),t(it)].filter(Boolean));
  if(move)chs.querySelector('[aria-pressed=true]').focus()})()}).catch(e=>{console.error(e);box.append(el('p',{class:'err'},'ما قدرنا نفتح الشروحات. حدّث الصفحة وجرب مرة ثانية.'))});
 return box}
