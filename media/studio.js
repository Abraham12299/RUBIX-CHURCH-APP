// RUBIX CHURCH APP Studio: cameras, microphones, scenes, recording and live streaming, all in the browser.
{
const {uid,files,hosted}=Rubix,{ico}=UI,esc=Rubix.esc,$=s=>document.querySelector(s);
const W=1280,H=720,FPS=30,LIME='#BFFF00';
let A=null,on=false,cv,cx,trackV=null,writer=null,busy=0,t0=0,worker=null,frames=0;
let cur='',shot=null,fadeAt=0,words=null,wordsAt=0,oldBand=null,bandOff=false,nameOn=false;
const V={},C={}; // V: picture sources running now, C: sound channels running now
const S=()=>{const d=A.D();if(!d.studio)d.studio={src:[],mics:[],scenes:[
  {id:'k1',name:'Camera',lay:'full',a:'first',b:'',band:true},{id:'k2',name:'Words',lay:'full',a:'words',b:'',band:false},
  {id:'k3',name:'Camera and words',lay:'side',a:'first',b:'words',band:false},{id:'k4',name:'Words, small camera',lay:'pip',a:'words',b:'first',band:false},
  {id:'k5',name:'Welcome',lay:'full',a:'logo',b:'',band:false}],name:'',role:'',fade:true,rate:3500};return d.studio};
const save=()=>A.save(),toast=t=>A.toast(t);
const scene=()=>S().scenes.find(x=>x.id===cur)||S().scenes[0];

/* ---------- pictures ---------- */
function vid(stream,url){const v=document.createElement('video');v.muted=true;v.playsInline=true;v.autoplay=true;if(stream)v.srcObject=stream;else{v.src=url;v.loop=true}v.play().catch(()=>{});return v}
const why=e=>e?.name==='NotAllowedError'?'Chrome is not allowed to use it. Click the icon beside the web address, allow the camera and microphone, then try again.':e?.name==='NotReadableError'?'Another program is using it. Close Zoom, OBS or the Camera app, then try again.':e?.name==='NotFoundError'||e?.name==='OverconstrainedError'?'It is not plugged in.':'It did not start. Unplug it, plug it in again and try once more.';
async function openCam(s){
  const st=await navigator.mediaDevices.getUserMedia({video:{deviceId:s.dev?{exact:s.dev}:undefined,width:{ideal:1920},height:{ideal:1080},frameRate:{ideal:30}}});
  const k=st.getVideoTracks()[0];s.dev=k.getSettings().deviceId||s.dev;run(s.id,st);return k}
function run(id,st,el){stopV(id);const v=V[id]={st,el:el||vid(st),ok:true};const k=st?.getVideoTracks()[0];if(k)k.onended=()=>{if(V[id]===v){v.ok=false;drawSrc()}};return v}
function stopV(id){const v=V[id];if(!v)return;delete V[id];v.st?.getTracks().forEach(t=>{t.onended=null;t.stop()});v.el?.pause?.();if(v.el){v.el.srcObject=null}}
async function startSrc(s,loud){
  if(V[s.id]?.ok)return true;
  try{
    if(s.kind==='cam')await openCam(s);
    else if(s.kind==='file'){const m=A.D().media.find(x=>x.id===s.file),u=await files.url(s.file);if(!u)throw 0;if(m?.video){const el=vid(null,u);run(s.id,null,el);chanEl(s,el)}else{const i=new Image();i.src=u;await i.decode();run(s.id,null,i)}}
    else return false;
    s.err='';return true
  }catch(e){s.err=why(e);if(loud)toast(s.name+': '+s.err);return false}finally{drawSrc()}}
const first=()=>S().src.find(s=>s.kind!=='file'&&V[s.id]?.ok)?.id||S().src.find(s=>s.kind!=='file')?.id||'';
function cover(c,el,x,y,w,h,fit){const iw=el.videoWidth||el.naturalWidth||0,ih=el.videoHeight||el.naturalHeight||0;if(!iw||!ih)return;
  const k=fit?Math.min(w/iw,h/ih):Math.max(w/iw,h/ih),dw=iw*k,dh=ih*k;c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.drawImage(el,x+(w-dw)/2,y+(h-dh)/2,dw,dh);c.restore()}

/* ---------- words drawn on the picture ---------- */
function wrap(c,t,w){const out=[];for(const p of String(t).split('\n')){let l='';for(const x of p.split(' ')){const n=l?l+' '+x:x;if(l&&c.measureText(n).width>w){out.push(l);l=x}else l=n}out.push(l)}return out}
function fitText(c,t,w,h,max,wt=600,lh=1.26,fam='Inter'){let lo=12,hi=max,best=null;while(lo<=hi){const z=(lo+hi)>>1;c.font=`${wt} ${z}px ${fam},sans-serif`;const L=wrap(c,t,w);if(L.length*z*lh<=h&&L.every(l=>c.measureText(l).width<=w)){best={z,L};lo=z+1}else hi=z-1}
  if(!best){c.font=`${wt} 12px ${fam},sans-serif`;best={z:12,L:wrap(c,t,w)}}c.font=`${wt} ${best.z}px ${fam},sans-serif`;return{...best,h:best.L.length*best.z*lh,lh:best.z*lh}}
const put=(c,f,x,y)=>f.L.forEach((l,i)=>c.fillText(l,x,y+f.lh*(i+.5)));
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const textOf=o=>o?.kind==='verse'?[o.cols[0].text,o.label+' '+o.cols[0].ver]:o?.kind==='song'?[o.text,'']:o?.kind==='ann'?[o.title+(o.body?'\n'+o.body:''),'']:null;
let cache={},media={};
function wordsFull(o,w,h){
  const k=w+'x'+h+(o?.kind==='count'?Math.ceil((o.to-Date.now())/1000):'');if(cache[k])return cache[k];
  if(o?.kind==='count')cache={};const e=cache[k]=canvas(w,h),c=e.getContext('2d'),p=w*.07;c.fillStyle='#000';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';
  if(o?.kind==='verse'){const n=o.cols.length>1&&w>h*1.3?2:1,cw=(w-p*(n+1))/n;o.cols.slice(0,n).forEach((v,i)=>{c.fillStyle='#fff';const f=fitText(c,v.text,cw,h*.68,w>h*1.3?66:52),x=p+cw/2+i*(cw+p),y=(h-f.h-46)/2;put(c,f,x,y);c.fillStyle='#ffffffc4';c.font='500 '+Math.max(20,w*.024|0)+'px Inter,sans-serif';c.fillText(o.label+' '+v.ver,x,y+f.h+36)})}
  else if(o?.kind==='song'){const f=fitText(c,o.text,w-p*2,h*.8,72);put(c,f,w/2,(h-f.h)/2)}
  else if(o?.kind==='ann'){const f=fitText(c,o.title,w-p*2,h*.42,86,800,1.1,'Archivo'),y=h*.5-f.h/2-(o.body?h*.09:0);put(c,f,w/2,y);if(o.body){const g=fitText(c,o.body,w-p*2,h*.32,42,500);put(c,g,w/2,y+f.h+24)}}
  else if(o?.kind==='count'){c.font=`500 ${w*.034|0}px Inter,sans-serif`;c.fillText(o.label,w/2,h*.3);const s=Math.max(0,Math.ceil((o.to-Date.now())/1000));c.font=`800 ${w*.15|0}px Archivo,sans-serif`;c.fillText((s/60|0)+':'+String(s%60).padStart(2,'0'),w/2,h*.52)}
  else if(o?.kind==='qr'){const z=h*.52,n=o.n+8;const f=fitText(c,o.title||"Take today's word home",w-p*2,h*.16,50,800,1.1,'Archivo');put(c,f,w/2,h*.06);c.fillStyle='#fff';c.fillRect((w-z)/2,h*.26,z,z);c.save();c.translate((w-z)/2,h*.26);c.scale(z/n,z/n);c.fillStyle='#000';c.fill(new Path2D(o.path));c.restore();c.fillStyle='#ffffffc4';const g=fitText(c,o.label,w-p*2,h*.12,28,500);put(c,g,w/2,h*.83)}
  else if(o?.kind==='logo'){const f=fitText(c,o.church,w-p*2,h*.5,82,800,1.08,'Archivo');put(c,f,w/2,(h-f.h)/2+14);c.fillStyle=LIME;c.fillRect(w/2-w*.055,(h-f.h)/2-w*.03,w*.11,Math.max(6,w*.01))}
  return e}
function bandOf(o){const t=textOf(o);if(!t)return null;const e=canvas(W,H),c=e.getContext('2d');c.textBaseline='middle';c.textAlign='center';
  const f=fitText(c,t[0],W-150,H*.27,40),h=f.h+(t[1]?40:0)+44;c.fillStyle='rgba(0,0,0,.82)';c.fillRect(0,H-h,W,h);c.fillStyle='#fff';put(c,f,W/2,H-h+22);
  if(t[1]){c.fillStyle=LIME;c.font='600 24px Inter,sans-serif';c.fillText(t[1],W/2,H-34)}e.top=H-h;return e}
let band=null;
function setWords(o){const k=JSON.stringify(o);if(k===setWords.k)return;setWords.k=k;words=o;oldBand=bandOff?null:band;wordsAt=performance.now();cache={};band=bandOf(o);
  if(o?.kind==='media'&&media.id!==o.id){media.el?.pause?.();dropChan('videos');media={id:o.id};files.url(o.id).then(u=>{if(!u||media.id!==o.id)return;if(o.video){media.el=vid(null,u);if(on)chanEl({id:'videos',name:'Videos'},media.el)}else{media.el=new Image();media.el.src=u}}).catch(()=>{})}
  else if(o?.kind!=='media'&&media.id){media.el?.pause?.();media={};dropChan('videos')}
  drawWordBar()}

/* ---------- the finished picture ---------- */
function slot(c,id,x,y,w,h,black){
  if(id==='first')id=first();
  if(id==='words'){if(words?.kind==='media'&&media.el){c.fillStyle='#000';c.fillRect(x,y,w,h);cover(c,media.el,x,y,w,h,true)}else c.drawImage(wordsFull(words?.kind==='black'?null:words,w|0,h|0),x,y,w,h);return}
  if(id==='logo'){slot.logo??={};const n=A.set().church;if(slot.n!==n){slot.n=n;slot.logo={}}const k=w+'x'+h;slot.logo[k]??=(()=>{const keep=cache;cache={};const r=wordsFull({kind:'logo',church:n},w|0,h|0);cache=keep;return r})();c.drawImage(slot.logo[k],x,y,w,h);return}
  const v=V[id],s=S().src.find(q=>q.id===id);if(v?.el)cover(c,v.el,x,y,w,h,s?.fit)}
function compose(c,sc){
  c.fillStyle='#000';c.fillRect(0,0,W,H);if(!sc)return;
  if(sc.lay==='side'){const k=sc.b==='words'&&sc.a!=='words'?.56:.5,a=Math.round(W*k);slot(c,sc.a,0,0,a-3,H);slot(c,sc.b,a+3,0,W-a-3,H)}
  else{slot(c,sc.a,0,0,W,sc.lay==='pip'&&sc.a==='words'?H-226:H);if(sc.lay==='pip'){const w=356,h=200,x=W-w-36,y=H-h-36;c.fillStyle='#fff';c.fillRect(x-3,y-3,w+6,h+6);c.fillStyle='#000';c.fillRect(x,y,w,h);slot(c,sc.b,x,y,w,h)}}
  let top=H;const t=Math.min(1,(performance.now()-wordsAt)/300),inSlot=sc.a==='words'||(sc.lay!=='full'&&sc.b==='words');
  if(sc.band&&!inSlot){if(oldBand&&t<1){c.globalAlpha=1-t;c.drawImage(oldBand,0,0);c.globalAlpha=1}if(band&&!bandOff){c.globalAlpha=t;c.drawImage(band,0,0);c.globalAlpha=1;top=band.top}}
  const pic=x=>x!=='words'&&x!=='logo';if(nameOn&&S().name&&(pic(sc.a)||(sc.lay!=='full'&&pic(sc.b)))){c.textAlign='left';c.textBaseline='middle';c.font='700 38px Archivo,sans-serif';const w1=c.measureText(S().name).width;c.font='500 24px Inter,sans-serif';const w2=S().role?c.measureText(S().role).width:0,w=Math.min(W-120,Math.max(w1,w2)+52),h=S().role?106:74,y=top-h-36;
    c.fillStyle='rgba(0,0,0,.86)';c.fillRect(48,y,w,h);c.fillStyle=LIME;c.fillRect(48,y,8,h);c.fillStyle='#fff';c.font='700 38px Archivo,sans-serif';c.fillText(S().name,78,y+38,w-40);if(S().role){c.fillStyle='#ffffffd0';c.font='500 24px Inter,sans-serif';c.fillText(S().role,78,y+78,w-40)}}}
function frame(){
  if(!on||!needed())return;compose(cx,scene());
  if(shot){const p=(performance.now()-fadeAt)/400;if(p<1){cx.globalAlpha=1-p;cx.drawImage(shot,0,0);cx.globalAlpha=1}else shot=null}
  frames++;
  if(writer&&busy<2){busy++;const f=new VideoFrame(cv,{timestamp:Math.round((performance.now()-t0)*1000)});writer.write(f).catch(()=>f.close()).finally(()=>busy--)}
  else if(trackV?.requestFrame)trackV.requestFrame()}
const needed=()=>A.view()==='studio'||rec||net.state!=='off'||outOn||winOn();
function cut(id){if(id===cur&&!shot)return;if(on&&S().fade){shot=canvas(W,H);shot.getContext('2d').drawImage(cv,0,0);fadeAt=performance.now()}cur=id;drawScenes()}

/* ---------- sound ---------- */
let ac=null,master,dest,mon,lim;
function sound(){if(ac)return;ac=new AudioContext({sampleRate:48000,latencyHint:'interactive'});master=ac.createGain();lim=ac.createDynamicsCompressor();lim.threshold.value=-3;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.002;lim.release.value=.15;
  dest=ac.createMediaStreamDestination();mon=ac.createGain();mon.gain.value=0;master.connect(lim);lim.connect(dest);lim.connect(mon);mon.connect(ac.destination)}
const conf=id=>S().mics.find(m=>m.id===id);
function chan(id,node,st,name,kind){dropChan(id);let m=conf(id);if(!m){m={id,name,kind,vol:1,mute:false,delay:0};S().mics.push(m);save()}
  const g=ac.createGain(),an=ac.createAnalyser(),d=ac.createDelay(1);an.fftSize=1024;node.connect(d);d.connect(g);g.connect(an);g.connect(master);C[id]={node,g,an,d,st,ok:true,buf:new Float32Array(1024),pk:0};level(id);
  const k=st?.getAudioTracks()[0];if(k)k.onended=()=>{if(C[id]?.st===st){C[id].ok=false;drawMix()}};drawMix()}
function chanEl(s,el){if(!ac)return;try{el.muted=false;const n=el._n||(el._n=ac.createMediaElementSource(el));chan(s.id,n,null,s.name,'video')}catch{}}
function dropChan(id){const c=C[id];if(!c)return;c.st?.getAudioTracks().forEach(t=>{t.onended=null;if(c.own)t.stop()});try{c.node.disconnect();c.g.disconnect()}catch{}delete C[id];const m=conf(id);if(m&&(m.kind==='video'||m.kind==='screen'))S().mics=S().mics.filter(x=>x!==m);drawMix()}
function level(id){const c=C[id],m=conf(id);if(!c||!m)return;c.g.gain.setTargetAtTime(m.mute?0:m.vol,ac.currentTime,.015);c.d.delayTime.value=(m.delay||0)/1000}
async function startMic(m,loud){try{const st=await navigator.mediaDevices.getUserMedia({audio:{deviceId:m.dev?{exact:m.dev}:undefined,echoCancellation:false,autoGainControl:false,noiseSuppression:!!m.clean,channelCount:{ideal:2}}});
  m.dev=st.getAudioTracks()[0].getSettings().deviceId||m.dev;m.err='';chan(m.id,ac.createMediaStreamSource(st),st,m.name,'mic');C[m.id].own=true;return true}catch(e){m.err=why(e);if(loud)toast(m.name+': '+m.err);drawMix();return false}}
function meters(){if(A.view()!=='studio')return;for(const id in C){const e=document.querySelector(`[data-mt="${id}"]`),c=C[id];if(!e)continue;c.an.getFloatTimeDomainData(c.buf);let p=0;for(const x of c.buf){const y=Math.abs(x);if(y>p)p=y}c.pk=Math.max(p,c.pk*.9);const db=20*Math.log10(c.pk||1e-5);e.style.transform=`scaleX(${Math.max(0,Math.min(1,(db+60)/60))})`;e.parentNode.className='mt'+(db>-3?' hot':'')}
  requestAnimationFrame(meters)}

/* ---------- on and off ---------- */
async function start(){
  if(on)return true;if(!hosted&&!navigator.mediaDevices?.getUserMedia){toast('Cameras need the web address to start with https. Open the app from your own site.');return false}
  sound();ac.resume();if(!cv){cv=canvas(W,H);cv.id='prog';cv.setAttribute('role','img');cv.setAttribute('aria-label','The finished picture');cx=cv.getContext('2d')}
  document.fonts?.load('600 30px Inter');document.fonts?.load('800 30px Archivo');document.fonts?.load('700 30px Archivo');
  t0=performance.now();
  if(window.MediaStreamTrackGenerator&&window.VideoFrame){trackV=new MediaStreamTrackGenerator({kind:'video'});writer=trackV.writable.getWriter()}else{trackV=cv.captureStream(0).getVideoTracks()[0];if(!trackV.requestFrame)trackV=cv.captureStream(FPS).getVideoTracks()[0]}
  out=new MediaStream([trackV,...dest.stream.getAudioTracks()]);on=true;if(!scene())cur='';cur=scene()?.id||'';
  try{worker=new Worker(URL.createObjectURL(new Blob([`let n=performance.now();setInterval(()=>{const t=performance.now();if(t>=n){n+=${1000/FPS};if(n<t)n=t+${1000/FPS};postMessage(0)}},4)`])));worker.onmessage=frame;worker.onerror=()=>{worker?.terminate();slow()}}catch{slow()}
  if(media.el?.tagName==='VIDEO')chanEl({id:'videos',name:'Videos'},media.el);
  A.send();await Promise.all([...S().src.map(s=>startSrc(s)),...S().mics.filter(m=>m.kind==='mic').map(m=>startMic(m))]);
  if(S().camKey&&S().src.some(s=>s.kind==='phone'))hostCams();save();return true}
let out=null;const slow=()=>{const t=setInterval(frame,1000/FPS);worker={terminate:()=>clearInterval(t)}};
function off(){worker?.terminate();worker=null;for(const k of Object.keys(V))stopV(k);for(const k of Object.keys(C))dropChan(k);try{writer?.close()}catch{}writer=null;trackV?.stop();trackV=null;out=null;on=false;camPeer?.destroy();camPeer=null;mon.gain.value=0;hear=false;ac.suspend();outOn=false;A.send();draw()}

/* ---------- phones as cameras ---------- */
let camPeer=null;
async function hostCams(){
  if(camPeer&&!camPeer.destroyed)return;if(!window.Peer)await Rubix.load('peerjs.js');
  if(!S().camKey){S().camKey='rubix-cam-'+[...crypto.getRandomValues(new Uint8Array(14))].map(b=>(b%36).toString(36)).join('');save()}
  const p=camPeer=new Peer(S().camKey,window.RUBIX_PEER||{});
  p.on('disconnected',()=>setTimeout(()=>p===camPeer&&!p.destroyed&&p.reconnect(),3000));
  p.on('error',e=>{if(e.type==='unavailable-id'||p.destroyed){if(p!==camPeer)return;p.destroy();camPeer=null;setTimeout(()=>on&&!camPeer&&hostCams(),4000)}});
  p.on('call',c=>{const m=c.metadata||{},id='ph-'+String(m.id||c.peer).replace(/[^a-z0-9]/gi,'').slice(0,20);c.answer();
    c.on('stream',st=>{if(V[id]?.st===st)return;let s=S().src.find(x=>x.id===id);if(!s){if(S().src.filter(x=>x.kind==='phone').length>=6)return c.close();s={id,kind:'phone',name:String(m.name||'Phone camera').slice(0,30)};S().src.push(s);save()}
      stopV(id);dropChan(id);const v=run(id,st);v.call=c;s.err='';if(st.getAudioTracks().length)chan(id,ac.createMediaStreamSource(st),st,s.name,'phone');toast(s.name+' is connected.');drawSrc();$('#camDlg')?.close()});
    const gone=()=>{if(V[id]?.call===c){V[id].ok=false;stopV(id);dropChan(id);drawSrc()}};c.on('close',gone);c.on('error',gone);
    const t=setInterval(()=>{const x=c.peerConnection?.iceConnectionState;if(!c.peerConnection||['failed','closed'].includes(x)){clearInterval(t);gone()}},2000)})}

/* ---------- recording: every few seconds are saved to this computer, so a crash loses almost nothing ---------- */
let rec=null;
const db=()=>db.p??=new Promise((y,n)=>{const r=indexedDB.open('rubix-recordings',1);r.onupgradeneeded=()=>{r.result.createObjectStore('list',{keyPath:'id'});r.result.createObjectStore('part',{keyPath:['id','n']})};r.onsuccess=()=>y(r.result);r.onerror=()=>n(r.error)});
const tx=async(s,m,f)=>{const d=await db();return new Promise((y,n)=>{const t=d.transaction(s,m),r=f(t.objectStore(s));t.oncomplete=()=>y(r?.result);t.onerror=t.onabort=()=>n(t.error)})};
const kind=()=>['video/mp4;codecs=avc1.4D401F,mp4a.40.2','video/mp4;codecs=avc1.42E01F,opus','video/mp4;codecs=avc1.4D401F,opus','video/webm;codecs=h264,opus','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(x=>MediaRecorder.isTypeSupported(x));
async function record(){
  if(rec)return stopRec();if(!await start())return;
  const e=await navigator.storage?.estimate?.().catch(()=>null);if(e&&e.quota-e.usage<6e8){toast('This computer is almost full. Free some space before recording.');return}
  navigator.storage?.persist?.();const mime=kind(),id=uid(),d=new Date(),info={id,at:+d,mime,secs:0,size:0,done:false,name:[A.D().plan.topic||'Service',Rubix.today()].join(' ').replace(/[^\p{L}\p{N} ._-]/gu,'')};
  const r=new MediaRecorder(out,{mimeType:mime,videoBitsPerSecond:4e6,audioBitsPerSecond:16e4});let n=0,q=tx('list','readwrite',s=>s.put(info));const R=rec={r,at:Date.now(),info,free:e?(e.quota-e.usage)/5.2e5:0};
  r.ondataavailable=ev=>{if(!ev.data.size)return;const k=n++,b=ev.data;q=q.then(()=>tx('part','readwrite',s=>s.put({id,n:k,b}))).then(()=>{info.size+=b.size;info.secs=(Date.now()-R.at)/1000;return tx('list','readwrite',s=>s.put(info))}).catch(()=>{if(rec===R){toast('Recording stopped because this computer is full. What was recorded is safe.');stopRec()}})};
  r.onstop=()=>{q=q.then(()=>{info.done=true;return tx('list','readwrite',s=>s.put(info))}).catch(()=>{}).then(()=>{drawRecs();if(info.size)toast('Recording finished. Press Save file to keep a copy.')})};
  r.onerror=()=>{if(rec===R){toast('Recording stopped by itself. What was recorded is safe.');stopRec()}};
  r.start(3000);chips();draw()}
function stopRec(){const R=rec;if(!R)return;rec=null;if(R.r.state!=='inactive')R.r.stop();chips();drawBar()}
async function saveRec(id){const L=await tx('list','readonly',s=>s.get(id)),P=await tx('part','readonly',s=>s.getAll(IDBKeyRange.bound([id,0],[id,1e9])));if(!L||!P.length)return toast('This recording is empty.');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(P.map(p=>p.b),{type:L.mime.split(';')[0]}));a.download=L.name+(/mp4/.test(L.mime)?'.mp4':'.webm');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e5);toast('Saving to your Downloads folder.')}
async function dropRec(id){await tx('part','readwrite',s=>s.delete(IDBKeyRange.bound([id,0],[id,1e9])));await tx('list','readwrite',s=>s.delete(id));drawRecs()}

