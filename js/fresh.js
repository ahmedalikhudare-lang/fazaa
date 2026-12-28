// يتأكد إن الزائر يشوف آخر نسخة: إذا نزل تحديث، يجيب الملفات الجديدة ويعيد فتح الصفحة لحاله
const K='fz-ver';
addEventListener('load',async()=>{try{
 const r=await fetch('index.html',{method:'HEAD',cache:'no-store'}),v=r.ok&&(r.headers.get('last-modified')||r.headers.get('etag'));
 if(!v||localStorage.getItem(K)===v)return;
 const tag=(u,cache)=>fetch(u,{cache}).then(r=>r.ok?r.headers.get('etag')||r.headers.get('last-modified'):null);
 const list=[...new Set([location.pathname,...performance.getEntriesByType('resource').map(e=>e.name.split('#')[0]).filter(u=>u.startsWith(location.origin)&&/\.(js|css|json)$/.test(u))])];
 const old=await Promise.all(list.map(async u=>{const a=await tag(u,'force-cache'),b=await tag(u,'no-cache');return a!==b}));
 localStorage.setItem(K,v);
 if(old.some(Boolean))location.reload()
}catch(e){}});
