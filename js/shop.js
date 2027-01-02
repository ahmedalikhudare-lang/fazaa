// المتجر: تشتري مضاعفة بنقاطك. السعر والوقت والخصم كلها عند السيرفر
import{el,count,mmss,toast}from'./util.js';
import{api}from'./api.js';
import*as xp from'./xp.js';
const N=n=>n.toLocaleString('en-US'),WHY={active:'عندك مضاعفة شغالة. استنى تخلص وبعدها اشتر.',used:'أخذت عرض اليوم. فيه عرض جديد بكرة.',poor:'نقاطك ما تكفي.',gone:'تغير السعر. شوف الأسعار الجديدة.'};
const time=m=>m===60?'ساعة':m===30?'نص ساعة':count(m,'دقيقة','دقيقتين','دقايق','دقيقة'),clock=s=>(s>=3600?Math.floor(s/3600)+':':'')+mmss(s%3600*1e3);
export function shop(root){
 const have=el('b',{dir:'ltr'}),on=el('section',{class:'shn',hidden:true}),list=el('div',{class:'stack'},el('p',{class:'muted'},'لحظة'));let r=null,at=0,dead=false,busy=false,tick=[];
 root.append(el('div',{class:'in slim page stack'},el('h1',{},'المتجر'),el('p',{class:'mine'},'معك ',have,' نقطة'),on,list));
 let bs=[];
 const buttons=()=>{const m=xp.mul()>1;on.hidden=!m;for(const[b,i,deal]of bs){const miss=i.price-Number(have.textContent.replace(/,/g,''));b.disabled=busy||m||deal&&i.used||miss>0;b.textContent=deal&&i.used?'أخذته اليوم':miss>0?`باقي لك ${N(miss)} نقطة`:m?'بعد ما تخلص مضاعفتك':b._ask?`متأكد؟ ينخصم منك ${N(i.price)}`:`اشتر بـ ${N(i.price)} نقطة`}};
 const offX=xp.watch(s=>{have.textContent=N(s.total);buttons()});
 async function buy(i,deal){busy=true;buttons();let k;try{await xp.send();k=await api.buy(i.code,deal,i.price)}catch(e){k={}}busy=false;if(dead)return;
  if(!k.ok){toast(WHY[k.why]||'ما وصلنا للسيرفر. تأكد من النت وجرب مرة ثانية.');return load()}
  r=k;at=Date.now();xp.boosted(k.boost,k.total);xp.pop('اشتغلت المضاعفة');draw();scrollTo({top:0,behavior:'smooth'})}
 const card=(i,deal)=>{const b=el('button',{class:'main',onclick:()=>{if(b._ask){clearTimeout(b._ask);b._ask=0;return buy(i,deal)}b._ask=setTimeout(()=>{b._ask=0;buttons()},3500);buttons()}});bs.push([b,i,deal]);
  const end=deal?el('span',{class:'she'}):null;if(end)tick.push(()=>{const s=Math.max(0,i.left-(Date.now()-at)/1e3|0);end.textContent='يخلص بعد '+clock(s);if(!s)load()});
  return el('article',{class:'shc'+(deal?' deal':'')},deal?el('p',{class:'sht'},el('b',{},'عرض اليوم، نص السعر'),end):null,el('b',{class:'shx',dir:'ltr'},'×'+i.x),el('div',{},el('h3',{},`مضاعفة ${time(i.mins)}`),el('p',{class:'muted'},`كل سؤال صح بـ ${xp.ONE*i.x} بدل ${xp.ONE}`),deal?el('p',{},el('s',{},N(i.was)),' ',el('b',{},N(i.price)),' نقطة'):null),b)};
 function draw(){bs=[];tick=[];list.replaceChildren(card(r.deal,true),...r.items.map(i=>card(i,false)),el('p',{class:'muted small'},`السعر ينخصم من نقاطك، فترتيبك ينزل شوي وترجعه وأنت تحل. المضاعفة تشتغل فوق الدبل من أول ما تشتري، وأعلى شي ينحسب لك في اليوم ${N(30000*xp.X)} نقطة.`));buttons();second()}
 const second=()=>{const s=xp.left();if(s){if(!on.firstChild)on.append(el('b',{dir:'ltr'}),el('div',{},el('h2',{},'مضاعفتك شغالة'),el('p',{})),el('a',{class:'btn',href:'#home'},'ابدأ حل'));on.children[0].textContent='×'+xp.mul()*xp.X;on.querySelector('p').textContent=`كل سؤال صح بـ ${xp.ONE*xp.mul()}، وباقي ${clock(s)}`}if(s>0===on.hidden)buttons();tick.forEach(f=>f())};
 let loading=false;async function load(){if(loading)return;loading=true;try{await xp.send();const k=await api.shop();if(!k.ok)throw 0;if(dead)return;r=k;at=Date.now();xp.boosted(k.boost,k.total);draw()}catch(e){if(!dead)list.replaceChildren(el('p',{class:'err'},'ما وصلنا للسيرفر. تأكد من النت وجرب مرة ثانية.'),el('button',{onclick:load},'جرب مرة ثانية'))}finally{loading=false}}
 const iv=setInterval(second,1e3);load();return()=>{dead=true;offX();clearInterval(iv)}}