/* ---------- live stream (WHIP, the browser way to stream) ---------- */
const net={state:'off',msg:'',at:0,kb:0,try:0};let pc=null,where='',retry=0,poll=0;
const key='rubix-stream',addr=()=>{try{return JSON.parse(localStorage.getItem(key))||{}}catch{return{}}};
const setNet=(s,m='')=>{net.state=s;net.msg=m;chips();drawBar()};
async function goLive(){if(!await start())return;net.try=0;net.at=0;await dial()}
async function dial(){
  clearTimeout(retry);hang();const a=addr();setNet(net.at?'again':'wait');const p=pc=new RTCPeerConnection(window.RUBIX_ICE||{iceServers:[{urls:['stun:stun.cloudflare.com:3478','stun:stun.l.google.com:19302']}],bundlePolicy:'max-bundle'});
  const v=p.addTransceiver(out.getVideoTracks()[0],{direction:'sendonly',streams:[out],sendEncodings:[{maxBitrate:S().rate*1000,maxFramerate:30}]});p.addTransceiver(out.getAudioTracks()[0],{direction:'sendonly',streams:[out]});
  try{const cs=RTCRtpSender.getCapabilities('video').codecs,h=x=>/h264/i.test(x.mimeType)?(/packetization-mode=1/.test(x.sdpFmtpLine||'')&&/42(e0|00)1f/i.test(x.sdpFmtpLine)?0:1):/vp8/i.test(x.mimeType)?2:/rtx|red|ulpfec/i.test(x.mimeType)?4:3;v.setCodecPreferences([...cs].sort((a,b)=>h(a)-h(b)))}catch{}
  try{const q=v.sender.getParameters();q.degradationPreference='maintain-resolution';v.sender.setParameters(q).catch(()=>{})}catch{}
  let bad=0;p.onconnectionstatechange=()=>{if(p!==pc)return;const s=p.connectionState;clearTimeout(bad);if(s==='connected'){net.at||=Date.now();net.try=0;setNet('live')}else if(s==='failed')again('The internet dropped.');else if(s==='disconnected')bad=setTimeout(()=>p===pc&&p.connectionState!=='connected'&&again('The internet dropped.'),5000)};
  try{
    await p.setLocalDescription(await p.createOffer());await new Promise(y=>{if(p.iceGatheringState==='complete')return y();p.addEventListener('icegatheringstatechange',()=>p.iceGatheringState==='complete'&&y());setTimeout(y,2500)});if(p!==pc)return;
    const r=await fetch(a.url,{method:'POST',body:p.localDescription.sdp,headers:{'Content-Type':'application/sdp',...(a.key?{Authorization:'Bearer '+a.key}:{})},signal:AbortSignal.timeout(15000)});if(p!==pc)return;
    if(!r.ok){if([400,401,403,404,405,410].includes(r.status)&&!net.at){hang();return setNet('off',`The streaming service said no (${r.status}). Check the address${a.key?' and key':''}, and that the stream is open on their side.`)}return again('The streaming service is busy.')}
    const l=r.headers.get('Location');where=l?new URL(l,r.url||a.url).href:'';
    const sdp=(await r.text()).replace(/(a=rtpmap:(\d+) opus\/48000\/2\r?\n)(a=fmtp:\2 [^\r\n]*)?/i,(m,x,n,f)=>x+(f?f+(/stereo=1/.test(f)?'':';stereo=1')+';maxaveragebitrate=128000':`a=fmtp:${n} stereo=1;maxaveragebitrate=128000\r\n`)).replace(/(a=fmtp:\d+ [^\r\n]*(?:profile-level-id|level-asymmetry)[^\r\n]*)/gi,`$1;x-google-start-bitrate=${Math.round(S().rate*.7)}`);
    await p.setRemoteDescription({type:'answer',sdp});setTimeout(()=>{if(p===pc&&p.connectionState!=='connected')again('No answer from the streaming service.')},15000)
  }catch(e){if(p!==pc)return;if(!net.at&&net.try>=2){hang();return setNet('off',navigator.onLine===false?'There is no internet.':'Could not reach the streaming service. Check the address. Some services only accept their own programs, so use Picture window instead.')}again('Could not reach the streaming service.')}}
