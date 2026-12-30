// وصلة مباشرة بين جوالين: صوت وبيانات. ما تمر على سيرفرنا، والسيرفر بس يعرفهم على بعض
const ICE=[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']}],CH=15000;
const settled=pc=>new Promise(ok=>{if(pc.iceGatheringState==='complete')return ok();const t=setTimeout(ok,3000);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);ok()}})});
const rid=()=>Math.random().toString(36).slice(2);
// role: 'a' يتصل و 'b' يرد. send: يرسل بيانات التعارف. on: {state, data(رسالة), open}
export function link(role,send,on){
 let pc=null,dc=null,tx=null,mic=null,n=rid(),peer='',k='',tm,dead=false,last=null,tries=0,parts=[];const out=new Audio();out.autoplay=true;
 const drop=()=>{clearTimeout(tm);if(pc){pc.onconnectionstatechange=pc.ontrack=null;if(dc)dc.onmessage=dc.onopen=null;pc.close()}pc=dc=tx=null;parts=[];peer=''};
 // انقطع؟ نعيد التعارف كم مرة قبل نقول ما اتصل
 const again=()=>{if(dead)return;drop();if(++tries>4)return on.state('fail');on.state('join');tm=setTimeout(async()=>{if(dead)return;n=rid();await send({n}).catch(()=>{});if(role==='a')heard(last)},role==='a'?1500:400)};
 const make=()=>{const c=pc=new RTCPeerConnection({iceServers:ICE});
  dc=c.createDataChannel('s',{negotiated:true,id:1});dc.binaryType='arraybuffer';dc.onopen=()=>on.open();
  dc.onmessage=e=>{if(typeof e.data!=='string'){parts.push(e.data);if(parts.length>400)parts=[];return}try{const m=JSON.parse(e.data);if(m.t==='bin'){const b=new Blob(parts);parts=[];on.data({...m,b})}else on.data(m)}catch(x){}};
  c.ontrack=e=>{out.srcObject=e.streams[0]||new MediaStream([e.track]);out.play().catch(()=>{})};
  c.onconnectionstatechange=()=>{const s=c.connectionState;if(c!==pc)return;if(s==='connected'){clearTimeout(tm);tries=0;on.state('live')}else if(s==='failed')again();else if(s==='disconnected'){on.state('join');clearTimeout(tm);tm=setTimeout(()=>c===pc&&c.connectionState!=='connected'&&again(),7000)}};
  tm=setTimeout(()=>c===pc&&c.connectionState!=='connected'&&again(),15e3);return c};
 const track=()=>mic?.getAudioTracks()[0]||null;
 async function heard(s){
  if(dead||!s?.n)return;last=s;
  if(role==='a'){
   if(s.n!==peer){drop();peer=s.n;on.state('join');const c=make();tx=c.addTransceiver('audio',{direction:'sendrecv'});await tx.sender.replaceTrack(track());await c.setLocalDescription(await c.createOffer());await settled(c);if(pc===c){k=rid();await send({n,to:peer,k,sdp:c.localDescription.sdp})}}
   else if(s.sdp&&s.k===k&&pc?.signalingState==='have-local-offer')await pc.setRemoteDescription({type:'answer',sdp:s.sdp})}
  else if(s.sdp&&s.to===n&&s.k!==peer){drop();peer=s.k;on.state('join');const c=make();await c.setRemoteDescription({type:'offer',sdp:s.sdp});tx=c.getTransceivers()[0];tx.direction='sendrecv';await tx.sender.replaceTrack(track());await c.setLocalDescription(await c.createAnswer());await settled(c);if(pc===c)await send({n,k:s.k,sdp:c.localDescription.sdp})}}
 const safe=s=>heard(s).catch(e=>{console.error(e);again()});
 return{
  start:()=>send({n}),heard:safe,ready:()=>dc?.readyState==='open',
  retry(){tries=0;again()},
  async mic(want){
   if(want){if(!mic){const m=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});if(dead||mic){m.getTracks().forEach(t=>t.stop());return}mic=m}}
   else{mic?.getTracks().forEach(t=>t.stop());mic=null}
   await tx?.sender.replaceTrack(track());out.play().catch(()=>{})},
  hasMic:()=>!!mic,quiet(v){out.muted=v},
  say(m){if(dc?.readyState==='open')try{dc.send(JSON.stringify(m));return true}catch(e){}return false},
  // الملف الكبير ينرسل قطع، وما نزاحم النت لو هو بطيء
  async bin(m,buf){const c=dc;if(c?.readyState!=='open'||c.bufferedAmount>2e5)return false;for(let i=0;i<buf.byteLength;i+=CH){while(c.bufferedAmount>4e5){await new Promise(r=>setTimeout(r,60));if(c.readyState!=='open')return false}c.send(buf.slice(i,i+CH))}c.send(JSON.stringify({...m,t:'bin'}));return true},
  end(){dead=true;drop();mic?.getTracks().forEach(t=>t.stop());mic=null;out.srcObject=null}}}
