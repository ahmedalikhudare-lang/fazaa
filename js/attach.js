// مرفقات الشات: صورة من الكاميرا أو الجهاز، ملف، وتسجيل صوتي
import{el,toast,mmss}from'./util.js';
import{api}from'./api.js';
import{ICON}from'./icons.js';
import{zoom}from'./study.js';
const MAX=8388608,LONG=120,OFF='application/vnd.openxmlformats-officedocument.';
const DOC={pdf:'application/pdf',docx:OFF+'wordprocessingml.document',pptx:OFF+'presentationml.presentation',xlsx:OFF+'spreadsheetml.sheet'};
const size=n=>n<1048576?Math.max(1,Math.round(n/1024))+' كيلو':(n/1048576).toFixed(1)+' ميجا';
// الصورة تنرسم من جديد: تصغر، وينشال منها مكان التصوير
async function photo(f){
 const u=URL.createObjectURL(f),i=new Image();i.src=u;
 try{await i.decode()}finally{URL.revokeObjectURL(u)}
 const k=Math.min(1,1600/Math.max(i.naturalWidth,i.naturalHeight)),w=Math.max(1,Math.round(i.naturalWidth*k)),h=Math.max(1,Math.round(i.naturalHeight*k)),c=el('canvas',{width:w,height:h}),x=c.getContext('2d');
 x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(i,0,0,w,h);
 const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.82));if(!blob)throw 0;return{blob,ext:'jpg',meta:{w,h}}}

// مكان المرفق فوق خانة الكتابة، ومعه أزراره
export function picker(change){
 let now=null,rec=null,alive=true;const box=el('div',{class:'att',hidden:true}),menu=el('div',{class:'row pick',hidden:true});
 const show=(...n)=>{box.replaceChildren(...n);box.hidden=!n.length;change()};
 const clear=()=>{if(now?.url)URL.revokeObjectURL(now.url);now=null;show()};
 function set(x){if(now?.url)URL.revokeObjectURL(now.url);now={...x,url:URL.createObjectURL(x.blob)};
  const t=x.blob.type;show(t.startsWith('image/')?el('img',{src:now.url,alt:'الصورة اللي بترسلها'}):t.startsWith('audio/')?el('audio',{src:now.url,controls:true,'aria-label':'تسجيلك'}):el('span',{class:'nm'},el('b',{dir:'auto'},x.meta.name),el('span',{class:'muted small'},size(x.blob.size))),el('button',{type:'button',onclick:clear},'شيله'))}
 async function take(f){if(!f)return;menu.hidden=true;plus.setAttribute('aria-expanded','false');
  const ext=(f.name.split('.').pop()||'').toLowerCase();
  if(DOC[ext]){if(f.size>MAX)return toast('الملف كبير. أكبر شي 8 ميجا.');return set({blob:new Blob([f],{type:DOC[ext]}),ext,meta:{name:f.name}})}
  if(!f.type.startsWith('image/')&&!/^(heic|heif|jpe?g|png|webp)$/.test(ext))return toast('هذا النوع ما ينرسل. أرسل صورة أو PDF أو Word أو PowerPoint أو Excel.');
  try{const p=await photo(f);if(alive)set(p)}catch(e){toast('ما قدرنا نفتح الصورة. جرب صورة ثانية.')}}
 const inp=(accept,cap)=>{const i=el('input',{type:'file',accept,hidden:true,onchange:()=>{const f=i.files[0];i.value='';take(f)}});if(cap)i.setAttribute('capture','environment');return i};
 const cam=inp('image/*',true),pic=inp('image/*'),doc=inp('.pdf,.docx,.pptx,.xlsx');
 menu.append(...[['صوّر',cam],['صورة',pic],['ملف',doc]].map(([t,i])=>el('button',{type:'button',onclick:()=>i.click()},t)),cam,pic,doc);
 const plus=el('button',{type:'button',class:'ib','aria-label':'أرفق صورة أو ملف','aria-expanded':'false',html:ICON.plus,onclick:()=>{menu.hidden=!menu.hidden;plus.setAttribute('aria-expanded',String(!menu.hidden))}});
 async function record(){
  if(rec)return;if(!navigator.mediaDevices?.getUserMedia||!self.MediaRecorder)return toast('متصفحك ما يدعم التسجيل.');
  rec={};menu.hidden=true;plus.setAttribute('aria-expanded','false');let s;
  try{s=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){rec=null;return toast('اسمح للموقع يستخدم المايك، وجرب مرة ثانية.')}
  if(!alive){s.getTracks().forEach(t=>t.stop());return}
  const type=['audio/mp4;codecs=mp4a.40.2','audio/webm;codecs=opus','audio/mp4','audio/ogg;codecs=opus'].find(t=>MediaRecorder.isTypeSupported(t));
  let r;try{r=new MediaRecorder(s,{...(type?{mimeType:type}:{}),audioBitsPerSecond:48e3})}catch(e){s.getTracks().forEach(t=>t.stop());rec=null;return toast('متصفحك ما يدعم التسجيل.')}
  const parts=[],from=Date.now(),clock=el('b',{class:'rec'},'00:00');let keep=true;
  const iv=setInterval(()=>{const n=Date.now()-from;clock.textContent=mmss(Math.floor(n/1000)*1000);if(n>=LONG*1000)end(true)},250);
  const end=k=>{keep=k;if(r.state!=='inactive')r.stop()};
  r.ondataavailable=e=>e.data.size&&parts.push(e.data);
  r.onstop=()=>{clearInterval(iv);s.getTracks().forEach(t=>t.stop());rec=null;if(!alive)return;
   const dur=Math.min(LONG,Math.round((Date.now()-from)/1000)),t=(r.mimeType||type||'audio/webm').split(';')[0];
   if(!keep||!parts.length||dur<1){now=null;if(keep)toast('التسجيل قصير. جرب مرة ثانية.');return show()}
   set({blob:new Blob(parts,{type:t}),ext:t.split('/')[1],meta:{dur}})};
  if(now?.url)URL.revokeObjectURL(now.url);now=null;rec={end};r.start();
  show(clock,el('span',{class:'small muted'},'يسجل'),el('button',{type:'button',onclick:()=>end(false)},'إلغاء'),el('button',{type:'button',class:'main',onclick:()=>end(true)},'خلصت'))}
 const mic=el('button',{type:'button',class:'ib','aria-label':'سجل صوت',html:ICON.mic,onclick:record});
 return{box,menu,plus,mic,clear,get:()=>now,recording:()=>!!rec,stop(){alive=false;rec?.end?.(false);if(now?.url)URL.revokeObjectURL(now.url)}}}

