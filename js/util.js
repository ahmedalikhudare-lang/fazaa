// يبني عنصر بأمان: كل نص يدخل كنص، مو كـ HTML
export function el(tag,props,...kids){
 const n=document.createElement(tag);
 for(const[k,v]of Object.entries(props||{})){
  if(v==null||v===false)continue;
  if(k==='class')n.className=v;
  else if(k==='html')n.innerHTML=v;               // للرسومات وملفات الموقع نفسها فقط
  else if(k==='style')n.style.cssText=v;
  else if(k.startsWith('on'))n.addEventListener(k.slice(2),v);
  else if(k in n&&typeof v!=='string')n[k]=v;
  else n.setAttribute(k,v===true?'':v)}
 n.append(...kids.flat(3).filter(x=>x!=null&&x!==false));
 return n}
// نسخة المطور (dev.html): أشياء يجربها الأدمن قبل لا تنزل للطلاب
export const DEV=/\/dev\.html$/.test(location.pathname);
export const $=s=>document.querySelector(s);
export const store={
 get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},
 set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},
 del(k){try{localStorage.removeItem(k)}catch(e){}}};
// أرقام بعرض ثابت عشان ما يرقص الوقت
export const digits=(n,t)=>{n.setAttribute('aria-label',t);n.replaceChildren(...[...t].map(c=>el('i',{class:c===':'?'c':'','aria-hidden':'true'},c)))};
export const two=n=>String(n).padStart(2,'0');
export const mmss=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return two(s/60|0)+':'+two(s%60)};
// العدد مع المعدود: count(3,'سؤال','سؤالين','أسئلة')
export const count=(n,one,dual,few,many=one)=>n===0?'ما فيه '+one:n===1?one+' واحد':n===2?dual:n<11?n+' '+few:n+' '+many;
export const latin=s=>String(s).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
// يحول رقم الجوال السعودي لشكل واحد، أو يرجع null
export function phone(s){const d=latin(s).replace(/\D/g,'').replace(/^00/,'').replace(/^966/,'').replace(/^0/,'');return/^5\d{8}$/.test(d)?'966'+d:null}
export const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
let tt;export function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,3800)}
export const time=d=>new Date(d).toLocaleTimeString('ar-SA-u-nu-latn',{hour:'numeric',minute:'2-digit'});
export const day=d=>{const a=new Date(d),b=new Date(),x=(new Date(b.getFullYear(),b.getMonth(),b.getDate())-new Date(a.getFullYear(),a.getMonth(),a.getDate()))/864e5;
 return x===0?'اليوم':x===1?'أمس':a.toLocaleDateString('ar-SA-u-ca-gregory-nu-latn',{weekday:'long',day:'numeric',month:'long'})};
// كلام عربي داخله إنجليزي: {English} يطلع معزول من اليسار لليمين، و ==كذا== تظليل
export const ltr=t=>/[A-Za-z]/.test(t)&&!/[\u0600-\u06ff]/.test(t);
// داخل {} الرقم بعد _ ينزل تحت، وبعد ^ يطلع فوق: {SO_4^2−}
const chem=s=>s.split(/(_(?:\d+|total|[A-Z](?![a-zA-Z]))|\^[−+]?\d*[−+]?)/).filter(Boolean).map(x=>x[0]==='_'&&x[1]!=='_'&&x.length>1?el('sub',{},x.slice(1)):x[0]==='^'&&x.length>1?el('sup',{},x.slice(1)):x);
export const say=t=>String(t).split(/(\{[^}]*\}|==.+?==)/).filter(Boolean).map(x=>x[0]==='{'?el('bdi',{class:'en'},...chem(x.slice(1,-1))):/^==.+==$/.test(x)?el('mark',{},...say(x.slice(2,-2))):x);
// يعزل أي كلام إنجليزي لحاله بدون علامات
export const bidi=t=>String(t).split(/([A-Za-z][\w ,:’'()\/.-]*[\w)]|[A-Za-z])/).filter(Boolean).map(x=>/^[A-Za-z]/.test(x)?el('bdi',{class:'en'},x):x);
