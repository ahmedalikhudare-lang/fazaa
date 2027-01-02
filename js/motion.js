// حركات الموقع: تراقب الصفحة وتحرك اللي يدخلها، بدون ما تلمس كود الموقع
import{el}from'./util.js';
// ممنوع نستورد api.js هنا: سفاري يعلّق إذا انتظره ملفين رئيسيين
const DEV=/\/dev\.html$/.test(location.pathname);
// انتقال الصفحات للكروم وأهله بس، لأن محرك سفاري يطيح معه
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,view=document.querySelector('#view'),VT=!calm&&!!document.startViewTransition&&!!navigator.userAgentData;
if(DEV){// نسخة المطور للتجارب، وغير الأدمن يروح للموقع المنشور على نفس الصفحة
 const pub=()=>'index.html'+location.hash,gate=({api,isAdmin})=>{const f=()=>{if(api.me()&&!isAdmin())location.replace(pub())};f();api.onme(f)};addEventListener('load',()=>import('./api.js').then(gate));
 const go=el('a',{href:'index.html'},'شوف المنشورة');go.onpointerdown=go.onfocus=go.onclick=()=>{go.href=pub()};
 document.body.append(el('div',{class:'devbar'},calm?'نسخة المطور، وجهازك موقف الحركات':'نسخة المطور',go));document.documentElement.dataset.dev=1}
