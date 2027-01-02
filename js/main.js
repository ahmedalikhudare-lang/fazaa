import{SITE}from'./config.js';
import{el,$,mmss,count,DEV}from'./util.js';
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
import*as together from'./together.js';
import{jadwal,coming}from'./jadwal.js';
import{ads}from'./ads.js';
import{ticker,reel}from'./tiktok.js';
import{shop}from'./shop.js';
const root=document.documentElement,view=$('#view');if(DEV)import('./seen.js').catch(console.error);
const dark=()=>root.dataset.theme?root.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;
const now=()=>location.hash.slice(1).split('-');
let runLink,chatLink;
function top(){
 const[p]=now(),me=api.me(),link=(h,ic,t)=>el('a',{href:'#'+h,'aria-current':p===h?'page':null,html:ICON[ic]+'<span></span>'},''),nav=el('nav',{'aria-label':'الموقع'});
 if(me)for(const[h,i,t]of[['duel','duel','التحدي'],['pomodoro','clock','المؤقت'],['board','cup','المتصدرين'],['chat','chat','الشات'],['account','user','حسابي']]){const a=link(h,i);a.querySelector('span').textContent=t;nav.append(a);if(h==='pomodoro')runLink=a;if(h==='chat')chatLink=a}
 const b=el('button',{class:'ic'+(me?' sun':''),'aria-label':dark()?'الوضع النهاري':'الوضع الليلي',html:ICON[dark()?'sun':'moon'],onclick:()=>{root.dataset.theme=dark()?'light':'dark';try{localStorage.setItem('fz-theme',root.dataset.theme)}catch(e){}top()}});
 $('#top').replaceChildren(el('div',{class:'in'},el('a',{class:'logo',href:'#home',html:LOGO+'<span></span>'}),nav,b));$('#top .logo span').textContent=SITE.name;
 $('meta[name=theme-color]').content=getComputedStyle(document.body).backgroundColor;pill();badge()}
function pill(){if(!runLink?.isConnected)return;runLink.classList.toggle('run',pomo.S.on);runLink.querySelector('span').textContent=pomo.S.on?mmss(pomo.left()):'المؤقت';title()}
function title(){const n=unread.now()+pulse.asks();document.title=(n?`(${unread.text(n)}) `:'')+(pomo.S.on?mmss(pomo.left())+' ':'')+SITE.name}
function badge(){title();if(!chatLink?.isConnected)return;const n=unread.now();chatLink.querySelector('.bdg')?.remove();if(n)chatLink.append(el('b',{class:'bdg',dir:'ltr','aria-label':missed(n)},unread.text(n)))}
const missed=n=>n>99?'أكثر من 99 رسالة جديدة':n===1?'رسالة جديدة':n===2?'رسالتين جديدة':count(n,'رسالة','رسالتين','رسائل')+' جديدة';
pomo.watch(pill);unread.watch(badge);pulse.watch(title);

