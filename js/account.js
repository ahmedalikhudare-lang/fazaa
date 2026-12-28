import{el,phone,toast,count,store}from'./util.js';
import{api,WHY,isAdmin}from'./api.js';
import{watch,pts}from'./xp.js';
export const passField=(label,note,ac)=>{const i=el('input',{type:'password',autocomplete:ac,required:true,minLength:6,maxLength:72,dir:'ltr',name:'password'});
 return[el('label',{},label,note?el('span',{},note):null,i),el('label',{class:'row',style:'display:flex;font-weight:400'},el('input',{type:'checkbox',onchange:e=>i.type=e.target.checked?'text':'password'}),'أظهر الرمز'),i]};
export const phoneField=()=>{const i=el('input',{type:'tel',inputmode:'tel',autocomplete:'tel',required:true,dir:'ltr',placeholder:'05xxxxxxxx',name:'phone',maxLength:20});return[el('label',{},'رقم الجوال',i),i]};
// الموقع مقفل: هذي أول صفحة يشوفها اللي ما سجل دخوله
export const lock=root=>{root.append(el('div',{class:'in slim lock'},el('h1',{},'سجّل دخولك عشان يفتح الموقع'),el('p',{},'التحديدات والاختبارات والشروحات للمسجلين بس. الحساب مجاني وما ياخذ دقيقة.')));return page(root,store.get('fz-had')?'':'new')};
export function page(root,mode){
 const me=api.me(),score=el('b',{class:'crowd',dir:'ltr'}),now=el('span',{});
 if(me){root.append(el('div',{class:'in slim page stack'},el('h1',{},'هلا '+me.name),el('p',{},'مسجل بالرقم ',el('bdi',{dir:'ltr'},'0'+me.phone.slice(3)),'. ما يشوفه أحد من الطلاب.'),el('div',{class:'panel'},el('h2',{},'نقاطك'),score,now,el('a',{class:'btn main',href:'#board'},'شوف الترتيب')),
  el('div',{class:'row'},isAdmin()?el('a',{class:'btn main',href:'#admin'},'لوحة الأدمن'):null,el('a',{class:'btn',href:'#chat'},'شات الدفعة'),el('button',{onclick:async()=>{await api.logout();location.hash='#home'}},'تسجيل خروج'))));return watch(s=>{score.textContent=pts(s.total);now.textContent=s.today?`منها ${s.today} اليوم.`:'ما جمعت شي اليوم للحين.'})}
 const box=el('div',{class:'in slim page'});root.append(box);
 (function draw(isNew){
  const err=el('p',{class:'err',role:'alert',hidden:true}),name=el('input',{required:true,minLength:2,maxLength:30,autocomplete:'name',name:'name'}),[pl,pi]=phoneField(),[sl,sc,si]=passField('الرمز السري',isNew?'6 خانات أو أكثر. احفظه، بتدخل فيه كل مرة.':'',isNew?'new-password':'current-password');
  const btn=el('button',{class:'main',type:'submit'},isNew?'أنشئ الحساب':'ادخل');
  const fail=(w,f)=>{err.textContent=WHY[w]||WHY.server;err.hidden=false;f?.focus()};
  const submit=async e=>{e.preventDefault();err.hidden=true;const p=phone(pi.value),n=name.value.replace(/\s+/g,' ').trim();
   if(isNew&&(n.length<2||n.length>30))return fail('name',name);if(!p)return fail('phone',pi);if(si.value.length<6)return fail('password',si);
   btn.disabled=true;btn.textContent='لحظة';if(isNew)store.del('fz-hi'); // الحساب الجديد يشوف الكلمة والفيديو
   let r;try{r=await(isNew?api.register({name:n,phone:p,password:si.value}):api.login({phone:p,password:si.value}))}catch(x){r={ok:false,why:'server'}}
   btn.disabled=false;btn.textContent=isNew?'أنشئ الحساب':'ادخل';
   if(!r.ok)return fail(r.why);store.set('fz-had',1);toast('هلا '+api.me().name);if(location.hash.startsWith('#account'))location.hash='#home'};
  box.replaceChildren(el('div',{class:'form'},el('h1',{},isNew?'إنشاء حساب':'تسجيل دخول'),
   el('div',{class:'two',role:'group','aria-label':'نوع الدخول'},el('button',{type:'button','aria-pressed':String(!!isNew),onclick:()=>draw(true)},'إنشاء حساب'),el('button',{type:'button','aria-pressed':String(!isNew),onclick:()=>draw(false)},'تسجيل دخول')),
   el('form',{class:'form',onsubmit:submit,novalidate:true},isNew?el('label',{},'اسمك',el('span',{},'يطلع في الشات والمتصدرين وعلى دفاترك.'),name):null,pl,sl,sc,err,btn),
   el('p',{class:'muted small'},isNew?'رقمك للدخول بس، وما يطلع لأحد من الطلاب.':'نسيت الرمز؟ كلم الأدمن يغيره لك.')))})(mode==='new')}
