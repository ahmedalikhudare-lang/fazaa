import{el,store,mmss,two,count,digits,DEV}from'./util.js';
import{SUBJECTS}from'./subjects.js';
import{focus,FOCUS}from'./xp.js';
const K='fz-pomo',NAME={focus:'تركيز',short:'راحة قصيرة',long:'راحة طويلة'};
export const S=Object.assign({phase:'focus',len:{focus:25,short:5,long:15},left:25*6e4,end:0,on:false,round:0,s:'',log:{}},store.get(K,{}));
const save=()=>store.set(K,S),today=()=>{const d=new Date();return d.getFullYear()+'-'+two(d.getMonth()+1)+'-'+two(d.getDate())};
export const left=()=>S.on?S.end-Date.now():S.left,total=()=>(S.phase==='focus'&&S.fit||S.len[S.phase])*6e4;
const subs=new Set();export const watch=f=>{subs.add(f);f();return()=>subs.delete(f)};
let ac,lock;
function sound(){try{ac=ac||new(self.AudioContext||self.webkitAudioContext)();ac.resume()}catch(e){}}
function ring(){try{[660,660,660].forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.7;o.frequency.value=f;g.gain.setValueAtTime(.22,t);g.gain.exponentialRampToValueAtTime(.001,t+.5);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.5)})}catch(e){}try{navigator.vibrate([200,100,200])}catch(e){}}
const awake=async on=>{try{if(on)lock=await navigator.wakeLock.request('screen');else{lock?.release();lock=null}}catch(e){}};
function next(done){
 if(S.phase==='focus'){if(done){const m=Math.round(total()/6e4);S.log[today()]=(S.log[today()]||0)+m;focus(m);S.round=S.round%4+1}S.fit=0;S.phase=S.round===4&&done?'long':'short'}
 else{if(S.phase==='long')S.round=0;S.phase='focus'}
 S.left=total();S.end=Date.now()+S.left}
// جلسة تركيز بمدة تناسب المقاطع (خطة المذاكرة). صفر يرجعها للمدة العادية
export function fit(m){S.on=false;S.phase='focus';S.fit=m;S.left=total();awake(false);tick()}
export function toggle(){sound();if(S.on){S.left=Math.max(0,left());S.on=false;awake(false)}else{S.end=Date.now()+S.left;S.on=true;awake(true)}tick()}
export function tick(){if(S.on&&left()<=0){// لو الصفحة كانت مقفلة وقت طويل، يوقف بدل ما يعد جلسات ما صارت
  const late=-left()>6e4;next(true);if(late){S.on=false;S.left=total()}else ring()}save();subs.forEach(f=>f())}
setInterval(()=>{if(S.on)tick()},500);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.on){awake(true);tick()}});
export const progress=()=>Math.max(0,Math.min(100,(1-left()/total())*100));

export function page(root){
 lens_.length=0;
 const clock=el('p',{class:'clock',role:'timer'}),what=el('h1',{}),go=el('button',{class:'main',style:'min-width:150px;min-height:58px;font-size:20px',onclick:toggle}),dots=el('p',{class:'dots',role:'img'}),sum=el('p',{class:'muted'});
 const reset=()=>{S.on=false;S.left=total();awake(false);tick()};
 const phases=el('div',{class:'seg',role:'group','aria-label':'نوع الجلسة'},Object.entries(NAME).map(([k,n])=>el('button',{onclick:()=>{S.phase=k;S.fit=0;reset()}},n)));
 const subj=el('div',{class:'seg',role:'group','aria-label':'المادة'},SUBJECTS.map(s=>el('button',{onclick:()=>{S.s=S.s===s.id?'':s.id;tick()}},s.name)));
 const lens=el('div',{class:'steps'},[['focus','التركيز',5,90],['short','القصيرة',1,30],['long','الطويلة',5,60]].map(([k,n,a,z])=>{const b=el('b',{}),d=k==='short'?1:5,mv=x=>()=>{const full=S.phase===k&&!S.on&&left()===total();S.len[k]=Math.min(z,Math.max(a,S.len[k]+x));if(full)S.left=total();tick()};
  const m=el('button',{'aria-label':'أنقص '+n,onclick:mv(-d)},'−'),p=el('button',{'aria-label':'زد '+n,onclick:mv(d)},'+');b._u=()=>{b.textContent=S.len[k]+' د';m.disabled=S.len[k]<=a;p.disabled=S.len[k]>=z};lens_.push(b);return el('div',{},el('span',{},n),el('div',{class:'r'},m,b,p))}));
 const seat=el('div',{class:'pl-seat'}),plan=el('div',{class:'pl-box'});let off=null,gone=false;
 if(DEV)import('./plan.js').then(m=>{if(!gone)off=m.mount(seat,plan)}).catch(console.error);
 root.append(el('div',{class:'in pomo'},what,clock,DEV?seat:null,dots,el('div',{class:'row'},go,el('button',{onclick:()=>{next(false);if(!S.on)S.left=total();tick()}},'تخطَّ'),el('button',{onclick:reset},'من الأول')),phases,el('h2',{},'وش بتذاكر؟'),subj,DEV?plan:null,el('h2',{},'مدة كل جلسة'),lens,sum));
 const un=watch(()=>{
  const s=SUBJECTS.find(x=>x.id===S.s);if(s)document.documentElement.dataset.s=s.id;else delete document.documentElement.dataset.s;
  what.textContent=S.phase==='focus'?s?'ركز على '+s.long:'وقت التركيز':NAME[S.phase];digits(clock,mmss(left()));clock.style.setProperty('--done',progress()+'%');
  go.textContent=S.on?'وقّف':left()<total()?'كمّل':'ابدأ';lens_.forEach(b=>b._u());
  [...phases.children].forEach((b,i)=>b.setAttribute('aria-pressed',Object.keys(NAME)[i]===S.phase));[...subj.children].forEach((b,i)=>b.setAttribute('aria-pressed',SUBJECTS[i].id===S.s));
  dots.replaceChildren(...[1,2,3,4].map(i=>el('i',{class:i<=S.round?'on':''})));dots.setAttribute('aria-label',`خلصت ${S.round} من 4 جلسات`);
  const m=S.log[today()]||0;sum.textContent=m?`ركزت اليوم ${count(m,'دقيقة','دقيقتين','دقايق','دقيقة')}.`:`كل أربع جلسات تركيز، تجيك راحة طويلة. وكل جلسة تكملها بـ ${FOCUS} XP.`});
 return()=>{gone=true;un();off?.()}}
const lens_=[];
