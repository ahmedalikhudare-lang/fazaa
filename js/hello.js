// كلمة أحمد بعد إنشاء الحساب، وبعد الموافقة يطلع فيديو الموقع. ما تروح إلا إذا ضغط «تمام، موافق»، وتنقرأ مرة ثانية من آخر الصفحة
import{el,store}from'./util.js';
import{api}from'./api.js';
import{film,seen}from'./ads.js';
export function hello(next){
 const ok=el('button',{class:'main',onclick:()=>{store.set('fz-hi',1);d.close();next?.()}},'تمام، موافق');
 const d=el('dialog',{class:'hello','aria-labelledby':'hi-t',onclose:()=>d.remove(),oncancel:e=>{if(!store.get('fz-hi'))e.preventDefault()}},
  el('h2',{id:'hi-t'},'يا هلا فيك'),
  el('div',{class:'say'},
   el('p',{},'قبل ما تبدأ، كلمة بيني وبينك. الملخصات والتحديدات اللي هنا اجتهاد شخصي مني ومن بعض الزملاء، وهذا اللي قدرت أسويه لكم.'),
   el('p',{},'لا تعتمد عليها اعتماد كامل، ',el('mark',{},'الكتاب هو المصدر الأول'),'. وإذا لقيت شي يختلف عن الكتاب، خذ كلام الكتاب.'),
   el('p',{},'ممكن يكون فيها خطأ أو نقص، وما أتحمل أي مسؤولية عن ذلك.'),
   el('p',{},'الله يوفقكم ويسهل عليكم.')),
  el('p',{class:'sign'},'أخوكم',el('b',{},'أحمد خضري')),ok);
 document.body.append(d);d.showModal();ok.focus({preventScroll:true});d.scrollTop=0}
// الفيديو يطلع مرة وحدة لكل واحد: الجديد بعد الموافقة، والباقي أول ما يدخل. اللي جاي من رابط تحدي ما نأخره
export const greet=()=>{if(document.querySelector('dialog'))return;if(api.me()&&!store.get('fz-hi'))hello(()=>seen()||film());else if(!seen()&&!location.hash.startsWith('#duel-'))film()};
