// شير الموقع بس: نرسل محتوى صفحة فزعة نفسها، مو شاشة الجوال. فمستحيل يبان شي من برا الموقع
import{el}from'./util.js';
import{player,ytOf}from'./media.js';
const $v=()=>document.getElementById('view');
// صفحات خاصة ما تنشاف أبدًا
const PRIVATE={chat:'في الشات',account:'في حسابه',admin:'في صفحة خاصة',duel:'يلعب تحدي',study:'في صفحة المكالمة'};
const page=()=>location.hash.slice(1).split('-')[0];
export const secret=()=>PRIVATE[page()]||null;
// العناوين والفقرات نستخدمها علامات، عشان نوصل لنفس المكان لو اختلف حجم الجوالين
const marks=(v=$v())=>[...v.querySelectorAll('h1,h2,h3,p,li,figure,summary,article')];
const TOP=80;
// وين واقف: أي فقرة، وكم نازل فيها
export function anchor(){const m=marks(),H=document.documentElement;let i=0;while(i<m.length-1&&m[i].getBoundingClientRect().bottom<TOP)i++;const r=m[i]?.getBoundingClientRect();
 return{n:m.length,i,o:r?.height?+Math.max(0,(TOP-r.top)/r.height).toFixed(3):0,f:+(scrollY/Math.max(1,H.scrollHeight-innerHeight)).toFixed(4)}}
export function where(){
 const h=location.hash.slice(0,80),s=secret();if(document.hidden)return{away:1};if(s)return{h:'',p:s};
 const v=$v(),tab=v.querySelector('.tabs [aria-current=page]')?.textContent||'',title=v.querySelector('h1')?.textContent||'';
 let near='';for(const x of v.querySelectorAll('.page h2,.page h3,.uname')){const b=x.getBoundingClientRect();if(!b.height)continue;if(b.top<innerHeight*.5)near=x.textContent;else break}
 return{h,p:!page()||page()==='home'?'في الرئيسية':[...new Set([title,tab,near].map(t=>t.trim().slice(0,60)).filter(Boolean))].slice(0,3).join('، '),
  ...anchor()}}
export function goTo(p){
 const m=marks(),H=document.documentElement;let y=p.f*(H.scrollHeight-innerHeight);
 if(p.f>0&&m.length===p.n&&m[p.i]){const r=m[p.i].getBoundingClientRect();if(r.height)y=scrollY+r.top+p.o*r.height-TOP}
 y=Math.round(Math.max(0,y));if(Math.abs(y-scrollY)>6)scrollTo({top:y,behavior:Math.abs(y-scrollY)<innerHeight*2?'smooth':'auto'});return y}

// ---- المرسل: يحول الصفحة لقائمة بسيطة
const SKIP=new Set(['SCRIPT','STYLE','LINK','META','NOSCRIPT','TEMPLATE','OBJECT','EMBED','TRACK','SOURCE']);
const KEEP=/^(class|dir|lang|hidden|open|disabled|type|placeholder|width|height|role|colspan|rowspan|start|aria-(pressed|current|expanded|checked|selected|hidden|label)|data-[a-z-]+|style|src|alt|viewBox|fill|stroke|stroke-(width|linecap|linejoin|dasharray|dashoffset|opacity)|fill-(opacity|rule)|clip-rule|opacity|d|x|y|x1|y1|x2|y2|cx|cy|r|rx|ry|points|transform|offset|stop-color|stop-opacity|gradientUnits|gradientTransform|patternUnits|preserveAspectRatio|text-anchor|dominant-baseline|font-(size|weight|family)|href|id|marker-(start|end|mid)|markerWidth|markerHeight|refX|refY|orient|clip-path|mask|dx|dy)$/;
function pack(n){
 if(n.nodeType===3)return n.data;if(n.nodeType!==1||SKIP.has(n.tagName))return null;
 const g=n.tagName;if(g==='IFRAME'||g==='VIDEO'||g==='AUDIO'||g==='CANVAS'){const y=g==='IFRAME'&&ytOf(n),p=y?`https://i.ytimg.com/vi/${y}/hqdefault.jpg`:n.getAttribute('poster');return p?['img',{src:p,class:'nov'},[]]:['div',{class:'nov'},['يشوف مقطع']]}
 const a={};for(const t of n.attributes)if(KEEP.test(t.name)&&!(t.name==='href'&&n.namespaceURI!=='http://www.w3.org/2000/svg'))a[t.name]=t.value;
 if(g==='INPUT'||g==='TEXTAREA'){if(n.type==='password'||n.type==='tel')a.value='';else if(n.type==='checkbox'||n.type==='radio'){if(n.checked)a.checked=''}else a.value=n.value}
 if(g==='DETAILS'&&!n.open)delete a.open;
 if(n.scrollTop)a['data-st']=n.scrollTop|0;if(n.scrollLeft)a['data-sl']=n.scrollLeft|0;
 const k=[];for(const c of n.childNodes){const x=pack(c);if(x!==null&&x!=='')k.push(x)}
 return[n.namespaceURI==='http://www.w3.org/2000/svg'?'svg:'+n.localName:n.localName,a,k]}