if(!calm){
const OUT='cubic-bezier(.16,1,.3,1)',POP='cubic-bezier(.2,1.5,.4,1)';
const up=(y=34)=>[{opacity:0,transform:`translateY(${y}px)`},{opacity:1,transform:'none'}];
// [العنصر، الحركة، المدة، المنحنى، الفرق بين كل واحد والثاني]
const MOVES=[
 ['.book',[{opacity:0,transform:'translateY(70px) rotateY(-55deg) scale(.8)'},{opacity:1,transform:'none'}],850,OUT,75],
 ['.stat',[{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'none'}],480,POP,70],
 ['.tile.big',[{opacity:0,transform:'translateX(60px)'},{opacity:1,transform:'none'}],650,OUT,90],
 ['.tile:not(.big),.part,.vids>*,.empty',up(40),600,OUT,60],
 ['.tabs a,.units button,.pk button',[{opacity:0,transform:'translateY(14px) scale(.85)'},{opacity:1,transform:'none'}],380,POP,32],
 ['.boss',[{opacity:0,transform:'translateY(50px) scale(.94)'},{opacity:1,transform:'none'}],700,OUT,0],
 ['.nts,.rule:not(.nts)',[{opacity:0,transform:'translateX(44px)'},{opacity:1,transform:'none'}],520,OUT,55],
 ['.pgs',[{opacity:0,transform:'perspective(900px) rotateX(-28deg) translateY(36px)',transformOrigin:'50% 0'},{opacity:1,transform:'perspective(900px)',transformOrigin:'50% 0'}],620,OUT,0],
 ['.nb h4,.law,.tw,.pl',up(18),460,OUT,40],
 ['.nb li',[{opacity:0,transform:'translateX(26px)'},{opacity:1,transform:'none'}],440,OUT,45],
 ['mark',[{backgroundSize:'0% 100%'},{backgroundSize:'100% 100%'}],650,'cubic-bezier(.5,0,.2,1)',90],
 ['.opts button',[{opacity:0,transform:'translateX(48px)'},{opacity:1,transform:'none'}],430,OUT,65],
 ['.quiz .pair,.quiz .nav,.choose .go',up(16),400,OUT,0],
 ['.score',[{opacity:0,transform:'scale(.2) rotate(-8deg)'},{opacity:1,transform:'none'}],800,POP,0],
 ['.miss li',up(24),480,OUT,60]];
const ALL=MOVES.map(m=>m[0]).join(','),WORDS='.hero h1,.hero .txt p,.head h1,.quiz .q,.score+p,.boss h2,.item>div>h2,.bar2 h2,.cname h3,.tile.big>b,.choose .pq,.page>h1';
const LIVE=/^#(chat|duel|study|pomodoro|admin|board|shop)/;
let keep=false,hot=performance.now()+6000,start=0,tapped=null;const done=new WeakSet();
const wait=()=>Math.max(0,start-performance.now());
// اللي تحت الشاشة ينتظر لين توصله
const eye=new IntersectionObserver(a=>{let i=0;for(const e of a)if(e.isIntersecting){eye.unobserve(e.target);const x=e.target._mo;if(x){x.effect.updateTiming({delay:Math.min(i++,9)*x._gap});x.play();e.target._mo=null}}});
function words(h){if(done.has(h))return;done.add(h);if(keep&&h.closest('.head'))return;let i=0;
 const walk=n=>{for(const c of[...n.childNodes])if(c.nodeType===3&&c.data.trim())c.replaceWith(...c.data.split(/(\s+)/).filter(Boolean).map(t=>t.trim()?el('span',{class:'w'},t):t));else if(c.nodeType===1&&!c.matches('bdi,sub,sup,mark,.w,svg'))walk(c)};
 walk(h);h.querySelectorAll('.w').forEach(w=>w.animate([{opacity:0,transform:'translate(-.7em,.7em) rotate(6deg)'},{opacity:1,transform:'none'}],{duration:560,delay:wait()+Math.min(i++,14)*48,easing:OUT,fill:'backwards'}));}
// «فزعة» بس تمتد شوي، وباقي الكلمات تنكشف من اليمين كأنها تنكتب
const size=w=>parseFloat(getComputedStyle(w).fontSize);
function stretch(w,ms){const k=el('span',{class:'kx'},'ـ'.repeat(6)),px=size(w)*.62;w.replaceChildren('فزع\u200D',k,'\u200Dة');k.animate([{width:'0px',offset:0},{width:'0px',offset:.2},{width:px+'px',offset:.8},{width:px+'px',offset:1}],{duration:ms,easing:'cubic-bezier(.4,0,.2,1)',fill:'both'})}
const write=(w,ms,delay=0)=>w.animate([{clipPath:'inset(-30% -10% -30% 110%)'},{clipPath:'inset(-30% -10% -30% -10%)'}],{duration:ms,delay,easing:'cubic-bezier(.5,0,.2,1)',fill:'backwards'});
function enter(root){if(root.matches('.pod'))blaze(root);root.querySelectorAll('.pod').forEach(blaze);sketch(root);const now=performance.now();if(now>hot)return;const all=[...(root.matches(ALL)?[root]:[]),...root.querySelectorAll(ALL)],n=new Map();
  // الأزرار اللي ضغط منها ما تعيد حركتها
 const same=tapped?.matches('.pk.it button')?'.pk button':tapped?.matches('.pk.md button')?'.pk.md button':tapped?.matches('.units button')?'.units button':'';
 for(const h of[...(root.matches(WORDS)?[root]:[]),...root.querySelectorAll(WORDS)])words(h);
 for(const e of all.slice(0,400)){if(done.has(e)||same&&e.matches(same))continue;const m=MOVES.find(m=>e.matches(m[0]));if(!m)continue;done.add(e);if(keep&&e.matches('.tabs a'))continue;const[,f,ms,ease,gap]=m,r=e.getBoundingClientRect(),near=r.width&&r.top<innerHeight&&r.bottom>0&&!e.closest('details:not([open])');
  if(near){const i=n.get(m)||0;n.set(m,i+1);e.animate(f,{duration:ms,easing:ease,delay:wait()+Math.min(i,12)*gap,fill:'backwards'})}
  else{const x=e.animate(f,{duration:ms,easing:ease,fill:'backwards'});x.pause();x._gap=gap;e._mo=x;eye.observe(e)}}}
// رسمة المادة: ترسم نفسها من الصفر في مكانها، وبعدها تعيش. ما نحرك إلا اللي داخل الرسمة عشان ما يتغير مكانها
const NS='http://www.w3.org/2000/svg',S=(t,a)=>{const n=document.createElementNS(NS,t);for(const k in a)n.setAttribute(k,a[k]);return n},set=(n,a)=>{for(const k in a)n.setAttribute(k,a[k])};
const inview=new IntersectionObserver(a=>a.forEach(e=>e.target._on=e.isIntersecting)),alive=new Set(),born={};let ticking=false;
const TICK={
 math(g){const[d]=g.querySelectorAll('circle'),l=g.querySelector('path[stroke-dasharray]');return t=>{const x=3.1*Math.sin(t*.8+Math.asin(2/3.1)),X=100+20*x,Y=160-7*x*x,m=Math.hypot(20,14*x),u=20/m*50,v=-14*x/m*50;set(d,{cx:X,cy:Y});set(l,{d:`M${X-u} ${Y-v}L${X+u} ${Y+v}`})}},
 phys(g){const c=[...g.querySelectorAll('circle')],o=c.map(n=>+n.getAttribute('opacity')),b=S('circle',{r:9.5,fill:'currentColor'}),w=S('path',{fill:'none',stroke:'currentColor','stroke-width':3.4,'stroke-linecap':'round','stroke-linejoin':'round'});g.append(w,b);
  return t=>{const i=Math.min(8,(t%3.6)*3.1),X=16+21*i,Y=172-8.4*i*(8-i),vy=-8.4*(8-2*i),a=Math.atan2(vy,21),q=.62+Math.abs(vy)/90,ex=X+Math.cos(a)*46*q,ey=Y+Math.sin(a)*46*q,h=k=>`${ex-10*Math.cos(a+k)} ${ey-10*Math.sin(a+k)}`;set(b,{cx:X,cy:Y});set(w,{d:i<8?`M${X} ${Y}L${ex} ${ey}M${h(.5)}L${ex} ${ey}L${h(-.5)}`:'M0 0'});c.forEach((n,k)=>n.setAttribute('opacity',Math.max(o[k]*.55,1-Math.abs(i-k)*.55)))}},
 chem(g){const E=[...g.querySelectorAll('ellipse')],[n,e]=g.querySelectorAll('circle'),es=[e,e.cloneNode(),e.cloneNode()],R=[...g.querySelectorAll('rect')];g.append(...es.slice(1));es.forEach(x=>set(x,{r:3.9,fill:'#ffe14d',opacity:1}));let last=0;
  return t=>{E.forEach((l,i)=>{const a=i*60+t*26,r=a*Math.PI/180,q=t*(4.6+i*.5)+i*2.1,x=25*Math.cos(q),y=8.5*Math.sin(q);l.setAttribute('transform',`rotate(${a} 100 172)`);set(es[i],{cx:100+x*Math.cos(r)-y*Math.sin(r),cy:172+x*Math.sin(r)+y*Math.cos(r)})});n.setAttribute('r',4.7+Math.sin(t*5)*.7);
   if(t-last>.32){last=t;R[Math.random()*R.length|0]?.animate([{fill:'#ffe14d',opacity:1},{}],900)}}},
 bio(g){const w=S('g',{}),m=[...g.querySelectorAll(':scope>path')].at(-1);w.append(...g.childNodes);g.append(w);const L=m.getTotalLength(),d=[0,1,2].map(()=>S('circle',{r:4.4,fill:'#ffe14d'}));w.append(...d);
  return t=>{w.setAttribute('transform',`rotate(${Math.sin(t*1.3)*2.6} 12 190)`);d.forEach((c,i)=>{const k=(t*.22+i/3)%1,p=m.getPointAtLength(L*(1-k));set(c,{cx:p.x,cy:p.y,opacity:Math.sin(k*Math.PI)})})}},
 kif(g){const n=[...g.querySelectorAll('path[fill=currentColor]')],l=g.querySelector('path[stroke-dasharray]');return t=>{n.forEach((p,i)=>{const k=Math.max(0,Math.sin(t*2.4-i*.5));p.setAttribute('opacity',.55+.45*k);p.setAttribute('transform',`translate(0 ${-5*k})`)});l.setAttribute('stroke-dashoffset',-t*9)}},
 eng(g){const T=[...g.querySelectorAll('text')],b=T.map(x=>x.getBBox()),c=S('path',{stroke:'#ffe14d','stroke-width':4,'stroke-linecap':'round'});g.append(c);return t=>{const k=t<0?1:(t+7)%8.5,p=[Math.min(1,k/1.3),Math.max(0,Math.min(1,(k-1.4)/1.3))],i=k<1.35?0:1,q=b[i];T.forEach((x,j)=>{x.style.clipPath=p[j]<1?`inset(-20% ${100-p[j]*100}% -20% 0)`:''});const X=q.x+q.width*p[i]+3;set(c,{d:`M${X} ${q.y+12}V${q.y+q.height-10}`,opacity:k>2.8&&(t*2|0)%2?0:1})}}};
function loop(){const now=performance.now(),call=document.querySelector('.tb');for(const a of alive){if(!a.g.isConnected){alive.delete(a);inview.unobserve(a.g);continue}if(now<a.at||!a.g._on||call)continue;if(!a.f)a.f=TICK[a.s](a.g);a.f((now-a.at)/1000)}if(alive.size)requestAnimationFrame(loop);else ticking=false}
function sketch(box){const list=[...box.querySelectorAll('.book .cover>svg,.head .pic>svg')];list.forEach((g,n)=>{if(done.has(g))return;done.add(g);const s=g.closest('[data-s]')?.dataset.s;if(!TICK[s])return;
  // نفس المادة: الرسمة تكمل من مكانها وما تعيد نفسها
  if(keep&&born[s]&&!g.closest('.book')){inview.observe(g);g._on=true;alive.add({g,s,at:born[s]});return}
  const at=wait()+(g.closest('.book')?260+n*75:120),kids=[...g.querySelectorAll('path,circle,rect,ellipse,text')].filter(e=>!e.closest('clipPath')),main=kids.filter(e=>+(e.getAttribute('stroke-width')||9)>1&&e.tagName!=='rect'),thin=kids.filter(e=>!main.includes(e)),go=(e,f,duration,d,easing='cubic-bezier(.45,0,.15,1)')=>e.animate(f,{duration,delay:at+d,easing,fill:'backwards'});
  const pen=(e,ms,d)=>{const L=e.getTotalLength()+4;go(e,[{strokeDasharray:`${L} ${L}`,strokeDashoffset:L,opacity:0},{opacity:e.getAttribute('opacity')??1,offset:.06},{strokeDasharray:`${L} ${L}`,strokeDashoffset:0}],ms,d)},pop=(e,d)=>go(e,[{scale:'0'},{scale:'1'}],420,d,POP);
  thin.forEach((e,i)=>e.tagName==='rect'?pop(e,i*7):pen(e,520,i*26));const base=thin.length?260:0,step=Math.min(210,1300/Math.max(1,main.length));
  main.forEach((e,i)=>{const d=base+i*step;if(e.tagName==='text')go(e,[{clipPath:s==='kif'?'inset(-20% 0 -20% 100%)':'inset(-20% 100% -20% 0)'},{clipPath:'inset(-20% 0 -20% 0)'}],900,d);
   else if(e.tagName==='circle'||e.getAttribute('fill')==='currentColor')pop(e,d+240);else if(e.hasAttribute('stroke-dasharray'))go(e,[{opacity:0},{opacity:e.getAttribute('opacity')??1}],500,d);else pen(e,950,d)});
  inview.observe(g);const live=performance.now()+at+base+main.length*step+900;if(!g.closest('.book'))born[s]=live;alive.add({g,s,at:live})});if(alive.size&&!ticking){ticking=true;requestAnimationFrame(loop)}}
// لهب مستمر فوق كتب الثلاثة الأوائل: الأول ذهبي قوي، والثاني أهدى، والثالث خفيف
const FIRE=[{h:104,n:9,v:1,ink:['#ff8a00','#ffb300','#ffe14d','#fffbd6'],bits:9},{h:58,n:8,v:.8,ink:['#f07a1c','#ffa733','#ffd98a'],bits:3},{h:32,n:8,v:.62,ink:['#d9692a','#f29a55'],bits:0}];
function blaze(ol){if(done.has(ol))return;done.add(ol);const all=[...ol.children].slice(0,3).map((li,i)=>{const f=FIRE[i],c=el('canvas',{class:'fire','aria-hidden':'true'});li.append(c);inview.observe(li);return{li,f,c,g:c.getContext('2d'),st:li.querySelector('.st'),w:0}});
 const draw=now=>{if(!ol.isConnected){all.forEach(a=>inview.unobserve(a.li));return}requestAnimationFrame(draw);if(document.querySelector('.tb'))return;const t=now/1000;
  for(const a of all){if(!a.li._on)continue;const{f,g,c}=a,w=a.st.offsetWidth+16,h=f.h+16,r=Math.min(2,devicePixelRatio||1);if(a.w!==w||a.r!==r){a.w=w;a.r=r;c.width=w*r;c.height=h*r;c.style.width=w+'px';c.style.height=h+'px'}c.style.top=a.st.offsetTop-f.h+'px';
   g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,w,h);const y0=h,q=f.ink.length;
   f.ink.forEach((ink,l)=>{const k=1-l/q*.78,W=w-46-l*w*.08;g.fillStyle=ink;for(let i=0;i<f.n;i++){const u=(i+.5)/f.n,x=(w-W)/2+u*W,p=i*2.4+l*.9,s=f.v,z=.5+.5*Math.sin(t*5.3*s+p)*Math.sin(t*3.1*s+p*1.7),H=16+(f.h-4)*k*(.5+.5*z)*(.72+.28*Math.sin(u*Math.PI)),b=W/f.n*(.95-l*.08),d=Math.sin(t*4*s+p)*b*.45;
     g.beginPath();g.moveTo(x-b,y0);g.bezierCurveTo(x-b*1.15,y0-H*.45,x-b*.15+d*.4,y0-H*.55,x+d,y0-H);g.bezierCurveTo(x+b*.35+d*.3,y0-H*.62,x+b*1.2,y0-H*.4,x+b,y0);g.fill()}});
   for(let i=0;i<f.bits;i++){const k=(t*(.45+i%3*.12)+i*.37)%1,x=w*(.1+.8*((i*.618)%1))+Math.sin(t*3+i)*7;g.globalAlpha=Math.min(1,(1-k)*2);g.fillStyle=f.ink[1+i%2];g.beginPath();g.arc(x,h-14-(f.h-6)*k,2.6*(1-k*.5),0,7);g.fill()}g.globalAlpha=1}};
 requestAnimationFrame(draw)}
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