// مرتبة: المواد، وضعك الحين، إعلان يتقلب، الاختصارات، الجدول
function home(){
 const me=api.me(),jad=jadwal(),{next,when}=coming(),shelf=el('div',{class:'shelf'}),book=s=>el('a',{class:'book',href:'#'+s.id,'data-s':s.id,'aria-label':s.long},el('span',{class:'cover',html:s.art()},el('span',{class:'tag'},el('b',{},s.name),el('span',{},'الاسم',el('i',{},me?me.name:''))))),
  fill=(on,off)=>shelf.replaceChildren(...[el('div',{class:'books'},on.map(book)),off.length?el('p',{class:'soon'},'تنزل قريب: '+off.map(s=>s.long).join('، ')):null].filter(Boolean));
 const stat=(h,ic,big,small,c)=>el('a',{class:'stat '+c,href:h},el('span',{class:'si',html:ICON[ic]}),big,small),pt=el('b',{dir:'ltr'}),fn=el('b',{}),ft=el('span',{});
 const tile=(h,ic,t,p,c='')=>el('a',{class:'tile '+c,href:h},el('span',{class:'ti',html:ICON[ic]}),el('b',{},t),p),clock=el('span',{}),talk=el('span',{});
 view.append(ticker(),el('section',{class:'hero'},el('div',{class:'in'},el('div',{class:'txt'},el('h1',{},'الاختبارات قربت، ذاكر من المحدد'),el('p',{},'اختر مادتك وابدأ.')),shelf)),
  el('div',{class:'in home'},
   el('section',{class:'stats','aria-label':'وضعك'},next?stat('#'+next[0],'clock',el('b',{},when),el('span',{},'على '+subject(next[0]).long),'when'):null,stat('#board','flame',fn,ft,'fire'),stat('#board','cup',pt,el('span',{},'نقاطك'),'xpn')),
   ads(),reel(),
   el('section',{class:'tiles','aria-label':'اختصارات'},tile('#duel','duel','تحدي صديقك',el('span',{},'نفس السؤال لكم، ومعكم مايك'),'big'),tile('#study','call','ذاكر مع خويك',el('span',{},'مكالمة صوت، وتشوف صفحته وهو يذاكر'),'big st'),tile('#board','cup','المتصدرين',el('span',{},'شوف ترتيبك')),tile('#shop','bag','المتجر',el('span',{},'ضاعف نقاطك لين ×10')),tile('#pomodoro','clock','المؤقت',clock),tile('#chat','chat','الشات',talk)),
   jad));
 content.items().then(a=>{const has=s=>a.some(i=>i.subject===s.id&&i.visible);jad.open(id=>has({id}));const on=SUBJECTS.filter(has);on.length?fill(on,SUBJECTS.filter(s=>!has(s))):fill(SUBJECTS,[])}).catch(()=>fill(SUBJECTS,[]));
 const offs=[xp.watch(s=>{pt.textContent=s.total.toLocaleString('en-US')}),pulse.watch(()=>{const k=pulse.now();fn.textContent=k.n;ft.textContent=k.short}),pomo.watch(()=>{clock.textContent=pomo.S.on?'شغال، باقي '+mmss(pomo.left()):'ركز 25 وارتاح 5'}),
  unread.watch(n=>{talk.textContent=n?`فاتتك ${missed(n)}`:'اسأل دفعتك';talk.classList.toggle('miss',!!n)})],iv=setInterval(()=>{const k=pulse.now();fn.textContent=k.n;ft.textContent=k.short},3e4);
 return()=>{offs.forEach(f=>f());clearInterval(iv)}}

let leave=null,turn=0;
async function route(){
 const my=++turn;leave?.();leave=null;unread.check();pulse.beat();const[p,q]=now(),s=subject(p);
 if(s&&api.me())root.dataset.s=p;else delete root.dataset.s;view.replaceChildren();top();scrollTo(0,0);const dbl=api.me()&&xp.strip();if(dbl)view.append(dbl);
 if(!api.live)view.append(el('div',{class:'note'},el('div',{class:'in'},'معاينة للتصميم: السيرفر ما انربط للحين، فالتسجيل والشات يشتغلون على جهازك بس. أول حساب تسويه يصير أدمن.')));
 const box=el('div');let out;
 try{if(!api.me()){view.append(box);out=account.lock(box)}else if(s){view.append(box);out=await content.page(box,p,q)}
  else if(p==='chat'){view.append(box);out=chat.page(box)}else if(p==='duel'){view.append(box);out=duel.page(box,q)}else if(p==='study'){view.append(box);out=together.page(box)}else if(p==='board'){view.append(box);out=xp.page(box)}else if(p==='shop'){view.append(box);out=shop(box)}else if(p==='pomodoro'){view.append(box);out=pomo.page(box)}
  else if(p==='account'){view.append(box);out=account.page(box,q)}else if(p==='admin'){view.append(box);out=await admin.page(box)}else out=home()
 }catch(e){console.error(e);view.append(el('div',{class:'in page'},el('p',{class:'err'},'صار خطأ في فتح الصفحة. حدّث وجرب مرة ثانية.')))}
 if(my!==turn){typeof out==='function'&&out();return}leave=typeof out==='function'?out:null}
$('#foot').append(ticker(),el('div',{class:'in'},el('p',{},'لا تنسونا من دعواتكم.'),el('button',{onclick:()=>hello()},'كلمة من أحمد'),el('button',{class:'day',onclick:()=>{$('#top .ic').click();scrollTo(0,0)}},'الوضع الليلي أو النهاري'),el('p',{class:'small'},'الخط: ثمانية')));
$('[data-skip]').onclick=e=>{e.preventDefault();view.focus()};
addEventListener('hashchange',route);api.onme(()=>{content.forget();pulse.beat();route();greet()});
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',top);route();greet();
