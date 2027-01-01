// نقاط التركيز: الفكرتين اللي تحتاج شغل من الوحدة الأولى. الرسمات من نماذج الدوري الأول نفسها، وما فيها غيرها
import{el}from'./util.js';
import{json,fail}from'./study.js';
import{lesson}from'./course.js';
import{tx}from'./mx.js';
import'./outside.js';
const F=[
{n:'1-4',t:'المتباينة من الرسمة (سؤال 9)',v:'ineq',w:['شف الخط: متصل يعني $≤$ أو $≥$، ومتقطع يعني $<$ أو $>$. كذا يروح خيارين.','خذ نقطة من داخل التظليل، وعوضها في الخيارين الباقية. اللي يطلع صح هو الجواب.','أسهل نقطة $(0,0)$ إذا كانت مظللة.'],
 q:[['q9a','خط متصل، و $(0,0)$ مظللة','$0≥0-5$ صح','$y≥x-5$','C','4أ و 7أ'],['q9b','خط متقطع، خذ $(6,6)$','$6+6>6$ صح','$x+y>6$','D','4ب و 5ب و 6أ و 7ب'],['q9c','خط متصل، خذ $(-2,0)$','$4(-2)+0≤-1$ صح','$4x+y≤-1$','A','5أ و 6ب']]},
{n:'1-6',t:'القيمة العظمى والصغرى (سؤال 10)',v:'maxmin',w:['خذ زوايا المنطقة المظللة بس، مو أي نقطة من داخلها.','اكتب الدالة في الآلة، واضغط CALC، وعوض كل زاوية: X وبعده Y.','العظمى أكبر ناتج، والصغرى أصغر ناتج. الخيارات ما تعوضها، تقارن فيها بس.'],
 q:[['q10a','$4x-3y$ عند $(0,0)$ و $(4,0)$ و $(0,2)$','0 و 16 و $-6$','العظمى 16، والصغرى $-6$','A / D','العظمى في 4أ و 7أ، والصغرى في 4ب و 7ب'],['q10b','$4x+3y$ عند $(4,0)$ و $(4,9)$ و $(1,9)$','16 و 43 و 31','العظمى 43، والصغرى 16','D / A','العظمى في 5أ و 6ب، والصغرى في 5ب و 6أ']]}];
export function focus(it){
 const H=(t,x,c)=>el(t,{class:c||null,html:tx(x)}),box=el('section',{class:'stack'},el('div',{},el('h2',{},it.title),el('p',{class:'muted'},'فكرتين من الوحدة الأولى. شف المقطع، وبعدها غطِّ الجواب وحل الرسمة بنفسك.')));
 json(it.data.src).then(d=>{const L=d.chapters.flatMap(c=>c.l);
  box.append(...F.map(f=>el('div',{class:'stack fo-i'},el('h3',{class:'uname'},el('bdi',{dir:'ltr'},f.n),' '+f.t),
   el('div',{class:'fo-g'},el('video',{class:'c4-f',src:`data/math/focus/${f.v}.mp4`,poster:`data/math/focus/${f.v}.webp`,controls:true,playsinline:'',preload:'none','aria-label':f.t}),
    el('div',{class:'ot-w'},el('h4',{},'الطريقة'),el('ol',{},f.w.map(x=>H('li',x))))),
   el('h4',{},'رسمات الاختبار نفسها'),
   el('div',{class:'fo-q'},f.q.map(([p,a,b,c,l,m])=>el('details',{class:'rule'},el('summary',{},el('img',{src:`data/math/focus/${p}.webp`,alt:'رسمة السؤال',loading:'lazy'}),el('span',{},'شوف الحل')),
    el('div',{class:'rb'},H('p',a),H('p',b),el('p',{class:'c4-a'},H('b',c),' ',el('bdi',{dir:'ltr'},`(${l})`)),el('p',{class:'muted small'},m))))),
   el('h4',{},'الشرح كامل'),el('div',{class:'ot-v'},lesson(L.find(l=>l.n===f.n),'a')))))}).catch(e=>{console.error(e);box.append(fail())});
 return box}