function again(m){net.try++;hang();setNet('again',m+' Trying again…');retry=setTimeout(dial,Math.min(15000,1500*2**Math.min(net.try-1,4)))}
function hang(){clearTimeout(retry);const p=pc,w=where;pc=null;where='';if(p){p.onconnectionstatechange=null;p.close()}if(w){const a=addr();fetch(w,{method:'DELETE',keepalive:true,headers:a.key?{Authorization:'Bearer '+a.key}:{}}).catch(()=>{})}}
function endLive(){hang();net.at=0;setNet('off');toast('The live stream has ended.')}
setInterval(async()=>{if(pc&&net.state==='live'){const vs=pc.getSenders().find(x=>x.track?.kind==='video');try{const q=vs.getParameters();vs.setParameters(q,{encodingOptions:q.encodings.map(()=>({keyFrame:true}))}).catch(()=>{})}catch{}let b=0,f=0;const st=await pc.getStats().catch(()=>null);st?.forEach(x=>{if(x.type==='outbound-rtp'){b+=x.bytesSent;if(x.kind==='video')f=x.framesPerSecond||0,net.w=x.frameWidth,net.keys=x.keyFramesEncoded,net.why=x.qualityLimitationReason}});if(poll)net.kb=Math.max(0,(b-poll)*8/2000);poll=b;net.fps=f}else poll=0;chips();if(A?.view()==='studio')drawStat()},2000);

