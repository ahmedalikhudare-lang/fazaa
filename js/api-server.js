// الربط مع سيرفر Supabase
import{SERVER}from'./config.js';
const mail=p=>p+'@members.fazaa.invalid';
export default async function(){
 await new Promise((ok,no)=>{const s=document.createElement('script');s.src='vendor/supabase.js';s.onload=ok;s.onerror=no;document.head.append(s)});
 const db=self.supabase.createClient(SERVER.url,SERVER.key);
 let me=null;const subs=new Set();
 const must=r=>{if(r.error)throw r.error;return r.data};
 async function load(user){
  if(!user){me=null;return}
  const K='fz-me',{data,error}=await Promise.race([db.from('profiles').select('id,name,role').eq('id',user.id).maybeSingle(),new Promise(ok=>setTimeout(ok,5000,{error:1}))]);
  // النت ضعيف؟ المسجل يبقى داخل بآخر اسم محفوظ، والصلاحيات يحددها السيرفر
  if(error){let c=null;try{c=JSON.parse(localStorage.getItem(K))}catch(e){}if(me?.id!==user.id)me=c?.id===user.id?{...c,phone:user.email.split('@')[0]}:null;return}
  try{data?localStorage.setItem(K,JSON.stringify({id:data.id,name:data.name})):localStorage.removeItem(K)}catch(e){}
  me=data?{...data,phone:user.email.split('@')[0]}:null}
 await load((await db.auth.getSession()).data.session?.user);
 db.auth.onAuthStateChange((e,s)=>{if(e==='SIGNED_OUT'||e==='SIGNED_IN')setTimeout(async()=>{const a=me?.id;await load(s?.user);if(a!==me?.id)subs.forEach(f=>f())})});
 const account=async b=>{const r=await db.functions.invoke('account',{body:b});if(r.data)return r.data;try{return await r.error.context.json()}catch(e){return{ok:false,why:'server'}}};
 const api={
  live:true,me:()=>me,onme:f=>subs.add(f),
  async login({phone,password}){const r=await db.auth.signInWithPassword({email:mail(phone),password});if(r.error)return{ok:false,why:r.error.status===400?'wrong':r.error.status===429?'busy':'server'};
   await load(r.data.user);if(!me){await db.auth.signOut();return{ok:false,why:'server'}}subs.forEach(f=>f());return{ok:true}},
  async register(b){const r=await account({action:'register',...b});return r.ok?api.login(b):r},
  async logout(){await db.auth.signOut();me=null;subs.forEach(f=>f())},
  reset:b=>account({action:'reset',...b}),
  members:async()=>must(await db.rpc('member_count')),
  history:async()=>must(await db.from('messages').select('*').order('id',{ascending:false}).limit(80)).reverse(),
  lastMessage:async()=>must(await db.from('messages').select('id').order('id',{ascending:false}).limit(1))[0]?.id??0,
  async unread(last){const r=await db.from('messages').select('id',{count:'exact',head:true}).gt('id',last).neq('user_id',me.id);must(r);return r.count||0},
  listen(add,remove,state){const c=db.channel('chat').on('postgres_changes',{event:'INSERT',schema:'public',table:'messages'},p=>add(p.new)).on('postgres_changes',{event:'DELETE',schema:'public',table:'messages'},p=>remove(p.old.id)).subscribe(s=>state(s==='SUBSCRIBED'));return()=>db.removeChannel(c)},
  send:async(body,file=null,reply=null)=>must(await db.rpc('chat_send',{body,file,reply})),
  async attach({blob,ext,meta}){const path=me.id+'/'+crypto.randomUUID()+'.'+ext;must(await db.storage.from('chat').upload(path,blob,{cacheControl:'31536000',contentType:blob.type}));return{path,...meta}},
  detach:async path=>must(await db.storage.from('chat').remove([path])),
  async fileLinks(paths){const o={};for(const r of must(await db.storage.from('chat').createSignedUrls(paths,86400)))if(r.signedUrl)o[r.path]=r.signedUrl;return o},
  report:async id=>must(await db.rpc('chat_report',{id})),
  async remove(id,file){if(file)must(await db.storage.from('chat').remove([file.path]));must(await db.rpc('chat_remove',{id}))},
  mute:async(member,hours)=>must(await db.rpc('chat_mute',{member,hours})),
  watch:async videos=>must(await db.rpc('watch',{videos})),
  earn:async(answers,focus)=>must(await db.rpc('earn',{answers,focus})),
  shop:async()=>must(await db.rpc('shop')),
  buy:async(item,deal,price)=>must(await db.rpc('buy',{item,deal,price})),
  board:async today=>must(await db.rpc('board',{today})),
  pulse:async()=>must(await db.rpc('pulse')),
  duelNew:async(friend,test,questions,seconds)=>must(await db.rpc('duel_new',{friend,test,questions,seconds})),
  duelGet:async(duel,known)=>must(await db.rpc('duel_get',{duel,known})),
  duelAnswer:async(duel,n,good)=>must(await db.rpc('duel_answer',{duel,n,good})),
  duelReply:async(duel,accept)=>must(await db.rpc('duel_reply',{duel,accept})),
  duelQuit:async duel=>must(await db.rpc('duel_quit',{duel})),
  duelVoice:async(duel,sig)=>must(await db.rpc('duel_voice',{duel,sig})),
  duelPeople:async q=>must(await db.rpc('duel_people',{q})),
  studyNew:async friend=>must(await db.rpc('study_new',{friend})),
  studyGet:async(call,known,pos)=>must(await db.rpc('study_get',{call,known,pos})),
  studyReply:async(call,accept)=>must(await db.rpc('study_reply',{call,accept})),
  studyVoice:async(call,sig)=>must(await db.rpc('study_voice',{call,sig})),
  studyQuit:async call=>must(await db.rpc('study_quit',{call})),
  adminBuys:async()=>must(await db.rpc('admin_buys')),
  adminStats:async()=>must(await db.rpc('admin_stats')),
  adminChat:async()=>must(await db.rpc('admin_chat')),
  items:async()=>must(await db.from('items').select('*').order('ord').order('created_at')),
  addItem:async x=>must(await db.from('items').insert(x).select().single()),
  editItem:async(id,x)=>must(await db.from('items').update(x).eq('id',id).select().single()),
  dropItem:async id=>must(await db.from('items').delete().eq('id',id).select('id')),
  async upload(file){const ext=(file.name.split('.').pop()||'').toLowerCase().replace(/[^a-z0-9]/g,''),n=crypto.randomUUID()+'.'+ext;must(await db.storage.from('files').upload(n,file,{cacheControl:'31536000',contentType:file.type}));return db.storage.from('files').getPublicUrl(n).data.publicUrl}};
 return api}
