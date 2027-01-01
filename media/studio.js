// RUBIX CHURCH APP studio: scenes, sources, sound, recording and live streaming, all in the browser.
{
const {uid,files,hosted}=Rubix,{ico}=UI,esc=Rubix.esc,$=s=>document.querySelector(s);
const W=1280,H=720,FPS=30,LIME='#BFFF00';
let A=null,on=false,cv,cx,pv2,px2,trackV=null,writer=null,busy=0,t0=0,worker=null,frames=0,tick=0,fpsN=0;
let cur='',ed='',sel='',prog=null,shot=null,fadeAt=0,fadeMs=300,words=null,wordsAt=0,oldWords=null;
const V={},C={}; // V: picture sources running now, C: sound channels running now
const BIG={x:0,y:0,w:W,h:H},BAND={x:0,y:H-250,w:W,h:250},NAMEBOX={x:48,y:H-142,w:620,h:106},SIDE={x:0,y:0,w:716,h:H},SMALL={x:W-392,y:H-236,w:356,h:200};
const CH={words:'Verses and lyrics',band:'Verses along the bottom',name:"Speaker's name",logo:'Church name'};
const it=(id,b,o={})=>({id,...b,vis:true,lock:true,...o});
function S(){const d=A.D();let s=d.studio;if(!s)s=d.studio={src:[],mics:[],name:'',role:'',rate:3500};
  if(s.v!==2){const old=s.scenes||[];s.v=2;s.tr={k:s.fade===false?'cut':'fade',ms:300};s.mode=false;s.scenes=[
      {id:'k2',name:'Verses',items:[it('words',BIG)],slot:null},
      {id:'k1',name:'Camera',items:[it('name',NAMEBOX,{vis:false}),it('band',BAND)],slot:BIG},
      {id:'k3',name:'Camera and verses',items:[it('words',{x:722,y:0,w:558,h:H})],slot:SIDE},
      {id:'k4',name:'Verses, small camera',items:[it('words',{x:0,y:0,w:W,h:H-226})],slot:SMALL,top:true},
      {id:'k5',name:'Welcome',items:[it('logo',BIG)],slot:null}];
    const one=s.src.find(x=>x.kind!=='file');if(one)fillSlots(s,one.id);
    for(const o of old)if(!/^k[1-5]$/.test(o.id)){const q=x=>x==='first'?one?.id:x,I=[];if(o.lay==='pip'&&q(o.b))I.push(it(q(o.b),SMALL));if(o.lay==='side'&&q(o.b))I.push(it(q(o.b),{x:643,y:0,w:637,h:H}));if(o.band)I.unshift(it('band',BAND));if(q(o.a))I.push(it(q(o.a),o.lay==='side'?{x:0,y:0,w:637,h:H}:BIG));s.scenes.push({id:o.id,name:o.name,items:I,slot:null})}
    A.save()}
  return s}
function fillSlots(s,id){for(const c of s.scenes)if(c.slot){const i=it(id,c.slot,{lock:false});c.top?c.items.unshift(i):c.items.push(i);c.slot=null}}
const save=()=>A.save(),toast=t=>A.toast(t),byId=id=>S().scenes.find(x=>x.id===id);
const edit=()=>byId(ed)||S().scenes[0],src=id=>S().src.find(x=>x.id===id),label=id=>CH[id]||src(id)?.name||'Source',mode=()=>S().mode;
const live_=()=>mode()?prog||byId(cur):byId(cur); // what people see now
const copy=c=>({id:c.id,items:c.items.map(i=>({...i}))});

/* ---------- pictures ---------- */
function vid(stream,url){const v=document.createElement('video');v.muted=true;v.playsInline=true;v.autoplay=true;if(stream)v.srcObject=stream;else{v.src=url;v.preload='auto';return v}v.play().catch(()=>{});return v}
const why=e=>e?.name==='NotAllowedError'?'Chrome is not allowed to use it. Click the icon beside the web address, allow the camera and microphone, then try again.':e?.name==='NotReadableError'?'Another program is using it. Close Zoom, OBS or the Camera app, then try again.':e?.name==='NotFoundError'||e?.name==='OverconstrainedError'?'It is not plugged in.':'It did not start. Unplug it, plug it in again and try once more.';
async function openCam(s){
  const st=await navigator.mediaDevices.getUserMedia({video:{deviceId:s.dev?{exact:s.dev}:undefined,width:{ideal:1920},height:{ideal:1080},frameRate:{ideal:30}}});
  const k=st.getVideoTracks()[0];s.dev=k.getSettings().deviceId||s.dev;run(s.id,st);return k}
function run(id,st,el){stopV(id);const v=V[id]={st,el:el||vid(st),ok:true};const k=st?.getVideoTracks()[0];if(k)k.onended=()=>{if(V[id]===v){v.ok=false;later()}};return v}
function stopV(id){const v=V[id];if(!v)return;delete V[id];v.st?.getTracks().forEach(t=>{t.onended=null;t.stop()});v.el?.pause?.();if(v.el){v.el.srcObject=null}}
async function startSrc(s,loud){
  if(V[s.id]?.ok)return true;
  try{
    if(s.kind==='cam')await openCam(s);
    else if(s.kind==='file'){const m=A.D().media.find(x=>x.id===s.file),u=await files.url(s.file);if(!u)throw 0;if(m?.video){const el=vid(null,u);run(s.id,null,el);chanEl(s,el)}else{const i=new Image();i.src=u;await i.decode();run(s.id,null,i)}}
    else if(s.kind==='text'||s.kind==='color'){V[s.id]={ok:true};return true}
    else return false;
    s.err='';return true
  }catch(e){s.err=why(e);if(loud)toast(s.name+': '+s.err);return false}finally{later()}}
let lt=0;const later=()=>{clearTimeout(lt);lt=setTimeout(()=>{drawSrc();sync()},30)};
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
const keep=(k,f)=>{if(cache[k])return cache[k];if(Object.keys(cache).length>14)cache={};return cache[k]=f()};
function wordsFull(o,w,h){
  const k='w'+w+'x'+h+JSON.stringify(o)+(o?.kind==='count'?Math.ceil((o.to-Date.now())/1000):'');if(cache[k])return cache[k];if(Object.keys(cache).length>14)cache={};const e=cache[k]=canvas(w,h),c=e.getContext('2d'),p=w*.07;c.fillStyle='#000';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';
  if(o?.kind==='verse'){const n=o.cols.length>1&&w>h*1.3?2:1,cw=(w-p*(n+1))/n;o.cols.slice(0,n).forEach((v,i)=>{c.fillStyle='#fff';const f=fitText(c,v.text,cw,h*.68,w>h*1.3?66:52),x=p+cw/2+i*(cw+p),y=(h-f.h-46)/2;put(c,f,x,y);c.fillStyle='#ffffffc4';c.font='500 '+Math.max(20,w*.024|0)+'px Inter,sans-serif';c.fillText(o.label+' '+v.ver,x,y+f.h+36)})}
  else if(o?.kind==='song'){const f=fitText(c,o.text,w-p*2,h*.8,72);put(c,f,w/2,(h-f.h)/2)}
  else if(o?.kind==='ann'){const f=fitText(c,o.title,w-p*2,h*.42,86,800,1.1,'Archivo'),y=h*.5-f.h/2-(o.body?h*.09:0);put(c,f,w/2,y);if(o.body){const g=fitText(c,o.body,w-p*2,h*.32,42,500);put(c,g,w/2,y+f.h+24)}}
  else if(o?.kind==='count'){c.font=`500 ${w*.034|0}px Inter,sans-serif`;c.fillText(o.label,w/2,h*.3);const s=Math.max(0,Math.ceil((o.to-Date.now())/1000));c.font=`800 ${w*.15|0}px Archivo,sans-serif`;c.fillText((s/60|0)+':'+String(s%60).padStart(2,'0'),w/2,h*.52)}
  else if(o?.kind==='qr'){const z=h*.52,n=o.n+8;const f=fitText(c,o.title||"Take today's word home",w-p*2,h*.16,50,800,1.1,'Archivo');put(c,f,w/2,h*.06);c.fillStyle='#fff';c.fillRect((w-z)/2,h*.26,z,z);c.save();c.translate((w-z)/2,h*.26);c.scale(z/n,z/n);c.fillStyle='#000';c.fill(new Path2D(o.path));c.restore();c.fillStyle='#ffffffc4';const g=fitText(c,o.label,w-p*2,h*.12,28,500);put(c,g,w/2,h*.83)}
  else if(o?.kind==='logo'){const f=fitText(c,o.church,w-p*2,h*.5,82,800,1.08,'Archivo');put(c,f,w/2,(h-f.h)/2+14);c.fillStyle=LIME;c.fillRect(w/2-w*.055,(h-f.h)/2-w*.03,w*.11,Math.max(6,w*.01))}
  return e}
function bandOf(o,w,h){const t=textOf(o);if(!t)return null;return keep('b'+w+'x'+h+JSON.stringify(t),()=>{const e=canvas(w,h),c=e.getContext('2d'),k=Math.min(1,w/W);c.textBaseline='middle';c.textAlign='center';
  const foot=t[1]?40*k:0,f=fitText(c,t[0],w-150*k,Math.max(20,h-44-foot),Math.max(18,40*k)),hh=Math.min(h,f.h+foot+44);c.fillStyle='rgba(0,0,0,.82)';c.fillRect(0,h-hh,w,hh);c.fillStyle='#fff';put(c,f,w/2,h-hh+22);
  if(t[1]){c.fillStyle=LIME;c.font=`600 ${24*k|0}px Inter,sans-serif`;c.fillText(t[1],w/2,h-34*k)}e.top=h-hh;return e})}
function setWords(o){const k=JSON.stringify(o);if(k===setWords.k)return;setWords.k=k;oldWords=words;words=o;wordsAt=performance.now();
  if(o?.kind==='media'&&media.id!==o.id){media.el?.pause?.();dropChan('videos');media={id:o.id};files.url(o.id).then(u=>{if(!u||media.id!==o.id)return;if(o.video){media.el=vid(null,u);media.el.loop=false;media.el.play().catch(()=>{});if(on)chanEl({id:'videos',name:'Videos'},media.el)}else{media.el=new Image();media.el.src=u}}).catch(()=>{})}
  else if(o?.kind!=='media'&&media.id){media.el?.pause?.();media={};dropChan('videos')}
}

/* ---------- the finished picture ---------- */
function drawItem(c,i,sc){
  const w=Math.max(8,Math.round(i.w)),h=Math.max(8,Math.round(i.h)),{x,y}=i;
  if(i.id==='words'){if(words?.kind==='media'&&media.el){c.fillStyle='#000';c.fillRect(x,y,w,h);cover(c,media.el,x,y,w,h,true)}else c.drawImage(wordsFull(words?.kind==='black'?null:words,w,h),x,y,w,h);return}
  if(i.id==='band'){const t=Math.min(1,(performance.now()-wordsAt)/300),n=bandOf(words,w,h),o=t<1?bandOf(oldWords,w,h):null;if(o){c.globalAlpha=1-t;c.drawImage(o,x,y)}if(n){c.globalAlpha=t;c.drawImage(n,x,y)}c.globalAlpha=1;return}
  if(i.id==='logo'){c.drawImage(wordsFull({kind:'logo',church:A.set().church},w,h),x,y,w,h);return}
  if(i.id==='name'){const n=S().name,r=S().role;if(!n)return;let yy=y;const b=sc.items.find(q=>q.id==='band'&&q.vis),e=b&&bandOf(words,Math.round(b.w),Math.round(b.h));if(e&&b.y+e.top<y+h&&b.y+b.h>y&&x<b.x+b.w&&x+w>b.x)yy=b.y+e.top-h-24;
    const k=h/106;c.save();c.beginPath();c.rect(x,yy,w,h);c.clip();c.textAlign='left';c.textBaseline='middle';c.font=`700 ${38*k}px Archivo,sans-serif`;const w1=c.measureText(n).width;c.font=`500 ${24*k}px Inter,sans-serif`;const ww=Math.min(w,Math.max(w1,r?c.measureText(r).width:0)+58*k);c.fillStyle='rgba(0,0,0,.86)';c.fillRect(x,yy,ww,h);c.fillStyle=LIME;c.fillRect(x,yy,8*k,h);c.fillStyle='#fff';c.font=`700 ${38*k}px Archivo,sans-serif`;c.fillText(n,x+30*k,yy+h*(r?.36:.5),ww-44*k);if(r){c.fillStyle='#ffffffd0';c.font=`500 ${24*k}px Inter,sans-serif`;c.fillText(r,x+30*k,yy+h*.74,ww-44*k)}c.restore();return}
  const s=src(i.id);if(!s)return;
  if(s.kind==='color'){c.fillStyle=s.color||'#000';c.fillRect(x,y,w,h);return}
  if(s.kind==='text'){if(s.text)c.drawImage(keep('t'+w+'x'+h+s.text+s.color+s.back,()=>{const e=canvas(w,h),q=e.getContext('2d');if(s.back){q.fillStyle='rgba(0,0,0,.82)';q.fillRect(0,0,w,h)}q.textAlign='center';q.textBaseline='middle';q.fillStyle=s.color||'#fff';const f=fitText(q,s.text,w-24,h-12,160,700,1.15,'Archivo');put(q,f,w/2,(h-f.h)/2);return e}),x,y);return}
  const v=V[i.id];if(v?.el)cover(c,v.el,x,y,w,h,s.fit)}
function compose(c,sc){c.fillStyle='#000';c.fillRect(0,0,W,H);if(sc)for(let n=sc.items.length-1;n>=0;n--)if(sc.items[n].vis)drawItem(c,sc.items[n],sc)}
const sending=()=>!!rec||net.state!=='off'||outOn||winOn(),seen=()=>A.view()==='live'&&!document.hidden;
function frame(){
  if(!on||!(seen()||sending()))return;tick++;if(!sending()&&tick%2)return;compose(cx,live_());
  if(shot){const p=(performance.now()-fadeAt)/fadeMs;if(p<1){cx.globalAlpha=1-p;cx.drawImage(shot,0,0);cx.globalAlpha=1}else shot=null}
  frames++;if(mode()&&seen()&&tick%3===0)compose(px2,edit());
  if(!sending())return;
  if(writer&&busy<2){busy++;const f=new VideoFrame(cv,{timestamp:Math.round((performance.now()-t0)*1000)});writer.write(f).catch(()=>f.close()).finally(()=>busy--)}
  else if(trackV?.requestFrame)trackV.requestFrame()}
/* cut or fade to a scene */
function take(id,how,ms){const t=S().tr;how??=t.k;ms??=t.ms;if(!byId(id))return;if(on&&how==='fade'){shot=canvas(W,H);shot.getContext('2d').drawImage(cv,0,0);fadeAt=performance.now();fadeMs=Math.max(50,ms)}else shot=null;cur=id;prog=copy(byId(id));S().cur=id;save();drawScenes();drawCaps();sync();gc()}
function pick(id){if(ed!==id){ed=id;sel=''}if(mode()){drawScenes();drawSrc();drawCaps();overlay()}else{if(cur!==id)take(id);drawSrc();overlay()}}
/* sound and playback of videos follow what people see */
function sync(){if(!on)return;const a=new Set((live_()?.items||[]).filter(i=>i.vis).map(i=>i.id));for(const s of S().src){const v=V[s.id];if(!v)continue;const was=v.air;v.air=a.has(s.id);
    if(s.kind==='file'&&v.el?.tagName==='VIDEO'){v.el.loop=!!s.loop;if(v.air&&!was){try{v.el.currentTime=0}catch{}v.el.play().catch(()=>{})}else if(!v.air&&was!==false)v.el.pause()}if(C[s.id])level(s.id)}drawMix()}
/* a source that is in no scene any more is switched off */
function gc(){const u=new Set([...S().scenes.flatMap(c=>c.items),...(prog?.items||[])].map(i=>i.id)),d=S().src.filter(s=>!u.has(s.id));for(const s of d){stopV(s.id);dropChan(s.id);S().mics=S().mics.filter(m=>m.id!==s.id)}if(d.length){S().src=S().src.filter(s=>u.has(s.id));save()}}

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
function level(id){const c=C[id],m=conf(id);if(!c||!m)return;c.g.gain.setTargetAtTime(m.mute||((m.kind==='video'||m.kind==='screen')&&id!=='videos'&&!V[id]?.air)?0:m.vol,ac.currentTime,.015);c.d.delayTime.value=(m.delay||0)/1000}
async function startMic(m,loud){try{const st=await navigator.mediaDevices.getUserMedia({audio:{deviceId:m.dev?{exact:m.dev}:undefined,echoCancellation:false,autoGainControl:false,noiseSuppression:!!m.clean,channelCount:{ideal:2}}});
  m.dev=st.getAudioTracks()[0].getSettings().deviceId||m.dev;m.err='';chan(m.id,ac.createMediaStreamSource(st),st,m.name,'mic');C[m.id].own=true;return true}catch(e){m.err=why(e);if(loud)toast(m.name+': '+m.err);drawMix();return false}}
function meters(){if(A.view()!=='live'||!$('#stMix'))return meters.on=false;for(const id in C){const e=document.querySelector(`[data-mt="${id}"]`),c=C[id];if(!e)continue;c.an.getFloatTimeDomainData(c.buf);let p=0;for(const x of c.buf){const y=Math.abs(x);if(y>p)p=y}c.pk=Math.max(p,c.pk*.9);const db=20*Math.log10(c.pk||1e-5);e.style.clipPath=`inset(0 ${100-Math.max(0,Math.min(100,(db+60)/.6))}% 0 0)`}
  requestAnimationFrame(meters)}

/* ---------- on and off ---------- */
function start(){
  if(on)return true;
  sound();if(!cv){pv2=canvas(W,H);pv2.id='prev2';px2=pv2.getContext('2d');cv=canvas(W,H);cv.id='prog';cv.setAttribute('role','img');cv.setAttribute('aria-label','The finished picture');cx=cv.getContext('2d')}
  document.fonts?.load('600 30px Inter');document.fonts?.load('800 30px Archivo');document.fonts?.load('700 30px Archivo');
  t0=performance.now();
  if(window.MediaStreamTrackGenerator&&window.VideoFrame){trackV=new MediaStreamTrackGenerator({kind:'video'});writer=trackV.writable.getWriter()}else{trackV=cv.captureStream(0).getVideoTracks()[0];if(!trackV.requestFrame)trackV=cv.captureStream(FPS).getVideoTracks()[0]}
  out=new MediaStream([trackV,...dest.stream.getAudioTracks()]);on=true;
  try{worker=new Worker(URL.createObjectURL(new Blob([`let n=performance.now();setInterval(()=>{const t=performance.now();if(t>=n){n+=${1000/FPS};if(n<t)n=t+${1000/FPS};postMessage(0)}},4)`])));worker.onmessage=frame;worker.onerror=()=>{worker?.terminate();slow()}}catch{slow()}
  if(media.el?.tagName==='VIDEO')chanEl({id:'videos',name:'Videos'},media.el);
  const S_=S();if(!byId(S_.cur))S_.cur=S_.scenes[0].id;cur=S_.cur;ed||=cur;prog=copy(byId(cur));
  for(const s of S_.src)if(['file','text','color'].includes(s.kind))startSrc(s);
  const ok=async n=>{try{return(await navigator.permissions.query({name:n})).state==='granted'}catch{return false}};
  ok('camera').then(y=>y&&S_.src.filter(s=>s.kind==='cam').forEach(s=>startSrc(s)));ok('microphone').then(y=>y&&S_.mics.filter(m=>m.kind==='mic').forEach(m=>startMic(m)));
  if(S_.camKey&&S_.src.some(s=>s.kind==='phone'))hostCams().catch(()=>{});
  const wake=()=>{ac.resume();if(media.el?.tagName==='VIDEO')media.el.play().catch(()=>{});for(const s of S().src){const v=V[s.id];if(v?.air&&v.el?.tagName==='VIDEO'&&v.el.paused&&!v.el.ended)v.el.play().catch(()=>{})}};addEventListener('pointerdown',wake,{once:true});addEventListener('keydown',wake,{once:true});
  sync();return true}
let out=null;const slow=()=>{const t=setInterval(frame,1000/FPS);worker={terminate:()=>clearInterval(t)}};
/* ---------- phones as cameras ---------- */
let camPeer=null;
async function hostCams(){
  if(camPeer&&!camPeer.destroyed)return;if(!window.Peer)await Rubix.load('peerjs.js');
  if(!S().camKey){S().camKey='rubix-cam-'+[...crypto.getRandomValues(new Uint8Array(14))].map(b=>(b%36).toString(36)).join('');save()}
  const p=camPeer=new Peer(S().camKey,window.RUBIX_PEER||{});
  p.on('disconnected',()=>setTimeout(()=>p===camPeer&&!p.destroyed&&p.reconnect(),3000));
  p.on('error',e=>{if(e.type==='unavailable-id'||p.destroyed){if(p!==camPeer)return;p.destroy();camPeer=null;setTimeout(()=>on&&!camPeer&&hostCams(),4000)}});
  p.on('call',c=>{const m=c.metadata||{},id='ph-'+String(m.id||c.peer).replace(/[^a-z0-9]/gi,'').slice(0,20);c.answer();
    c.on('stream',st=>{if(V[id]?.st===st)return;let s=S().src.find(x=>x.id===id);if(!s){if(S().src.filter(x=>x.kind==='phone').length>=6)return c.close();s={id,kind:'phone',name:String(m.name||'Phone camera').slice(0,30)};S().src.push(s);place(s.id);save()}
      stopV(id);dropChan(id);const v=run(id,st);v.call=c;s.err='';if(st.getAudioTracks().length)chan(id,ac.createMediaStreamSource(st),st,s.name,'phone');toast(s.name+' is connected.');later();$('#camDlg')?.close()});
    const gone=()=>{if(V[id]?.call===c){V[id].ok=false;stopV(id);dropChan(id);later()}};c.on('close',gone);c.on('error',gone);
    const t=setInterval(()=>{const x=c.peerConnection?.iceConnectionState;if(!c.peerConnection||['failed','closed'].includes(x)){clearInterval(t);gone()}},2000)})}

/* ---------- recording: every few seconds are saved to this computer, so a crash loses almost nothing ---------- */
let rec=null;
const db=()=>db.p??=new Promise((y,n)=>{const r=indexedDB.open('rubix-recordings',1);r.onupgradeneeded=()=>{r.result.createObjectStore('list',{keyPath:'id'});r.result.createObjectStore('part',{keyPath:['id','n']})};r.onsuccess=()=>y(r.result);r.onerror=()=>n(r.error)});
const tx=async(s,m,f)=>{const d=await db();return new Promise((y,n)=>{const t=d.transaction(s,m),r=f(t.objectStore(s));t.oncomplete=()=>y(r?.result);t.onerror=t.onabort=()=>n(t.error)})};
const kind=()=>['video/mp4;codecs=avc1.4D401F,mp4a.40.2','video/mp4;codecs=avc1.42E01F,opus','video/mp4;codecs=avc1.4D401F,opus','video/webm;codecs=h264,opus','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(x=>MediaRecorder.isTypeSupported(x));
async function record(){
  if(rec)return stopRec();start();ac.resume();
  const e=await navigator.storage?.estimate?.().catch(()=>null);if(e&&e.quota-e.usage<6e8){toast('This computer is almost full. Free some space before recording.');return}
  navigator.storage?.persist?.();const mime=kind(),id=uid(),d=new Date(),info={id,at:+d,mime,secs:0,size:0,done:false,name:[A.D().plan.topic||'Service',Rubix.today()].join(' ').replace(/[^\p{L}\p{N} ._-]/gu,'')};
  const r=new MediaRecorder(out,{mimeType:mime,videoBitsPerSecond:4e6,audioBitsPerSecond:16e4});let n=0,q=tx('list','readwrite',s=>s.put(info));const R=rec={r,at:Date.now(),info,free:e?(e.quota-e.usage)/5.2e5:0};
  r.ondataavailable=ev=>{if(!ev.data.size)return;const k=n++,b=ev.data;q=q.then(()=>tx('part','readwrite',s=>s.put({id,n:k,b}))).then(()=>{info.size+=b.size;info.secs=(Date.now()-R.at)/1000;return tx('list','readwrite',s=>s.put(info))}).catch(()=>{if(rec===R){toast('Recording stopped because this computer is full. What was recorded is safe.');stopRec()}})};
  r.onstop=()=>{q=q.then(()=>{info.done=true;return tx('list','readwrite',s=>s.put(info))}).catch(()=>{}).then(()=>{drawRecs();if(info.size){toast('Recording finished.');recsDlg()}})};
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
async function goLive(){start();ac.resume();net.try=0;net.at=0;await dial()}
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
setInterval(async()=>{if(pc&&net.state==='live'){const vs=pc.getSenders().find(x=>x.track?.kind==='video');try{const q=vs.getParameters();vs.setParameters(q,{encodingOptions:q.encodings.map(()=>({keyFrame:true}))}).catch(()=>{})}catch{}let b=0,f=0;const st=await pc.getStats().catch(()=>null);st?.forEach(x=>{if(x.type==='outbound-rtp'){b+=x.bytesSent;if(x.kind==='video')f=x.framesPerSecond||0,net.w=x.frameWidth,net.keys=x.keyFramesEncoded,net.why=x.qualityLimitationReason}});if(poll)net.kb=Math.max(0,(b-poll)*8/2000);poll=b;net.fps=f}else poll=0;chips();drawStat()},2000);

/* ---------- windows ---------- */
let outOn=false,win=null,hear=false;const winOn=()=>!!win&&!win.closed;
function toProjector(){start();outOn=!outOn;A.send();drawBar();toast(outOn?'The projector now shows Program.':'The projector is back to slides only.');if(outOn&&!A.onAir())A.openOut()}
function pictureWin(){start();win=hosted?null:window.open(location.pathname+'#program','rubix-program','width=1280,height=720');toast(win?'Share this window in Zoom, Meet or another live studio. Click it once to turn its sound on.':'A second window needs the version on your own site.')}

/* ---------- the main screen, laid out the way OBS users know ---------- */
const mm=(s,full)=>{s=Math.max(0,Math.floor(s));const h=s/3600|0,m=String((s%3600)/60|0).padStart(2,'0'),x=String(s%60).padStart(2,'0');return full?String(h).padStart(2,'0')+':'+m+':'+x:(h?h+':'+m:+m)+':'+x},mb=b=>b>1e9?(b/1e9).toFixed(1)+' GB':Math.round(b/1e6)+' MB';
const B=(a,i,l,x='')=>`<button class="tb" data-st="${a}" aria-label="${l}" title="${l}" ${x}>${ico(i,20)}</button>`;
const dock=(id,t,body,bar)=>`<section class="dk" id="${id}"><h2>${t}</h2><div class="dkb">${body||''}</div>${bar?`<div class="dkt">${bar}</div>`:''}</section>`;
function mount(){start();
  $('#stView').innerHTML=`<figure class="cvw" id="pvW"><figcaption>Preview<span id="capP"></span></figcaption><div class="cvb"></div></figure><div id="trans"><button data-st="take">Transition</button><button data-st="qcut" class="q">Cut</button><button data-st="qfade" class="q">Fade</button></div><figure class="cvw" id="pgW"><figcaption>Program<span id="capG"></span></figcaption><div class="cvb"></div></figure>`;
  $('#pvW .cvb').append(pv2);$('#pgW .cvb').append(cv);
  $('#docks').innerHTML=dock('stScenes','Scenes','',B('newscene','add','Add a scene')+B('delscene','delete','Remove this scene')+B('scup','arrow_upward','Move scene up')+B('scdn','arrow_downward','Move scene down'))+dock('stSrc','Sources','',B('add','add','Add a source')+B('del','delete','Remove this source')+B('prop','settings','Open source properties')+B('up','arrow_upward','Move source up')+B('down','arrow_downward','Move source down'))+dock('stMix','Audio Mixer','',B('mic','add','Add a microphone')+B('hear','headphones','Hear the sound in your headphones'))+dock('stTr','Scene Transitions',`<label>Transition<select id="trK"><option value="fade">Fade</option><option value="cut">Cut</option></select></label><label id="trD">Duration, ms<input id="trM" type="number" min="50" max="3000" step="50"></label>`)+dock('stBar','Controls','');
  $('#trK').value=S().tr.k;$('#trM').value=S().tr.ms;const ch=()=>{S().tr={k:$('#trK').value,ms:Math.max(50,Math.min(3000,+$('#trM').value||300))};$('#trD').hidden=S().tr.k==='cut';save()};$('#trK').onchange=$('#trM').onchange=ch;$('#trD').hidden=S().tr.k==='cut';
  layout();drawScenes();drawSrc();drawMix();drawBar();drawStat();if(!meters.on){meters.on=true;requestAnimationFrame(meters)}}
function draw(){drawBar();drawStat()}
function layout(){const v=$('#stView');if(!v)return;v.classList.toggle('studio',mode());$('#pvW').hidden=$('#trans').hidden=!mode();$('#pgW').classList.toggle('air',mode());drawCaps();overlay()}
function drawCaps(){if(!$('#capP'))return;$('#capP').textContent=edit().name;$('#capG').textContent=byId(cur)?.name||''}
function setMode(y){S().mode=y;if(y){prog=copy(byId(cur));ed=cur}else if(ed!==cur)take(ed);S().mode=y;save();layout();drawScenes();drawSrc();drawBar()}
function drawScenes(){const e=$('#stScenes .dkb');if(!e)return;e.innerHTML=S().scenes.map(s=>`<button class="li ${s.id===ed?'on':''}" data-scene="${s.id}" aria-pressed="${s.id===ed}"><span class="nm">${esc(s.name)}</span>${mode()&&s.id===cur?'<i class="dotl" title="In Program"></i>':''}</button>`).join('')}
const ST={cam:'videocam',phone:'smartphone',screen:'screen_share',file:'image',text:'title',color:'palette',words:'menu_book',band:'subtitles',name:'badge',logo:'church'};
function drawSrc(){const e=$('#stSrc .dkb');if(!e)return;const c=edit();e.innerHTML=c.items.map(i=>{const s=src(i.id),n=label(i.id),bad=s&&!V[i.id]?.ok;return`<div class="li ${i.id===sel?'on':''}" data-row="${i.id}"><button class="nmb" data-sel="${i.id}" aria-pressed="${i.id===sel}">${ico(s?.kind==='file'&&V[i.id]?.el?.tagName==='VIDEO'?'videocam':ST[s?.kind||i.id],18)}<span class="nm ${i.vis?'':'dim'}">${esc(n)}</span></button>${bad?s.kind==='phone'?'<small class="over">Not connected</small>':`<button class="fix" data-retry="${i.id}" title="${esc(s.err||'Off')}">Turn on</button>`:''}<button class="tb" data-vis="${i.id}" aria-pressed="${i.vis}" aria-label="${i.vis?'Hide':'Show'} ${esc(n)}">${ico(i.vis?'visibility':'visibility_off',18)}</button><button class="tb" data-lock="${i.id}" aria-pressed="${i.lock}" aria-label="${i.lock?'Unlock':'Lock'} ${esc(n)}">${ico(i.lock?'lock':'lock_open',18)}</button></div>`}).join('')||'<p class="none">This scene has no sources. Press + to add a camera, verses, or a picture.</p>';overlay()}
const dB=v=>v<=.001?'-inf':(20*Math.log10(v)).toFixed(1);
function drawMix(){const e=$('#stMix .dkb');if(!e)return;if(e.contains(document.activeElement)&&document.activeElement.type==='range'&&drawMix.hold)return;const L=S().mics.filter(m=>C[m.id]||m.kind==='mic');
  e.innerHTML=L.map(m=>{const ok=C[m.id]?.ok,off=ok&&(m.kind==='video'||m.kind==='screen')&&m.id!=='videos'&&!V[m.id]?.air;return`<div class="mx"><div class="mh"><span class="nm">${esc(m.name)}</span>${ok?off?'<small class="dim">Not in Program</small>':`<small class="db" id="db-${m.id}">${dB(m.vol)} dB</small>`:`<button class="fix" data-mic="${m.id}" title="${esc(m.err||'')}">Turn on</button>`}</div><div class="mt"><i data-mt="${m.id}"></i></div><div class="mf"><input type="range" min="0" max="1.26" step=".01" value="${Math.cbrt(m.vol)}" data-vol="${m.id}" aria-label="Volume of ${esc(m.name)}"><button class="tb ${m.mute?'over':''}" data-mute="${m.id}" aria-pressed="${m.mute}" aria-label="${m.mute?'Unmute':'Mute'} ${esc(m.name)}">${ico(m.mute?'volume_off':'volume_up',20)}</button><button class="tb" data-mset="${m.id}" aria-label="Settings for ${esc(m.name)}">${ico('settings',18)}</button></div></div>`}).join('')||'<p class="none">No microphone yet, so viewers hear nothing. Press + to add one.</p>';
  const h=$('[data-st=hear]');if(h){h.setAttribute('aria-pressed',hear);h.classList.toggle('on',hear)}
  e.querySelectorAll('[data-vol]').forEach(r=>{r.oninput=()=>{drawMix.hold=true;const m=conf(r.dataset.vol);m.vol=+r.value<.03?0:(+r.value)**3;level(m.id);const t=document.getElementById('db-'+m.id);if(t)t.textContent=dB(m.vol)+' dB'};r.onchange=()=>{drawMix.hold=false;save()};r.ondblclick=()=>{r.value=1;r.oninput();r.onchange()}})}
function drawBar(){const e=$('#stBar .dkb');if(!e)return;const n=net.state;e.innerHTML=`<button data-st="live" class="${n==='off'?'':'redb'}">${n==='off'?'Start Streaming':n==='live'?'Stop Streaming':'Connecting…'}</button><button data-st="rec" class="${rec?'redb':''}">${rec?'Stop Recording':'Start Recording'}</button><button data-st="proj" class="${outOn?'on':''}" aria-pressed="${outOn}">${outOn?'Program is on projector':'Program to projector'}</button><button data-st="win">Picture Window</button><button data-st="mode" class="${mode()?'on':''}" aria-pressed="${mode()}">Studio Mode</button><button data-st="recs">Recordings</button>`;drawStat()}
function drawStat(){const e=$('#stStat');if(!e)return;const n=net.state,now=performance.now(),f=(frames-fpsN)/Math.max(.001,(now-(drawStat.t||0))/1000);if(now-(drawStat.t||0)>1900){drawStat.f=Math.min(30,f);fpsN=frames;drawStat.t=now}
  e.innerHTML=`<span class="msg ${n==='off'&&net.msg?'over':''}" role="status">${esc(net.msg||'')}</span>${n==='live'?`<span>${Math.round(net.kb)} kb/s${net.why==='bandwidth'?', internet is slow':''}</span>`:''}${rec&&rec.free?`<span>Disk space: ${rec.free>7200?Math.floor(rec.free/3600)+' h':Math.floor(rec.free/60)+' min'} left</span>`:''}<span class="${n==='live'?'lv':''}">LIVE: ${mm(net.at?(Date.now()-net.at)/1000:0,1)}</span><span class="${rec?'lv':''}">REC: ${mm(rec?(Date.now()-rec.at)/1000:0,1)}</span><span>${(sending()?drawStat.f||30:30).toFixed(2)} fps</span>`}
setInterval(()=>{if(A){chips();if(A.view()==='live')drawStat()}},1000);
function chips(){const e=$('#stChip');if(!e)return;const L=[];if(A.view()!=='live'){if(net.state!=='off')L.push(`<span class="badge ${net.state==='live'?'live':'wait'}">${net.state==='live'?'Streaming '+mm((Date.now()-net.at)/1000):'Connecting'}</span>`);if(rec)L.push(`<span class="badge live">Rec ${mm((Date.now()-rec.at)/1000)}</span>`)}const h=L.join('');if(e._h!==h){e._h=h;e.innerHTML=h}e.hidden=!h}

/* ---------- moving and resizing on the picture ---------- */
const HS=[['nw',0,0],['n',.5,0],['ne',1,0],['e',1,.5],['se',1,1],['s',.5,1],['sw',0,1],['w',0,.5]];
function overlay(){const box=$(mode()?'#pvW .cvb':'#pgW .cvb');if(!box)return;let o=$('#ov');if(!o||o.parentNode!==box){o?.remove();o=document.createElementNS('http://www.w3.org/2000/svg','svg');o.id='ov';o.setAttribute('viewBox',`0 0 ${W} ${H}`);o.setAttribute('aria-hidden','true');box.append(o);o.onpointerdown=grab;o.ondblclick=()=>sel&&props(sel)}
  const i=edit().items.find(q=>q.id===sel);o.innerHTML=i&&i.vis?`<rect class="bx ${i.lock?'lk':''}" x="${i.x}" y="${i.y}" width="${i.w}" height="${i.h}"/>${i.lock?'':HS.map(([n,a,b])=>`<rect class="hd" data-h="${n}" x="${i.x+i.w*a-11}" y="${i.y+i.h*b-11}" width="22" height="22" style="cursor:${n}-resize"/>`).join('')}`:''}
function grab(e){if(e.button)return;const o=e.currentTarget,r=o.getBoundingClientRect(),k=W/r.width,X=(e.clientX-r.left)*k,Y=(e.clientY-r.top)*k,c=edit();let h=e.target.dataset?.h,i=h&&c.items.find(q=>q.id===sel);
  if(!i){i=c.items.find(q=>q.vis&&!q.lock&&X>=q.x&&X<=q.x+q.w&&Y>=q.y&&Y<=q.y+q.h);if((i?.id||'')!==sel){sel=i?.id||'';drawSrc()}if(!i)return}
  o.setPointerCapture(e.pointerId);const a={...i},N=12,near=(v,T)=>{for(const t of T)if(Math.abs(v-t)<N)return t;return v};
  o.onpointermove=m=>{let dx=(m.clientX-e.clientX)*k,dy=(m.clientY-e.clientY)*k;const snap=!m.ctrlKey;
    if(!h){let x=a.x+dx,y=a.y+dy;if(snap){x=near(x,[0,W-a.w,(W-a.w)/2]);y=near(y,[0,H-a.h,(H-a.h)/2])}i.x=Math.max(40-a.w,Math.min(W-40,x));i.y=Math.max(40-a.h,Math.min(H-40,y))}
    else{let l=a.x,t=a.y,R=a.x+a.w,b=a.y+a.h;if(h.includes('w'))l+=dx;if(h.includes('e'))R+=dx;if(h.includes('n'))t+=dy;if(h.includes('s'))b+=dy;if(snap){l=near(l,[0]);t=near(t,[0]);R=near(R,[W]);b=near(b,[H])}
      let w=Math.max(40,R-l),g=Math.max(30,b-t);if(h.length===2&&!m.shiftKey){const q=a.w/a.h;if(w/g>q)w=g*q;else g=w/q}i.x=h.includes('w')?a.x+a.w-w:a.x;i.y=h.includes('n')?a.y+a.h-g:a.y;i.w=w;i.h=g}
    overlay()};
  o.onpointerup=o.onpointercancel=()=>{o.onpointermove=o.onpointerup=o.onpointercancel=null;for(const q of['x','y','w','h'])i[q]=Math.round(i[q]);if(!mode())prog=copy(edit());save();overlay()}}
function changed(){if(!mode())prog=copy(byId(cur)||edit());save();drawSrc();sync();gc()}
function place(id,b){const c=edit(),s=src(id);if(c.items.some(i=>i.id===id))return;const pic=s&&['cam','phone','screen'].includes(s.kind),slot=pic&&S().scenes.some(x=>x.slot)&&!S().scenes.some(x=>x.items.some(i=>src(i.id)&&i.id!==id&&['cam','phone','screen'].includes(src(i.id).kind)));
  if(slot)fillSlots(S(),id);if(!c.items.some(i=>i.id===id)){const has=c.items.some(i=>src(i.id)&&i.w>=W*.9&&i.h>=H*.9);b||={words:BIG,logo:BIG,band:BAND,name:NAMEBOX}[id]||(s?.kind==='text'?{x:240,y:60,w:800,h:120}:has&&s?.kind!=='color'?SMALL:BIG);const n=it(id,b,{lock:false}),full=b===BIG;full?c.items.push(n):c.items.unshift(n)}
  sel=id;changed()}
function order(n){const L=edit().items,k=L.findIndex(i=>i.id===sel),t=k+n;if(k<0||t<0||t>=L.length)return;L.splice(t,0,L.splice(k,1)[0]);changed()}
function xform(k){const i=edit().items.find(q=>q.id===sel);if(!i)return;if(k==='fit')Object.assign(i,BIG);else if(k==='mid'){i.x=(W-i.w)/2;i.y=(H-i.h)/2}else if(k==='top'||k==='bot'){const L=edit().items;L.splice(L.indexOf(i),1);k==='top'?L.unshift(i):L.push(i)}changed()}

/* ---------- right-click menus ---------- */
function menu(x,y,L){$('#ctx')?.remove();const m=document.createElement('div');m.id='ctx';m.setAttribute('role','menu');m.innerHTML=L.map((l,n)=>l?`<button role="menuitem" data-n="${n}">${l[0]}</button>`:'<hr>').join('');document.body.append(m);m.style.left=Math.min(x,innerWidth-m.offsetWidth-8)+'px';m.style.top=Math.min(y,innerHeight-m.offsetHeight-8)+'px';m.querySelector('button').focus();
  const end=e=>{if(e?.type==='pointerdown'&&m.contains(e.target))return;m.remove();removeEventListener('pointerdown',end,true);removeEventListener('blur',end)};addEventListener('pointerdown',end,true);addEventListener('blur',end);
  m.onclick=e=>{const b=e.target.closest('[data-n]');if(b){end();L[b.dataset.n][1]()}};m.onkeydown=e=>{const q=[...m.querySelectorAll('button')],k=q.indexOf(document.activeElement);if(e.key==='Escape')end();else if(e.key==='ArrowDown')q[(k+1)%q.length].focus();else if(e.key==='ArrowUp')q[(k-1+q.length)%q.length].focus();else return;e.preventDefault();e.stopPropagation()}}
function ctx(e){if(A.view()!=='live')return;const sc=e.target.closest('[data-scene]'),rw=e.target.closest('[data-row]'),cvb=e.target.closest('.cvw');if(!sc&&!rw&&!cvb&&!e.target.closest('#stScenes,#stSrc'))return;e.preventDefault();
  if(sc){pick(sc.dataset.scene);return menu(e.clientX,e.clientY,[['Rename',rename],['Duplicate',dupe],null,['Move Up',DO.scup],['Move Down',DO.scdn],null,['Remove',DO.delscene]])}
  if(e.target.closest('#stScenes'))return menu(e.clientX,e.clientY,[['Add Scene',DO.newscene]]);
  if(rw){sel=rw.dataset.row;drawSrc()}
  if(!rw&&!cvb||!sel||(cvb&&!edit().items.some(i=>i.id===sel)))return menu(e.clientX,e.clientY,[['Add Source',DO.add],null,[outOn?'Stop Program on Projector':'Program to Projector',toProjector],[mode()?'Leave Studio Mode':'Studio Mode',()=>setMode(!mode())]]);
  const i=edit().items.find(q=>q.id===sel),s=src(sel);menu(e.clientX,e.clientY,[['Properties',()=>props(sel)],[i.vis?'Hide':'Show',()=>{i.vis=!i.vis;changed()}],[i.lock?'Unlock':'Lock',()=>{i.lock=!i.lock;changed()}],null,['Fit to Screen',()=>xform('fit')],['Center to Screen',()=>xform('mid')],['Move to Top',()=>xform('top')],['Move to Bottom',()=>xform('bot')],null,['Remove',DO.del]])}

/* ---------- small windows for choices ---------- */
function dlg(html,id='stDlg'){$('#'+id)?.remove();const d=document.createElement('dialog');d.id=id;d.className='sdlg';d.innerHTML=html;document.body.append(d);d.addEventListener('close',()=>d.remove());d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-x]'))d.close()});d.showModal();return d}
const X=`<button class="bare" data-x type="button">Cancel</button>`,OK=`<div class="row"><span class="grow"></span>${X}<button class="go">OK</button></div>`;
const ask=(h,t,yes,f)=>{const g=dlg(`<h2>${h}</h2><p class="dim">${t}</p><div class="row"><span class="grow"></span><button data-x>No</button><button class="redb" id="yes">${yes}</button></div>`);g.querySelector('#yes').onclick=()=>{g.close();f()}};
const form=(h,body,f)=>{const g=dlg(`<form class="stack"><h2>${h}</h2>${body}${OK}</form>`),q=g.querySelector('form');q.onsubmit=e=>{e.preventDefault();if(f(q)!==false)g.close()};return q};
const choose=(h,L,f,note='')=>{const g=dlg(`<h2>${h}</h2>${note}<div class="stack" style="gap:8px">${L.map(([i,n],k)=>`<button data-i="${k}">${ico(i)}${esc(n)}</button>`).join('')}</div>${X}`);g.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b){g.close();f(+b.dataset.i)}})};
const mine=w=>{if(hosted){toast(w+' work on your own site, not in this copy.');return false}if(!navigator.mediaDevices?.getUserMedia){toast('This needs a web address that starts with https. Open the app from your own site.');return false}return true};
async function devices(k){try{const st=await navigator.mediaDevices.getUserMedia(k==='videoinput'?{video:true}:{audio:true});const L=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind===k);st.getTracks().forEach(t=>t.stop());return L}catch(e){toast(why(e));return null}}
const tidy=l=>String(l||'').replace(/\s*\([0-9a-f]{4}:[0-9a-f]{4}\)$/i,'')||'Unnamed';
function addDlg(){const here=new Set(edit().items.map(i=>i.id)),L=[['videocam','Camera (Video Capture Device)',addCam],['smartphone','Phone camera',addPhone],['mic','Microphone (Audio Input Capture)',addMic],['screen_share','Screen (Display Capture)',()=>addScreen()],['image','Image or video from Media',addFile],['title','Text',addText],['palette','Color',addColor],...Object.entries(CH).filter(([k])=>!here.has(k)).map(([k,n])=>[ST[k],n,()=>place(k)])],E=S().src.filter(s=>!here.has(s.id)).map(s=>[ST[s.kind],s.name,()=>place(s.id)]);
  const all=[...L,...E],b=([i,n],k)=>`<button data-i="${k}">${ico(i,20)}${esc(n)}</button>`,g=dlg(`<h2>Add a source</h2><div class="adds">${L.map(b).join('')}</div>${E.length?`<h3>Add one you already have</h3><div class="adds">${E.map((x,k)=>b(x,k+L.length)).join('')}</div>`:''}${X}`);g.addEventListener('click',e=>{const q=e.target.closest('[data-i]');if(q){g.close();all[q.dataset.i][2]()}})}
