// كتابة القوانين مختصرة: %{بسط}{مقام}  √{x}  x^2  a_1  [وحدة]  وتطلع مرسومة. والنص: "السرعة $v=rω$ و ==محدد=="
const ROOT='<svg viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path d="M.4 12.2 2.6 10.8 5.6 19 9.9 .6" vector-effect="non-scaling-stroke"/></svg>';
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const grp=(s,i,a='{',z='}')=>{let d=0;for(let j=i;j<s.length;j++){d+=(s[j]===a)-(s[j]===z);if(!d)return[s.slice(i+1,j),j+1]}throw Error('قوس ناقص: '+s)};
const arg=(s,i)=>s[i]==='{'?grp(s,i):[s[i],i+1];
export function mx(s,unit){let o='',i=0,a,b;
 while(i<s.length){const c=s[i];
  if(c==='%'){[a,i]=grp(s,i+1);[b,i]=grp(s,i);o+=`<span class="fr"><span>${mx(a,unit)}</span><span>${mx(b,unit)}</span></span>`}
  else if(c==='√'){[a,i]=grp(s,i+1);o+=`<span class="rt">${ROOT}<span>${mx(a,unit)}</span></span>`}
  else if(c==='^'||c==='_'){[a,i]=arg(s,i+1);const t=c==='^'?'sup':'sub';o+=`<${t}>${mx(a,unit)}</${t}>`}
  else if(c==='['){[a,i]=grp(s,i,'[',']');o+=`<span class="un">${mx(a,1)}</span>`}
  else{const w=/^(sin|cos)|^[A-Za-z]+/.exec(s.slice(i));if(w){i+=w[0].length;o+=unit||w[1]?w[0]:`<i>${w[0]}</i>`}else{o+=c==='-'?'−':esc(c);i++}}}
 return o}
// السطر الطويل ينكسر قبل = و + و − وبين القوسين، ولا ينكسر داخل كسر
function cuts(s){const o=[];let d=0,k=0;for(let i=0;i<s.length;i++){const c=s[i],p=s[i-1];
 if(d===0&&i&&('=≈×،'.includes(c)||(c==='+'||c==='-')&&!'=(^_≈×'.includes(p)||c==='('&&p===')')){o.push(s.slice(k,i));k=i}
 if('{[('.includes(c))d++;else if('}])'.includes(c))d--}
 return[...o,s.slice(k)]}
export const box=s=>`<bdi class="mx" dir="ltr">${cuts(s).map(x=>`<span class=mxb>${mx(x).replace(/^<span class="un">/,'<span class="un u0">')}</span>`).join('<wbr>')}</bdi>`;
export const tx=t=>{const m=[];return esc(String(t).replace(/\$([^$]+)\$/g,(_,x)=>`\u0001${m.push(box(x))-1}\u0002`)).replace(/==(.+?)==/g,'<mark>$1</mark>').replace(/\u0001(\d+)\u0002/g,(_,i)=>m[i])};
// العدد: ثلاثة أرقام معنوية، والكبير جدًا أو الصغير جدًا بالصيغة العلمية
export function num(x,n=3){if(Math.abs(x)<1e-12)return'0';const a=Math.abs(x);let e=Math.floor(Math.log10(a)+1e-12);
 if(a>=1e5||a<1e-2){let m=+(x/10**e).toPrecision(n);if(Math.abs(m)>=10){m/=10;e++}return`${m}×10^{${e}}`}
 return String(+x.toPrecision(Math.max(n,e+1)))}
// كل فقرة لها جواب (a, b, c): الكل يتظلل مو الأخير بس
const abc=l=>l.length>1&&l.every(([,n])=>/^[a-z]$/.test(n));
export const steps=l=>`<ol class="sol">${l.map(([m,n],i)=>`<li${i===l.length-1||abc(l)?' class=z':''}>${m?`<span class=m>${box(m)}</span><span class=n>${tx(n||'')}</span>`:`<span class="n w">${tx(n)}</span>`}</li>`).join('')}</ol>`;