// روابط المرفقات خاصة بالأعضاء ومؤقتة، نطلبها دفعة وحدة
let wait=null;
const link=path=>{wait??=(()=>{const w={list:[]};w.done=new Promise(r=>setTimeout(r,30)).then(()=>{wait=null;return api.fileLinks(w.list)});return w})();wait.list.push(path);return wait.done.then(m=>{if(!m[path])throw 0;return m[path]})};
export function view(f,by,ready){
 const box=el('div',{class:'file'}),fail=()=>box.replaceChildren(el('span',{class:'muted small'},'ما قدرنا نفتح المرفق.'));
 const img=f.type.startsWith('image/');if(img&&f.w&&f.h)box.style.aspectRatio=`${f.w}/${f.h}`;
 link(f.path).then(u=>{
  if(img){const alt='صورة'+by;box.append(el('button',{class:'ph','aria-label':'كبّر '+alt,onclick:()=>zoom([{src:u,alt}])},el('img',{src:u,alt,onload:()=>ready?.(),onerror:fail})))}
  else if(f.type.startsWith('audio/'))box.append(el('audio',{src:u,controls:true,preload:'none','aria-label':'تسجيل صوتي'+by}),f.dur?el('span',{class:'muted small'},mmss(f.dur*1000)):null);
  else box.append(el('a',{class:'doc',href:u,target:'_blank',rel:'noopener'},el('b',{dir:'auto'},f.name),el('span',{class:'muted small'},size(f.size))));
  ready?.()}).catch(fail);
 return box}
export const kind=f=>!f?'':f.type.startsWith('image/')?'صورة':f.type.startsWith('audio/')?'تسجيل صوتي':'ملف: '+f.name;