async function addCam(){if(!mine('Cameras'))return;const L=await devices('videoinput');if(!L)return;const used=S().src.map(s=>s.dev),F=L.filter(d=>!used.includes(d.deviceId));if(!F.length)return toast('No other camera found. Plug one in, then try again. Cameras you already added are under "Add one you already have".');
  const add=async d=>{const s={id:uid(),kind:'cam',name:tidy(d.label),dev:d.deviceId};S().src.push(s);if(await startSrc(s,true))place(s.id);else S().src=S().src.filter(x=>x!==s);save();drawSrc()};F.length===1?add(F[0]):choose('Which camera?',F.map(d=>['videocam',tidy(d.label)]),k=>add(F[k]))}
async function addMic(){if(!mine('Microphones'))return;const L=await devices('audioinput');if(!L)return;const used=S().mics.map(s=>s.dev),F=L.filter(d=>!used.includes(d.deviceId)&&!/^(default|communications)$/.test(d.deviceId));if(!F.length)return toast('No other microphone found. Plug one in, then try again.');
  const add=async d=>{const m={id:uid(),kind:'mic',name:tidy(d.label),dev:d.deviceId,vol:1,mute:false,clean:false,delay:0};S().mics.push(m);ac.resume();if(!await startMic(m,true))S().mics=S().mics.filter(x=>x!==m);save();drawMix()};F.length===1?add(F[0]):choose('Which microphone?',F.map(d=>['mic',tidy(d.label)]),k=>add(F[k]),'<p class="dim">For the best sound, plug the church sound desk into this laptop and choose it here.</p>')}