/* ---------- windows ---------- */
let outOn=false,win=null,hear=false;const winOn=()=>!!win&&!win.closed;
async function toProjector(){if(!await start())return;outOn=!outOn;A.send();drawBar();toast(outOn?'The projector now shows the Studio picture.':'The projector is back to slides.');if(outOn&&!A.onAir())A.openOut()}
async function pictureWin(){if(!await start())return;win=hosted?null:window.open(location.pathname+'#program','rubix-program','width=1280,height=720');toast(win?'Share this window in Zoom, Meet or another live studio. Click it once to turn its sound on.':'A second window needs the version on your own site.')}

/* ---------- screen ---------- */
const mm=s=>{s=Math.max(0,Math.floor(s));const h=s/3600|0;return(h?h+':'+String((s%3600)/60|0).padStart(2,'0'):(s/60|0))+':'+String(s%60).padStart(2,'0')},mb=b=>b>1e9?(b/1e9).toFixed(1)+' GB':Math.round(b/1e6)+' MB';
const LAY={full:'One picture',side:'Side by side',pip:'Small picture in the corner'};
const art=l=>`<svg width="44" height="26" viewBox="0 0 44 26" aria-hidden="true"><rect x=".5" y=".5" width="43" height="25" rx="2" fill="none" stroke="currentColor"/>${l==='side'?'<path d="M22 1v24" stroke="currentColor"/>':l==='pip'?'<rect x="27" y="14" width="13" height="8" fill="currentColor"/>':''}</svg>`;
function chips(){const e=$('#stChip');if(!e)return;const L=[];if(net.state!=='off')L.push(`<span class="badge ${net.state==='live'?'live':'wait'}">${net.state==='live'?'Streaming '+mm((Date.now()-net.at)/1000):'Connecting'}</span>`);if(rec)L.push(`<span class="badge live">Rec ${mm((Date.now()-rec.at)/1000)}</span>`);e.innerHTML=L.join('');e.hidden=!L.length}
function draw(){
  if(A.view()!=='studio')return;const m=$('#main');
  if(!on){const n=S().src.length;m.innerHTML=`<div class="page panel studioOff"><div class="stack">${ico('videocam',52)}<h2>Studio</h2><p>Bring in cameras and microphones, mix them with your verses and lyrics, then record the service or stream it live.</p><button class="go" data-st="start">${ico('play_arrow')}Turn on Studio</button><p class="dim small">${hosted?'Cameras work on your own site, not in this copy.':'Chrome asks to use your camera and microphone. Press Allow.'}</p></div><div id="recs"></div></div>`;drawRecs();return}
  m.innerHTML=`<div id="studio"><aside class="panel" id="stScenes"></aside><section id="stMid"><article class="panel" id="stProg"><div class="cap"><span class="badge" id="stTag">Studio picture</span><span class="mono" id="stStat"></span></div></article><div id="stBar"></div><article class="panel" id="stWords"></article><article class="panel" id="stName"></article><div id="recs"></div></section><aside id="stSide"><article class="panel" id="stSrc"></article><article class="panel" id="stMix"></article></aside></div>`;
  $('#stProg').append(cv);drawScenes();drawSrc();drawMix();drawBar();drawWordBar();drawName();drawRecs();drawStat();requestAnimationFrame(meters)}
