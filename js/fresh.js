// يتأكد إن الزائر يشوف آخر نسخة: إذا نزل تحديث وعنده ملف قديم محفوظ، يجيب الجديد ويعيد فتح الصفحة مرة وحدة
// المقارنة بالمحتوى نفسه، لأن رقم الملف يختلف من سيرفر لسيرفر حتى لو ما تغير شي
const K='fz-ver';let used=false;addEventListener('pointerdown',()=>{used=true},{once:true,capture:true});
addEventListener('load',async()=>{try{
 const r=await fetch('index.html',{method:'HEAD',cache:'no-store'}),v=r.ok&&(r.headers.get('last-modified')||r.headers.get('etag')),was=localStorage.getItem(K);
 if(!v||was===v)return;
 // أول زيارة: كل شي توه نازل
 if(!was)return localStorage.setItem(K,v);
 const text=(u,cache)=>fetch(u,{cache}).then(r=>r.ok?r.text():null);
 const list=[...new Set([location.pathname,...performance.getEntriesByType('resource').map(e=>e.name.split('#')[0]).filter(u=>u.startsWith(location.origin)&&/\.(js|css)$/.test(u)&&!/\/(type|supabase)\.js$/.test(u))])];
 const old=await Promise.all(list.map(async u=>{const a=await text(u,'force-cache'),b=await text(u,'no-cache');return b!==null&&a!==b}));
 localStorage.setItem(K,v);
 // لو بدأ يستخدم الصفحة ما نقطع عليه، والجديد يطلع له المرة الجاية
 if(old.some(Boolean)&&!used)location.reload()
}catch(e){}});