// شريط بسيط يمسح الشاشة بين الصفحات، ولونه لون القسم اللي تدخله
const NAVY='#16213e',TINT={home:'#ffe14d',bio:'#0c7a48',chem:'#6a32c9',phys:'#c8440c',math:'#1b55e2',kif:'#a01d3b',eng:'#0a7584',duel:'#ffe14d',study:'#1b45c4',chat:'#4dffa0',board:'#ffb14d',pomodoro:'#ff8fc7',account:'#6cc8ff',admin:NAVY};
const root=document.documentElement;let cur=null,here=location.hash.slice(1).split('-');
addEventListener('hashchange',e=>{if(tapped?.matches('.pk button,.units button'))tapped=null;if(e._mo)return;
 const to=location.hash.slice(1).split('-'),whole=q=>!/^(run|learn|pairs)$/.test(q||''),head=view.querySelector('.head'),line=view.querySelector('.tabs')?.getBoundingClientRect().bottom||0;
 keep=!!TICK[to[0]]&&to[0]===here[0]&&whole(to[1])&&whole(here[1])&&!!head;here=to;
 hot=performance.now()+(LIVE.test(location.hash)?1500:6500);if(!VT||document.hidden)return;
 // بين تبويبات المادة: رأس المادة ثابت، والشريط يمسح اللي تحته بس
 e.stopImmediatePropagation();const fix=keep&&line>80,top=fix?line:0,pen=el('i',{class:'pen',style:`top:${top}px;background:${TINT[to[0]]||TINT.home}`});root.style.setProperty('--pt',top+'px');root.classList.add('wipe');root.classList.toggle('stay',fix);
 const t=cur=document.startViewTransition(async()=>{document.querySelectorAll('.pen').forEach(p=>p.remove());start=performance.now()+(keep?60:170);const n=new HashChangeEvent('hashchange',{oldURL:e.oldURL,newURL:e.newURL});n._mo=1;dispatchEvent(n);document.body.append(pen);if(keep)for(let k=0;k<20&&!view.querySelector('.head');k++)await new Promise(r=>setTimeout(r,8))});
 t.ready.catch(()=>{});t.finished.catch(()=>{}).then(()=>{pen.remove();if(cur===t)root.classList.remove('wipe','stay')})},true);