function drawScenes(){const e=$('#stScenes');if(!e)return;const c=scene();e.innerHTML=`<div class="ph"><h2>Scenes</h2><button class="sq bare" data-st="newscene" aria-label="Add a scene">${ico('add')}</button></div><div class="stack" style="gap:8px">${S().scenes.map((s,i)=>`<div class="sc ${s===c?'on':''}"><button data-scene="${s.id}" aria-pressed="${s===c}">${art(s.lay)}<span>${esc(s.name)}</span>${i<9?`<kbd>${i+1}</kbd>`:''}</button><button class="sq bare" data-edit="${s.id}" aria-label="Change ${esc(s.name)}">${ico('settings',20)}</button></div>`).join('')}</div><label class="check" style="margin-top:10px"><input type="checkbox" id="stFade" ${S().fade?'checked':''}>Fade between scenes</label><button class="bare" data-st="off" style="width:100%">Turn off Studio</button>`;
  $('#stFade').onchange=ev=>{S().fade=ev.target.checked;save()}}
const ST={cam:'videocam',phone:'smartphone',screen:'screen_share',file:'image'};
function drawSrc(){const e=$('#stSrc');if(!e)return;e.innerHTML=`<div class="ph"><h2>Pictures</h2></div>${S().src.map(s=>{const ok=V[s.id]?.ok;return`<div class="sr">${ico(ST[s.kind],20)}<span class="grow"><b>${esc(s.name)}</b><small class="${ok?'dim':'over'}">${ok?'On':s.kind==='phone'?'Phone not connected':s.kind==='screen'?'Stopped':esc(s.err||'Off')}</small></span>${ok?`<button class="bare" data-fit="${s.id}">${s.fit?'Fill':'Show all'}</button>`:s.kind!=='phone'?`<button class="bare" data-retry="${s.id}">Turn on</button>`:''}<button class="sq bare" data-drop="${s.id}" aria-label="Remove ${esc(s.name)}">${ico('close',18)}</button></div>`}).join('')||'<p class="dim small" style="margin:0 0 10px">Add a camera to begin.</p>'}<div class="tiles"><button data-st="cam">${ico('videocam')}Camera</button><button data-st="phone">${ico('smartphone')}Phone camera</button><button data-st="screen">${ico('screen_share')}Computer screen</button><button data-st="file">${ico('image')}Picture or video</button></div>`}
function drawMix(){const e=$('#stMix');if(!e)return;const L=S().mics.filter(m=>C[m.id]||m.kind==='mic');
  e.innerHTML=`<div class="ph"><h2>Sound</h2><button class="bare" data-st="hear" aria-pressed="${hear}">${ico('headphones',20)}${hear?'Stop hearing':'Hear it'}</button></div>${L.map(m=>{const ok=C[m.id]?.ok;return`<div class="mx"><div class="row"><b class="grow">${esc(m.name)}</b>${ok?`<button class="sq bare ${m.mute?'over':''}" data-mute="${m.id}" aria-pressed="${m.mute}" aria-label="${m.mute?'Unmute':'Mute'} ${esc(m.name)}">${ico(m.mute?'volume_off':'volume_up',20)}</button>`:`<button class="bare" data-mic="${m.id}">Turn on</button>`}<button class="sq bare" data-mset="${m.id}" aria-label="Settings for ${esc(m.name)}">${ico('settings',18)}</button></div>${ok?`<div class="mt"><i data-mt="${m.id}"></i></div><input type="range" min="0" max="2" step=".02" value="${m.vol}" data-vol="${m.id}" aria-label="Volume of ${esc(m.name)}">`:`<small class="over">${esc(m.err||'Off')}</small>`}</div>`}).join('')||'<p class="dim small" style="margin:0 0 10px">No microphone yet. Viewers will hear nothing.</p>'}<button data-st="mic" style="width:100%">${ico('add',20)}Add microphone</button>`;
  e.querySelectorAll('[data-vol]').forEach(r=>{r.oninput=()=>{conf(r.dataset.vol).vol=+r.value;level(r.dataset.vol)};r.onchange=save})}
