// أرقام الموقع، للأدمن بس. السيرفر نفسه ما يعطيها لغيره
import{el,time,day,count}from'./util.js';
import{api}from'./api.js';
const n=x=>Number(x).toLocaleString('en-US');
const ago=d=>{const m=Math.floor((Date.now()-new Date(d))/6e4);return m<1?'قبل لحظات':m<60?'قبل '+count(m,'دقيقة','دقيقتين','دقايق','دقيقة'):`${day(d)} ${time(d)}`};
const VIEWS=[['on','متصلين الحين'],['today','دخلوا اليوم'],['all','كل الطلاب'],['buy','اشتروا من المتجر']];
export function stats(){
 let S=null,B=null,view='on',busy=false,more=false;
 const cards=el('div',{class:'snum'},el('p',{class:'muted'},'لحظة')),list=el('ul',{class:'swho'}),find=el('input',{type:'search',placeholder:'ابحث باسم الطالب','aria-label':'ابحث باسم الطالب',oninput:()=>{more=false;draw()}}),
  seg=el('div',{class:'sseg',role:'group','aria-label':'مين يطلع'},VIEWS.map(([v,t])=>el('button',{onclick:()=>{view=v;more=false;draw()}},t))),box=el('section',{class:'stack','aria-label':'أرقام الموقع'},cards,seg,find,list);
 const card=(t,v,p,hot)=>el('div',{class:'sn'+(hot?' hot':'')},el('span',{},t),el('b',{dir:'ltr'},n(v)),el('p',{},p));
 function draw(){if(!S)return;const P=S.people,on=P.filter(p=>p.on).length,today=P.filter(p=>p.today).length,fresh=P.filter(p=>p.isnew).length,{duels:d,calls:c}=S;
  cards.replaceChildren(card('متصلين الحين',on,'فاتحين الموقع آخر دقيقتين',true),card('الطلاب',P.length,`${n(fresh)} سجلوا اليوم`),card('دخلوا اليوم',today,'فتحوا الموقع بحسابهم'),
   card('تحديات انلعبت',d.done,`${n(d.today)} اليوم، ${n(d.now)} الحين، ${n(d.asked)} مرسلة`),card('مكالمات انردّ عليها',c.done,`${n(c.now)} الحين، ${n(c.mins)} دقيقة كلام`),card('اتصلوا على خوي',c.people,`${n(c.asked)} محاولة، ${n(c.today)} اليوم`),
   card('أسئلة انحلت صح',S.solved.all,`${n(S.solved.today)} اليوم`),card('رسايل الشات',S.chat.all,`${n(S.chat.today)} اليوم`));
  if(view==='buy'&&!find.value.trim())return buys();
  const q=find.value.trim().toLowerCase(),all=P.filter(p=>(q||view==='all'||p[view])&&p.name.toLowerCase().includes(q)),cut=more?all:all.slice(0,30);
  [...seg.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(!q&&VIEWS[i][0]===view)));
  list.replaceChildren(...cut.map(p=>el('li',{},el('b',{},p.name),el('span',{class:p.on?'live':'muted'},p.on?'متصل الحين':ago(p.at)),el('span',{class:'sub'},[`${n(p.pts)} نقطة`,p.streak?`سلسلة ${n(p.streak)}`:'',p.duels?`تحديات ${n(p.duels)}`:'',p.calls?`مكالمات ${n(p.calls)}`:''].filter(Boolean).join('، ')))),
   all.length?'':el('li',{class:'muted'},q?'ما لقينا طالب بهذا الاسم.':view==='on'?'ما فيه أحد متصل الحين.':'ما دخل أحد اليوم.'),all.length>cut.length?el('li',{class:'all'},el('button',{onclick:()=>{more=true;draw()}},`اعرض الباقي، ${n(all.length-cut.length)}`)):'')}
 // مين اشترى، الأحدث أول
 function buys(){[...seg.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(VIEWS[i][0]==='buy')));if(!B)return list.replaceChildren(el('li',{class:'muted'},'لحظة'));
  list.replaceChildren(el('li',{class:'muted'},B.count?`${count(B.count,'شراء','شرائين','مرات شراء','مرة شراء')} من ${count(B.people,'طالب','طالبين','طلاب','طالب')}، بـ ${n(B.spent)} نقطة`:'ما أحد اشترى للحين.'),...B.list.map(b=>el('li',{},el('b',{},b.name),el('span',{class:b.left?'live':'muted'},b.left?`شغالة، باقي ${n(Math.ceil(b.left/60))} د`:ago(b.at)),el('span',{class:'sub'},`×${b.x} لمدة ${b.mins===60?'ساعة':count(b.mins,'دقيقة','دقيقتين','دقايق','دقيقة')}، بـ ${n(b.price)} نقطة${b.deal?' (عرض اليوم)':''}${b.left?`، ${ago(b.at)}`:''}`))))}
 async function load(){if(busy||document.hidden)return;busy=true;try{[S,B]=await Promise.all([api.adminStats(),api.adminBuys().catch(()=>B)]);draw()}catch(e){if(!S)cards.replaceChildren(el('p',{class:'err'},'ما وصلنا للأرقام. بنجرب مرة ثانية لحالنا.'))}busy=false}
 // تتحدث لحالها كل 15 ثانية ما دامت الصفحة مفتوحة
 load();const iv=setInterval(()=>{if(!box.isConnected)return clearInterval(iv);load()},15e3);return box}