// الليل والنهار: الشمس تنزل والقمر يطلع، ومعهم الكلمة تمتد
let dusk=false;
function sky(night,swap,r){dusk=true;const rays=Array.from({length:12},(_,i)=>`<path d="M60 4V18" transform="rotate(${i*30} 60 60)" stroke="#ffd21f" stroke-width="6" stroke-linecap="round"/>`).join(''),
  sun=el('i',{class:'sun',html:`<svg viewBox="0 0 120 120"><g>${rays}</g><circle cx="60" cy="60" r="30" fill="#ffd21f"/></svg>`}),moon=el('i',{class:'moon',html:'<svg viewBox="0 0 120 120"><path d="M76 14a48 48 0 1 0 30 66 40 40 0 0 1-30-66z" fill="#fff3c4"/></svg>'}),wheel=el('div',{class:'wheel'},sun,moon),word=el('span',{class:'w'},night?'الليل':'النهار'),
  stars=Array.from({length:26},(_,i)=>el('i',{class:'dstar',style:`left:${(i*37)%100}%;top:${(i*23)%62}%;--n:${i%5}`})),box=el('div',{class:'sky','aria-hidden':'true',style:`color:${night?'#fff3c4':'#16213e'}`},el('div',{class:'stars'},stars),wheel,el('b',{},word));document.body.append(box);
 const day='#7cc9ff',dark='#101a3a',o={fill:'both',easing:'cubic-bezier(.5,0,.15,1)'},c=`${r.left+r.width/2}px ${r.top+r.height/2}px`;
 box.animate([{clipPath:`circle(0px at ${c})`},{clipPath:`circle(150vmax at ${c})`}],{...o,duration:420});box.animate([{background:night?day:dark},{background:night?dark:day}],{...o,duration:800,delay:260});
 box.firstChild.animate([{opacity:night?0:1},{opacity:night?1:0}],{...o,duration:700,delay:320});const a=night?0:-180;wheel.animate([{transform:`rotate(${a}deg)`},{transform:`rotate(${a-180}deg)`}],{duration:950,delay:240,fill:'both',easing:'cubic-bezier(.5,0,.2,1.15)'});
 const[old,fresh]=night?[sun,moon]:[moon,sun];old.animate([{opacity:1},{opacity:0}],{duration:260,delay:520,fill:'both'});fresh.animate([{opacity:0},{opacity:1}],{duration:260,delay:560,fill:'both'});
 sun.querySelector('g').animate([{transform:'rotate(0)'},{transform:'rotate(180deg)'}],{duration:1900});write(word,620,430);
 setTimeout(swap,520);box.animate([{transform:'none'},{transform:'translateY(-100%)'}],{duration:480,delay:1450,easing:'cubic-bezier(.7,0,.3,1)',fill:'forwards'}).finished.catch(()=>{}).then(()=>{box.remove();dusk=false})}