function drawBar(){const e=$('#stBar');if(!e)return;e.innerHTML=`<button data-st="rec" class="${rec?'redb':''}">${ico(rec?'stop':'fiber_manual_record')}${rec?'Stop recording':'Record'}</button><button data-st="live" class="${net.state==='off'?'go':'redb'}">${ico('sensors')}${net.state==='off'?'Go live':'End live stream'}</button><button data-st="proj" class="${outOn?'on':''}" aria-pressed="${outOn}">${ico('cast')}${outOn?'On the projector':'Show on projector'}</button><button data-st="win">${ico('open_in_new')}Picture window</button>${net.msg?`<p class="${net.state==='off'?'over':'dim'}" role="status">${esc(net.msg)}</p>`:''}`;drawStat()}
function drawStat(){const t=$('#stTag');if(!t)return;const n=net.state;t.className='badge'+(n==='live'?' live':'');t.textContent=n==='live'?'Live':n==='off'?'Studio picture':'Connecting';$('#stStat').textContent=[rec&&'Recording '+mm((Date.now()-rec.at)/1000)+(rec.free?', room for '+(rec.free>7200?Math.floor(rec.free/3600)+' h':Math.floor(rec.free/60)+' min'):''),n==='live'&&(net.kb/1000).toFixed(1)+' Mbps'+(net.kb&&net.kb<700?', internet is slow':'')].filter(Boolean).join('   ')}
function drawWordBar(){const e=$('#stWords');if(!e)return;e.innerHTML=`<div class="row wrap"><span class="grow"><span class="lab">Words on screen</span><b>${esc(A.now())}</b></span><button data-a="back">${ico('arrow_back')}Back</button><button data-a="next">Next${ico('arrow_forward')}</button><button data-st="band" class="${bandOff?'on':''}" aria-pressed="${bandOff}">${bandOff?'Show words over camera':'Hide words over camera'}</button></div>`}
function drawName(){const e=$('#stName');if(!e)return;e.innerHTML=`<div class="row wrap" style="align-items:end"><label class="grow">Name to show<input id="stN" value="${esc(S().name)}" placeholder="Pastor's name" maxlength="50"></label><label class="grow">Under the name<input id="stR" value="${esc(S().role)}" placeholder="Walking by Faith" maxlength="60"></label><button data-st="name" class="${nameOn?'on':''}" aria-pressed="${nameOn}">${ico('badge')}${nameOn?'Hide name':'Show name'}</button></div>`;
  $('#stN').oninput=ev=>{S().name=ev.target.value;save()};$('#stR').oninput=ev=>{S().role=ev.target.value;save()}}
async function drawRecs(){const L=(await tx('list','readonly',s=>s.getAll()).catch(()=>[])).filter(x=>x.id!==rec?.info.id).sort((a,b)=>b.at-a.at),e=$('#recs');if(!e)return;e.innerHTML=L.length?`<article class="panel"><div class="ph"><h2>Recordings on this computer</h2></div>${L.map(r=>`<div class="sr"><span class="grow"><b>${esc(r.name)}</b><small class="dim">${mm(r.secs)}, ${mb(r.size)}${r.done?'':'. This one was cut off, but it is safe.'}</small></span><button data-srec="${r.id}">${ico('download',20)}Save file</button><button class="sq bare" data-drec="${r.id}" aria-label="Delete ${esc(r.name)}">${ico('delete',20)}</button></div>`).join('')}</article>`:''}