export function snap(){
 const s=secret();if(s)return{off:s};const z=document.querySelector('dialog.zoom[open]'),r=document.documentElement;
 return{w:innerWidth,h:innerHeight,s:r.dataset.s||'',dark:getComputedStyle(document.body).colorScheme==='dark'||(r.dataset.theme?r.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches),
  v:pack($v()),z:z?pack(z):null}}
export async function zip(o){const s=JSON.stringify(o);return self.CompressionStream?new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer():new TextEncoder().encode(s).buffer}
const MAX=12e6;
export async function unzip(b){
 const head=new Uint8Array(await b.slice(0,2).arrayBuffer());if(head[0]!==31||head[1]!==139)return JSON.parse(await b.text());
 const rd=b.stream().pipeThrough(new DecompressionStream('gzip')).getReader(),all=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;n+=value.length;if(n>MAX){rd.cancel();throw Error('big')}all.push(value)}
 return JSON.parse(await new Blob(all).text())}

// ---- المستقبل: يبني الصفحة من قائمة مسموحات بس، داخل إطار ما تشتغل فيه أي أكواد
const TAGS=new Set('main div section article header footer nav aside h1 h2 h3 h4 h5 h6 p span b i em strong u s small mark sub sup bdi bdo br hr ul ol li dl dt dd table thead tbody tfoot tr th td caption colgroup col figure figcaption img button a label input textarea select option details summary blockquote code pre time dialog progress meter fieldset legend'.split(' '));
const SVG=new Set('svg g path circle ellipse rect line polyline polygon text tspan defs linearGradient radialGradient stop pattern marker clipPath mask use title symbol'.split(' '));
const okSrc=u=>/^data:image\/(png|jpe?g|webp|gif|svg\+xml)[;,]/.test(u)||/^https:\/\/i\.ytimg\.com\//.test(u)||(!/^[a-z][a-z0-9+.-]*:/i.test(u)&&!u.startsWith('//')&&!u.includes('\\'));
function build(d,n,lim,deep=0){
 if(typeof n==='string')return d.createTextNode(n);if(!Array.isArray(n)||deep>60||--lim.n<0)return null;
 const[t,a,k]=n,svg=typeof t==='string'&&t.startsWith('svg:'),g=svg?t.slice(4):t;if(!(svg?SVG:TAGS).has(g))return null;
 const e=svg?d.createElementNS('http://www.w3.org/2000/svg',g):d.createElement(g);
 for(const[x,v]of Object.entries(a||{})){if(!KEEP.test(x)&&x!=='value'&&x!=='checked')continue;const s=String(v);
  if(x==='src'){if(g!=='img'||!okSrc(s))continue}if(x==='href'&&!s.startsWith('#'))continue;if(x==='style'&&/url\(|expression|@import/i.test(s))continue;
  e.setAttribute(x,s)}
 if(g==='textarea')e.textContent=String(a?.value||'');
 if(g==='img')e.setAttribute('alt',String(a?.alt||''));
 for(const c of Array.isArray(k)?k:[]){const x=build(d,c,lim,deep+1);if(x)e.append(x)}return e}
export function screen(name,onclose){
 const fr=el('iframe',{src:'mirror.html',sandbox:'allow-same-origin',title:`صفحة ${name}`,tabindex:'-1'}),hold=el('div',{class:'mhold'},fr),msg=el('p',{class:'mmsg'},'نجيب صفحته'),go=el('button',{class:'main'},'روح معه'),vid=player(name);
 const box=el('section',{class:'mirror','aria-label':`شير ${name}`},el('header',{},el('b',{},`${name} يذاكر`),go,el('button',{onclick:()=>onclose()},'إغلاق')),vid.box,hold,msg);
 let last=null,y=null,up=false;const doc=()=>fr.contentDocument;
 const fit=()=>{if(!last?.v)return;// شاشته أعرض من شاشتي؟ نرتب الصفحة على مقاسي بدل ما نصغرها
  const W=Math.min(last.w,hold.clientWidth),s=Math.min(hold.clientWidth/W,1.6),H=hold.clientHeight/s;fr.style.cssText=`width:${W}px;height:${H}px;transform:scale(${s});left:${Math.max(0,(hold.clientWidth-W*s)/2)}px`;at()};
 const at=()=>{const w=fr.contentWindow,d=doc(),v=up&&y&&d.getElementById('view');if(!v)return;const S=d.scrollingElement,m=marks(v);let t=y.f*(S.scrollHeight-S.clientHeight);
  if(y.f>0&&y.f<.995&&m.length===y.n&&m[y.i]){const r=m[y.i].getBoundingClientRect();if(r.height)t=S.scrollTop+r.top+y.o*r.height}w.scrollTo({top:Math.max(0,Math.round(t)),behavior:'smooth'})};
 const draw=()=>{if(!up||!last)return;msg.hidden=!last.off;hold.hidden=!!last.off;if(last.off){msg.textContent=`${name} ${last.off}، وهذي الصفحة ما تنشاف.`;return}
  const d=doc(),lim={n:60000},v=build(d,last.v,lim),z=last.z&&build(d,last.z,lim);if(!v)return;v.id='view';d.documentElement.dataset.theme=last.dark?'dark':'light';if(/^[a-z]{2,5}$/.test(last.s))d.documentElement.dataset.s=last.s;else delete d.documentElement.dataset.s;
  const top=d.scrollingElement.scrollTop;d.body.replaceChildren(v);if(z){z.setAttribute('open','');z.classList.add('mz');d.body.append(z)}
  d.querySelectorAll('[data-st],[data-sl]').forEach(e=>{e.scrollTop=+e.dataset.st||0;e.scrollLeft=+e.dataset.sl||0});
  d.scrollingElement.scrollTop=top;fit()};
 fr.addEventListener('load',()=>{const d=doc();if(!d||up)return;for(const f of self.fzFonts||[])try{const w=fr.contentWindow,x=new w.FontFace(f[0],f[2],{weight:String(f[1])});d.fonts.add(x);x.load().catch(()=>{})}catch(e){}up=true;draw()});
 const ro=new ResizeObserver(fit);ro.observe(hold);
 return{box,go,vid,put(o){if(!o||typeof o!=='object')return;o.w=Math.min(3000,Math.max(240,+o.w||390));if(o.off)o.off=String(o.off).slice(0,60);last=o;draw()},scroll(v){if(!Number.isFinite(v?.f)||!Number.isFinite(v.o))return;y=v;at()},away(t){if(t)vid.put(null);msg.hidden=!t;hold.hidden=!!t||!!last?.off;if(t)msg.textContent=t;else draw()},end(){vid.end();ro.disconnect();box.remove()}}}