async function addScreen(old){if(!old&&hosted)return mine('Screens');if(!navigator.mediaDevices?.getDisplayMedia)return toast('This device cannot share its screen.');try{const st=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:30},audio:true});let s=old;if(!s){s={id:uid(),kind:'screen',name:'Screen',fit:true};S().src.push(s)}run(s.id,st);if(st.getAudioTracks().length)chan(s.id,ac.createMediaStreamSource(st),st,s.name,'screen');old?later():place(s.id)}catch(e){if(e.name!=='NotAllowedError')toast(why(e))}}
function addFile(){const M=A.D().media;if(!M.length)return toast('Add pictures or videos on the Media page first.');choose('Which picture or video?',M.map(m=>[m.video?'videocam':'image',m.name]),async k=>{const m=M[k],s={id:uid(),kind:'file',file:m.id,name:m.name,fit:true};S().src.push(s);await startSrc(s,true);place(s.id)})}
const textForm=s=>`<label>Words<textarea name="text" rows="3" required>${esc(s.text||'')}</textarea></label><label>Color<input name="color" type="color" value="${s.color||'#ffffff'}"></label><label class="check"><input type="checkbox" name="back" ${s.back?'checked':''}>Dark box behind the words</label>`;
function addText(){form('Text',textForm({}),f=>{const s={id:uid(),kind:'text',text:f.text.value,color:f.color.value,back:f.back.checked,name:f.text.value.slice(0,24)};S().src.push(s);V[s.id]={ok:true};place(s.id)})}
function addColor(){form('Color','<label>Color<input name="color" type="color" value="#101010"></label>',f=>{const s={id:uid(),kind:'color',color:f.color.value,name:'Color'};S().src.push(s);V[s.id]={ok:true};place(s.id)})}
async function addPhone(){if(!mine('Phone cameras'))return;try{await hostCams()}catch{return toast('This needs internet.')}
  const u=new URL('camera.html#'+S().camKey,location.href.split('#')[0]).href,q=A.qr(u);dlg(`<h2>Use a phone as a camera</h2><p class="dim">Scan this with the phone's camera, then press Start. Put the phone on a stand, sideways, with its charger in. Only show this code to your team.</p><svg viewBox="0 0 ${q.n+8} ${q.n+8}" class="qrb" shape-rendering="crispEdges" role="img" aria-label="Code for the phone camera"><path d="${q.path}"/></svg><button class="go" data-x>Done</button><button class="bare" id="camNew">Make a new code</button>`,'camDlg');
  $('#camNew').onclick=()=>{camPeer?.destroy();camPeer=null;S().camKey='';const P=new Set(S().src.filter(s=>s.kind==='phone').map(s=>s.id));for(const c of S().scenes)c.items=c.items.filter(i=>!P.has(i.id));$('#camDlg').close();prog=copy(byId(cur));changed();addPhone()}}
