// نقاط التركيز: الفكرتين اللي تحتاج شغل من الوحدة الأولى. الرسمات من نماذج الدوري الأول نفسها، وما فيها غيرها
import{el}from'./util.js';
import{json,fail}from'./study.js';
import{ask,read}from'./media.js';
import{lesson}from'./course.js';
import{tx}from'./mx.js';
import'./outside.js';
const F=[
{n:'1-4',t:'المتباينة من الرسمة (سؤال 9)',s:'المتباينة',w:['شف الخط: متصل يعني $≤$ أو $≥$، ومتقطع يعني $<$ أو $>$. كذا يروح خيارين.','خذ نقطة من داخل التظليل، وعوضها في الخيارين الباقية. اللي يطلع صح هو الجواب.','أسهل نقطة $(0,0)$ إذا كانت مظللة.'],
 q:[['q9a','خط متصل، و $(0,0)$ مظللة','$0≥0-5$ صح','$y≥x-5$','C','4أ و 7أ'],['q9b','خط متقطع، خذ $(6,6)$','$6+6>6$ صح','$x+y>6$','D','4ب و 5ب و 6أ و 7ب'],['q9c','خط متصل، خذ $(-2,0)$','$4(-2)+0≤-1$ صح','$4x+y≤-1$','A','5أ و 6ب']]},
{n:'1-6',t:'القيمة العظمى والصغرى (سؤال 10)',s:'العظمى والصغرى',w:['خذ زوايا المنطقة المظللة بس، مو أي نقطة من داخلها.','اكتب الدالة في الآلة، واضغط CALC، وعوض كل زاوية: X وبعده Y.','العظمى أكبر ناتج، والصغرى أصغر ناتج. الخيارات ما تعوضها، تقارن فيها بس.'],
 q:[['q10a','$4x-3y$ عند $(0,0)$ و $(4,0)$ و $(0,2)$','0 و 16 و $-6$','العظمى 16، والصغرى $-6$','A / D','العظمى في 4أ و 7أ، والصغرى في 4ب و 7ب'],['q10b','$4x+3y$ عند $(4,0)$ و $(4,9)$ و $(1,9)$','16 و 43 و 31','العظمى 43، والصغرى 16','D / A','العظمى في 5أ و 6ب، والصغرى في 5ب و 6أ']]},
{n:'1-2',t:'أي علاقة تمثل دالة (سؤال 7)',v:'func',w:['شف الرقم الأول بس من كل زوج، يعني $x$.','تكرر $x$ مع رقمين مختلفين؟ مو دالة.','ما تكرر ولا $x$؟ دالة. وتكرار $y$ عادي.'],
 q:[['$(2,1),(2,5),(1,2),(3,6)$','الـ 2 تكررت: مرة مع 1 ومرة مع 5','','مو دالة','A','5ب و 6أ'],['$(2,1),(-2,5),(1,2),(3,5)$','الأوائل: 2 و $-2$ و 1 و 3، ولا واحد تكرر','الـ 5 تكررت في $y$، وهذا عادي','دالة، وهي الجواب','B','5ب و 6أ'],['$(2,1),(2,3),(1,2),(3,6)$','الـ 2 تكررت: مرة مع 1 ومرة مع 3','','مو دالة','C','5ب و 6أ']]}];
