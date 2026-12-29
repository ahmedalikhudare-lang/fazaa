import{el,count}from'./util.js';
import{subject}from'./subjects.js';
// جدول اختبارات ثاني ثانوي، الفترة الأولى 1448. الأوقات بتوقيت الرياض
const T=[['math','الأحد','25 رجب','3 يناير','رياضيات 2','7:30','10:00','صباحًا','2027-01-03'],
 ['kif','الأحد','25 رجب','3 يناير','كفايات لغوية 2','10:15','12:45','ظهرًا','2027-01-03'],
 ['eng','الإثنين','26 رجب','4 يناير','إنجليزي 2','7:30','10:00','صباحًا','2027-01-04'],
 ['chem','الثلاثاء','27 رجب','5 يناير','كيمياء 2','7:30','10:00','صباحًا','2027-01-05'],
 ['phys','الأربعاء','28 رجب','6 يناير','فيزياء 2','7:30','10:00','صباحًا','2027-01-06'],
 ['bio','الخميس','29 رجب','7 يناير','أحياء 2','7:30','10:00','صباحًا','2027-01-07']];
const end=r=>Date.parse(r[8]+'T'+r[6].padStart(5,'0')+':00+03:00'),riyadh=t=>new Date(t).toLocaleDateString('en-CA',{timeZone:'Asia/Riyadh'});
export function coming(){const now=Date.now(),next=T.find(r=>end(r)>now),left=next&&Math.round((Date.parse(next[8])-Date.parse(riyadh(now)))/864e5);return{next,left,when:left===0?'اليوم':left===1?'بكرة':left&&'باقي '+count(left,'يوم','يومين','أيام')}}
export function jadwal(){
 const now=Date.now(),{next,when}=coming();
 const row=r=>el('li',{},el('a',{class:'ex'+(end(r)<=now?' done':''),'data-s':r[0]},
  el('span',{class:'d'},el('b',{},r[1]),el('span',{},r[2]),el('span',{},r[3])),
  el('span',{class:'m'},el('b',{},r[4]),el('span',{},`${r[5]} إلى ${r[6]} ${r[7]}`)),
  el('span',{class:'art',html:subject(r[0])?.art()||''}),
  r===next?el('span',{class:'nx'},when):end(r)<=now?el('span',{class:'nx'},'خلص'):null));
 const box=el('section',{class:'jad','aria-label':'جدول الاختبارات'},el('div',{class:'jh'},el('h2',{},'جدول النهائي'),el('p',{},'ثاني ثانوي، الفترة الأولى 1448')),
  el('ol',{},T.map(row)),
  el('p',{class:'small'},'الحضور 7:00، ودخول اللجان 7:15. جيب معك أقلام رصاص HB2 وأدوات هندسية وآلة حاسبة. الجوال ممنوع.'),
  el('div',{class:'row'},el('a',{class:'btn main',href:'data/jadwal.png',download:'jadwal.png'},'حمّل الجدول صورة'),el('a',{class:'btn',href:'data/jadwal.pdf',target:'_blank',rel:'noopener'},'PDF')));
 // المادة اللي ما نزلت ما نحط لها رابط
 box.open=has=>box.querySelectorAll('.ex').forEach(a=>{if(has(a.dataset.s))a.href='#'+a.dataset.s});
 return box}