function props(id){const s=src(id);
  if(id==='name')return form("Speaker's name",`<label>Name<input name="n" value="${esc(S().name)}" maxlength="50" placeholder="Pastor's name"></label><label>Under the name<input name="r" value="${esc(S().role)}" maxlength="60" placeholder="Walking by Faith"></label>`,f=>{S().name=f.n.value.trim();S().role=f.r.value.trim();changed()});
  if(!s)return toast(id==='logo'?'Change the church name in Settings.':'Choose verses and songs in the panel on the right.');
  const nm=`<label>Name<input name="n" value="${esc(s.name)}" maxlength="40" required></label>`;
  form('Properties',nm+(s.kind==='text'?textForm(s):s.kind==='color'?`<label>Color<input name="color" type="color" value="${s.color}"></label>`:`<label>Picture in its box<select name="fit"><option value="">Fill the box, and crop the edges</option><option value="1" ${s.fit?'selected':''}>Show all of it</option></select></label>`+(s.kind==='file'&&V[id]?.el?.tagName==='VIDEO'?`<label class="check"><input type="checkbox" name="loop" ${s.loop?'checked':''}>Loop</label>`:'')),f=>{s.name=f.n.value.trim()||s.name;if(conf(id))conf(id).name=s.name;if(f.text){s.text=f.text.value;s.back=f.back.checked}if(f.color)s.color=f.color.value;if(f.fit)s.fit=!!f.fit.value;if(f.loop)s.loop=f.loop.checked;changed()})}
