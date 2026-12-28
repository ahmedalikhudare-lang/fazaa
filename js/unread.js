// كم رسالة فاتتك في الشات. آخر رسالة شفتها محفوظة في الجهاز، والعد من السيرفر
import{api}from'./api.js';
import{store}from'./util.js';
const subs=new Set();let n=0,mine=null,open=false,run=0;
const key=()=>'fz-seen-'+api.me().id,set=x=>{if(x!==n){n=x;subs.forEach(f=>f(n))}};
export const now=()=>n;
export const text=x=>x>99?'99+':String(x);
export const watch=f=>{subs.add(f);f(n);return()=>subs.delete(f)};
export function mark(id){if(api.me()&&id>store.get(key(),-1))store.set(key(),id)}
export function reading(on){open=on;run++;if(on)set(0);else check()}
export async function check(){
 const me=api.me();if(mine!==me?.id){mine=me?.id;set(0)}
 if(!me||open||document.hidden)return;
 const my=++run;
 try{const last=store.get(key(),null);
  // أول مرة على هذا الجهاز: نبدأ العد من الآن
  if(last==null){const id=await api.lastMessage();if(my===run)mark(id);return}
  const x=await api.unread(last);if(my===run&&!open&&api.me()?.id===me.id)set(x)
 }catch(e){}}
setInterval(check,45e3);document.addEventListener('visibilitychange',check);