document.querySelector('#top').addEventListener('click',e=>{const b=e.target.closest('button.ic');if(!b||b._mo)return;e.stopPropagation();e.preventDefault();if(dusk)return;const d=root.dataset.theme?root.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;sky(!d,()=>{const x=document.querySelector('#top button.ic')||b;x._mo=1;x.click();x._mo=0},(tapped?.isConnected?tapped:b).getBoundingClientRect())},true);

// أول ما يفتح الموقع: فزعـــة تمتد، وبعدها ألوان المواد الست ترفع الستارة
function intro(){const word=el('span',{class:'w'},'فزعة'),name=el('b',{},word),bars=['bio','chem','phys','math','kif','eng'].map((s,i)=>el('i',{style:`background:${TINT[s]};inset-inline-start:${i*100/6}%`})),bg=el('div',{class:'ibg'},name),box=el('div',{class:'intro','aria-hidden':'true'},bg,bars);
 document.body.append(box);start=performance.now()+1900;hot=Math.max(hot,start+5000);const end=()=>{box.remove();start=0};box.onclick=end;setTimeout(()=>box.remove(),4500);
 name.animate([{opacity:0,transform:'translateY(60px) scale(.7)'},{opacity:1,transform:'none'}],{duration:420,easing:POP,fill:'both'});stretch(word,1300);
 bg.animate([{opacity:1},{opacity:0}],{duration:1,delay:1720,fill:'forwards'});
 Promise.all(bars.map((b,i)=>b.animate([{transform:'translateY(101%)',easing:'cubic-bezier(.6,0,.2,1)'},{transform:'none',offset:.42},{transform:'none',offset:.56,easing:'cubic-bezier(.6,0,.2,1)'},{transform:'translateY(-101%)'}],{duration:950,delay:1080+i*55,fill:'both'}).finished)).then(()=>box.remove(),()=>{})}
let seen=false;try{seen=sessionStorage.getItem('fz-intro');sessionStorage.setItem('fz-intro',1)}catch(e){}
if(!seen&&self.fzFonts)intro();document.querySelector('.devbar')?.append(el('button',{onclick:intro},'المقدمة'));
for(const n of view.children)enter(n)}
