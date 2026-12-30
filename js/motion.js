// حركات نسخة المطور: تراقب الصفحة وتحرك اللي يدخلها، بدون ما تلمس كود الموقع
import{el}from'./util.js';
import{api,isAdmin}from'./api.js';
// غير الأدمن يروح للموقع المنشور على نفس الصفحة
const pub=()=>'index.html'+location.hash,gate=()=>{if(api.me()&&!isAdmin())location.replace(pub())};
gate();api.onme(gate);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,view=document.querySelector('#view'),VT=!calm&&!!document.startViewTransition;
const go=el('a',{href:'index.html'},'شوف المنشورة');go.onpointerdown=go.onfocus=()=>{go.href=pub()};go.onclick=()=>{go.href=pub()};
document.body.append(el('div',{class:'devbar'},calm?'نسخة المطور، وجهازك موقف الحركات':'نسخة المطور',go));

if(!calm){
const OUT='cubic-bezier(.16,1,.3,1)',POP='cubic-bezier(.2,1.5,.4,1)';
const up=(y=34)=>[{opacity:0,transform:`translateY(${y}px)`},{opacity:1,transform:'none'}];
// [العنصر، الحركة، المدة، المنحنى، الفرق بين كل واحد والثاني]
const MOVES=[
 ['.book',[{opacity:0,transform:'translateY(70px) rotateY(-55deg) scale(.8)'},{opacity:1,transform:'none'}],850,OUT,75],
 ['.stat',[{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'none'}],480,POP,70],
 ['.tile.big',[{opacity:0,transform:'translateX(60px)'},{opacity:1,transform:'none'}],650,OUT,90],
 ['.tile:not(.big),.part,.vids>*,.empty',up(40),600,OUT,60],
 ['.head .pic',[{opacity:0,transform:'translateY(30px) rotate(14deg) scale(.7)'},{opacity:1,transform:'none'}],750,POP,0],
 ['.tabs a,.units button,.pk button',[{opacity:0,transform:'translateY(14px) scale(.85)'},{opacity:1,transform:'none'}],380,POP,32],
 ['.boss',[{opacity:0,transform:'translateY(50px) scale(.94)'},{opacity:1,transform:'none'}],700,OUT,0],
 ['.nts,.rule:not(.nts)',[{opacity:0,transform:'translateX(44px)'},{opacity:1,transform:'none'}],520,OUT,55],
 ['.paper',[{opacity:0,transform:'perspective(900px) rotateX(-28deg) translateY(36px)',transformOrigin:'50% 0'},{opacity:1,transform:'perspective(900px)',transformOrigin:'50% 0'}],620,OUT,0],
 ['.nb h4,.law,.tw,.pl',up(18),460,OUT,40],
 ['.nb li',[{opacity:0,transform:'translateX(26px)'},{opacity:1,transform:'none'}],440,OUT,45],
 ['mark',[{backgroundSize:'0% 100%'},{backgroundSize:'100% 100%'}],650,'cubic-bezier(.5,0,.2,1)',90],
 ['.opts button',[{opacity:0,transform:'translateX(48px)'},{opacity:1,transform:'none'}],430,OUT,65],
 ['.quiz .pair,.quiz .nav,.choose .go',up(16),400,OUT,0],
 ['.score',[{opacity:0,transform:'scale(.2) rotate(-8deg)'},{opacity:1,transform:'none'}],800,POP,0],
 ['.miss li',up(24),480,OUT,60]];
const ALL=MOVES.map(m=>m[0]).join(','),WORDS='.hero h1,.head h1,.quiz .q,.score+p,.boss h2';
const LIVE=/^#(chat|duel|study|pomodoro|admin|board)/;
let hot=performance.now()+6000,lag=0,tapped=null;const done=new WeakSet();
// اللي تحت الشاشة ينتظر لين توصله
const eye=new IntersectionObserver(a=>{let i=0;for(const e of a)if(e.isIntersecting){eye.unobserve(e.target);const x=e.target._mo;if(x){x.effect.updateTiming({delay:Math.min(i++,9)*x._gap});x.play();e.target._mo=null}}});
function words(h){if(done.has(h))return;done.add(h);let i=0;
 const walk=n=>{for(const c of[...n.childNodes])if(c.nodeType===3&&c.data.trim())c.replaceWith(...c.data.split(/(\s+)/).filter(Boolean).map(t=>t.trim()?el('span',{class:'w'},t):t));else if(c.nodeType===1&&!c.matches('bdi,sub,sup,mark,.w,svg'))walk(c)};
 walk(h);h.querySelectorAll('.w').forEach(w=>w.animate([{opacity:0,transform:'translateY(.9em) rotate(5deg)'},{opacity:1,transform:'none'}],{duration:560,delay:lag+Math.min(i++,14)*48,easing:OUT,fill:'backwards'}))}
function enter(root){const now=performance.now();if(now>hot)return;const all=[...(root.matches(ALL)?[root]:[]),...root.querySelectorAll(ALL)],n=new Map();
  // الأزرار اللي ضغط منها ما تعيد حركتها
 const same=tapped?.matches('.pk.it button')?'.pk button':tapped?.matches('.pk.md button')?'.pk.md button':tapped?.matches('.units button')?'.units button':'';
 for(const h of[...(root.matches(WORDS)?[root]:[]),...root.querySelectorAll(WORDS)])words(h);
 for(const e of all.slice(0,400)){if(done.has(e)||same&&e.matches(same))continue;const m=MOVES.find(m=>e.matches(m[0]));if(!m)continue;done.add(e);const[,f,ms,ease,gap]=m,r=e.getBoundingClientRect(),near=r.width&&r.top<innerHeight&&r.bottom>0&&!e.closest('details:not([open])');
  if(near){const i=n.get(m)||0;n.set(m,i+1);e.animate(f,{duration:ms,easing:ease,delay:lag+Math.min(i,12)*gap,fill:'backwards'})}
  else{const x=e.animate(f,{duration:ms,easing:ease,fill:'backwards'});x.pause();x._gap=gap;e._mo=x;eye.observe(e)}}}
// قصاصات بألوان أقلام التظليل
const INK=['#ffe14d','#4dffa0','#ff8fc7','#6cc8ff','#ffb14d'];
function burst(x,y,n=22,far=150){for(let i=0;i<n;i++){const a=Math.PI*2*i/n+Math.random(),d=far*(.45+Math.random()*.7),b=el('i',{class:'bit',style:`left:${x}px;top:${y}px;width:${7+Math.random()*9}px;height:${4+Math.random()*4}px;background:${INK[i%5]}`});document.body.append(b);
 b.animate([{transform:'translate(-50%,-50%) scale(.3)',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d-40}px) rotate(${Math.random()*500}deg)`,opacity:1,offset:.55,easing:'ease-in'},{transform:`translate(${Math.cos(a)*d*1.1}px,${Math.sin(a)*d+130}px) rotate(${Math.random()*900}deg)`,opacity:0}],{duration:900+Math.random()*500,easing:'cubic-bezier(.1,.8,.3,1)'}).finished.catch(()=>{}).then(()=>b.remove())}}
// أرقام وضعك تعد من الصفر
function tally(b){if(done.has(b))return;const t=b.textContent,v=+t.replace(/,/g,'');if(!v||v<10||!/^[\d,]+$/.test(t))return;done.add(b);const t0=performance.now();let last=t;
 (function f(){if(b.textContent!==last||!b.isConnected)return;const p=Math.min(1,(performance.now()-t0)/1100);b.textContent=last=p===1?t:Math.round(v*(1-(1-p)**4)).toLocaleString('en-US');if(p<1)requestAnimationFrame(f)})()}
new MutationObserver(a=>{for(const m of a){
 if(m.type==='childList'){for(const n of m.addedNodes)if(n.nodeType===1&&n.isConnected)enter(n);if(m.target.matches?.('.stat b[dir=ltr]'))tally(m.target);const s=[...m.addedNodes].find(n=>n.matches?.('.score'));if(s&&tapped){const r=s.getBoundingClientRect();setTimeout(()=>burst(innerWidth/2,r.top+40,46,280),260)}}
 else if(!m.target.hidden){const t=m.target;if(t.matches('.why,.tip'))t.animate([{opacity:0,transform:'translateY(-14px) scale(.97)'},{opacity:1,transform:'none'}],{duration:380,easing:POP});
  if(t.matches('.why')&&tapped?.isConnected&&tapped._t!=null){const b=tapped,r=b.getBoundingClientRect();tapped=null;
   if(b.className==='r'){b.animate([{transform:'none'},{transform:'scale(1.05)'},{transform:'none'}],{duration:420,easing:POP});burst(r.left+r.width/2,r.top+r.height/2)}
   else b.animate([0,-9,9,-6,5,0].map(x=>({transform:`translateX(${x}px)`})),{duration:420})}}}
}).observe(view,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
addEventListener('click',e=>{const b=e.target.closest?.('button,a,summary');tapped=b;if(!LIVE.test(location.hash))hot=Math.max(hot,performance.now()+700)},true);
// فتح الدرس
view.addEventListener('toggle',e=>{const d=e.target;if(d.matches?.('details[open]')&&tapped?.parentNode===d)[...d.children].slice(1).forEach(c=>c.animate([{opacity:0,transform:'translateY(-18px)'},{opacity:1,transform:'none'}],{duration:420,easing:OUT}))},true);
// ميلان خفيف مع الماوس
if(matchMedia('(hover:hover)').matches){let on=null;view.addEventListener('pointermove',e=>{const t=e.target.closest('.tile,.stat');if(on&&on!==t)on.style.transform='';on=t;if(!t)return;const r=t.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;t.style.transform=`perspective(700px) rotateY(${x*9}deg) rotateX(${-y*9}deg)`});view.addEventListener('pointerleave',()=>{if(on)on.style.transform='';on=null})}

// الانتقال بين الصفحات وتبديل الليلي والنهاري
const root=document.documentElement;
const change=(cls,f)=>{root.classList.remove('wipe','sun');root.classList.add(cls);const t=document.startViewTransition(f);t.ready.catch(()=>{});return t.finished.catch(()=>{}).then(()=>{if(cur===t){root.classList.remove(cls);lag=0}},()=>{}),cur=t};let cur=null;
addEventListener('hashchange',e=>{if(tapped?.matches('.pk button,.units button'))tapped=null;hot=performance.now()+(LIVE.test(location.hash)?900:6000);if(!VT||e._mo||document.hidden)return;e.stopImmediatePropagation();
 const pen=el('i',{class:'pen'});change('wipe',()=>{lag=260;const n=new HashChangeEvent('hashchange',{oldURL:e.oldURL,newURL:e.newURL});n._mo=1;dispatchEvent(n);document.body.append(pen)}).finished.catch(()=>{}).then(()=>pen.remove())},true);
if(VT)document.querySelector('#top').addEventListener('click',e=>{const b=e.target.closest('button.ic');if(!b||b._mo)return;e.stopPropagation();e.preventDefault();const r=(tapped?.isConnected?tapped:b).getBoundingClientRect();root.style.setProperty('--sx',r.left+r.width/2+'px');root.style.setProperty('--sy',r.top+r.height/2+'px');change('sun',()=>{b._mo=1;b.click();b._mo=0})},true);
for(const n of view.children)enter(n)}
