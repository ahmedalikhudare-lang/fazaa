// نبضة كل كم ثانية: تحدي وصلك من صاحبك، وسلسلة أيامك
import{el,store,count}from'./util.js';
import{api}from'./api.js';
import{ICON}from'./icons.js';
import{subject}from'./subjects.js';
import{sfx}from'./sfx.js';
export const S={duels:[],study:null,streak:null,at:0,busy:false};
const subs=new Set(),gone=new Set();let bar=null,who=null,busy=false,last=0;
export const watch=f=>{subs.add(f);f(S);return()=>subs.delete(f)};
export const asks=()=>S.duels.filter(d=>d.kind==='ask').length;
export const link=id=>'#duel-'+id.replaceAll('-','');
export async function beat(){
 const me=api.me();if(who!==me?.id){who=me?.id;S.duels=[];S.study=null;S.streak=null;show()}
 if(!me||!api.pulse||busy||document.hidden&&Date.now()-last<55e3)return;busy=true;last=Date.now();
 try{const r=await api.pulse();if(r.ok&&api.me()?.id===who){const old=new Set(S.duels.map(d=>d.id+d.kind));const ringing=r.study?.kind==='ask'&&r.study.id!==S.study?.id;S.duels=r.duels;S.study=r.study||null;S.streak=r.streak;S.at=Date.now();const fresh=r.duels.some(d=>!old.has(d.id+d.kind));if(fresh)sfx('note');if(ringing||fresh)navigator.vibrate?.([120,60,120]);show()}}catch(e){}
 busy=false}
// الإشعار يطلع فوق أي صفحة، إلا وأنت تلعب
export function show(){
 subs.forEach(f=>f(S));bar?.remove();bar=null;const d=!S.busy&&S.duels.find(d=>!gone.has(d.id+d.kind)&&location.hash!==link(d.id));if(!d)return;
 const s=subject(d.key.split('|')[0]),hide=()=>{gone.add(d.id+d.kind);show()},go=()=>{hide();location.hash=link(d.id)};
 bar=el('div',{class:'call',role:'alert'},el('div',{},el('b',{},d.kind==='ask'?`${d.name} يتحداك في ${s?.long||'اختبار'}`:d.kind==='ready'?`${d.name} قبل التحدي وينتظرك`:`تحديك مع ${d.name} شغال`),el('span',{},count(d.n,'سؤال','سؤالين','أسئلة','سؤال'))),
  el('div',{class:'row'},el('button',{class:'main',onclick:async e=>{if(d.kind!=='ask')return go();e.target.disabled=true;try{await api.duelReply(d.id,true)}catch(x){}go()}},d.kind==='ask'?'قبلت التحدي':'ادخل'),
   el('button',{onclick:()=>{if(d.kind==='ask'){S.duels=S.duels.filter(x=>x.id!==d.id);api.duelReply(d.id,false).catch(()=>{})}hide()}},d.kind==='ask'?'مو الحين':'بعدين')));
 document.body.append(bar)}
setInterval(beat,12e3);document.addEventListener('visibilitychange',beat);addEventListener('hashchange',show);

const left=s=>{const h=Math.floor(s/3600),m=Math.ceil(s%3600/60);return h?`${count(h,'ساعة','ساعتين','ساعات','ساعة')}${m>1&&h<12?` و${m} د`:''}`:count(Math.max(1,m),'دقيقة','دقيقتين','دقايق','دقيقة')};
// حالة السلسلة الحين، بكلام قصير للرئيسية
export function now(){const k=S.streak,g=(Date.now()-S.at)/1e3,next=k?k.next-g:0,dies=k?k.dies-g:0,on=!!k?.n&&dies>0;return{n:on?k.n:0,short:!on?'ابدأ سلسلتك':next>0?'سلسلتك محفوظة':'حل سؤال قبل تنقطع'}}
// السلسلة: تزيد كل 12 ساعة، وتنقطع لو مرت 24 ساعة بدون نقاط
export function streak(){
 const n=el('b',{class:'n'}),t=el('p',{}),box=el('div',{class:'streak'},el('span',{class:'fl',html:ICON.flame}),n,t);
 const draw=()=>{const k=S.streak,g=(Date.now()-S.at)/1e3,next=k?k.next-g:0,dies=k?k.dies-g:0,on=!!k?.n&&dies>0;box.classList.toggle('off',!on);n.textContent=on?k.n:0;
  t.textContent=!on?(k?.best>1?`انقطعت سلسلتك، وأطول وحدة ${k.best}. `:'')+'جاوب سؤال صح وتبدأ سلسلتك.':next>0?`سلسلتك محفوظة. ارجع بعد ${left(next)} وتزيد واحد.`:`جاوب سؤال صح الحين وتزيد. تنقطع بعد ${left(dies)}.`};
 return{box,on(){const off=watch(draw),iv=setInterval(draw,3e4);return()=>{off();clearInterval(iv)}}}}