const rename=()=>{const c=edit();form('Rename scene',`<label>Name<input name="n" value="${esc(c.name)}" maxlength="40" required></label>`,f=>{c.name=f.n.value.trim()||c.name;save();drawScenes();drawCaps()})};
const dupe=()=>{const c=edit(),n={...copy(c),id:uid(),name:c.name+' 2',slot:null};S().scenes.splice(S().scenes.indexOf(c)+1,0,n);save();pick(n.id);drawScenes()};
const mvScene=n=>{const L=S().scenes,k=L.indexOf(edit()),t=k+n;if(t<0||t>=L.length)return;L.splice(t,0,L.splice(k,1)[0]);save();drawScenes()};
function micSet(id){const m=conf(id),mic=m.kind==='mic';const f=form('Sound settings',`<label>Name<input name="name" value="${esc(m.name)}" maxlength="40"></label>${mic?`<label class="check"><input type="checkbox" name="clean" ${m.clean?'checked':''}>Noise suppression</label><p class="dim small" style="margin:0">Good for one person speaking. Turn it off for singing, because it can damage music.</p>`:''}<label>Sync offset, in milliseconds<input name="delay" type="number" min="0" max="1000" step="10" value="${m.delay||0}"></label><p class="dim small" style="margin:0">If lips move after the voice, raise this a little at a time.</p>${mic?'<button type="button" class="bare over" id="mDel" style="justify-self:start">Remove this microphone</button>':''}`,f=>{const c=mic&&f.clean.checked!==!!m.clean;m.name=f.name.value.trim()||m.name;m.delay=Math.max(0,Math.min(1000,+f.delay.value||0));if(mic)m.clean=f.clean.checked;save();level(id);drawMix();if(c)startMic(m,true)});
  const d=f.querySelector('#mDel');if(d)d.onclick=()=>{f.closest('dialog').close();dropChan(id);S().mics=S().mics.filter(x=>x.id!==id);save();drawMix()}}
