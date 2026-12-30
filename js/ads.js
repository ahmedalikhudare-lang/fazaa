// إعلانات الرئيسية، ومشغل فيديو الموقع
import{el,store}from'./util.js';
import{ICON}from'./icons.js';
// كل ما نزل فيديو جديد نغيّر الاسم، فيطلع للكل مرة وحدة من جديد
const SEEN='fz-film-3',LAST='fazaa-3d';
export const seen=()=>!!store.get(SEEN);
export function film(name=LAST){
 if(document.querySelector('dialog.film'))return;
 const v=el('video',{src:`data/${name}.mp4`,poster:`data/${name}.webp`,controls:true,playsinline:'',preload:'auto','aria-label':'فيديو مميزات الموقع'}),skip=el('button',{class:'main',onclick:()=>d.close()},'تخطي'),loud=el('button',{class:'loud',hidden:true,onclick:()=>{v.muted=false;v.currentTime=0;v.play().catch(()=>{});loud.hidden=true}},'شغّل الصوت');
 const d=el('dialog',{class:'film','aria-label':'فيديو الموقع',onclose:()=>{if(name===LAST)store.set(SEEN,1);v.pause();v.removeAttribute('src');v.load();d.remove()}},v,el('div',{class:'fb'},loud,skip));
 v.addEventListener('ended',()=>skip.textContent='ادخل الموقع');v.addEventListener('timeupdate',()=>{if(v.currentTime>5&&name===LAST)store.set(SEEN,1)});v.addEventListener('volumechange',()=>{if(!v.muted)loud.hidden=true});
 document.body.append(d);d.showModal();skip.focus({preventScroll:true});
 // المتصفح يمنع الصوت قبل أول ضغطة، فيبدأ بدون صوت ومعه زر
 v.play().catch(()=>{if(!d.isConnected)return;v.muted=true;loud.hidden=false;v.play().catch(()=>{})})}
// مكان واحد صغير، والإعلانات تطلع فيه بالدور
const NEWS=[['شوف الجديد','ذاكر مع خويك وتحداه، فيديو 28 ثانية',()=>film(),'ad/film'],
 ['ذاكر مع خويك','مكالمة صوت، وتشوف صفحته وهو يذاكر','#study','ad/study'],
 ['تحدي صديقك','نفس السؤال لكم الاثنين، ومعكم مايك','#duel','ad/duel'],
 ['قوانين الكيمياء محلولة','كل قانون ومسألة خطوة خطوة','#chem-laws','ad/laws'],
 ['ملخص الكفايات واختباراتها','الوحدات الخمس في ملخص واحد','#kif-sum','ad/kif'],
 ['تقلص تحديد الأحياء','صار عليك مراجعة الفصل بس. نزّل الـPDF من جديد','#bio-spec','ad/bio'],
 ['تحديد الإنجليزي النهائي','ذاكر منه بس. نزّل الـPDF من جديد','#eng-spec','ad/eng'],
 ['تحديد الفيزياء الجديد','نزّل الـPDF من جديد','#phys','ad/phys'],
 ['شوف المميزات كاملة','فيديو أقل من دقيقة',()=>film('fazaa2'),'ad/film2']];
export function ads(){
 let i=0,iv=0;const n=NEWS.length,num=el('span',{class:'num',dir:'ltr'}),
  all=NEWS.map(([t,p,h,pic])=>{const c=[el('b',{},t),el('span',{},p)];if(document.documentElement.dataset.dev)c.push(el('span',{class:'shot','aria-hidden':'true'},el('img',{src:`data/${pic}.webp`,alt:'',loading:'lazy'})));const f=typeof h==='function';if(f)c.push(el('i',{html:ICON.play}));return f?el('button',{class:'slide vid',onclick:h},c):el('a',{class:'slide',href:h},c)});
 const show=k=>{i=(k+n)%n;all.forEach((a,j)=>{a.classList.toggle('on',j===i);a.inert=j!==i});num.textContent=`${i+1} / ${n}`},stop=()=>{clearInterval(iv);iv=0},by=d=>()=>{stop();show(i+d)};
 const box=el('section',{class:'ads','aria-label':'الجديد'},el('div',{class:'slides'},all),el('div',{class:'turn'},el('button',{'aria-label':'الإعلان السابق',class:'prev',html:ICON.go,onclick:by(-1)}),num,el('button',{'aria-label':'الإعلان التالي',html:ICON.go,onclick:by(1)})));
 show(0);
 // يتقلب لحاله، ويوقف لو قلّبت بيدك أو كنت واقف عليه
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches)iv=setInterval(()=>{if(!box.isConnected)return stop();if(!document.hidden&&!document.querySelector('dialog')&&!box.matches(':hover,:focus-within'))show(i+1)},5000);
 return box}
