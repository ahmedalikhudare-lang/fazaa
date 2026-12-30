import{el,toast,phone,time,day,count}from'./util.js';
import{api,isAdmin,WHY}from'./api.js';
import{SUBJECTS,KINDS,subject}from'./subjects.js';
import{items,forget,ytid,sure,tools}from'./content.js';
import{view,kind as label}from'./attach.js';
import{phoneField,passField}from'./account.js';
import{stats}from'./stats.js';
async function shrink(f){ // يصغر الصور قبل الرفع
 if(!f.type.startsWith('image/'))return f;const b=await createImageBitmap(f),k=Math.min(1,1700/Math.max(b.width,b.height)),c=el('canvas',{width:Math.round(b.width*k),height:Math.round(b.height*k)});
 const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(b,0,0,c.width,c.height);const j=await new Promise(r=>c.toBlob(r,'image/webp',.86));return new File([j],'p.'+(j.type==='image/webp'?'webp':'png'),{type:j.type})}
export async function page(root){
 if(!isAdmin()){root.append(el('div',{class:'in slim page stack'},el('h1',{},'لوحة الأدمن'),el('p',{},'هذي الصفحة لصاحب الموقع بس.'),el('a',{class:'btn',style:'justify-self:start',href:'#account'},'تسجيل دخول')));return}
 const sel=(n,a)=>el('select',{name:n},a.map(([v,t])=>el('option',{value:v},t)));
 const S=sel('subject',SUBJECTS.map(s=>[s.id,s.long])),T=sel('kind',KINDS.filter(k=>!['quiz','drill'].includes(k.id)).map(k=>[k.id,k.name])),title=el('input',{maxLength:160,required:true,name:'title'}),url=el('input',{type:'url',dir:'ltr',placeholder:'https://youtu.be/…',name:'url'}),by=el('input',{maxLength:80,name:'by'}),text=el('textarea',{rows:6,name:'text'}),file=el('input',{type:'file',multiple:true,accept:'image/png,image/jpeg,image/webp,application/pdf',name:'files'});
 const vid=el('div',{class:'form'},el('label',{},'رابط يوتيوب',url),el('label',{},'اسم القناة أو المدرس',by)),txt=el('div',{class:'form'},el('label',{},'النص',el('span',{},'حط == قبل الكلام وبعده يصير محدد بالأصفر. و # أول السطر يصير عنوان.'),text),el('label',{},'صور أو PDF',file));
 const kind=()=>{vid.hidden=T.value!=='video';txt.hidden=!vid.hidden};T.onchange=kind;kind();
 const btn=el('button',{class:'main',type:'submit'},'احفظ كمسودة'),list=el('ul',{class:'list'}),chat=el('div',{class:'stack'}),err=el('p',{class:'err',role:'alert',hidden:true});
 const add=async e=>{e.preventDefault();err.hidden=true;const no=m=>{err.textContent=m;err.hidden=false};if(!title.value.trim())return no('اكتب العنوان.');
  const x={subject:S.value,kind:T.value,title:title.value.trim(),visible:false,data:{}};
  if(x.kind==='video'){if(!ytid(url.value))return no('الرابط هذا مو رابط مقطع يوتيوب. انسخه من زر المشاركة.');x.data={url:url.value.trim(),by:by.value.trim()}}
  else if(!text.value.trim()&&!file.files.length)return no('اكتب نص أو اختر صورة.');
  btn.disabled=true;btn.textContent='يرفع';
  try{if(x.kind!=='video'){x.data={body:text.value.trim(),images:[],files:[]};for(const f of file.files)x.data[f.type==='application/pdf'?'files':'images'].push(await api.upload(await shrink(f)))}
   await api.addItem(x);forget();e.target.reset();kind();toast('انحفظ كمسودة. اضغط «انشر» إذا جاهز.');await drawList()}catch(z){no('ما انحفظ. تأكد من النت، والملف أقل من 8 ميجا.')}
  btn.disabled=false;btn.textContent='احفظ كمسودة'};
 async function drawList(){const a=await items(true);list.replaceChildren(...(a.length?[...a].sort((x,y)=>x.visible-y.visible).map(i=>el('li',{},el('span',{},el('b',{},i.title),el('br'),el('span',{class:'muted small'},subject(i.subject).long+'، '+(KINDS.find(k=>k.id===i.kind)?.name||'الاختبارات'))),el('a',{class:'btn line',href:`#${i.subject}-${i.kind}`},'شوفه'),tools(drawList)(i))):[el('li',{class:'muted'},'ما أضفت شي للحين.')]))}
 async function drawChat(){const c=await api.adminChat(),row=(m,...b)=>el('li',{},el('span',{},el('b',{},m.name),el('br'),m.file?el('span',{class:'muted'},label(m.file)+(m.body?'، ':'')):null,m.file?view(m.file,' من '+m.name):null,m.body||m.file&&' '||`مكتوم إلى ${time(m.until)}، ${day(m.until)}`),b);
  const redo=f=>async()=>{await f();await drawChat()};
  chat.replaceChildren(el('h2',{},'بلاغات الشات'),el('ul',{class:'list'},c.reports.length?c.reports.map(m=>row(m,el('span',{class:'muted small'},count(m.n,'بلاغ','بلاغين','بلاغات','بلاغ')),sure('احذف الرسالة',redo(()=>api.remove(m.id,m.file))),sure('اكتمه يوم',redo(()=>api.mute(m.user_id,24))))):el('li',{class:'muted'},'ما فيه بلاغات.')),
   el('h2',{},'المكتومين'),el('ul',{class:'list'},c.muted.length?c.muted.map(m=>row(m,el('button',{onclick:redo(()=>api.mute(m.user_id,0))},'فك الكتم'))):el('li',{class:'muted'},'ما فيه أحد مكتوم.')))}
 const[pl,pi]=phoneField(),[sl,sc,si]=passField('الرمز الجديد','6 خانات أو أكثر.','new-password');
 const reset=async e=>{e.preventDefault();const p=phone(pi.value);if(!p)return toast(WHY.phone);if(si.value.length<6)return toast(WHY.password);const r=await api.reset({phone:p,password:si.value}).catch(()=>({why:'server'}));if(r.ok)e.target.reset();toast(r.ok?'تغير الرمز. أرسله لصاحبه.':WHY[r.why]||WHY.server)};
 root.append(el('div',{class:'in stack stp'},el('h1',{},'لوحة الأدمن'),stats()),el('div',{class:'in cols'},el('div',{class:'stack',style:'align-content:start'},el('h2',{},'المحتوى'),el('p',{class:'muted'},'ما يطلع شي للطلاب إلا إذا ضغطت «انشر».'),el('a',{class:'btn',style:'justify-self:start',href:'dev.html'},'افتح نسخة المطور'),
  el('form',{class:'form',onsubmit:add,novalidate:true},el('h2',{},'أضف محتوى'),el('label',{},'المادة',S),el('label',{},'القسم',T),el('label',{},'العنوان',title),vid,txt,err,btn),
  el('form',{class:'form',onsubmit:reset,novalidate:true,style:'margin-top:24px'},el('h2',{},'طالب نسى رمزه'),pl,sl,sc,el('button',{type:'submit'},'غيّر الرمز'))),
  el('div',{class:'stack',style:'align-content:start'},el('h2',{},'كل المحتوى'),list,chat)));
 await Promise.all([drawList(),drawChat()]).catch(()=>toast('ما وصلنا للسيرفر. حدّث الصفحة.'))}
