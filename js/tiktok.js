// مقاطع حساب فزعة في تيك توك. تشتغل بمشغل تيك توك نفسه، فالمشاهدات تنحسب للحساب
import{el,count}from'./util.js';
import{ICON}from'./icons.js';
export const USER='fazaa_ak',URL_='https://www.tiktok.com/@'+USER;
// [المادة، رقم المقطع، العنوان، الدقايق، صورة الغلاف]
export const CLIPS=[['math','7725932937031585031','رياضيات 2-1 كاملة',9,'math'],['math','7725565716228967688','حل رياضيات 2-1 بالآلة',12,'calc'],['kif','7725932459157753095','كفايات لغوية 2 كاملة',11,'kif'],['phys','7725931829705936135','الفيزياء كاملة',14,'phys'],['chem','7725931543281028360','الكيمياء كاملة',15,'chem'],['eng','7725933278066167048','إنجليزي الترم كامل',12,'eng'],['bio','7726123021068504338','الأحياء كاملة',10,'bio']];
function open(id,t){const d=el('dialog',{class:'film tkd','aria-label':t,onclose:()=>d.remove()},el('iframe',{src:`https://www.tiktok.com/player/v1/${id}?autoplay=1&rel=0&description=0`,title:t,allow:'autoplay; encrypted-media; picture-in-picture; fullscreen',allowfullscreen:true}),
 el('div',{class:'fb'},el('a',{class:'btn loud',href:`${URL_}/video/${id}`,target:'_blank',rel:'noopener'},'افتحه في تيك توك'),el('button',{class:'main',onclick:()=>d.close()},'إغلاق')));
 document.body.append(d);d.showModal()}
export const card=([,id,t,m,pic])=>el('button',{class:'tkc',onclick:()=>open(id,t)},el('span',{class:'tkp'},el('img',{src:`data/tk/${pic}.webp`,alt:'',width:640,height:360,loading:'lazy'}),el('i',{html:ICON.play})),el('b',{},t),el('span',{class:'muted'},count(m,'دقيقة','دقيقتين','دقايق','دقيقة')));
export const reel=()=>el('section',{class:'reel','aria-label':'مقاطع فزعة في تيك توك'},el('h2',{},'مقاطعي في تيك توك'),el('div',{class:'tkr'},CLIPS.map(card)));
// شريط يمشي لحاله، ويوقف لو وقفت عليه
export const ticker=()=>{const one=h=>el('span',{class:'tko','aria-hidden':h?'true':null},Array.from({length:5},(_,i)=>el('span',{'aria-hidden':i?'true':null},'حسابي في التيك توك',el('bdi',{dir:'ltr'},'@'+USER))));return el('a',{class:'tkb',href:URL_,target:'_blank',rel:'noopener'},el('span',{class:'tkt'},one(false),one(true)))};
