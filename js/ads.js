// قسم الإعلانات في الرئيسية، ومشغل فيديو الموقع
import{el}from'./util.js';
export function film(){
 const v=el('video',{src:'data/fazaa.mp4',poster:'data/fazaa.webp',controls:true,playsinline:'',preload:'auto','aria-label':'فيديو يعرّفك على الموقع'}),skip=el('button',{class:'main',onclick:()=>d.close()},'تخطي');
 const d=el('dialog',{class:'film','aria-label':'فيديو الموقع',onclose:()=>{v.pause();v.removeAttribute('src');v.load();d.remove()}},v,skip);
 v.addEventListener('ended',()=>skip.textContent='ادخل الموقع');
 document.body.append(d);d.showModal();skip.focus({preventScroll:true});
 // بعض الجوالات تمنع التشغيل بصوت لحاله، وقتها يبقى زر التشغيل ظاهر
 v.play().catch(()=>{})}
export const ads=()=>el('section',{class:'ads','aria-labelledby':'ads-t'},el('h2',{id:'ads-t'},'الإعلانات'),
 el('div',{class:'ad say'},el('div',{},el('h3',{},'نزل تحدي صديقك'),el('p',{},'اختر اختبار وصاحبك، ويطلع لكم نفس السؤال في نفس الوقت، ومعكم مايك.'),el('a',{class:'btn main',href:'#duel'},'ابدأ تحدي'))),
 el('div',{class:'ad say'},el('div',{},el('h3',{},'نزلت قوانين الكيمياء محلولة'),el('p',{},'كل قانون ومعادلة ومسألة، والحل خطوة خطوة.'),el('a',{class:'btn main',href:'#chem-laws'},'افتح القوانين'))),
 el('div',{class:'ad say'},el('div',{},el('h3',{},'نزل ملخص الكفايات واختباراتها'),el('p',{},'الوحدات الخمس في ملخص واحد مع تدريبات محلولة، واختبار لكل وحدة.'),el('a',{class:'btn main',href:'#kif-sum'},'افتح ملخص الكفايات'))),
 el('div',{class:'ad say'},el('div',{},el('h3',{},'تم تقليص تحديد الأحياء'),el('p',{},'انحذف الاختبار المقنن من كل الفصول، وصار عليك مراجعة الفصل بس. وإذا كنت منزّل ملف الـPDF نزّله من جديد.'),el('a',{class:'btn main',href:'#bio-spec'},'افتح تحديد الأحياء'))),
 el('div',{class:'ad say'},el('div',{},el('h3',{},'تم تحديث تحديد الإنجليزي'),el('p',{},'هذا التحديد النهائي الرسمي، ذاكر منه بس. وإذا كنت منزّل ملف الـPDF نزّله من جديد.'),el('a',{class:'btn main',href:'#eng-spec'},'افتح تحديد الإنجليزي'))),
 el('div',{class:'ad say'},el('div',{},el('h3',{},'تم تحديث تحديد الفيزياء'),el('p',{},'ذاكر من التحديد الجديد، وإذا كنت منزّل ملف الـPDF نزّله من جديد.'),el('a',{class:'btn main',href:'#phys'},'افتح تحديد الفيزياء'))),
 el('div',{class:'ad'},el('button',{class:'th','aria-label':'شغّل فيديو الموقع',onclick:film},el('img',{src:'data/fazaa.webp',alt:'',width:720,height:1280,loading:'lazy'})),
  el('div',{},el('h3',{},'شوف وش في الموقع بدقيقة'),el('p',{},'التحديدات والشروحات والتدريبات والاختبارات، كلها في فيديو واحد.'),el('button',{class:'main',onclick:film},'شغّل الفيديو'))));
