import{SITE}from'./config.js';
import{el,$,mmss,digits,count}from'./util.js';
import{ICON,LOGO}from'./icons.js';
import{SUBJECTS,subject}from'./subjects.js';
import{api,isAdmin}from'./api.js';
import*as pomo from'./pomodoro.js';
import*as chat from'./chat.js';
import*as unread from'./unread.js';
import*as account from'./account.js';
import*as admin from'./admin.js';
import*as content from'./content.js';
import{hello,greet}from'./hello.js';
import*as xp from'./xp.js';
import*as pulse from'./pulse.js';
import*as duel from'./duel.js';
import{jadwal}from'./jadwal.js';
import{ads}from'./ads.js';
const root=document.documentElement,view=$('#view');
const dark=()=>root.dataset.theme?root.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;
const now=()=>location.hash.slice(1).split('-');
let runLink,chatLink;
function top(){
 const[p]=now(),me=api.me(),link=(h,ic,t)=>el('a',{href:'#'+h,'aria-current':p===h?'page':null,html:ICON[ic]+'<span></span>'},''),nav=el('nav',{'aria-label':'الموقع'});
 if(me)for(const[h,i,t]of[['pomodoro','clock','البومودورو'],['board','cup','المتصدرين'],['chat','chat','الشات'],['account','user',me?me.name.split(' ')[0]:'دخول']]){const a=link(h,i);a.querySelector('span').textContent=t;nav.append(a);if(h==='pomodoro')runLink=a;if(h==='chat')chatLink=a}
 const b=el('button',{class:'ic','aria-label':dark()?'الوضع النهاري':'الوضع الليلي',html:ICON[dark()?'sun':'moon'],onclick:()=>{root.dataset.theme=dark()?'light':'dark';try{localStorage.setItem('fz-theme',root.dataset.theme)}catch(e){}top()}});
 $('#top').replaceChildren(el('div',{class:'in'},el('a',{class:'logo',href:'#home',html:LOGO+'<span></span>'}),nav,b));$('#top .logo span').textContent=SITE.name;
 $('meta[name=theme-color]').content=getComputedStyle(document.body).backgroundColor;pill();badge()}
function pill(){if(!runLink?.isConnected)return;runLink.classList.toggle('run',pomo.S.on);runLink.querySelector('span').textContent=pomo.S.on?mmss(pomo.left()):'البومودورو';title()}
function title(){const n=unread.now()+pulse.asks();document.title=(n?`(${unread.text(n)}) `:'')+(pomo.S.on?mmss(pomo.left())+' ':'')+SITE.name}
function badge(){title();if(!chatLink?.isConnected)return;const n=unread.now();chatLink.querySelector('.bdg')?.remove();if(n)chatLink.append(el('b',{class:'bdg',dir:'ltr','aria-label':missed(n)},unread.text(n)))}
const missed=n=>n>99?'أكثر من 99 رسالة جديدة':n===1?'رسالة جديدة':n===2?'رسالتين جديدة':count(n,'رسالة','رسالتين','رسائل')+' جديدة';
pomo.watch(pill);unread.watch(badge);pulse.watch(title);