function liveDlg(){
  if(hosted)return toast('Streaming works on your own site, not in this copy.');
  if(net.state!=='off')return ask('Stop streaming?','Everyone watching will lose the picture.'+(rec?' The recording keeps going.':''),'Stop Streaming',endLive);
  const a=addr(),g=dlg(`<form class="stack"><h2>Start Streaming</h2><p class="dim" style="margin:0">A browser streams to a WHIP address, not to an rtmp server and key like OBS. Restream gives free accounts one, and passes your service on to YouTube.</p><label>WHIP address<input name="url" type="url" required value="${esc(a.url||'')}" placeholder="https://" autocomplete="off"></label><label>Key or token, only if they gave you one<input name="key" type="password" value="${esc(a.key||'')}" autocomplete="off"></label><label>Bitrate<select name="rate">${[[1500,'Slow internet'],[2500,'Medium'],[3500,'High'],[5000,'Best']].map(([k,n])=>`<option value="${k}" ${k===S().rate?'selected':''}>${k} kbps, ${n}</option>`).join('')}</select></label><p class="dim small" style="margin:0">The address is like a password. It stays on this computer. People can start watching as soon as you press Start Streaming.</p>${Object.values(C).some(c=>c.ok)?'':'<p class="over" style="margin:0">No microphone is on. Viewers will hear nothing.</p>'}<div class="row"><span class="grow"></span>${X}<button class="go">Start Streaming</button></div></form>`),f=g.querySelector('form');
  f.onsubmit=e=>{e.preventDefault();let u;try{u=new URL(f.url.value.trim())}catch{return}if(u.protocol!=='https:'&&!/^(localhost|127\.0\.0\.1)$/.test(u.hostname))return toast('The address must start with https. An rtmp address does not work in a browser.');try{localStorage.setItem(key,JSON.stringify({url:u.href,key:f.key.value.trim()}))}catch{}S().rate=+f.rate.value;save();g.close();goLive()}}
