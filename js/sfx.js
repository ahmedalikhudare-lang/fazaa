// مؤثرات قصيرة: طقات وقطرات وهواء بس، بدون لحن ولا آلات. تنصنع في المتصفح نفسه
let x=null,noise=null,ringer=0;
const wake=()=>{try{x=x||new(self.AudioContext||self.webkitAudioContext)();if(x.state!=='running')x.resume().catch(()=>{});return x}catch(e){return null}};
// المتصفح ما يسمح بالصوت إلا بعد أول لمسة
for(const t of['pointerdown','keydown'])addEventListener(t,wake,{passive:true,capture:true});
const env=(c,t,a,d,v)=>{const g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);g.connect(c.destination);return g};
// هواء أو طقة: ضجيج مفلتر
function air(c,t,{f=900,to=f,q=1,a=.002,d=.05,v=.2}){if(!noise){noise=c.createBuffer(1,c.sampleRate,c.sampleRate);const b=noise.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=Math.random()*2-1}
 const s=c.createBufferSource(),b=c.createBiquadFilter();s.buffer=noise;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+a+d);s.connect(b).connect(env(c,t,a,d,v));s.start(t,Math.random()*.5,a+d+.05)}
// جسم الطقة: ينزل بسرعة فيطلع خشبة أو قطرة، مو نغمة
function body(c,t,{f=300,to=110,d=.07,v=.25}){const o=c.createOscillator();o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d*.7);o.connect(env(c,t,.002,d,v));o.start(t);o.stop(t+d+.05)}
const knock=(c,t,v=1)=>{body(c,t,{f:330,to:120,d:.08,v:.34*v});air(c,t,{f:1100,q:1.4,d:.03,v:.3*v})};
const drop=(c,t,v=1)=>{body(c,t,{f:420,to:1150,d:.07,v:.16*v});air(c,t,{f:2600,q:2,d:.02,v:.1*v})};
export const KIT={
 calling(c,t){knock(c,t,.55);knock(c,t+.17,.4)},
 incoming(c,t){knock(c,t);knock(c,t+.15,.85);knock(c,t+.3);drop(c,t+.62,1.2)},
 join(c,t){air(c,t,{f:500,to:2600,q:1.1,a:.12,d:.14,v:.2});knock(c,t+.24,.8)},
 end(c,t){knock(c,t,.8);air(c,t+.06,{f:2200,to:350,q:1.1,a:.03,d:.24,v:.2})},
 mute(c,t){body(c,t,{f:210,to:80,d:.06,v:.34});air(c,t,{f:650,q:1.2,d:.03,v:.26})},
 unmute(c,t){air(c,t,{f:1900,q:1.2,d:.03,v:.5});air(c,t+.07,{f:2700,q:1.2,d:.035,v:.55})},
 note(c,t){drop(c,t,1.3);drop(c,t+.13,.8)}};
export function sfx(n){const c=wake();if(!c)return;const go=()=>KIT[n](c,c.currentTime+.02);if(c.state==='running')go();else{const t0=Date.now();c.resume().then(()=>Date.now()-t0<600&&go(),()=>{})}}
// رنة تتكرر لين ترد أو توقف
export function ring(n){unring();sfx(n);let i=0;ringer=setInterval(()=>++i>60?unring():sfx(n),n==='incoming'?2200:2800)}
export function unring(){clearInterval(ringer);ringer=0}