const vid=(v,t)=>el('video',{class:'c4-f',src:`data/math/focus/${v}.mp4`,poster:`data/math/focus/${v}.webp`,controls:true,playsinline:'',preload:'none','aria-label':t});
const pic=p=>p[0]==='$'?el('b',{class:'fo-t',html:tx(p)}):el('img',{src:`data/math/focus/${p}.webp`,alt:'رسمة السؤال',loading:'lazy'});
// الشروحات ورا بعض في مشغل واحد. يوتيوب نفسه ينقل للي بعده، والزر ينقلك لأي شرح
function series(P){
 const fr=el('div',{class:'fr'}),T=P.map(([,t])=>{const[m,s]=t.split(':').map(Number);return m*60+s}),all=Math.round(T.reduce((a,b)=>a+b)/60);let f=null;
 const on=i=>B.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
 const go=i=>{const rest=P.slice(i+1).map(p=>p[0]).join();f=el('iframe',{src:`https://www.youtube-nocookie.com/embed/${P[i][0]}?autoplay=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(location.origin)}${rest?'&playlist='+rest:''}`,title:'شرح العنبري',allow:'autoplay; encrypted-media; picture-in-picture; fullscreen',allowfullscreen:true,referrerpolicy:'strict-origin-when-cross-origin',onload:e=>ask(e.target,{event:'listening'})});fr.replaceChildren(f);on(i)};
 const B=P.map(([,t,who,what],i)=>el('button',{'aria-pressed':'false',onclick:()=>go(i)},el('b',{},`${i+1}. ${who}`),el('span',{},what),el('span',{},t)));
 const msg=e=>{if(f&&!f.isConnected)return removeEventListener('message',msg);if(!f||e.source!==f.contentWindow)return;const i=P.findIndex(p=>p[0]===read(e)?.info?.videoData?.video_id);if(i>=0)on(i)};addEventListener('message',msg);
 fr.append(el('img',{src:`https://i.ytimg.com/vi/${P[0][0]}/hqdefault.jpg`,alt:'',onerror:e=>e.target.remove()}),el('button',{class:'play','aria-label':'شغّل شرح العنبري',onclick:()=>go(0)}));
 return el('article',{class:'vid fo-v'},fr,el('h3',{},'شرح العنبري للفكرتين ورا بعض'),el('p',{class:'muted small'},`${all} دقيقة. اضغط مرة وحدة، وإذا خلص الأول يبدأ الثاني. من ترس يوتيوب خل السرعة 1.5 وتصير ${Math.round(all/1.5)} دقيقة.`),el('div',{class:'pick'},B))}
export function focus(it){
 const H=(t,x,c)=>el(t,{class:c||null,html:tx(x)}),box=el('section',{class:'stack'},el('div',{},el('h2',{},it.title),el('p',{class:'muted'},'الوحدة الثالثة بالآلة، و3 أفكار من الوحدة الأولى. شف الشرح، وبعدها حل بنفسك.')));
 json(it.data.src).then(d=>{const L=d.chapters.flatMap(c=>c.l);
  const an=series(F.filter(f=>f.s).flatMap(f=>{const l=L.find(l=>l.n===f.n);return[[...l.a,'علي العنبري',f.s]]}));
  box.append(el('div',{class:'stack fo-i'},el('h3',{class:'uname'},'الوحدة الثالثة بالآلة، سؤال سؤال'),vid('unit3','الوحدة الثالثة بالآلة'),el('p',{class:'muted small'},'نموذج 22 كامل، 11 سؤال في 3 دقايق وربع. بعده حل نموذج 4/ب بنفس الخطوات.')));
  box.append(el('div',{class:'stack fo-i'},el('h3',{class:'uname'},'الفكرتين بمقطع واحد'),vid('idea','الفكرتين على رسمات الاختبار'),el('p',{class:'muted small'},'سؤال 9 وسؤال 10 بس، محلولة على رسمات الاختبار نفسها. دقيقتين ونص.')),
   ...F.map(f=>el('div',{class:'stack fo-i'},el('h3',{class:'uname'},el('bdi',{dir:'ltr'},f.n),' '+f.t),
   el('div',{class:'fo-g'},f.s?null:vid(f.v,f.t),
    el('div',{class:'ot-w'},el('h4',{},'الطريقة'),el('ol',{},f.w.map(x=>H('li',x))))),
   el('h4',{},f.s?'رسمات الاختبار نفسها':'خيارات الاختبار نفسها'),
   el('div',{class:'fo-q'},f.q.map(([p,a,b,c,l,m])=>el('details',{class:'rule'},el('summary',{},pic(p),el('span',{},'شوف الحل')),
    el('div',{class:'rb'},H('p',a),b?H('p',b):null,el('p',{class:'c4-a'},H('b',c),' ',el('bdi',{dir:'ltr'},`(${l})`)),el('p',{class:'muted small'},m))))),f.s?null:el('div',{class:'ot-v'},lesson(L.find(l=>l.n===f.n),'a')))),el('details',{class:'rule'},el('summary',{},'تبي الدرسين كاملة من العنبري؟'),el('div',{class:'rb'},an)))}).catch(e=>{console.error(e);box.append(fail())});
 return box}