async function recsDlg(){dlg('<h2>Recordings on this computer</h2><div id="recs"></div><button data-x>Close</button>','recDlg');drawRecs()}
async function drawRecs(){const e=$('#recs');if(!e)return;const L=(await tx('list','readonly',s=>s.getAll()).catch(()=>[])).filter(x=>x.id!==rec?.info.id).sort((a,b)=>b.at-a.at);e.innerHTML=L.map(r=>`<div class="sr"><span class="grow"><b>${esc(r.name)}</b><small class="dim">${mm(r.secs)}, ${mb(r.size)}${r.done?'':'. This one was cut off, but it is safe.'}</small></span><button data-srec="${r.id}">${ico('download',20)}Save file</button><button class="sq bare" data-drec="${r.id}" aria-label="Delete ${esc(r.name)}">${ico('delete',20)}</button></div>`).join('')||'<p class="dim">Nothing recorded yet.</p>';
  e.onclick=v=>{const b=v.target.closest('button');if(!b)return;if(b.dataset.srec)saveRec(b.dataset.srec);if(b.dataset.drec)ask('Delete this recording?','It cannot be brought back. Save the file first if you need it.','Delete',()=>dropRec(b.dataset.drec))}}

const DO={rec:()=>rec?ask('Stop recording?','The recording is kept on this computer.','Stop Recording',stopRec):record(),live:liveDlg,proj:toProjector,win:pictureWin,mode:()=>setMode(!mode()),recs:recsDlg,mic:addMic,add:addDlg,
  take:()=>take(ed),qcut:()=>take(ed,'cut'),qfade:()=>take(ed,'fade',300),
  hear:()=>{hear=!hear;ac.resume();mon.gain.value=hear?1:0;if(hear)toast('Use headphones, or the speakers will squeal.');drawMix()},
  newscene:()=>form('Add Scene','<label>Name<input name="n" value="Scene" maxlength="40" required></label>',f=>{const c={id:uid(),name:f.n.value.trim()||'Scene',items:[],slot:null};S().scenes.push(c);save();pick(c.id);drawScenes()}),
  delscene:()=>{const c=edit();if(S().scenes.length<2)return toast('Keep at least one scene.');ask(`Remove ${esc(c.name)}?`,'Its sources go too, unless another scene uses them.','Remove',()=>{S().scenes=S().scenes.filter(x=>x!==c);if(cur===c.id){ed=S().scenes[0].id;take(ed)}else ed=cur;sel='';changed();drawScenes();drawCaps()})},
  scup:()=>mvScene(-1),scdn:()=>mvScene(1),up:()=>order(-1),down:()=>order(1),prop:()=>sel?props(sel):toast('Choose a source first.'),
  del:()=>{const c=edit();if(!sel)return toast('Choose a source first.');const id=sel;ask(`Remove ${esc(label(id))}?`,'It is taken out of this scene.','Remove',()=>{c.items=c.items.filter(i=>i.id!==id);sel='';changed()})}};
