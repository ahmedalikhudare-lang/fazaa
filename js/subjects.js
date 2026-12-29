// المواد ورسمة كل دفتر. الرسمة تاخذ لونها من currentColor، فتصير حبر بالنهار وطباشير بالليل
const line=(d,w=2,o=1,x='')=>`<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}" ${x}/>`;
const dot=(x,y,r,o=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" opacity="${o}"/>`;
const svg=(b)=>`<svg viewBox="0 0 200 200" aria-hidden="true" preserveAspectRatio="xMidYMid meet">${b}</svg>`;

function math(){
 let g='';for(let i=0;i<=10;i++)g+=line(`M${i*20} 0V200M0 ${i*20}H200`,.7,.35);
 let p='';for(let x=-4.4;x<=4.4;x+=.2)p+=(p?'L':'M')+(100+x*20).toFixed(1)+' '+(160-x*x*7).toFixed(1);
 return svg(g+line('M100 0V200M0 160H200',2)+line('M95 8l5-8 5 8M192 155l8 5-8 5',2)+line(p,4.5)+line('M110 174L184 70.4',2.2,.85,'stroke-dasharray="7 6"')
  +dot(140,132,5.5)+dot(60,132,5.5)+dot(100,160,5.5))}

function physics(){
 // جسم مقذوف مصور كل زمن ثابت، مع أسهم السرعة
 let b='',t='';for(let i=0;i<=8;i++){const x=16+i*21,y=172-(i*(8-i))*8.4;b+=dot(x,y,i===0||i===8?8:7,.35+.65*(i/8));t+=(t?'L':'M')+x+' '+y}
 const arrow=(x,y,a,l)=>{const r=a*Math.PI/180,X=x+l*Math.cos(r),Y=y-l*Math.sin(r),h=q=>`${(X-9*Math.cos(r+q)).toFixed(1)} ${(Y+9*Math.sin(r+q)).toFixed(1)}`;return line(`M${x} ${y}L${X.toFixed(1)} ${Y.toFixed(1)}M${h(.5)}L${X.toFixed(1)} ${Y.toFixed(1)}L${h(-.5)}`,3.2)};
 let q='';for(let i=0;i<=8;i+=.25)q+=(q?'L':'M')+(16+i*21).toFixed(1)+' '+(172-i*(8-i)*8.4).toFixed(1);
 return svg(line('M4 184H196',2.4)+line(q,1.8,.7,'stroke-dasharray="3 7"')+b+arrow(16,172,62,56)+arrow(100,37.6,0,46)+line('M100 50V176',1.6,.5,'stroke-dasharray="5 6"'))}

function chem(){
 // شكل الجدول الدوري نفسه
 const R=[[0,17],[0,1,12,13,14,15,16,17],[0,1,12,13,14,15,16,17],[...Array(18).keys()],[...Array(18).keys()],[...Array(18).keys()],[...Array(18).keys()]];
 const s=10.6,f=new Set(['0-0','1-15','2-0','3-7','1-13']);let o='';
 R.forEach((r,y)=>r.forEach(x=>{const k=f.has(y+'-'+x);o+=`<rect x="${(4.6+x*s).toFixed(1)}" y="${26+y*s*1.18}" width="${s-1.8}" height="${s*1.18-1.8}" rx="1.4" fill="currentColor" opacity="${k?1:x<2?.62:x>11?.5:.32}"/>`}));
 for(let y=0;y<2;y++)for(let x=0;x<14;x++)o+=`<rect x="${(4.6+(x+3)*s).toFixed(1)}" y="${122+y*s*1.18}" width="${s-1.8}" height="${s*1.18-1.8}" rx="1.4" fill="currentColor" opacity=".22"/>`;
 return svg(o+[0,60,120].map(a=>`<ellipse cx="100" cy="172" rx="25" ry="8.5" fill="none" stroke="currentColor" stroke-width="2.2" transform="rotate(${a} 100 172)"/>`).join('')+dot(100,172,4.5)+dot(125,172,3.2))}

function bio(){
 let o='';
 for(let i=1;i<=6;i++){const k=i/7,x=176-150*k,y=24+150*k;o+=line(`M${x} ${y}q-30 -14 -74 -8M${x} ${y}q14 30 8 74`,2.6,.95);
  for(const j of[.38,.7])o+=line(`M${x-60*j} ${y-9*j-2}q-12 -8 -26 -7M${x+9*j+2} ${y+60*j}q8 12 7 26`,1.3,.55)}
 return svg(`<path d="M182 18C96 8 22 50 30 128c1 14 6 26 14 28 74 14 138-46 138-138z" fill="currentColor" opacity=".16"/>`+line('M182 18C96 8 22 50 30 128c1 14 6 26 14 28 74 14 138-46 138-138z',3.4)+line('M182 18C130 62 78 112 12 190',4)+`<clipPath id="leaf"><path d="M182 18C96 8 22 50 30 128c1 14 6 26 14 28 74 14 138-46 138-138z"/></clipPath><g clip-path="url(#leaf)">${o}</g>`)}

function arabic(){
 // ميزان النقط اللي يقيس به الخطاط حروفه
 const n=(x,y,s=9,o=1)=>`<path d="M${x} ${y-s}l${s} ${s}-${s} ${s}-${s}-${s}z" fill="currentColor" opacity="${o}"/>`;
 let d='';for(let i=0;i<5;i++)d+=n(182,34+i*19,8.4,.55);for(let i=0;i<7;i++)d+=n(150-i*19,182,8.4,.55);
 return svg(line('M4 132H196',1.6,.55)+line('M4 34H196M4 164H196',1.2,.3,'stroke-dasharray="3 6"')+`<text x="92" y="132" text-anchor="middle" font-family="FzD" font-weight="700" font-size="150" fill="currentColor">ض</text>`+d)}

function english(){
 // سطور الخط الأربعة
 let o='';[[16,78],[112,174]].forEach(([a,z])=>{const s=(z-a)/3;for(let i=0;i<4;i++)o+=line(`M0 ${a+i*s}H200`,i===2?2.6:1.3,i===2?1:.5)});
 return svg(o+`<g fill="currentColor" font-family="FzD" font-weight="700" direction="ltr"><text x="100" y="58" text-anchor="middle" font-size="64">Aa Bb</text><text x="100" y="153.5" text-anchor="middle" font-size="64">Mega</text></g>`)}

export const SUBJECTS=[
 {id:'bio',name:'أحياء',long:'الأحياء',art:bio,tabs:{spec:{},video:{},quiz:{},drill:{name:'المفردات',one:'مفردات'}}},
 {id:'chem',name:'كيمياء',long:'الكيمياء',art:chem,tabs:{spec:{},video:{},sum:{},laws:{id:'laws',name:'القوانين',one:'قانون',empty:''},drill:{},quiz:{},test35:{id:'test35',name:'35 سؤال',one:'اختبار',empty:''}}},
 {id:'phys',name:'فيزياء',long:'الفيزياء',art:physics,tabs:{spec:{},video:{},sum:{},drill:{},quiz:{}}},
 {id:'math',name:'رياضيات',long:'الرياضيات',art:math},
 {id:'kif',name:'كفايات',long:'الكفايات اللغوية',art:arabic},
 {id:'eng',name:'إنجليزي',long:'اللغة الإنجليزية',art:english}];
export const subject=id=>SUBJECTS.find(s=>s.id===id);
export const KINDS=[
 {id:'spec',name:'التحديد',one:'تحديد',empty:'التحديد ما نزل للحين. أول ما يحدد الأستاذ بتلقاه هنا.'},
 {id:'video',name:'الشروحات',one:'شرح',empty:'ما فيه شروحات للحين. بتنزل هنا مقاطع مختارة من يوتيوب.'},
 {id:'sum',name:'الملخصات',one:'ملخص',empty:'ما فيه ملخصات للحين.'},
 {id:'drill',name:'التدريبات',one:'تدريب',empty:'ما فيه تدريبات للحين. بتنزل بعد التحديد.'},
 {id:'quiz',name:'الاختبارات',one:'اختبار',empty:'ما فيه اختبارات للحين. بتنزل بعد التحديد.'}];