/* ---------- small windows for choices ---------- */
function dlg(html,id='stDlg'){$('#'+id)?.remove();const d=document.createElement('dialog');d.id=id;d.className='sdlg';d.innerHTML=html+'';document.body.append(d);d.addEventListener('close',()=>d.remove());d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-x]'))d.close()});d.showModal();return d}
const X=`<button class="bare" data-x type="button">Cancel</button>`;
async function devices(k){try{const st=await navigator.mediaDevices.getUserMedia(k==='videoinput'?{video:true}:{audio:true});const L=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind===k);st.getTracks().forEach(t=>t.stop());return L}catch(e){toast(why(e));return null}}
const tidy=l=>String(l||'').replace(/\s*\([0-9a-f]{4}:[0-9a-f]{4}\)$/i,'')||'Unnamed';
async function addCam(){if(hosted)return toast('Cameras work on your own site, not in this copy.');const L=await devices('videoinput');if(!L)return;const used=S().src.map(s=>s.dev),F=L.filter(d=>!used.includes(d.deviceId));if(!F.length)return toast('No other camera found. Plug one in, then press Camera again.');
  const add=async d=>{const s={id:uid(),kind:'cam',name:tidy(d.label),dev:d.deviceId};S().src.push(s);if(!await startSrc(s,true))S().src=S().src.filter(x=>x!==s);save();drawSrc()};if(F.length===1)return add(F[0]);
  const g=dlg(`<h2>Which camera?</h2><div class="stack">${F.map((d,i)=>`<button data-i="${i}">${ico('videocam')}${esc(tidy(d.label))}</button>`).join('')}</div>${X}`);g.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b){g.close();add(F[b.dataset.i])}})}
async function addMic(){if(hosted)return toast('Microphones work on your own site, not in this copy.');const L=await devices('audioinput');if(!L)return;const used=S().mics.map(s=>s.dev),F=L.filter(d=>!used.includes(d.deviceId)&&!/^(default|communications)$/.test(d.deviceId));if(!F.length)return toast('No other microphone found. Plug one in, then try again.');
  const add=async d=>{const m={id:uid(),kind:'mic',name:tidy(d.label),dev:d.deviceId,vol:1,mute:false,clean:false,delay:0};S().mics.push(m);if(!await startMic(m,true))S().mics=S().mics.filter(x=>x!==m);save();drawMix()};if(F.length===1)return add(F[0]);
  const g=dlg(`<h2>Which microphone?</h2><p class="dim">For the best sound, plug the church sound desk into this laptop and choose it here.</p><div class="stack">${F.map((d,i)=>`<button data-i="${i}">${ico('mic')}${esc(tidy(d.label))}</button>`).join('')}</div>${X}`);g.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b){g.close();add(F[b.dataset.i])}})}
async function addScreen(old){if(!navigator.mediaDevices.getDisplayMedia)return toast('This device cannot share its screen.');try{const st=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:30},audio:true});let s=old;if(!s){s={id:uid(),kind:'screen',name:'Computer screen'};S().src.push(s);save()}run(s.id,st);if(st.getAudioTracks().length)chan(s.id,ac.createMediaStreamSource(st),st,s.name,'screen');drawSrc()}catch(e){if(e.name!=='NotAllowedError')toast(why(e))}}
function addFile(){const M=A.D().media;if(!M.length)return toast('Add pictures or videos on the Media page first.');const g=dlg(`<h2>Which picture or video?</h2><div class="stack">${M.map(m=>`<button data-i="${m.id}">${ico(m.video?'videocam':'image')}${esc(m.name)}</button>`).join('')}</div>${X}`);g.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b)return;g.close();const m=M.find(x=>x.id===b.dataset.i),s={id:uid(),kind:'file',file:m.id,name:m.name};S().src.push(s);save();startSrc(s,true)})}
async function addPhone(){if(hosted)return toast('Phone cameras work on your own site, not in this copy.');try{await hostCams()}catch{return toast('This needs internet.')}
  const u=new URL('camera.html#'+S().camKey,location.href.split('#')[0]).href,q=A.qr(u);dlg(`<h2>Use a phone as a camera</h2><p class="dim">Scan this with the phone's camera, then press Start. Put the phone on a stand, sideways, with its charger in. Only show this code to your team.</p><svg viewBox="0 0 ${q.n+8} ${q.n+8}" class="qrb" shape-rendering="crispEdges" role="img" aria-label="Code for the phone camera"><path d="${q.path}"/></svg><button class="go" data-x>Done</button><button class="bare" id="camNew">Make a new code</button>`,'camDlg');
  $('#camNew').onclick=()=>{camPeer?.destroy();camPeer=null;S().camKey='';for(const s of S().src.filter(s=>s.kind==='phone')){stopV(s.id);dropChan(s.id)}S().src=S().src.filter(s=>s.kind!=='phone');save();$('#camDlg').close();drawSrc();addPhone()}}
function editScene(id){const s=S().scenes.find(x=>x.id===id)||{id:uid(),name:'New scene',lay:'full',a:'first',b:'words',band:true},isNew=!S().scenes.includes(s);
  const opts=v=>[['first','Main camera'],['words','Verses and lyrics'],['logo','Church name'],...S().src.map(x=>[x.id,x.name])].map(([k,n])=>`<option value="${k}" ${k===v?'selected':''}>${esc(n)}</option>`).join('');
  const g=dlg(`<form class="stack"><h2>${isNew?'Add a scene':'Change this scene'}</h2><label>Name<input name="name" value="${esc(s.name)}" maxlength="40" required></label><fieldset><legend>Layout</legend><div class="lays">${Object.entries(LAY).map(([k,n])=>`<label><input type="radio" name="lay" value="${k}" ${k===s.lay?'checked':''}>${art(k)}<span>${n}</span></label>`).join('')}</div></fieldset><label>Main picture<select name="a">${opts(s.a)}</select></label><label id="slB">Second picture<select name="b">${opts(s.b||'words')}</select></label><label class="check"><input type="checkbox" name="band" ${s.band?'checked':''}>Show verses and lyrics along the bottom</label><div class="row">${isNew||S().scenes.length<2?'':'<button type="button" class="bare over" id="scDel">Delete scene</button>'}<span class="grow"></span>${X}<button class="go">Save</button></div></form>`),f=g.querySelector('form'),up=()=>g.querySelector('#slB').hidden=f.lay.value==='full';up();f.onchange=up;
  f.onsubmit=e=>{e.preventDefault();Object.assign(s,{name:f.name.value.trim()||s.name,lay:f.lay.value,a:f.a.value,b:f.b.value,band:f.band.checked});if(isNew)S().scenes.push(s);save();g.close();drawScenes()};
  const d=g.querySelector('#scDel');if(d)d.onclick=()=>{if(scene()===s)cut(S().scenes.find(x=>x!==s).id);S().scenes=S().scenes.filter(x=>x!==s);save();g.close();drawScenes()}}