function click(e){if(A.view()!=='live')return;const kb=!e.detail;if(!kb&&e.target.closest('#docks,#stView button'))document.activeElement?.blur?.();const row=e.target.closest('[data-row]'),b=e.target.closest('button');if(!b){if(row){sel=row.dataset.row;drawSrc()}return}const d=b.dataset;
  if(d.st)return DO[d.st]?.();if(d.scene)return pick(d.scene);if(d.sel){sel=d.sel;drawSrc();return kb&&$(`[data-sel="${d.sel}"]`)?.focus()}
  if(d.vis||d.lock){const i=edit().items.find(q=>q.id===(d.vis||d.lock));if(d.vis){if(i.id==='name'&&!i.vis&&!S().name)props('name');i.vis=!i.vis}else i.lock=!i.lock;changed();return kb&&$(`[data-${d.vis?'vis':'lock'}="${i.id}"]`)?.focus()}
  if(d.retry){const s=src(d.retry);return s.kind==='screen'?addScreen(s):startSrc(s,true)}
  if(d.mute){const m=conf(d.mute);m.mute=!m.mute;level(m.id);save();return drawMix()}if(d.mic){ac.resume();return startMic(conf(d.mic),true)}if(d.mset)return micSet(d.mset)}
function key2(k){if(/^[1-9]$/.test(k)){const s=S().scenes[k-1];if(s)pick(s.id);return!!s}if(k==='Delete'&&sel){DO.del();return true}return false}
addEventListener('beforeunload',e=>{if(rec||net.state!=='off'){e.preventDefault();e.returnValue=''}});
navigator.mediaDevices?.addEventListener?.('devicechange',()=>{if(!on)return;clearTimeout(DO.t);DO.t=setTimeout(()=>{for(const s of S().src)if(s.kind==='cam'&&V[s.id]&&!V[s.id].ok)startSrc(s);for(const m of S().mics)if(m.kind==='mic'&&C[m.id]&&!C[m.id].ok)startMic(m)},1200)});
/* the projector or picture window borrows the picture from the laptop window */
function show(v){const hook=()=>{if(!v.isConnected&&hook.n++)return clearInterval(t);let s=null;try{const o=window.opener&&!window.opener.closed?window.opener:window;s=o.Studio?.stream?.()}catch{}if(s&&v.srcObject!==s){v.srcObject=s;v.play().catch(()=>{})}};hook.n=0;const t=setInterval(hook,700);hook()}
window.Studio={init(a){A=a;const m=$('#main');m.addEventListener('click',click);m.addEventListener('contextmenu',ctx);m.addEventListener('dblclick',e=>{const r=e.target.closest('[data-sel]'),s=e.target.closest('[data-scene]');if(r)props(r.dataset.sel);else if(s&&mode())take(s.dataset.scene)});chips()},mount,key:key2,setWords,stream:()=>out,show,get out(){return outOn&&on},_:()=>({on,frames,net,rec,V,C,cur,ed,sel,prog,S:S()})};
}
