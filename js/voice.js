// المايك بين الاثنين مباشرة، والصوت ما يمر على سيرفرنا ولا ينحفظ. ما يتصل إلا لما الاثنين يشغلونه
const ICE=[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']}];
const settled=pc=>new Promise(ok=>{if(pc.iceGatheringState==='complete')return ok();const t=setTimeout(ok,3000);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);ok()}})});
export function voice(role,send,state){
 let mic=null,n='',pc=null,peer='',tm,dead=false;const out=new Audio();out.autoplay=true;
 const drop=()=>{clearTimeout(tm);if(pc){pc.onconnectionstatechange=pc.ontrack=null;pc.close()}pc=null;peer=''};
 const make=()=>{const c=pc=new RTCPeerConnection({iceServers:ICE});mic.getTracks().forEach(t=>c.addTrack(t,mic));c.ontrack=e=>{out.srcObject=e.streams[0];out.play().catch(()=>{})};
  c.onconnectionstatechange=()=>{const s=c.connectionState;if(s==='connected'){clearTimeout(tm);state('live')}else if(s==='failed')state('fail')};
  tm=setTimeout(()=>pc===c&&c.connectionState!=='connected'&&state('fail'),20e3);return c};
 async function heard(sig){
  if(dead||!mic||!sig)return;
  if(!sig.n){drop();return state('wait')}
  if(role==='a'){
   if(sig.n!==peer){drop();peer=sig.n;state('join');const c=make();await c.setLocalDescription(await c.createOffer());await settled(c);if(pc===c)await send({n,to:peer,sdp:c.localDescription.sdp})}
   else if(sig.sdp&&sig.to===n&&pc?.signalingState==='have-local-offer')await pc.setRemoteDescription({type:'answer',sdp:sig.sdp})}
  else if(sig.sdp&&sig.to===n&&sig.n+sig.sdp.length!==peer){drop();peer=sig.n+sig.sdp.length;state('join');const c=make();await c.setRemoteDescription({type:'offer',sdp:sig.sdp});await c.setLocalDescription(await c.createAnswer());await settled(c);if(pc===c)await send({n,to:sig.n,sdp:c.localDescription.sdp})}}
 return{on:()=>!!mic,
  async start(sig){const m=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});if(dead){m.getTracks().forEach(t=>t.stop());return}mic=m;n=Math.random().toString(36).slice(2);state('wait');await send({n});await heard(sig)},
  async stop(quiet){drop();mic?.getTracks().forEach(t=>t.stop());const had=!!mic;mic=null;out.srcObject=null;if(!quiet)state('off');if(had)await send({}).catch(()=>{})},
  heard:s=>heard(s).catch(e=>{console.error(e);state('fail')}),
  end(){dead=true;return this.stop(true)}}}