function home(){
 const me=api.me(),jad=jadwal(),fire=pulse.streak(),score=el('p',{class:'crowd',dir:'ltr'}),rank=el('p',{},'كل سؤال تجاوبه صح بـ 10 نقاط. اجمع نقاط واطلع الأول.'),shelf=el('div',{class:'shelf'}),book=s=>el('a',{class:'book',href:'#'+s.id,'data-s':s.id,'aria-label':s.long},el('span',{class:'cover',html:s.art()},el('span',{class:'tag'},el('b',{},s.name),el('span',{},'الاسم',el('i',{},me?me.name:''))))),
  fill=(on,off)=>shelf.replaceChildren(...[el('div',{class:'books'},on.map(book)),off.length?el('p',{class:'soon'},'تنزل قريب: '+off.map(s=>s.long).join('، ')):null].filter(Boolean)),clock=el('p',{class:'clock'}),crowd=el('p',{class:'crowd'},'…'),crowdt=el('p',{},'مسجلين في الموقع'),ask=el('p',{});
 view.append(el('section',{class:'hero'},el('div',{class:'in'},el('div',{class:'txt'},el('h1',{},'الاختبارات قربت، ذاكر من المحدد'),el('p',{},'تحديدات الأستاذ، واختبارات تعلمك ليش الجواب صح، وشروحات مختارة. اختر دفترك وابدأ.')),
   shelf)),
  el('div',{class:'in'},ads(),jad,el('div',{class:'desk'},el('section',{class:'panel'},el('h2',{},'تحدي صديقك'),el('p',{},'نفس السؤال لكم الاثنين، وعداد لنقاطك ونقاطه، والمايك بينكم. شوف مين يصمد أكثر.'),el('a',{class:'btn main',href:'#duel'},'تحدَّ صاحبك')),el('section',{class:'panel rank'},el('h2',{},'المتصدرين'),score,rank,fire.box,el('a',{class:'btn main',href:me?'#board':'#account-new'},me?'شوف الترتيب':'سجّل ونافس دفعتك')),el('section',{class:'panel'},el('h2',{},'ذاكر بالبومودورو'),clock,el('p',{},'ركز 25 دقيقة وارتاح 5. الوقت يمشي معك وأنت تتنقل في الموقع.'),el('a',{class:'btn main',href:'#pomodoro'},'افتح المؤقت')),
    el('section',{class:'panel'},el('h2',{},'شات الدفعة'),crowd,crowdt,ask,el('a',{class:'btn main',href:me?'#chat':'#account-new'},me?'ادخل الشات':'أنشئ حسابك')))));
 content.items().then(a=>{const has=s=>a.some(i=>i.subject===s.id&&i.visible);jad.open(id=>has({id}));const on=SUBJECTS.filter(has);on.length?fill(on,SUBJECTS.filter(s=>!has(s))):fill(SUBJECTS,[])}).catch(()=>fill(SUBJECTS,[]));
 api.members().then(n=>{crowd.textContent=n;crowdt.textContent=n===0?'كن أول واحد يسجل':n===1?'مسجل في الموقع':n===2?'مسجلين في الموقع':n<11?'مسجلين في الموقع':'مسجل في الموقع'}).catch(()=>{crowd.hidden=crowdt.hidden=true});
 const off=xp.watch(s=>{score.textContent=xp.pts(s.total);score.hidden=!s.total}),stop=pomo.watch(()=>{digits(clock,mmss(pomo.left()));clock.style.setProperty('--done',pomo.progress()+'%')});const quiet=unread.watch(n=>{ask.textContent=n?`فاتتك ${missed(n)}.`:'اسأل وساعد غيرك. أرسل كلام أو صورة أو ملف أو صوت.';ask.classList.toggle('miss',!!n)});const cool=fire.on();return()=>{off();stop();quiet();cool()}}

let leave=null,turn=0;
async function route(){
 const my=++turn;leave?.();leave=null;unread.check();pulse.beat();const[p,q]=now(),s=subject(p);
 if(s&&api.me())root.dataset.s=p;else delete root.dataset.s;view.replaceChildren();top();scrollTo(0,0);
 if(!api.live)view.append(el('div',{class:'note'},el('div',{class:'in'},'معاينة للتصميم: السيرفر ما انربط للحين، فالتسجيل والشات يشتغلون على جهازك بس. أول حساب تسويه يصير أدمن.')));
 const box=el('div');let out;
 try{if(!api.me()){view.append(box);out=account.lock(box)}else if(s){view.append(box);out=await content.page(box,p,q)}
  else if(p==='chat'){view.append(box);out=chat.page(box)}else if(p==='duel'){view.append(box);out=duel.page(box,q)}else if(p==='board'){view.append(box);out=xp.page(box)}else if(p==='pomodoro'){view.append(box);out=pomo.page(box)}
  else if(p==='account'){view.append(box);out=account.page(box,q)}else if(p==='admin'){view.append(box);out=await admin.page(box)}else out=home()
 }catch(e){console.error(e);view.append(el('div',{class:'in page'},el('p',{class:'err'},'صار خطأ في فتح الصفحة. حدّث وجرب مرة ثانية.')))}
 if(my!==turn){typeof out==='function'&&out();return}leave=typeof out==='function'?out:null}
$('#foot').append(el('div',{class:'in'},el('p',{},'لا تنسونا من دعواتكم.'),el('button',{onclick:()=>hello()},'كلمة من أحمد'),el('p',{class:'small'},'الخط: ثمانية')));
$('[data-skip]').onclick=e=>{e.preventDefault();view.focus()};
addEventListener('hashchange',route);api.onme(()=>{content.forget();pulse.beat();route();greet()});
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',top);route();greet();