function micSet(id){const m=conf(id),mic=m.kind==='mic',g=dlg(`<form class="stack"><h2>Sound settings</h2><label>Name<input name="name" value="${esc(m.name)}" maxlength="40"></label>${mic?`<label class="check"><input type="checkbox" name="clean" ${m.clean?'checked':''}>Clean up background noise</label><p class="dim small" style="margin:0">Good for one person speaking. Turn it off for singing, because it can damage music.</p>`:''}<label>Delay the sound, in milliseconds<input name="delay" type="number" min="0" max="1000" step="10" value="${m.delay||0}"></label><p class="dim small" style="margin:0">If lips move after the voice, raise this a little at a time.</p><div class="row"><button type="button" class="bare over" id="mDel">Remove</button><span class="grow"></span>${X}<button class="go">Save</button></div></form>`),f=g.querySelector('form');
  f.onsubmit=async e=>{e.preventDefault();const c=mic&&f.clean.checked!==!!m.clean;m.name=f.name.value.trim()||m.name;m.delay=Math.max(0,Math.min(1000,+f.delay.value||0));if(mic)m.clean=f.clean.checked;save();g.close();if(c)await startMic(m,true);level(id);drawMix()};
  g.querySelector('#mDel').onclick=()=>{dropChan(id);S().mics=S().mics.filter(x=>x.id!==id);save();g.close();drawMix()}}
function liveDlg(){
  if(hosted)return toast('Streaming works on your own site, not in this copy.');
  if(net.state!=='off'){const g=dlg(`<h2>End the live stream?</h2><p class="dim">Everyone watching will lose the picture.${rec?' The recording keeps going.':''}</p><div class="row"><button data-x class="grow">Keep streaming</button><button class="redb grow" id="lvEnd">End live stream</button></div>`);g.querySelector('#lvEnd').onclick=()=>{g.close();endLive()};return}
  const a=addr(),g=dlg(`<form class="stack"><h2>Go live</h2><p class="dim" style="margin:0">Paste the WHIP address from your streaming service. Restream gives one for free and passes your service on to YouTube and other places.</p><label>WHIP address<input name="url" type="url" required value="${esc(a.url||'')}" placeholder="https://" autocomplete="off"></label><label>Key or token, only if they gave you one<input name="key" type="password" value="${esc(a.key||'')}" autocomplete="off"></label><label>Internet to use<select name="rate">${[[1500,'Low, for slow internet'],[2500,'Medium'],[3500,'High'],[5000,'Best']].map(([k,n])=>`<option value="${k}" ${k===S().rate?'selected':''}>${n}, ${k/1000} Mbps</option>`).join('')}</select></label><p class="dim small" style="margin:0">The address is like a password. It stays on this computer. People can start watching as soon as you press Start.</p>${Object.values(C).some(c=>c.ok)?'':'<p class="over" style="margin:0">No microphone is on. Viewers will hear nothing.</p>'}<div class="row"><span class="grow"></span>${X}<button class="go">${ico('sensors')}Start live stream</button></div></form>`),f=g.querySelector('form');
  f.onsubmit=e=>{e.preventDefault();let u;try{u=new URL(f.url.value.trim())}catch{return}if(u.protocol!=='https:'&&!/^(localhost|127\.0\.0\.1)$/.test(u.hostname))return toast('The address must start with https. An rtmp address does not work in a browser.');try{localStorage.setItem(key,JSON.stringify({url:u.href,key:f.key.value.trim()}))}catch{}S().rate=+f.rate.value;save();g.close();goLive()}}

const DO={off:()=>{if(rec||net.state!=='off')return toast('Stop the recording and the live stream first.');off()},start:async()=>{if(hosted)toast('Cameras work on your own site. You can look around here.');if(await start()){draw();if(!hosted&&!S().src.length&&!S().mics.length){await addCam()}}},rec:record,live:liveDlg,proj:toProjector,win:pictureWin,cam:addCam,phone:addPhone,screen:()=>addScreen(),file:addFile,mic:addMic,newscene:()=>editScene(),band:()=>{bandOff=!bandOff;drawWordBar()},name:()=>{if(!S().name)return toast('Type a name first.');nameOn=!nameOn;drawName()},hear:()=>{hear=!hear;mon.gain.value=hear?1:0;if(hear)toast('Use headphones, or the speakers will squeal.');drawMix()}};
function click(e){const b=e.target.closest('button');if(!b||A.view()!=='studio')return;const d=b.dataset;
  if(d.st)return DO[d.st]?.();if(d.scene)return cut(d.scene);if(d.edit)return editScene(d.edit);if(d.fit){const s=S().src.find(x=>x.id===d.fit);s.fit=!s.fit;save();return drawSrc()}
  if(d.retry){const s=S().src.find(x=>x.id===d.retry);return s.kind==='screen'?addScreen(s):startSrc(s,true)}
  if(d.drop){stopV(d.drop);dropChan(d.drop);S().src=S().src.filter(x=>x.id!==d.drop);S().mics=S().mics.filter(x=>x.id!==d.drop);for(const c of S().scenes){if(c.a===d.drop)c.a='first';if(c.b===d.drop)c.b='words'}save();return drawSrc()}
  if(d.mute){const m=conf(d.mute);m.mute=!m.mute;level(m.id);save();return drawMix()}if(d.mic)return startMic(conf(d.mic),true);if(d.mset)return micSet(d.mset);if(d.srec)return saveRec(d.srec);
  if(d.drec){const g=dlg('<h2>Delete this recording?</h2><p class="dim">It cannot be brought back. Save the file first if you need it.</p><div class="row"><button data-x class="grow">Keep it</button><button class="redb grow" id="rdel">Delete</button></div>');g.querySelector('#rdel').onclick=()=>{g.close();dropRec(d.drec)}}}
addEventListener('keydown',e=>{if(A?.view()!=='studio'||!on||e.ctrlKey||e.metaKey||e.altKey||$('dialog[open]')||/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)&&document.activeElement.type!=='checkbox')return;if(/^[1-9]$/.test(e.key)){const s=S().scenes[e.key-1];if(s){cut(s.id);e.preventDefault()}}else if(e.key==='ArrowRight'||e.key==='PageDown'){A.move(1);e.preventDefault()}else if(e.key==='ArrowLeft'||e.key==='PageUp'){A.move(-1);e.preventDefault()}});
addEventListener('beforeunload',e=>{if(rec||net.state!=='off'){e.preventDefault();e.returnValue=''}});
navigator.mediaDevices?.addEventListener?.('devicechange',()=>{if(!on)return;clearTimeout(DO.t);DO.t=setTimeout(()=>{for(const s of S().src)if(s.kind==='cam'&&!V[s.id]?.ok)startSrc(s);for(const m of S().mics)if(m.kind==='mic'&&!C[m.id]?.ok)startMic(m)},1200)});
/* the projector or picture window borrows the picture from the laptop window */
function show(v){const hook=()=>{if(!v.isConnected&&hook.n++)return clearInterval(t);let s=null;try{const o=window.opener&&!window.opener.closed?window.opener:window;s=o.Studio?.stream?.()}catch{}if(s&&v.srcObject!==s){v.srcObject=s;v.play().catch(()=>{})}};hook.n=0;const t=setInterval(hook,700);hook()}
window.Studio={init(a){A=a;$('#main').addEventListener('click',click);chips()},draw,setWords,stream:()=>out,show,get out(){return outOn&&on},_:()=>({on,frames,net,rec,V,C,cur})};
}
