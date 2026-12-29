import{el,time,day,toast,count}from'./util.js';
import{api,isAdmin}from'./api.js';
import*as unread from'./unread.js';
import{picker,view,kind}from'./attach.js';
const RULES='رسالة كل 15 ثانية. المراقب يمنع السب والروابط وأرقام الجوال. لا ترسل صور أشخاص.';
const HUE=['light-dark(#0c7a48,#7fe0ad)','light-dark(#6a32c9,#cdb4ff)','light-dark(#b83c08,#ffb38f)','light-dark(#1b55e2,#a9c4ff)','light-dark(#a01d3b,#ffb0c1)','light-dark(#0a7584,#8fe0ec)'];
const hue=id=>HUE[[...id].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7)%6];
const secs=n=>count(n,'ثانية','ثانيتين','ثواني','ثانية');
let ready=0;
export function page(root){
 if(!api.me()){root.append(el('div',{class:'in slim page stack'},el('h1',{},'شات الدفعة'),el('p',{},'الشات للمسجلين بس. سوِّ حساب باسمك ورقم جوالك وادخل، ورقمك ما يطلع لأحد من الطلاب.'),el('div',{class:'row'},el('a',{class:'btn main',href:'#account-new'},'إنشاء حساب'),el('a',{class:'btn',href:'#account'},'تسجيل دخول'))));return}
 const log=el('div',{class:'log',role:'log','aria-label':'رسائل الشات',tabIndex:0}),input=el('textarea',{rows:1,maxLength:400,placeholder:'اكتب رسالتك','aria-label':'رسالتك',enterkeyhint:'send'}),btn=el('button',{class:'main',type:'submit'},'أرسل'),net=el('p',{class:'muted small'},RULES);
 const me=api.me(),seen=new Map();let lastDay='',alive=true,busy=false;
 let near=true;const low=()=>log.scrollHeight-log.scrollTop-log.clientHeight<120,down=()=>log.scrollTop=log.scrollHeight;
 const act=(t,f)=>el('button',{onclick:async e=>{e.target.disabled=true;try{await f();}catch(x){toast('ما ضبطت. جرب مرة ثانية.');e.target.disabled=false}}},t);
 let to=null;const quote=el('div',{class:'att rp',hidden:true});
 const said=(b,t)=>b||kind(t&&{type:t,name:''}).replace(/: $/,'')||'رسالة',who=q=>q.user_id===me.id?'أنت':q.name;
 function answer(m){to=m;quote.hidden=!m;quote.replaceChildren(...(m?[el('span',{class:'nm',style:'--who:'+hue(m.user_id)},el('b',{},'رد على '+(m.user_id===me.id?'رسالتك':m.name)),el('span',{class:'cut small',dir:'auto'},said(m.body,m.file?.type))),el('button',{type:'button',onclick:()=>{answer(null);input.focus()}},'إلغاء')]:[]));if(near)down();if(m)input.focus()}
 function jump(id){const n=seen.get(id);if(!n)return toast('الرسالة قديمة وما هي ظاهرة هنا.');near=false;n.scrollIntoView({block:'center'});n.classList.remove('hit');void n.offsetWidth;n.classList.add('hit')}
 function add(m){if(!alive||seen.has(m.id))return;unread.mark(m.id);log.querySelector('.none')?.remove();const stick=low(),mine=m.user_id===me.id,d=day(m.created_at);
  if(d!==lastDay){log.append(el('p',{class:'dayl'},d));lastDay=d}
  const n=el('article',{class:'msg'+(mine?' me':''),style:'--who:'+hue(m.user_id)},el('header',{},el('b',{},mine?'أنت':m.name),m.admin?el('span',{class:'small'},'الأدمن'):null,el('time',{},time(m.created_at))),m.reply?el('button',{class:'qt','data-re':m.reply.id,style:'--who:'+hue(m.reply.user_id),'aria-label':'روح لرسالة '+who(m.reply),onclick:()=>jump(m.reply.id)},el('b',{},who(m.reply)),el('span',{class:'cut',dir:'auto'},said(m.reply.body,m.reply.type))):null,m.file?view(m.file,mine?' منك':' من '+m.name,()=>{if(near)down()}):null,m.body?el('p',{style:'white-space:pre-line'},m.body):null,
   el('div',{class:'act'},el('button',{onclick:()=>answer(m)},'رد'),isAdmin()?[act('احذف',()=>api.remove(m.id,m.file)),mine?null:[act('اكتم ساعة',async()=>{await api.mute(m.user_id,1);toast('انكتم ساعة.')}),act('اكتم يوم',async()=>{await api.mute(m.user_id,24);toast('انكتم يوم.')})]]
   :mine?null:act('بلّغ',async()=>{await api.report(m.id);toast('وصل بلاغك للأدمن.')})));
  seen.set(m.id,n);if(stick||mine)near=true;log.append(n);if(stick||mine)down()}
 const bot=t=>{log.append(el('div',{class:'msg bot',role:'alert'},el('header',{},el('b',{},'المراقب')),el('p',{},t)));down()};
 function cool(){const w=Math.ceil((ready-Date.now())/1000);btn.disabled=busy||w>0||at.recording();btn.textContent=busy?'يرسل':w>0?w+' ث':'أرسل'}
 const at=picker(()=>{cool();if(near)down()});log.addEventListener('scroll',()=>near=low(),{passive:true});
 const iv=setInterval(cool,250);
 async function send(e){e?.preventDefault();const t=input.value.trim(),a=at.get();if(!t&&!a||busy||at.recording()||ready>Date.now())return;busy=true;cool();let up=null;const re=to;
  try{if(a)up=await api.attach(a);const r=await api.send(t,up,re?.id);if(up&&!r.ok)api.detach(up.path).catch(()=>{});
   if(r.ok){if(at.get()===a)at.clear();if(to===re)answer(null);input.value='';input.style.height='';ready=Date.now()+15e3;add(r.message)}
   else if(r.why==='wait'){ready=Date.now()+r.wait*1000;toast('انتظر '+secs(r.wait)+' وأرسل.')}
   else if(r.why==='rude'){ready=Date.now()+15e3;input.value='';bot(r.hours?`انكتمت ${r.hours===1?'ساعة':r.hours===24?'يوم':'أسبوع'} بسبب تكرار السب.`:`رسالتك ما انرسلت، فيها كلام ممنوع. ${r.left===1?'مرة ثانية وتنكتم':'لو تكررت بتنكتم'}.`)}
   else if(r.why==='muted')bot('أنت مكتوم إلى '+time(r.until)+'، '+day(r.until)+'.');
   else bot({link:'الروابط ممنوعة في الشات. اكتب كلام بس.',phone:'لا ترسل أرقام جوال هنا، عشان خصوصيتكم.',long:'الرسالة طويلة. اختصرها لأقل من 400 حرف.',file:'المرفق ما وصل. جرب مرة ثانية.',repeat:'أرسلت نفس الكلام قبل شوي.',auth:'سجل دخولك من جديد.'}[r.why]||'ما انرسلت. جرب مرة ثانية.')
  }catch(x){toast(up||!a?'ما انرسلت. تأكد من النت وجرب.':'المرفق ما انرفع. تأكد من النت، ولك 30 مرفق في اليوم.')}
  busy=false;cool();input.focus()}
 input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();send()}});
 input.addEventListener('input',()=>{input.style.height='auto';input.style.height=Math.min(130,input.scrollHeight+3)+'px'});
 root.append(el('div',{class:'in slim chat'},el('div',{},el('h1',{style:'font-size:28px'},'شات الدفعة'),net),log,el('div',{class:'dock'},quote,at.box,at.menu,el('form',{class:'say',onsubmit:send},at.plus,input,at.mic,btn))));
 const hist=()=>api.history().then(a=>{if(!alive)return;a.forEach(add);if(!seen.size&&!log.children.length)log.append(el('p',{class:'dayl none'},'ما فيه رسائل للحين. ابدأ أنت.'));down()}).catch(()=>toast('ما قدرنا نجيب الرسائل. حدّث الصفحة.'));
 hist();let was=null;
 const stop=api.listen(add,id=>{seen.get(id)?.remove();seen.delete(id);log.querySelectorAll(`[data-re="${+id}"]`).forEach(x=>x.remove());if(to?.id===id)answer(null)},on=>{if(on&&was===false)hist();if(!on&&was)net.textContent='انقطع الاتصال، نحاول نرجعه.';else if(on)net.textContent=RULES;was=on});
 unread.reading(true);document.body.classList.add('chatting');
 return()=>{alive=false;stop();at.stop();unread.reading(false);clearInterval(iv);document.body.classList.remove('chatting')}}
