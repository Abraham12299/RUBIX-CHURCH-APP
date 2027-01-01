{
const CH=/\[([A-G][#b]?(?:maj|min|m|sus|add|dim|aug)?\d*(?:\/[A-G][#b]?)?)\]/g;
const {esc,uid,today,files,hosted}=Rubix, $=s=>document.querySelector(s), {ico}=UI, SC=window.Scripture;
const HYMN1=`[Verse 1]
[G]Amazing grace! how [C]sweet the [G]sound,
That saved a wretch like [D]me!
I [G]once was lost, but [C]now am [G]found,
Was blind, but [D]now I [G]see.

[Verse 2]
'Twas grace that taught my heart to fear,
And grace my fears relieved;
How precious did that grace appear
The hour I first believed!

[Verse 3]
Through many dangers, toils and snares,
I have already come;
'Tis grace hath brought me safe thus far,
And grace will lead me home.`;
const HYMN2=`[Verse 1]
Blessed assurance, Jesus is mine!
O what a foretaste of glory divine!
Heir of salvation, purchase of God,
Born of His Spirit, washed in His blood.

[Chorus]
This is my story, this is my song,
Praising my Saviour all the day long;
This is my story, this is my song,
Praising my Saviour all the day long.`;
const DEF={
  set:{church:'RUBIX CHURCH',link:'',liveCode:'',version:'KJV',second:'BSB',two:false,fx:'fade',theme:'dark',follow:true,lang:'en-GH',voice:false,green:false,lines:4,sermon:40,bg:''},
  songs:[{id:'s1',title:'Amazing Grace',by:'John Newton',key:'G',text:HYMN1},{id:'s2',title:'Blessed Assurance',by:'Fanny Crosby',key:'D',text:HYMN2}],
  anns:[{id:'a1',title:'Welcome to church',body:'We are glad you are here'},{id:'a2',title:'Offering',body:'God loves a cheerful giver\n2 Corinthians 9:7'},{id:'a3',title:'Walking by Faith',body:'Sunday sermon'}],
  media:[],versions:[],
  plan:{topic:'Walking by Faith',items:[
    {id:'p1',title:'Countdown',type:'count',link:'5',who:'Media',min:5},{id:'p2',title:'Welcome',type:'ann',link:'a1',who:'Host',min:5},
    {id:'p3',title:'Praise & Worship',type:'song',link:'s1',who:'Choir',min:25},{id:'p4',title:'Scripture Reading',type:'verse',link:'Hebrews 11:1-6',who:'Reader',min:5},
    {id:'p5',title:'Sermon',type:'ann',link:'a3',who:'Pastor',min:40},{id:'p6',title:'Offering',type:'ann',link:'a2',who:'Ushers',min:10}]},
  log:[],archive:[]
};
const store=Rubix.open('rubix-media-v1',DEF,()=>{cur=null;UI.theme(D().set.theme);draw()});
const D=()=>store.data, save=()=>store.save();

/* ---------- slides ---------- */
const fit=(t,two)=>{const l=Math.max(12,t.length);return Math.min(two?4.6:6.2,(two?45:64)/Math.sqrt(l))};
const songFit=t=>{const L=t.split('\n'),m=Math.max(...L.map(x=>x.length),1);return Math.min(5.6,170/m,36/(L.length*1.24))};
const mmss=s=>{const n=s<0,a=Math.abs(Math.round(s)),h=Math.floor(a/3600);return(n?'-':'')+(h?h+':'+String(Math.floor(a%3600/60)).padStart(2,'0'):Math.floor(a/60))+':'+String(a%60).padStart(2,'0')};
async function paint(el,s,fx){
  el.className='slide'+(s?.lower?' lower'+(s.green?' key':''):'')+(fx?' fx-'+fx:'');
  let h='';
  if(!s||s.kind==='black'){el.innerHTML='';return}
  if(s.kind==='studio'){el.innerHTML='<video class="bg" autoplay muted playsinline style="object-fit:contain"></video>';Studio.show(el.firstChild);return}
  if(s.kind==='verse'){const two=s.cols.length>1&&!s.lower;
    h=two?`<div class="two">${s.cols.map(c=>`<div><div class="t" style="font-size:${fit(c.text,1)}cqw">${esc(c.text)}</div><div class="f">${esc(s.label+' '+c.ver)}</div></div>`).join('')}</div>`
      :`<div class="t" style="font-size:${s.lower?Math.min(3,34/Math.sqrt(s.cols[0].text.length)):fit(s.cols[0].text)}cqw">${esc(s.cols[0].text)}</div><div class="f">${esc(s.label+' '+s.cols[0].ver)}</div>`}
  if(s.kind==='song')h=`<div class="t" style="font-size:${s.lower?2.6:songFit(s.text)}cqw">${esc(s.text)}</div>`;
  if(s.kind==='ann')h=`<div class="title" style="${s.lower?'font-size:4cqw':''}">${esc(s.title)}</div><div class="body" style="font-size:${s.lower?2.4:Math.min(3.6,46/Math.sqrt(Math.max(1,s.body.length)))}cqw">${esc(s.body)}</div>`;
  if(s.kind==='count')h=`<div class="body">${esc(s.label)}</div><div class="big" data-to="${+s.to}">${mmss(Math.max(0,(s.to-Date.now())/1000))}</div>`;
  if(s.kind==='qr')h=`<div class="title" style="font-size:4.6cqw">${esc(s.title||"Take today's word home")}</div><svg viewBox="0 0 ${+s.n+8} ${+s.n+8}" style="width:29cqw;height:29cqw;background:#fff" shape-rendering="crispEdges"><path d="${esc(s.path)}" fill="#000"/></svg><div class="f">${esc(s.label)}</div>`;
  if(s.kind==='logo')h=`<div class="bar"></div><div class="mark">${esc(s.church)}</div>`;
  const bgId=s.kind==='media'?s.id:s.lower?'':s.bg, bgV=s.kind==='media'?s.video:s.bgv;
  const url=bgId?await files.url(bgId).catch(()=>''):'';
  const m=url?(bgV?`<video class="bg" src="${url}" autoplay loop playsinline ${s.sound?'':'muted'}></video>`:`<img class="bg" src="${url}" alt="">`):'';
  el.innerHTML=m+(h?`<div class="in">${h}</div>`:(m?'':`<div class="in"><div class="body">This file is not on this computer</div></div>`));
}
setInterval(()=>{for(const e of document.querySelectorAll('[data-to]'))e.textContent=mmss(Math.max(0,(e.dataset.to-Date.now())/1000))},250);

/* ---------- projector and stage windows ---------- */
const chan=window.BroadcastChannel?new BroadcastChannel('rubix-live'):null;
const role=location.hash.slice(1);
if(role==='program'){
  $('#app').remove();document.title='RUBIX picture';const box=document.createElement('div');box.className='full';box.innerHTML='<div class="slide"><video class="bg" autoplay muted playsinline></video></div>';document.body.append(box);const v=box.querySelector('video');Studio.show(v);box.onclick=()=>{v.muted=!v.muted};
}else if(role==='output'||role==='stage'){
  $('#app').remove(); document.title='RUBIX '+(role==='output'?'projector':'stage display');
  const box=document.createElement('div'); document.body.append(box);
  if(role==='output'){box.className='full';box.innerHTML='<div class="slide"></div>';box.onclick=()=>document.documentElement.requestFullscreen?.().catch(()=>{})}
  else box.className='stage';
  let last='',st=null;
  chan?.addEventListener('message',e=>{if(e.data.type!=='state')return;st=e.data;
    if(role==='output'){const k=JSON.stringify(st.live);if(k!==last){last=k;paint(box.firstChild,st.live,st.fx)}}else drawStage(box,st)});
  if(role==='output')setInterval(()=>chan?.postMessage({type:'here'}),2000);
  chan?.postMessage({type:'hello'});
  if(role==='stage')setInterval(()=>st&&drawStage(box,st),500);
  addEventListener('keydown',e=>chan?.postMessage({type:'key',key:e.key}));
}else start();
function tleft(t){return t.min*60-(t.used||0)-(t.at?(Date.now()-t.at)/1000:0)}
function drawStage(el,s){
  const left=tleft(s.timer), now=new Date().toTimeString().slice(0,5);
  const h=`<div class="now">${esc(s.now||'')}</div><div class="nxt">${s.next?'Next: '+esc(s.next):''}</div><div class="clock"><span class="${left<0?'over':''}">${mmss(left)}</span><small>${now}</small></div>`;
  if(el._h!==h){el._h=h;el.innerHTML=h}
}

/* ---------- operator ---------- */
var cur,view,tab,prev,live,black,pend,timer,songSel,bible,full;
function start(){
  view='live';tab='bible';prev=null;live=null;black=false;pend=null;timer={at:0,min:D().set.sermon};songSel=D().songs[0]?.id;bible={b:42,c:3,v:16};
  let ready=false,heard='',lastRef=null,ignored={},rec=null,want=false,full=null,item={id:null,at:0};
  const set=()=>D().set;
  const toast=t=>{const e=$('#toast');e.textContent=t;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,3200)};
  const MAIN=['KJV','NIV','BSB','WEB'],vers=()=>[...MAIN,'ASV','YLT',...D().versions.filter(v=>v!=='NIV'&&!Rubix.BIBLES[v])];
  // What the screen shows for one version. A verse with no wording falls back to a full Bible, under that Bible's own name.
  function words(r,v){
    const t=SC.text(r,v),all=t&&Array.from({length:r.end-r.start+1},(_,k)=>r.start+k).every(i=>RUBIX_BIBLE[v]?.[i]);
    if(t&&(all||Rubix.BIBLES[v]))return{ver:v,text:t};
    if(!ready||(Rubix.BIBLES[v]&&!RUBIX_BIBLE[v]))return{ver:v,text:'Loading the Bible…'};
    const f=v==='KJV'||(Rubix.BIBLES[v]&&v!=='KJV')?'KJV':'BSB',x=SC.text(r,f);return x?{ver:f,text:x}:{ver:'KJV',text:SC.text(r,'KJV')};
  }
  // The verses on one slide: a whole passage together when it still reads well from the back.
  function part(src){
    const r=SC.fromIndex(src.i);let e=r.v;
    if(set().whole!==false&&src.last>src.i){let len=(ready?SC.text(r,'KJV'):'').length;
      for(let i=src.i+1;i<=src.last&&r.v+(i-src.i)<=SC.COUNTS[r.b][r.c-1];i++){len+=(ready?SC.text(SC.fromIndex(i),'KJV'):'').length;if(len>430)break;e++}}
    return SC.mk(r.b,r.c,r.v,e);
  }
  const lastOf=r=>r.whole?r.start+SC.COUNTS[r.b][r.c-1]-1:r.end;
  async function useVer(k,v){set()[k]=v;save();const show=()=>{if(view==='live'){drawVers();drawTray();drawHeard();send()}};show();
    try{if(Rubix.BIBLES[v]&&!window.RUBIX_BIBLE?.[v]){await Rubix.bible(v);show()}}catch{toast(v+' did not load. Check your internet, then choose it again.');set()[k]=k==='version'?'KJV':'BSB';save();show()}}

  // A "source" is something that can be shown and stepped through: {type,...}
  const HEAD=/^(?:(?:pre-?\s?)?chorus|verse|bridge|refrain|intro|outro|tag|ending|vamp|solo|all|choir)\s*\d*\s*[:.]?$/i, made=new Map();
  function songSlides(s){
    const c=made.get(s.id);if(c&&c.t===s.text&&c.l===+set().lines)return c.o;const o=cutSong(s);made.set(s.id,{t:s.text,l:+set().lines,o});return o;
  }
  function cutSong(s){
    const out=[];let name='Verse',buf=[];
    const flush=()=>{const L=buf.join('\n').trim().split('\n').filter((x,i,a)=>x.trim());for(let i=0;i<L.length;i+=+set().lines)out.push({name:name+(L.length>set().lines?' ('+(i/set().lines+1)+')':''),raw:L.slice(i,i+ +set().lines).join('\n')});buf=[]};
    for(const l of s.text.split('\n')){const h=l.trim().match(/^\[([^\]]{3,})\]$/);if(h&&!CH.test(l.trim())){flush();name=h[1]}else if(HEAD.test(l.trim())){flush();name=l.trim().replace(/[:.]$/,'')}else if(!l.trim()&&buf.length){flush()}else buf.push(l);CH.lastIndex=0}
    flush();return out.map(o=>({...o,text:o.raw.replace(CH,'').trim()}));
  }
  const bgOf=()=>{const m=D().media.find(m=>m.id===set().bg);return m?{bg:m.id,bgv:m.video}:{}};
  function slide(src){
    if(!src)return null; const lo={lower:!!src.lower,green:set().green};
    if(src.type==='verse'){const r=part(src),v=[src.ver||set().version];if(set().two&&set().second&&set().second!==v[0])v.push(set().second);
      return{kind:'verse',label:r.label,cols:v.map(x=>words(r,x)).filter((c,k,a)=>a.findIndex(y=>y.ver===c.ver)===k),...bgOf(),...lo}}
    if(src.type==='song'){const s=D().songs.find(x=>x.id===src.id),p=s&&songSlides(s)[src.n];return p?{kind:'song',text:p.text,...bgOf(),...lo}:null}
    if(src.type==='ann'){const a=D().anns.find(x=>x.id===src.id);return a?{kind:'ann',title:a.title,body:a.body,...bgOf(),...lo}:null}
    if(src.type==='count')return{kind:'count',to:src.to||Date.now()+src.min*60000,label:src.label||'Service starts in',...bgOf()};
    if(src.type==='media'){const m=D().media.find(x=>x.id===src.id);return m?{kind:'media',id:m.id,video:m.video,sound:src.sound}:null}
    if(src.type==='join'&&set().liveCode)return{kind:'qr',title:'See the screen on your phone',...qr(memberLink()+'#LIVE.'+set().liveCode),label:'Scan with your camera. Code: '+Live.pretty(set().liveCode)};
    if(src.type==='qr'){const q=qr(memberLink()+'#'+code()),n=D().log.filter(l=>l.type==='verse').length;return{kind:'qr',...q,label:[D().plan.topic,n+' scripture'+(n===1?'':'s')+' from today'].filter(Boolean).join(', ')}}
    if(src.type==='logo')return{kind:'logo',church:set().church};
  }
  function step(src,d){
    if(!src)return null;
    if(src.type==='verse'){const r=part(src),i=d>0?r.end+1:src.i-1;return i<0||i>31101?null:{...src,i,last:d>0&&i<=src.last?src.last:i}}
    if(src.type==='song'){const s=D().songs.find(x=>x.id===src.id),n=src.n+d;return s&&n>=0&&n<songSlides(s).length?{...src,n}:null}
    return null;
  }
  const plain=s=>!s?'':s.kind==='verse'?s.cols[0].text+'\n'+s.label:s.kind==='song'?s.text:s.kind==='ann'?s.title+'\n'+s.body:s.kind==='count'?s.label:s.kind==='qr'?'Scan to get today\'s scriptures':'';
  function send(){
    const out=black?{kind:'black'}:slide(live)?{...slide(live),sound:true}:{kind:'black'};
    const n=step(live,1), msg={type:'state',live:out,fx:set().fx==='cut'?'':set().fx,now:plain(slide(live)),next:plain(slide(n)),timer};
    if(!rehearse){Studio.setWords(out);if(Studio.out&&!black)msg.live={kind:'studio'};chan?.postMessage(msg);lastMsg=msg;shareOut(out)}
    tellRemote(msg);
    if(view==='live'){paintLive(out,msg)}
    if(full&&!rehearse){const k=JSON.stringify(msg.live);if(k!==full.k){full.k=k;paint(full.firstChild,msg.live,msg.fx)}}
  }
  let lastLive='';
  function paintLive(out,msg){
    const a=$('#pv'),b=$('#lv');if(!a)return;
    paint(a,slide(prev));const k=JSON.stringify(out);if(k!==lastLive||!b.innerHTML){lastLive=k;paint(b,{...out,sound:false},msg.fx)}
    $('#pvName').textContent=name(prev);$('#lvName').textContent=black?'Black screen':name(live);
    $('#stagePrev').innerHTML=`<p style="margin:0">${esc(msg.next?msg.next.slice(0,130):'Nothing after this')}</p>`;
    $('#takeBtn').disabled=!prev;
  }
  const name=s=>!s?'Empty':s.type==='verse'?part(s).label:s.type==='song'?(D().songs.find(x=>x.id===s.id)?.title||''):s.type==='ann'?(D().anns.find(x=>x.id===s.id)?.title||''):s.type==='count'?'Countdown':s.type==='logo'?'Logo':s.type==='join'?'Phone code':s.type==='qr'?'Scan code':'Media';
  function preview(src){prev=src;if(src?.type==='verse'){const r=SC.fromIndex(src.i);bible={b:r.b,c:r.c,v:r.v}}if(src?.type==='song')songSel=src.id;send();drawTray()}
  /* following the singing */
  let fol=null,folId=null,folKey='',paused=false,sung=[],heardNow=[],tune=null,noTune={},lastFind=0,songHits=null,songQ='';
  const folOn=()=>set().follow!==false&&!paused&&live?.type==='song'&&!black;
  const songOf=id=>D().songs.find(x=>x.id===id);
  function follow(src){const S=songOf(src.id);if(!S)return;const T=songSlides(S).map(p=>p.text),k=T.join('|');
    if(fol&&folId===src.id&&folKey===k)fol.manual(src.n,heardNow.length,Date.now());else{fol=new Follow.Follower(T,src.n,heardNow.length);folId=src.id;folKey=k}tune=null}
  function findTune(){const now=lastFind=Date.now(),L=D().songs.map(x=>({id:x.id,slides:songSlides(x).map(p=>p.text)})),h=Follow.findSong(heardNow,L);
      if(h&&!(noTune[h.id]>now)&&!(live?.type==='song'&&live.id===h.id)&&(tune?.id!==h.id||tune.n!==h.n)){const first=tune?.id!==h.id;tune=h;also=null;
        if(first&&live?.type!=='song'&&hold<now&&!pend?.sure){tab='song';preview({type:'song',id:h.id,n:h.n});drawDock()}else if(!first&&prev?.type==='song'&&prev.id===h.id&&live?.type!=='song'&&hold<now)preview({...prev,n:h.n});
        drawHeard()}}
  // Called with every new piece of speech. Returns true while a song is on screen, so sung words are not mistaken for quotes.
  function singing(part){
    heardNow=part?sung.concat(Follow.norm(part)):sung.slice();const now=Date.now();
    if(folOn()&&fol&&folId===live.id){const to=fol.step(heardNow,now);if(to!=null&&to!==live.n)go({...live,n:to},true)}
    if(now-lastFind>300)findTune();else{clearTimeout(findTune.t);findTune.t=setTimeout(findTune,320)}
    return live?.type==='song'&&!black}
  const toggleFollow=()=>{if(!want){paused=false;listen(true);drawCtl();return}paused=!paused;if(!paused&&live?.type==='song'){follow(live);fol.hold=0;fol.avoid=null}drawCtl()};
  function drawCtl(){const c=$('#ctl');if(!c)return;const song=live?.type==='song';c.hidden=!(song||live?.type==='verse');if(c.hidden)return;
    const st=!song?'':set().follow===false?'':`<button data-a="follow" class="${want&&!paused?'on':''}" aria-pressed="${want&&!paused}">${ico(want&&!paused?'pause':'mic',20)}${!want?'Listen and follow the singing':paused?'Follow the singing again':'Following the singing'}<kbd>F</kbd></button>`;
    c.className=st?'three3':'two3';c.innerHTML=`<button data-a="back">${ico('arrow_back')}Back</button>${st}<button data-a="next">Next${ico('arrow_forward')}</button>`}
  function go(src,auto){
    hold=0;if(!auto&&also&&(src.type==='song'||src.i===also.i))also=null;if(src.type==='song'){if(!auto)follow(src)}else paused=false;
    live=src.type==='count'&&!src.to?{...src,to:Date.now()+src.min*60000}:src;black=false;
    const lab=src.type==='verse'||src.type==='song'?name(src):null;
    if(lab&&!rehearse&&!(D().log.some(l=>l.name===lab)))
      {D().log.push({t:new Date().toTimeString().slice(0,5),type:src.type,name:lab});save()}
    if(src.type==='verse')lastRef=SC.fromIndex(src.i);
    const n=step(src,1);if(n)prev=n;
    if(src.type==='song'&&!auto&&tab!=='song'&&tab!=='bible')tab='song';send();drawTray();drawDock();drawCtl();count();if(src.type==='song'&&!auto)drawHeard();
  }
  const count=()=>{const e=$('#linkN');if(e)e.textContent=D().log.filter(l=>l.type==='verse').length+' scriptures used so far'};
  function move(d){const n=step(live,d);if(n)go(n)}

  /* detection */
  let feed=[],tags=[],wordNo=0,picked=null,results=null,hold=0,also=null,pane='order',interim='';
  const toHit=(ref,score,why)=>({i:ref.start,last:lastOf(ref),label:ref.whole?SC.NAMES[ref.b]+' '+ref.c:ref.label,score,why});
  function detect(text,typed,song){
    let hits=[];
    if(typed)hits=ready||SC.parse(text).length?SC.search(text,3).map(h=>toHit(h.ref,h.score)):[];
    else{
      const w=text.split(' '),refIn=n=>SC.parse(w.slice(-n).join(' ')).at(-1),m=lastRef&&SC.clean(w.slice(-14).join(' ')).match(/\bverse (\d+)(?!.*\bverse \d)/);
      const q=ready&&!song?SC.hear(text).filter(h=>h.back<=14):[],near=refIn(14),r=near||(!song&&!q.length&&refIn(30));
      if(r)hits=[toHit(r,r.whole&&!/chapter|psalm/i.test(text)?.7:.99)];
      else if(q.length)hits=q.map(h=>toHit(h.ref,h.score));
      else if(!song&&m&&+m[1]>=1&&+m[1]<=SC.COUNTS[lastRef.b][lastRef.c-1])hits=[toHit(SC.mk(lastRef.b,lastRef.c,+m[1],+m[1]),.95)];
    }
    hits=hits.filter(h=>typed||!(ignored[h.label]>Date.now()));
    if(!hits.length){if(typed){pend=null;drawHeard();toast(ready?'No verse found. Try other words, or a reference like John 3:16.':'The Bible is still loading. Try again in a moment.')}return}
    const sure=hits[0].score>=.75&&(!hits[1]||hits[0].score-hits[1].score>=.12);
    if(!typed&&sure)found(hits[0]);
    // The operator is working on another verse: keep their preview and offer this one beside it.
    if(!typed&&(song||hold>Date.now())){if(sure&&prev?.i!==hits[0].i&&also?.label!==hits[0].label){also=hits[0];drawHeard()}return}
    const key=hits.map(h=>h.label).join();if(pend?.key===key&&pend.sure===sure)return;
    pend={key,sure,hits:sure?[hits[0]]:hits};also=null;drawHeard();
    if(sure)preview({type:'verse',i:hits[0].i,last:hits[0].last});
  }
  /* what was said: a running text the operator can select from */
  function found(h){if(tags.some(t=>t.label===h.label)||feed.slice(-4).some(l=>l.tags.some(t=>t.label===h.label)))return;tags.push(h);drawInterim()}
  function said(t){if(!t)return;const l={t:new Date().toTimeString().slice(0,5),w:t.split(/\s+/).map(x=>({n:wordNo++,x})),tags};tags=[];feed.push(l);if(feed.length>120)feed.shift();
    const f=$('#feed');if(!f)return;const end=f.scrollHeight-f.scrollTop-f.clientHeight<80;$('#fdE')?.remove();$('#now_').insertAdjacentHTML('beforebegin',line(l));while(f.querySelectorAll('.sl').length>120)f.querySelector('.sl').remove();if(end&&!picked)f.scrollTop=f.scrollHeight}
  const chip=h=>`<button class="fnd" data-i="${h.i}" data-l="${h.last??h.i}">${esc(h.label)}</button>`;
  const line=l=>`<div class="sl"><button class="tm" data-line="${l.w[0].n},${l.w.at(-1).n}" aria-label="Search this line, said at ${l.t}">${l.t}</button><p>${l.w.map(w=>`<span data-n="${w.n}" class="${picked&&w.n>=picked[0]&&w.n<=picked[1]?'pk':''}">${esc(w.x)}</span>`).join(' ')} ${l.tags.map(chip).join('')}</p></div>`;
  function drawInterim(){const e=$('#now_');if(!e)return;const f=$('#feed'),end=f.scrollHeight-f.scrollTop-f.clientHeight<80;e.innerHTML=esc(interim)+' '+tags.map(chip).join('');if(end&&!picked)f.scrollTop=f.scrollHeight}
  function drawSaid(){const p=$('#pSaid');if(!p)return;
    p.innerHTML=`<div id="feed" tabindex="0" aria-label="What was said">${feed.length?feed.map(line).join(''):`<p class="dim small" id="fdE">Press Listen. The words appear here. Drag across the words you want, or tap a time to search that line. The app keeps listening for verses by itself.</p>`}<p id="now_" class="dim"></p></div><div id="res" aria-live="polite"></div>`;
    $('#feed').scrollTop=1e6;drawInterim();drawRes();
    let a=null,moved=false;const F=$('#feed'),at=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest?.('[data-n]')?.dataset.n;
    const paintSel=()=>F.querySelectorAll('[data-n]').forEach(x=>x.classList.toggle('pk',!!picked&&+x.dataset.n>=picked[0]&&+x.dataset.n<=picked[1]));
    F.onpointerdown=e=>{const n=e.target.closest('[data-n]')?.dataset.n;if(n==null)return;a=+n;moved=false;if(e.pointerType==='mouse')e.preventDefault()};
    F.onpointermove=e=>{if(a==null)return;const n=at(e);if(n==null||(+n===a&&!moved))return;moved=true;picked=[Math.min(a,+n),Math.max(a,+n)];paintSel()};
    F.onpointerup=()=>{if(a==null)return;if(!moved){picked=[a,a+7]}a=null;paintSel();searchPicked()};F.onpointercancel=()=>{if(a!=null&&moved){paintSel();searchPicked()}a=null};
    F.onclick=e=>{const t=e.target.closest('.tm'),c=e.target.closest('.fnd');if(t){picked=t.dataset.line.split(',').map(Number);paintSel();searchPicked()}if(c)choose(+c.dataset.i,+c.dataset.l)};
  }
  const words_=()=>picked?feed.flatMap(l=>l.w).filter(w=>w.n>=picked[0]&&w.n<=picked[1]).map(w=>w.x).join(' '):'';
  function searchPicked(){const t=words_();if(!t)return;results={t,list:ready||SC.parse(t).length?SC.search(t,8):[]};drawRes()}
  function drawRes(){const r=$('#res');if(!r)return;if(!results){r.innerHTML='';return}
    r.innerHTML=`<div class="row"><b class="grow">Verses for your words</b><button class="bare" id="rcl">Clear</button></div><p class="dim small" style="margin:0 0 8px">${esc(results.t.slice(0,110))}</p>${results.list.map(h=>`<button data-i="${h.ref.start}" data-l="${lastOf(h.ref)}" class="${prev?.type==='verse'&&prev.i===h.ref.start?'on':''}"><b>${esc(h.ref.label)}</b><span>${esc(words(SC.mk(h.ref.b,h.ref.c,h.ref.v,h.ref.v),set().version).text)}</span></button>`).join('')||'<p class="small">No verse found. Select a few more words.</p>'}`;
    $('#rcl').onclick=()=>{results=picked=null;drawRes();$('#feed').querySelectorAll('.pk').forEach(x=>x.classList.remove('pk'))};
    r.onclick=e=>{const b=e.target.closest('[data-i]');if(b)choose(+b.dataset.i,+b.dataset.l)}}
  function choose(i,last){pend=null;hold=Date.now()+30000;if(also?.i===i)also=null;preview({type:'verse',i,last});drawHeard();drawRes()}
  function accept(n=0){if(!pend)return;const h=pend.hits[n];if(!h)return;ignored[h.label]=Date.now()+45000;heard='';pend=null;go({type:'verse',i:h.i,last:h.last});drawHeard()}
  function dismiss(){if(tune){noTune[tune.id]=Date.now()+60000;tune=null;if(!pend)return drawHeard()}if(songHits){songHits=null;if(!pend)return drawHeard()}if(!pend)return;for(const h of pend.hits)ignored[h.label]=Date.now()+45000;heard='';pend=null;drawHeard()}
  function take(){songHits=null;if(pend?.sure)accept(0);else if(prev)go(prev)}

  /* microphone */
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  function listen(on){
    want=on;
    if(!on){rec?.stop();mic('Not listening',false);return}
    if(!SR){want=false;toast('This browser cannot listen. Use Chrome or Edge, or type what you hear.');return}
    rec=new SR();rec.continuous=true;rec.interimResults=true;rec.lang=set().lang;let nu=Rubix.fresh();
    rec.onstart=()=>{nu=Rubix.fresh();mic('Listening',true)};
    rec.onresult=e=>{let part='';
      for(let i=e.resultIndex;i<e.results.length;i++){const f=e.results[i].isFinal,t=f?nu(e.results[i][0].transcript):e.results[i][0].transcript;
        if(f){said(t);sung.push(...Follow.norm(t));heard=(heard+' '+t.trim()).trim().split(' ').slice(-45).join(' ');
          if(set().voice&&/\bnext (slide|verse)\W*$/i.test(t)){move(1);heard=''}
          else if(set().voice&&/\b(previous (slide|verse)|go back)\W*$/i.test(t)){move(-1);heard=''}
        }else part+=t}
      const all=(heard+' '+part).trim();interim=part.trim();const w=$('#words');if(w)w.textContent=all.split(' ').slice(-24).join(' ');if(all)detect(all,false,singing(part));drawInterim()};
    if(pane!=='said'){pane='said';drawPane()}
    rec.onerror=e=>{if(['not-allowed','service-not-allowed','audio-capture'].includes(e.error)){want=false;mic('Mic blocked',false);toast(hosted?'The microphone is not available here. Open the app in Chrome from your own site, or type what you hear.':'Allow the microphone in your browser, then press Listen again.')}else if(e.error==='network')toast('Speech needs internet. You can still type what you hear.')};
    rec.onend=()=>{if(want)setTimeout(()=>{try{want&&rec.start()}catch{}},250);else mic('Not listening',false)};
    try{rec.start()}catch{mic('Not listening',false)}
  }
  function mic(t,on){$('#micText').textContent=t;$('#mic').classList.toggle('hearing',on);$('#micBtn').innerHTML=ico('mic',20)+(on?'Stop':'Listen');drawCtl()}
  mic('Not listening',false);
  $('#micBtn').onclick=()=>listen(!want);

  /* drawing */
  const VIEWS={live:'Studio',songs:'Songs',plan:'Planner',media:'Media',archive:'Services',setup:'Settings'};
  function drawNav(){$('#nav').innerHTML=Object.entries(VIEWS).map(([k,v])=>`<button data-v="${k}" class="${k===view?'on':''}">${v}</button>`).join('')}
  $('#nav').onclick=e=>{const v=e.target.dataset.v;if(v){view=v;draw()}};
  window.draw=draw;
  document.querySelectorAll('[data-ico]').forEach(e=>e.outerHTML=ico(e.dataset.ico));
  UI.theme(set().theme,()=>$('#mode').innerHTML=ico(UI.isDark()?'light_mode':'dark_mode'));
  $('#mode').onclick=()=>{set().theme=UI.isDark()?'light':'dark';save();UI.theme(set().theme);draw()};
  let here=0;
  let wd='words';
  function draw(){lastLive='';$('#app').append($('#dock'));drawNav();drawDock();$('#mode').innerHTML=ico(UI.isDark()?'light_mode':'dark_mode');({live:vLive,songs:vSongs,plan:vPlan,media:vMedia,archive:vArchive,setup:vSetup})[view]()}

  const onAir=()=>!!full||Date.now()-here<5000;
  function vLive(){
    $('#main').innerHTML=`<div id="live"><section id="stView" aria-label="Picture"></section>
    <aside id="wd" class="panel"><div class="wtabs" role="tablist" aria-label="Side panel"><button role="tab" data-wd="words">Verses and lyrics</button><button role="tab" data-wd="order">Service</button><button role="tab" data-wd="side">Tools</button></div>
    <div id="order" data-wp="order"><div class="tabs2" role="tablist"><button role="tab" data-pane="order">Service<span class="num" id="ocount"></span></button><button role="tab" data-pane="said">What was said</button></div><div id="pOrder"><h2 class="vh">Order of service</h2><ol></ol></div><div id="pSaid"></div></div>
    <section id="mid" data-wp="words">
      <article class="panel" id="heard"></article>
      <div id="screens"><article class="panel screen"><div class="cap"><span class="lab">Next words</span><span class="mono" id="pvName"></span></div><div class="slide" id="pv"></div></article>
      <article class="panel screen isl"><div class="cap"><span class="lab">On screen</span><span class="mono" id="lvName"></span></div><div class="slide" id="lv"></div></article></div>
      <button class="go" id="takeBtn" data-a="take">${ico('send')}Send live<kbd>Space</kbd></button>
      <div id="ctl" hidden></div>
      <article class="panel" id="tray"></article>
    </section>
    <div id="side" data-wp="side">
      <article class="panel"><div class="ph"><h2>Bible version</h2></div><div id="vers"></div><select id="more" aria-label="More Bible versions" style="margin-top:8px"></select>
      <label class="check" style="margin-top:6px"><input type="checkbox" id="whole" ${set().whole!==false?'checked':''}>Show a passage together</label>
      <label class="check"><input type="checkbox" id="two" ${set().two?'checked':''}>Show 2 versions</label><select id="second" aria-label="Second version" ${set().two?'':'hidden'}>${vers().map(v=>`<option ${v===set().second?'selected':''}>${esc(v)}</option>`).join('')}</select></article>
      <article class="panel"><div class="ph"><h2>Pastor's timer</h2><span class="mono" id="tmS"></span></div><div class="time"><span id="tm"></span><span class="dim small" id="tmO"></span></div><div class="three"><button data-a="timer" id="tmB"></button><button data-a="plus5">+5 min</button><button data-a="treset">Reset</button></div></article>
      <article class="panel"><div class="ph"><h2>Projector</h2></div><div class="tiles" id="tiles"></div></article>
      <article class="panel" id="share"></article>
      <article class="panel"><div class="ph"><h2>Next on stage</h2></div><div id="stagePrev" class="dim small"></div></article>
      <article class="panel"><div class="ph"><h2>Sunday Link</h2></div><p class="dim small" id="linkN" style="margin:0 0 10px"></p><div class="stack" style="gap:8px"><button data-a="qr">${ico('qr_code_2',20)}Show scan code</button><button data-a="link">${ico('content_copy',20)}Copy code</button></div></article>
    </div></aside><section id="docks"></section><div id="stStat"></div></div>`;
    $('#tray').before($('#dock'));const wp=()=>{document.querySelectorAll('[data-wp]').forEach(e=>e.hidden=e.dataset.wp!==wd);document.querySelectorAll('[data-wd]').forEach(b=>{b.setAttribute('aria-selected',b.dataset.wd===wd);b.classList.toggle('on',b.dataset.wd===wd)})};wp();document.querySelectorAll('[data-wd]').forEach(b=>b.onclick=()=>{wd=b.dataset.wd;wp()});
    Studio.mount();
    drawVers();drawOrder();drawPane();drawHeard();drawCtl();drawTray();drawTiles();drawShare();send();count();tick();
    $('#two').onchange=e=>{set().two=e.target.checked;$('#second').hidden=!set().two;save();send()};
    $('#second').onchange=e=>useVer('second',e.target.value);$('#more').onchange=e=>e.target.value&&useVer('version',e.target.value);$('#whole').onchange=e=>{set().whole=e.target.checked;save();send();drawTray()};
  }
  function drawTiles(){const t=$('#tiles');if(t)t.innerHTML=[['out','cast','Projector',onAir()],['stage','co_present','Stage display'],['logo','church','Logo',live?.type==='logo'&&!black],['lower','subtitles','Lower third',lower],['remote','remote','Phone remote',phones.size],['rehearse','slideshow',rehearse?'End rehearsal':'Rehearse',rehearse]].map(([a,i,n,on])=>`<button data-a="${a}" class="${on?'on':''}">${ico(i)}${n}</button>`).join('')}
  const drawVers=()=>{if(!$('#vers'))return;$('#more').innerHTML='<option value="">More versions</option>'+vers().slice(4).map(v=>`<option value="${esc(v)}" ${v===set().version?'selected':''}>${esc(v+(Rubix.BIBLES[v]?', '+Rubix.BIBLES[v]:''))}</option>`).join('');$('#vers').innerHTML=MAIN.map(v=>`<button data-ver="${esc(v)}" class="${v===set().version?'on':''}">${esc(v)}<small>${{KJV:'King James',NIV:'Saved verses',BSB:'Modern English',WEB:'Easy English'}[v]}</small></button>`).join('')};
  function drawPane(){if(!$('#pSaid'))return;$('#pOrder').hidden=pane!=='order';$('#pSaid').hidden=pane!=='said';$('#live').classList.toggle('wide',pane==='said');document.querySelectorAll('[data-pane]').forEach(b=>{b.setAttribute('aria-selected',b.dataset.pane===pane);b.className=b.dataset.pane===pane?'on':''});if(pane==='said')drawSaid()}
  function drawOrder(){const I=D().plan.items,c=I.findIndex(p=>p.id===item.id);$('#ocount').textContent=(c+1)+' / '+I.length;
    $('#order ol').innerHTML=I.map((p,i)=>`<li class="${i===c?'cur':i<c?'done':''}"><button data-item="${p.id}"><span>${esc(p.title)}</span><span class="mono" ${i===c?'id="itemT"':''}>${i<c?'Done':i===c+1&&c>=0?'Next':+p.min+' min'}</span><span class="who">${esc(p.who)}</span></button></li>`).join('')||'<li class="dim">Add items in the Planner.</li>'}
  function drawHeard(){
    const h=$('#heard');if(!h)return;const typed=$('#find')?.value||'',had=document.activeElement?.id==='find',x=pend?.sure&&pend.hits[0];
    h.innerHTML=`<div class="hd"><div class="grow"><span class="lab">${ico('mic',18)}Words heard</span><div id="words">${esc(heard||(want?'Waiting for the preacher…':'Press Listen to follow the preacher, or type below.'))}</div></div>${x?`<div id="hit"><b>${esc(x.label)}</b><span class="mono">${Math.round(x.score*100)}% match</span></div><button data-a="dismiss">Dismiss<kbd>Esc</kbd></button>`:also?`<button data-a="also">Also heard: ${esc(also.label)}</button>`:tune&&songOf(tune.id)?`<div id="hit"><b>${esc(songOf(tune.id).title)}</b><span class="mono">${esc(songSlides(songOf(tune.id))[tune.n]?.name||'')}</span></div>${live?.type==='song'||prev?.id!==tune.id?'<button data-a="tune">Show this song</button>':''}<button data-a="dismiss">Dismiss<kbd>Esc</kbd></button>`:''}</div>
      <form class="row" id="findF" style="margin-top:12px"><input id="find" placeholder="John 3:16, a quote, or a song title" aria-label="Find a verse or song" autocomplete="off"><button>${ico('search',20)}Find<kbd>/</kbd></button></form>
      ${songHits?.length?`<div class="row wrap" style="margin-top:12px"><span class="dim small">Songs</span>${songHits.map(x=>`<button data-sp="${x.id}">${ico('music_note',18)}${esc(x.title)}</button>`).join('')}</div>`:''}
      ${pend&&!pend.sure?`<div id="opts"><div class="row"><span class="grow">Not sure which verse. Pick one or search.</span><button class="bare" data-a="dismiss">Dismiss<kbd>Esc</kbd></button></div>${pend.hits.map((x,n)=>`<button data-opt="${n}"><kbd>${n+1}</kbd><b>${esc(x.label)}</b><span>${esc(SC.text(SC.fromIndex(x.i),x.ver))}</span><span class="mono">${Math.round(x.score*100)}%</span></button>`).join('')}</div>`:''}`;
    $('#find').value=typed;if(had)$('#find').focus();$('[data-wd=words]')?.classList.toggle('hot',!!pend);
    $('#findF').onsubmit=e=>{e.preventDefault();const v=$('#find').value.trim();if(!v)return;$('#find').blur();pend=null;tune=null;songHits=null;
      if(!SC.parse(v).length){const L=Follow.lookup(v,D().songs);if(L.length){const t=Follow.norm(L[0].title).join(' '),q=Follow.norm(v).join(' ');if(t.startsWith(q)&&(L.length===1||t===q)){pickSong(L[0].id);drawHeard();return}songHits=L.slice(0,5);const k=SC.search(v,3);if(ready&&k.length&&k[0].score>=.4)detect(v,true);else drawHeard();return}}
      detect(v,true)};
  }
  function pickSong(id){songSel=id;songQ='';tab='song';hold=Date.now()+30000;pend=null;preview({type:'song',id,n:0,lower});drawDock();drawHeard()}
  const TABS={bible:['menu_book','Bible'],song:['lyrics','Lyrics'],media:['perm_media','Media'],ann:['campaign','Announcements'],count:['timer','Countdown']};
  let lower=false,songId='';
  function drawDock(){$('#dock').innerHTML=Object.entries(TABS).map(([k,[i,v]])=>`<button data-t="${k}" class="${view==='live'&&tab===k?'on':''}">${ico(i)}${v}</button>`).join('')+`<button data-a="black" class="blk ${black?'on':''}">${ico('contrast')}Black screen<kbd>B</kbd></button>`;drawTiles()}
  const trayHead=(h,sub)=>`<div class="ph"><div class="row wrap" style="gap:4px 12px"><h2>${h}</h2><span class="dim small">${sub}</span></div><div class="row"><button data-a="back" class="sq" aria-label="Previous slide">${ico('arrow_back')}</button><button data-a="next" class="sq" aria-label="Next slide">${ico('arrow_forward')}</button></div></div>`;
  // NIV belongs to its publisher, so the church adds the verses it uses. The publisher allows up to 500 without asking.
  let nivEdit=-1;const NIV_MAX=500,count_=v=>Object.keys(RUBIX_BIBLE[v]||[]).length;
  function nivBox(v,r,has){
    if(has&&nivEdit!==r.start)return`<div class="row" style="margin-bottom:4px"><span class="dim small grow">${count_(v)}${v==='NIV'&&!set().nivFull?' of '+NIV_MAX:''} verses saved</span><button id="ne">Edit these words</button></div>`;
    return`<form id="nf" class="stack" style="gap:8px;margin-bottom:12px"><textarea id="nt" rows="2" aria-label="${esc(v)} words of ${r.label}" placeholder="Type or paste ${r.label} from your ${esc(v)} Bible">${esc(has||'')}</textarea><div class="row"><span class="dim small grow">${count_(v)}${v==='NIV'&&!set().nivFull?' of '+NIV_MAX:''} verses saved. You only do this once for each verse.</span><button>Save ${esc(v)} words</button></div></form>`}
  async function saveNiv(v,r,raw){
    const t=raw.replace(/\s+/g,' ').replace(/^\d+\s*/,'').trim(),B=RUBIX_BIBLE[v]=RUBIX_BIBLE[v]||[];
    if(!t){if(!B[r.start])return toast('Type the words first.');delete B[r.start]}
    else{
      if(v==='NIV'&&!set().nivFull&&!B[r.start]){const st=SC.START[r.b][0],n=SC.COUNTS[r.b].reduce((a,b)=>a+b,0),inBook=Object.keys(B).filter(i=>i>=st&&i<st+n).length;
        if(count_(v)>=NIV_MAX||inBook+1>n/2)return toast(count_(v)>=NIV_MAX?'You have 500 NIV verses. Write to Biblica for permission to use more.':'That would be more than half of '+SC.NAMES[r.b]+'. Write to Biblica for permission first.')}
      B[r.start]=t}
    nivEdit=-1;if(v==='NIV')SC.learn(v);try{await files.put('bible-'+v,B)}catch{toast('These words could not be saved on this computer.')}send();drawTray();drawHeard();if(t)toast(r.label+' saved in '+v+'.');
  }
  function drawTray(){
    const t=$('#tray');if(!t)return;const y=t.scrollTop,sameTab=t.dataset.tab===tab;t.dataset.tab=tab;
    if(tab==='bible'){const n=SC.COUNTS[bible.b][bible.c-1],s=SC.START[bible.b][bible.c-1],a=prev?.type==='verse'?prev.i:s;
      const V=set().version,own=!Rubix.BIBLES[V],has=window.RUBIX_BIBLE?.[V]?.[a],R=SC.fromIndex(a),tx=i=>esc(ready?words(SC.fromIndex(i),V).text:'Loading…');
      t.innerHTML=trayHead(prev?.type==='verse'?part(prev).label:R.label,own&&!has?'BSB shows until you add the '+esc(V)+' words':esc(V)+', ready to send')+(own&&ready?nivBox(V,R,has):'')+`<div class="deck">${[0,1,2].filter(k=>a+k<31102).map(k=>`<button data-verse="${a+k}" class="${k?'':'on'}"><span class="row"><b>${SC.fromIndex(a+k).label}</b><span class="mono">${k?(k===1?'Next':''):'Preview'}</span></span><p>${tx(a+k)}</p></button>`).join('')}</div>
      <div class="row" style="margin-bottom:8px"><select id="bb" aria-label="Book">${SC.NAMES.map((x,i)=>`<option value="${i}" ${i===bible.b?'selected':''}>${x}</option>`).join('')}</select><select id="bc" aria-label="Chapter" style="max-width:120px">${SC.COUNTS[bible.b].map((_,i)=>`<option ${i+1===bible.c?'selected':''}>${i+1}</option>`).join('')}</select></div><div class="verses">${Array.from({length:n},(_,i)=>`<button data-verse="${s+i}" class="${prev?.type==='verse'&&prev.i===s+i?'on':''}"><b>${i+1}</b>${tx(s+i)}</button>`).join('')}</div>`;
      if($('#nf'))$('#nf').onsubmit=e=>{e.preventDefault();saveNiv(V,R,$('#nt').value)};if($('#ne'))$('#ne').onclick=()=>{nivEdit=a;drawTray();$('#nt').focus()};
      $('#bb').onchange=e=>{bible={b:+e.target.value,c:1,v:1};drawTray()};$('#bc').onchange=e=>{bible={...bible,c:+e.target.value,v:1};drawTray()}}
    if(tab==='song'){const typing=document.activeElement?.id==='sg',s=D().songs.find(x=>x.id===songSel);
      t.innerHTML=trayHead('Lyrics',s?esc([s.by,s.key&&'Key '+s.key].filter(Boolean).join(', ')):'')+`<input id="sg" type="search" value="${esc(songQ)}" placeholder="Type a song title, artist or line" aria-label="Find a song" autocomplete="off"><div id="sgl" class="row wrap" style="margin-top:8px"></div><h3 style="margin-top:12px">${esc(s?.title||'')}</h3><div class="thumbs" style="margin-top:12px">${s?songSlides(s).map((p,n)=>`<button class="thumb ${live?.type==='song'&&live.id===s.id&&live.n===n?'livet':prev?.type==='song'&&prev.id===s.id&&prev.n===n?'sel':''}" data-song="${n}"><div class="slide"><div class="in"><div class="t" style="font-size:${songFit(p.text)}cqw">${esc(p.text)}</div></div></div><span class="n">${esc(p.name)}</span></button>`).join(''):''}</div>`;
      const g=$('#sg'),sl=()=>{const L=songQ.trim()?Follow.lookup(songQ,D().songs).slice(0,8):D().songs.slice(0,8);$('#sgl').innerHTML=L.map(x=>`<button data-sp="${x.id}" class="${x.id===songSel?'on':''}">${esc(x.title)}</button>`).join('')||'<span class="dim small">Not in your library yet. Add it in Songs at the top.</span>';return L};sl();
      g.oninput=()=>{songQ=g.value;sl()};g.onkeydown=e=>{if(e.key==='Enter'){const L=sl();if(L[0]){g.blur();pickSong(L[0].id)}}};if(typing){g.focus();g.setSelectionRange(songQ.length,songQ.length)}
      const lv=t.querySelector('.livet');if(lv&&!typing&&songId!==live.id+live.n){songId=live.id+live.n;setTimeout(()=>{const a=lv.getBoundingClientRect(),b=t.getBoundingClientRect();if(a.top<b.top||a.bottom>b.bottom)t.scrollTop+=a.top-b.top-12},0)}}
    if(tab==='media'){t.innerHTML='<div class="ph"><h2>Media</h2></div>'+(D().media.length?mediaGrid():'<p class="dim">No pictures or videos yet. Add them in Media at the top.</p>');fillMedia(t)}
    if(tab==='ann'){t.innerHTML=`<div class="ph"><h2>Announcements</h2></div><div class="thumbs">${D().anns.map(a=>`<button class="thumb ${prev?.type==='ann'&&prev.id===a.id?'sel':''}" data-ann="${a.id}"><div class="slide"><div class="in"><div class="title">${esc(a.title)}</div><div class="body">${esc(a.body)}</div></div></div><span class="n">${esc(a.title)}</span></button>`).join('')}</div><form id="af" class="row wrap" style="margin-top:14px"><input id="at" placeholder="Title" aria-label="Title" style="flex:1 1 160px"><input id="ab" placeholder="Second line" aria-label="Second line" style="flex:2 1 200px"><button>${ico('add',20)}Add slide</button></form><form id="tf" class="stack" style="margin-top:20px;gap:8px"><h3>Testimony slide</h3><textarea id="tt" rows="3" aria-label="Testimony" placeholder="Paste a testimony that the member agreed to share"></textarea><div class="row wrap"><input id="tn" placeholder="First name, or leave empty" aria-label="First name" style="flex:1 1 180px"><button>${ico('add',20)}Add testimony</button></div></form>`;
      const put=a=>{D().anns.push(a);save();preview({type:'ann',id:a.id,lower})};
      $('#af').onsubmit=e=>{e.preventDefault();if($('#at').value.trim())put({id:uid(),title:$('#at').value,body:$('#ab').value})};
      $('#tf').onsubmit=e=>{e.preventDefault();const x=$('#tt').value.trim().slice(0,420),w=$('#tn').value.trim();if(x)put({id:uid(),title:'Testimony',body:x+(w?'\n'+w:'')})}}
    if(tab==='count')t.innerHTML=`<div class="ph"><h2>Countdown</h2></div><div class="row wrap">${[1,3,5,10,15,30].map(m=>`<button data-min="${m}" class="${prev?.type==='count'&&prev.min===m?'on':''}" style="min-width:92px">${m} min</button>`).join('')}</div><label style="margin-top:14px">Words above the clock<input id="cl" value="${esc(prev?.type==='count'&&prev.label||'Service starts in')}"></label>`;
    t.scrollTop=sameTab?y:0;
  }
  const mediaGrid=x=>`<div class="thumbs">${D().media.filter(m=>!x||(m.name+' '+m.tags).toLowerCase().includes(x)).map(m=>`<div><button class="thumb" style="width:100%" data-med="${m.id}"><div class="slide" data-fill="${m.id}" data-vid="${m.video?1:''}"></div><span class="n">${esc(m.name)}</span></button>${view==='media'?`<div class="row wrap" style="margin-top:8px"><button data-bg="${m.id}" class="${set().bg===m.id?'on':''}">Background</button><button class="bare" data-del="${m.id}">Delete</button></div><input data-tag="${m.id}" value="${esc(m.tags)}" placeholder="Tags" aria-label="Tags for ${esc(m.name)}" style="margin-top:6px">`:''}</div>`).join('')}</div>`;
  async function fillMedia(el){for(const x of el.querySelectorAll('[data-fill]')){const u=await files.url(x.dataset.fill).catch(()=>'');if(u)x.innerHTML=x.dataset.vid?`<video class="bg" src="${u}#t=1" muted preload="metadata"></video>`:`<img class="bg" src="${u}" alt="">`}}

  function pickItem(id){const p=D().plan.items.find(x=>x.id===id);if(!p)return;item={id,at:Date.now()};
    if(p.type==='song'){tab='song';preview({type:'song',id:p.link,n:0})}
    else if(p.type==='verse'){const r=SC.parse(p.link)[0];tab='bible';if(r)preview({type:'verse',i:r.start,last:lastOf(r)});else toast('Check the scripture for this item in the Planner.')}
    else if(p.type==='ann'){tab='ann';preview({type:'ann',id:p.link})}
    else if(p.type==='count'){tab='count';preview({type:'count',min:+p.link||5})}
    drawOrder();drawDock();drawTray()}
  let rehearse=false,lastMsg=null,saved=null;
  const memberLink=()=>set().link||(hosted?'':new URL('../personal/',location.href.split('#')[0]).href);
  function qr(text){const q=qrcode(0,'L');q.addData(text);q.make();const n=q.getModuleCount();let p='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))p+=`M${x+4} ${y+4}h1v1h-1z`;return{n,path:p}}
  /* the church screen on members' phones */
  let cast=null,castN=0,castS='',castK='',castPic={};
  async function phonePic(id){if(castPic.id===id)return castPic;const b=await files.get(id),im=await createImageBitmap(b),k=Math.min(1,1280/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);const j=await new Promise(r=>c.toBlob(r,'image/jpeg',.8));return castPic={id,data:await j.arrayBuffer()}}
  async function shareOut(o){
    if(!cast)return;const base={k:'slide',church:set().church,topic:D().plan.topic},t=o.kind;let m;
    if(t==='verse')m={type:t,label:o.label,cols:o.cols};else if(t==='song')m={type:t,label:songOf(live?.id)?.title||'',text:o.text};else if(t==='ann')m={type:t,label:o.title,text:o.body};
    else if(t==='count')m={type:t,label:o.label,to:o.to};else if(t==='black')m={type:t};else if(t==='media')m={type:o.video?'video':'image',id:o.id};else m={type:'logo'};
    const k=JSON.stringify(m);if(k===castK)return;castK=k;
    if(m.type==='image'){try{const p=await phonePic(o.id);if(castK!==k||!cast)return;m={type:'image',img:p}}catch{m={type:'logo'}}}
    cast.send({...base,...m})}
  function drawShare(){const e=$('#share');if(!e)return;
    e.innerHTML=`<div class="ph"><h2>Phones in church</h2>${cast?`<span class="badge ${castS==='on'?'live':''}">${castS==='on'?'Sharing':'Connecting'}</span>`:''}</div>${cast?`<p style="margin:0 0 10px"><b>${castN}</b> phone${castN===1?'':'s'} watching. Code <span class="mono" style="color:var(--ink)">${Live.pretty(set().liveCode)}</span></p><div class="stack" style="gap:8px"><button data-a="join">${ico('qr_code_2',20)}Show code on screen</button><button data-a="endcast">End sharing</button></div>`:`<p class="dim small" style="margin:0 0 10px">Members see the words and pictures from the big screen on their phones. No sound.</p><button data-a="startcast" style="width:100%">${ico('remote',20)}Start sharing</button>`}`}
  function startCast(){
    if(hosted){toast('Phones can only join from your own site, not here.');return}if(cast)return;
    if(!Live.ok(set().liveCode)){set().liveCode=Live.newCode();save()}
    castN=0;castS='wait';castK='';cast=Live.host(set().liveCode,{count:n=>{castN=n;drawShare()},state:s=>{castS=s;if(s==='fail'){endCast(true);toast('Sharing did not start. Check your internet and try again.')}else drawShare()}});
    try{sessionStorage.setItem('rubix-sharing','1')}catch{}drawShare();if(!rehearse)send()}
  function endCast(quiet){cast?.stop();cast=null;castN=0;castK='';try{sessionStorage.removeItem('rubix-sharing')}catch{}drawShare();if(live?.type==='join')go({type:'logo'});if(!quiet)toast('Sharing has ended. The screen is off on every phone.')}
  function setRehearse(on){
    if(on)saved={live,black,timer};else if(saved){({live,black,timer}=saved);saved=null}
    rehearse=on;document.body.classList.toggle('rehearse',on);draw();toast(on?'Rehearsal is on. The projector stays as it is.':'Rehearsal ended. You are live again.');
  }
  /* Phone remote: a direct link between this computer and the phone. The long random name is the key. */
  let peer=null,phones=new Set(),box=null;
  const tellRemote=m=>{for(const c of phones)if(c.open)c.send({now:m.now,next:m.next,ref:live?name(live):'',nref:step(live,1)?name(step(live,1)):'',black,rehearse})};
  const phoneText=()=>{const e=$('#rs');if(e)e.textContent=phones.size?phones.size+' phone'+(phones.size>1?'s':'')+' connected':peer?.open?'Waiting for a phone':'Connecting…'};
  async function remote(){
    if(hosted){toast('The phone remote works on your own site, not here.');return}
    if(box){box.remove();box=null;return}
    box=document.createElement('div');box.id='remote';box.innerHTML='<div class="stack"><h2>Phone remote</h2><p class="dim" style="margin:0">Scan this with the phone that will move the slides. Both need internet. Only show this to people you trust.</p><svg id="rq" style="width:240px;height:240px;background:#fff;justify-self:center" shape-rendering="crispEdges" role="img" aria-label="Code for the phone remote"></svg><p id="rs" role="status" style="margin:0;text-align:center"></p><button id="rx" class="go">Close</button><button id="ro" class="bare">Disconnect all phones</button></div>';document.body.append(box);
    $('#rx').onclick=()=>{box.remove();box=null};
    $('#ro').onclick=()=>{peer?.destroy();peer=null;phones.clear();box.remove();box=null;toast('Phones disconnected. A new code is made next time.')};
    try{if(!window.Peer)await Rubix.load('peerjs.js')}catch{toast('The remote did not load.');return}
    if(!peer){
      const id='rubix-'+[...crypto.getRandomValues(new Uint8Array(12))].map(b=>(b%36).toString(36)).join('');
      peer=new Peer(id,window.RUBIX_PEER||{});peer.key_=id;
      peer.on('open',phoneText);peer.on('disconnected',()=>{const p=peer;setTimeout(()=>p===peer&&p&&!p.destroyed&&p.reconnect(),3000)});
      peer.on('error',e=>{if(peer?.destroyed){peer=null;phones.clear()}if(e.type==='network'||e.type==='server-error'){const r=$('#rs');if(r)r.textContent='No internet for the remote. Close this and try again.'}});
      peer.on('connection',c=>{c.on('open',()=>{phones.add(c);phoneText();send()});c.on('close',()=>{phones.delete(c);phoneText()});c.on('data',d=>{if(d==='next')move(1);else if(d==='back')move(-1);else if(d==='black')ACT.black()})});
    }
    const q=qr(new URL('remote.html#'+peer.key_,location.href.split('#')[0]).href);$('#rq').setAttribute('viewBox',`0 0 ${q.n+8} ${q.n+8}`);$('#rq').innerHTML=`<path d="${q.path}"/>`;phoneText();
  }
  const code=()=>SC.encodeService({d:today(),t:D().plan.topic,c:set().church,s:[...new Set(D().log.filter(l=>l.type==='verse').flatMap(l=>{const r=SC.parse(l.name)[0];return r?Array.from({length:r.end-r.start+1},(_,k)=>SC.fromIndex(r.start+k).label):[]}))]});
  async function copy(t,msg){try{await navigator.clipboard.writeText(t);toast(msg)}catch{toast('Copy was blocked. Select the code and copy it by hand in Services.')}}
  function openWin(kind){
    const w=(()=>{try{return hosted?null:window.open(location.pathname+'#'+kind,'rubix-'+kind,'width=1280,height=720')}catch{return null}})();
    if(w){toast(kind==='output'?'Drag this window to the projector, then click it to fill the screen.':'Drag this window to the pastor\'s screen.');setTimeout(send,800);return}
    if(kind==='stage'){toast('A second window needs the version on your own site.');return}
    full=document.createElement('div');full.className='full';full.innerHTML='<div class="slide"></div>';full.onclick=close;document.body.append(full);full.requestFullscreen?.().catch(()=>{});send();toast('Click the screen to come back. The keys still work.');
  }
  const close=()=>{full?.remove();full=null;if(document.fullscreenElement)document.exitFullscreen()};
  document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&full)close()});

  const ACT={startcast:startCast,endcast:()=>endCast(),join:()=>{preview({type:'join'});toast('The code is in Preview. Press Space to show it.')},follow:toggleFollow,tune:()=>{if(tune){const t=tune;tune=null;tab='song';preview({type:'song',id:t.id,n:t.n});drawDock();drawHeard()}},take,remote,rehearse:()=>setRehearse(!rehearse),qr:()=>{if(!D().log.some(l=>l.type==='verse'))return toast('Send a scripture live first.');if(!memberLink()){toast('Add the address of your Personal app in Settings first.');return}preview({type:'qr'});toast('The scan code is in Preview. Press Space to show it.')},next:()=>move(1),back:()=>move(-1),accept:()=>accept(0),dismiss,out:()=>openWin('output'),stage:()=>openWin('stage'),
    timer:()=>{timer=timer.at?{at:0,min:timer.min,used:(timer.used||0)+(Date.now()-timer.at)/1000}:{...timer,at:Date.now()};tick();send()},plus5:()=>{timer={...timer,min:timer.min+5};tick();send()},treset:()=>{timer={at:0,min:+set().sermon,used:0};tick();send()},
    link:()=>D().log.some(l=>l.type==='verse')?copy(code(),'Copied. Members paste it in Notes on their phone.'):toast('Send a scripture live first.'),
    logo:()=>go({type:'logo'}),black:()=>{black=!black;if(!black&&live?.type==='song')follow(live);send();drawDock()},lower:()=>{lower=!lower;if(prev)prev={...prev,lower};send();drawDock()}};
  $('#app').addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(e.detail)b.blur();
    if(d.a&&ACT[d.a])return ACT[d.a]();
    if(d.t){tab=d.t;if(view!=='live'){view='live';draw()}else{drawTray();drawDock()}return}
    if(d.ver)return useVer('version',d.ver);
    if(d.pane){pane=d.pane;drawPane();return}
    if(d.a==='also'&&also)return choose(also.i,also.last);
    if(d.sp)return pickSong(d.sp);
    if(d.item)return pickItem(d.item);
    if(d.opt)return accept(+d.opt);
    if(d.verse){hold=Date.now()+30000;pend=null;preview({type:'verse',i:+d.verse,lower});drawHeard();return}
    if(d.song){hold=Date.now()+30000;return preview({type:'song',id:songSel,n:+d.song,lower})}
    if(d.ann)return preview({type:'ann',id:d.ann,lower});
    if(d.min)return preview({type:'count',min:+d.min,label:$('#cl').value});
    if(d.med&&view==='live')return preview({type:'media',id:d.med});
  });
  $('#app').addEventListener('dblclick',e=>{if(e.target.closest('[data-verse],[data-song],[data-ann]')&&prev)go(prev)});
  function key(k){
    if(k===' '||k==='Spacebar'){take();return 1}if(k==='ArrowRight'||k==='PageDown'){move(1);return 1}if(k==='ArrowLeft'||k==='PageUp'){move(-1);return 1}
    if(k==='Escape'){full?close():dismiss();return 1}if(/^[1-3]$/.test(k)&&pend&&!pend.sure){accept(k-1);return 1}
    if(Studio.key(k))return 1;
    if(/^b$/i.test(k)){ACT.black();return 1}if(/^l$/i.test(k)){ACT.logo();return 1}if(/^f$/i.test(k)&&live?.type==='song'){toggleFollow();return 1}if(k==='/'){$('#find')?.focus();return 1}
  }
  addEventListener('keydown',e=>{if(view!=='live'||e.ctrlKey||e.metaKey||e.altKey||$('dialog[open],#ctx'))return;const a=document.activeElement;
    if(/INPUT|TEXTAREA|SELECT/.test(a.tagName)&&a.type!=='checkbox'){if(e.key==='Escape')a.blur();return}
    if(e.key===' '&&a.tagName==='BUTTON')return; if(key(e.key))e.preventDefault()});
  chan?.addEventListener('message',e=>{if(e.data.type==='here'){const was=onAir();here=Date.now();if(!was)tick()}if(e.data.type==='hello'){if(rehearse)chan.postMessage(lastMsg||{type:'state',live:{kind:'logo',church:set().church},fx:'',now:'',next:'',timer});else send()}if(e.data.type==='key'&&view==='live'&&e.data.key!=='/')key(e.data.key)});
  Studio.init({D,set,save,toast,qr,send,move,view:()=>view,onAir,openOut:()=>openWin('output'),now:()=>rehearse?'Rehearsal is on':black?'Black screen':name(live)==='Empty'?'Nothing yet':live.type==='song'?name(live)+', '+(live.n+1):name(live)});
  $('#stChip').onclick=()=>{view='live';draw()};
  function tick(){$('#clock').textContent=new Date().toTimeString().slice(0,5);
    const t=$('#tm');if(t){const l=tleft(timer);t.textContent=mmss(l);t.className=l<0?'over':'';$('#tmO').textContent='of '+timer.min+' min';$('#tmS').textContent=timer.at?'Running':timer.used?'Paused':'Ready';$('#tmB').textContent=timer.at?'Pause':timer.used?'Continue':'Start'}
    const A=$('#air'),on=onAir();A.className='badge'+(on&&!rehearse?' live':'');A.textContent=rehearse?'Rehearsal':on?'Projector on':'Projector off';if(tick.on!==on){tick.on=on;drawTiles()}
    const i=$('#itemT');if(i&&item.at){const p=D().plan.items.find(x=>x.id===item.id),s=(Date.now()-item.at)/1000;if(p){i.textContent=mmss(s)+' / '+p.min;i.className='mono'+(s>p.min*60?' over':'')}}}
  setInterval(tick,1000);

  /* songs */
  let chordView=false,q='';
  function vSongs(){
    const s=D().songs.find(x=>x.id===songSel)||D().songs[0];songSel=s?.id;
    $('#main').innerHTML=`<div class="cols" style="min-height:100%"><aside class="panel"><div class="ph"><h2>Songs</h2><button id="newS">${ico('add',20)}New song</button></div><label style="margin-bottom:12px">Add songs from files: Word, PowerPoint or text<input type="file" id="sfi" multiple accept=".txt,.docx,.pptx"></label><input id="sq" placeholder="Title, artist or a line" aria-label="Search songs" value="${esc(q)}"><div class="pick" id="sl"></div></aside>
    ${s?`<div class="stack"><section class="panel"><div class="row wrap"><label style="flex:2 1 200px">Title<input id="s-title" value="${esc(s.title)}"></label><label style="flex:1 1 150px">Artist<input id="s-by" value="${esc(s.by)}"></label><label style="flex:0 1 80px">Key<input id="s-key" value="${esc(s.key)}"></label></div>
    <div class="row wrap" style="margin-top:12px"><button id="cv" class="${chordView?'on':''}">${ico('music_note',20)}Chord view</button><button id="toL">${ico('cast',20)}Open in Live</button><button id="delS" class="bare">Delete</button><span class="grow"></span><button id="addP" class="go">${ico('playlist_add')}Add to service</button></div></section>
    <section class="panel"><div class="ph"><h2>${chordView?'Chords':'Lyrics'}</h2><span class="dim small">A blank line, or a line like Verse 1 or Chorus, starts a new part.</span></div>${chordView?`<div class="chords">${esc(s.text).replace(/\[([A-G][#b]?[a-z0-9/#]*)\]/g,'<i>$1</i>')}</div>`:`<textarea id="s-text" rows="14" aria-label="Lyrics">${esc(s.text)}</textarea>`}</section>
    <section class="panel"><div class="ph"><h2>Slides</h2><span class="mono" id="sn"></span></div><div class="thumbs" id="st"></div></section></div>`:'<section class="panel"><p class="dim">Add your first song.</p></section>'}</div>`;
    const list=()=>$('#sl').innerHTML=D().songs.filter(x=>(x.title+' '+x.by+' '+x.text).toLowerCase().includes(q.toLowerCase())).map(x=>`<button data-sid="${x.id}" class="${x.id===songSel?'on':''}"><span>${esc(x.title)}</span><span class="mono">${songSlides(x).length} slides</span><span class="dim">${esc([x.by,x.key&&'Key '+x.key].filter(Boolean).join(', '))}</span></button>`).join('')||'<p class="dim">No song matches.</p>';
    const th=()=>{const L=songSlides(s);$('#sn').textContent=L.length+' slides';$('#st').innerHTML=L.map(p=>`<div class="thumb"><div class="slide"><div class="in"><div class="t" style="font-size:${songFit(p.text)}cqw">${esc(p.text)}</div></div></div><span class="n">${esc(p.name)}</span></div>`).join('')};
    list();$('#sq').oninput=e=>{q=e.target.value;list()};$('#sl').onclick=e=>{const b=e.target.closest('[data-sid]');if(b){songSel=b.dataset.sid;vSongs()}};
    $('#sfi').onchange=async e=>{let ok=0;const bad=[];for(const f of e.target.files){try{const x=await Follow.readSong(f);if(!x.text)throw 0;const n={id:uid(),title:x.title,by:'',key:'',text:x.text};D().songs.push(n);songSel=n.id;ok++}catch{bad.push(f.name)}}save();vSongs();toast((ok?ok+' song'+(ok>1?'s':'')+' added. ':'')+(bad.length?'Could not read '+bad.join(', ')+'. Save it as .docx, .pptx or .txt and try again.':'Check the parts and the title.'))};
    $('#newS').onclick=()=>{const n={id:uid(),title:'New song',by:'',key:'',text:'[Verse 1]\n'};D().songs.push(n);songSel=n.id;chordView=false;save();vSongs();$('#s-title').select()};
    if(!s)return;th();
    for(const f of['title','by','key','text']){const i=$('#s-'+f);if(i)i.oninput=()=>{s[f]=i.value;save();if(f==='text')th();else list()}}
    $('#cv').onclick=()=>{chordView=!chordView;vSongs()};$('#toL').onclick=()=>{view='live';tab='song';prev={type:'song',id:s.id,n:0};draw()};
    $('#addP').onclick=()=>{D().plan.items.push({id:uid(),title:s.title,type:'song',link:s.id,who:'',min:5});save();toast('Added to the end of the service.')};
    $('#delS').onclick=()=>{const i=D().songs.indexOf(s);D().songs.splice(i,1);save();vSongs();toast('Deleted '+s.title)};
  }

  /* planner */
  function vPlan(){
    const P=D().plan,tot=P.items.reduce((a,p)=>a+(+p.min||0),0);
    const TY={none:'No slide',song:'Song',verse:'Scripture',ann:'Announcement',count:'Countdown'};
    const link=p=>p.type==='song'||p.type==='ann'?`<select data-f="link" aria-label="Slide"><option value="">Choose…</option>${D()[p.type==='song'?'songs':'anns'].map(x=>`<option value="${x.id}" ${x.id===p.link?'selected':''}>${esc(x.title)}</option>`).join('')}</select>`:p.type==='verse'?`<input data-f="link" value="${esc(p.link)}" placeholder="John 3:16" aria-label="Scripture">`:p.type==='count'?`<input data-f="link" type="number" min="1" value="${esc(p.link)}" aria-label="Countdown minutes">`:'';
    $('#main').innerHTML=`<section class="panel page" style="padding:18px"><div class="row wrap"><h2 class="grow" style="font-size:24px">Service planner</h2><button id="addI">${ico('add',20)}Add item</button></div>
    <label>Sermon topic<input id="topic" value="${esc(P.topic)}"></label>
    <table id="plan"><thead><tr><th>Order</th><th>Item</th><th>Type</th><th>Slide</th><th>Person</th><th>Minutes</th><th></th></tr></thead><tbody>${P.items.map((p,i)=>`<tr draggable="true" data-id="${p.id}"><td class="h"><div class="row">${ico('drag_indicator')}<span class="mono">${String(i+1).padStart(2,'0')}</span><button class="sq bare" data-up="${i}" aria-label="Move up" ${i?'':'disabled'}>${ico('arrow_upward',18)}</button><button class="sq bare" data-dn="${i}" aria-label="Move down" ${i<P.items.length-1?'':'disabled'}>${ico('arrow_downward',18)}</button></div></td><td><input data-f="title" value="${esc(p.title)}" aria-label="Item"></td><td><select data-f="type" aria-label="Type">${Object.entries(TY).map(([k,v])=>`<option value="${k}" ${k===p.type?'selected':''}>${v}</option>`).join('')}</select></td><td>${link(p)}</td><td><input data-f="who" value="${esc(p.who)}" placeholder="Name" aria-label="Person"></td><td><div class="st"><button class="sq" data-add="-1" aria-label="One minute less">${ico('remove',18)}</button><input data-f="min" type="number" min="0" value="${+p.min}" aria-label="Minutes"><button class="sq" data-add="1" aria-label="One minute more">${ico('add',18)}</button></div></td><td><button class="sq bare" data-rm="${i}" aria-label="Remove ${esc(p.title)}">${ico('delete',20)}</button></td></tr>`).join('')}</tbody></table>
    <div class="foot"><div id="tot"></div><button id="goL" class="go" style="min-height:60px;padding:0 28px;font-size:16px">${ico('play_arrow')}Start service</button></div></section>`;
    const total=()=>{const t=P.items.reduce((a,p)=>a+(+p.min||0),0),e=$('#tot'),end=new Date(Date.now()+t*60000).toTimeString().slice(0,5);e.innerHTML=`<span class="lab">Total time</span><b class="${t>120?'over':''}">${t>=60?Math.floor(t/60)+' h ':''}${t%60} min</b><span class="${t>120?'over':'dim'} small">${t>120?'This is over 2 hours. ':''}${P.items.length} items. Ends at ${end} if you start now.</span>`};total();
    $('#topic').oninput=e=>{P.topic=e.target.value;save()};
    $('#addI').onclick=()=>{P.items.push({id:uid(),title:'New item',type:'none',link:'',who:'',min:5});save();vPlan()};
    $('#goL').onclick=()=>{view='live';if(P.items[0])item={id:null,at:0};draw();if(P.items[0])pickItem(P.items[0].id)};
    const body=$('#plan tbody');let drag=null;
    body.oninput=e=>{const p=P.items.find(x=>x.id===e.target.closest('tr').dataset.id),f=e.target.dataset.f;if(!f)return;p[f]=e.target.value;if(f==='type')p.link='';save();if(f==='type')vPlan();else total()};
    body.onclick=e=>{const B=e.target.closest('button');if(!B)return;const d=B.dataset;if(d.add){const n=B.closest('tr').querySelector('[data-f=min]');n.value=Math.max(0,+n.value+ +d.add);n.dispatchEvent(new Event('input',{bubbles:true}))}const mv=(a,b)=>{P.items.splice(b,0,P.items.splice(a,1)[0]);save();vPlan()};if(d.up)mv(+d.up,d.up-1);if(d.dn)mv(+d.dn,+d.dn+1);if(d.rm){P.items.splice(d.rm,1);save();vPlan()}};
    body.ondragstart=e=>{if(/INPUT|SELECT/.test(document.activeElement.tagName)&&e.target.contains(document.activeElement)){e.preventDefault();return}drag=e.target.closest('tr');drag.classList.add('drag')};
    body.ondragover=e=>{e.preventDefault();const r=e.target.closest('tr');if(drag&&r&&r!==drag){const b=r.getBoundingClientRect();r[e.clientY<b.top+b.height/2?'before':'after'](drag)}};
    body.ondragend=()=>{if(!drag)return;P.items=[...body.children].map(r=>P.items.find(p=>p.id===r.dataset.id));drag=null;save();vPlan()};
  }

  /* media */
  function vMedia(){
    $('#main').innerHTML=`<div class="page panel" style="padding:18px"><div class="row wrap"><h2 class="grow" style="font-size:24px">Media</h2>${D().media.length?`<button id="upB" class="go">${ico('add',20)}Add pictures or videos</button>`:''}<input type="file" id="up" multiple accept="image/*,video/*" aria-label="Add pictures or videos" hidden></div><p class="dim">Files stay on this computer. Pick one as the background and it shows behind verses, songs and announcements.</p><div class="row" ${D().media.length?'':'hidden'}><input id="mq" placeholder="Search name or tag" aria-label="Search media">${set().bg?'<button id="nobg">Clear background</button>':''}</div><div id="mg" style="margin-top:14px"></div></div>`;
    const list=()=>{$('#mg').innerHTML=D().media.length?mediaGrid($('#mq').value.toLowerCase()):`<button class="drop" id="upB">${ico('perm_media',44)}<b>Add pictures or videos</b><span>Click to choose, or drop files anywhere on this page.</span></button>`;fillMedia($('#mg'))};list();$('#mq').oninput=list;
    if($('#nobg'))$('#nobg').onclick=()=>{set().bg='';save();vMedia()};
    $('#upB').onclick=()=>$('#up').click();const pg=$('#main').firstChild;pg.ondragover=e=>{e.preventDefault();pg.classList.add('over')};pg.ondragleave=e=>{if(!pg.contains(e.relatedTarget))pg.classList.remove('over')};pg.ondrop=e=>{e.preventDefault();pg.classList.remove('over');addUp([...e.dataTransfer.files].filter(f=>/^(image|video)\//.test(f.type)))};
    $('#up').onchange=e=>addUp([...e.target.files]);const addUp=async F=>{for(const f of F){const id=uid();try{await files.put(id,f)}catch{toast('No space left to save '+f.name);continue}D().media.unshift({id,name:f.name,video:f.type.startsWith('video'),tags:f.type.startsWith('video')?'video':'picture'})}save();vMedia()};
    $('#mg').onclick=async e=>{const d=e.target.dataset;if(d.bg){set().bg=set().bg===d.bg?'':d.bg;save();vMedia()}if(d.del){await files.del(d.del).catch(()=>{});D().media=D().media.filter(m=>m.id!==d.del);if(set().bg===d.del)set().bg='';save();vMedia()}};
    $('#mg').oninput=e=>{const m=D().media.find(m=>m.id===e.target.dataset.tag);if(m){m.tags=e.target.value;save()}};
  }

  /* services */
  function vArchive(){
    const row=(a,now)=>`<div class="panel"><div class="row wrap"><h3 class="grow">${esc(a.topic||'Service')} <span class="dim">${esc(a.date)}</span></h3>${now?'<button id="end" class="go">Finish and save service</button>':`<button data-dl="${a.id}">Download list</button><button class="bare" data-rma="${a.id}">Delete</button>`}</div><p>${a.log.map(l=>`${esc(l.t)} ${esc(l.name)}`).join(' · ')||'<span class="dim">Nothing sent live yet. Scriptures and songs appear here by themselves.</span>'}</p>${a.log.some(l=>l.type==='verse')?`<div class="row"><code class="grow">${esc(a.code)}</code><button data-cp="${esc(a.code)}">Copy code</button></div>`:''}</div>`;
    $('#main').innerHTML=`<div class="page narrow" style="max-width:980px"><h2 style="font-size:24px;margin-top:8px">Services</h2><p class="dim" style="margin:0">Every scripture and song you send live is saved. Share the Sunday Link code and members get the scriptures in their notes.</p>${row({topic:D().plan.topic,date:'Today',log:D().log,code:code()},true)}${D().archive.map(a=>row(a)).join('')}</div>`;
    $('#end').onclick=()=>{if(!D().log.length)return toast('Nothing has been sent live yet.');D().archive.unshift({id:uid(),topic:D().plan.topic,date:today(),log:D().log,code:code()});D().log=[];save();vArchive();toast('Service saved.')};
    $('#main').firstChild.onclick=async e=>{const d=e.target.closest('button')?.dataset||{};if(d.cp)copy(d.cp,'Copied. Members paste it in Notes on their phone.');if(d.rma){D().archive=D().archive.filter(a=>a.id!==d.rma);save();vArchive()}
      if(d.dl){const a=D().archive.find(a=>a.id===d.dl);if(!await Rubix.download('service '+a.date+'.txt',`${a.topic}\n${a.date}\n\n`+a.log.map(l=>l.t+'  '+l.name).join('\n')))toast('Download was not allowed here.')}};
  }

  /* settings */
  function vSetup(){
    const s=set();
    $('#main').innerHTML=`<div class="page setup"><div class="row"><h2 class="grow" style="font-size:24px">Settings</h2>${Rubix.hub()?'<button id="c-hub">Switch to the Personal app</button>':''}</div>
    ${Rubix.install.can()?`<div class="panel"><h3>Install Media Team on this device</h3>${Rubix.install.html()}</div>`:''}
    <div class="groups"><section class="panel"><h2>Church and look</h2><label>Look<select id="c-theme">${[['dark','Dark, best for a dark room'],['light','Light, best for a bright room'],['auto','Same as this computer']].map(([k,v])=>`<option value="${k}" ${k===s.theme?'selected':''}>${v}</option>`).join('')}</select></label>
    <label>Church name on the logo screen<input id="c-church" value="${esc(s.church)}"></label>
    <label>Address of your Personal app, for the scan code<input id="c-link" type="url" value="${esc(s.link)}" placeholder="${esc(memberLink()||'https://yourname.github.io/church/personal/')}"></label>
    </section><section class="panel"><h2>Listening</h2><label>Listening accent<select id="c-lang">${Object.entries({'en-GH':'English, Ghana','en-NG':'English, Nigeria','en-GB':'English, UK','en-US':'English, US','en-ZA':'English, South Africa','en-KE':'English, Kenya'}).map(([k,v])=>`<option value="${k}" ${k===s.lang?'selected':''}>${v}</option>`).join('')}</select></label>
    <label class="check"><input type="checkbox" id="c-follow" ${s.follow!==false?'checked':''}>Follow the singing and change lyric slides by itself. Back and Next always work.</label>
    <label class="check"><input type="checkbox" id="c-voice" ${s.voice?'checked':''}>Move slides when the preacher says "next slide" or "next verse"</label>
    </section><section class="panel"><h2>Slides and timer</h2><label>Change between slides<select id="c-fx">${['fade','cut','slide'].map(x=>`<option value="${x}" ${x===s.fx?'selected':''}>${x[0].toUpperCase()+x.slice(1)}</option>`).join('')}</select></label>
    <div class="row"><label class="grow">Lines on each lyric slide<input id="c-lines" type="number" min="1" max="8" value="${+s.lines}"></label><label class="grow">Pastor's timer, minutes<input id="c-sermon" type="number" min="1" value="${+s.sermon}"></label></div>
    <label class="check"><input type="checkbox" id="c-green" ${s.green?'checked':''}>Green behind lower thirds, for OBS chroma key</label>
    ${s.liveCode?`</section><section class="panel"><h2>Phones in church</h2><div class="row"><span class="grow">Code for members' phones: <b>${Live.pretty(s.liveCode)}</b><br><span class="dim small">It stays the same, so members scan once. Make a new one if it reaches the wrong people.</span></span><button id="c-new">New code</button></div>`:''}
    </section><section class="panel"><h2>Bible versions</h2><p class="dim" style="margin:0">KJV, BSB, WEB, ASV and YLT are included in full and free to use. For NIV, choose NIV on the Live screen and add the verses your pastor uses. If you have a publisher's permission for a full version, add it here as a text file with one verse on each line, like this: John 3:16 then a space and the verse.</p>
    ${D().versions.map(v=>`<div class="row"><span class="grow">${esc(v)}</span><button class="bare" data-rv="${esc(v)}">Remove</button></div>`).join('')}
    <div class="row wrap"><input id="vn" placeholder="Short name, such as TWI" aria-label="Version short name" maxlength="8" style="flex:1 1 180px"><input type="file" id="vf" accept=".txt,.csv,.tsv" aria-label="Bible text file" style="flex:1 1 220px"></div></section></div></div>`;
    for(const k of['church','lang','fx','lines','sermon'])$('#c-'+k).onchange=e=>{let v=e.target.value;if(k==='lines'||k==='sermon')v=Math.max(1,+v||1);s[k]=v;if(k==='sermon'&&!timer.at)timer.min=v;save()};
    Rubix.install.bind(draw);
    if($('#c-new'))$('#c-new').onclick=()=>{const on=!!cast;if(on)endCast(true);s.liveCode=Live.newCode();save();vSetup();if(on)startCast();toast('New code made. Members need to scan again.')};
    if($('#c-hub'))$('#c-hub').onclick=Rubix.leave;
    $('#c-theme').onchange=e=>{s.theme=e.target.value;save();UI.theme(s.theme);draw()};
    $('#c-link').onchange=e=>{let v=e.target.value.trim();if(v&&!/^https?:\/\//.test(v))v='https://'+v;s.link=v.split('#')[0];e.target.value=s.link;save()};
    for(const k of['follow','voice','green'])$('#c-'+k).onchange=e=>{s[k]=e.target.checked;save()};
    $('#vf').onchange=async e=>{const n=$('#vn').value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(!n||Rubix.BIBLES[n]){toast(n?n+' is already included.':'Type a short name first, then choose the file.');e.target.value='';return}
      const arr=[];let c=0;for(const l of(await e.target.files[0].text()).split(/\r?\n/)){const m=l.match(/^\W*(.+?\d+\s*:\s*\d+)[\s,;:|"-]+(.+?)"?\s*$/);const r=m&&SC.parse(m[1])[0];if(r){arr[r.start]=m[2];c++}}
      if(!c)return toast('No verses found. Each line must start with a reference like John 3:16.');
      await files.put('bible-'+n,arr);RUBIX_BIBLE[n]=arr;if(n==='NIV')s.nivFull=true;if(!D().versions.includes(n))D().versions.push(n);save();vSetup();toast(c.toLocaleString()+' verses added as '+n)};
    $('#main').firstChild.onclick=async e=>{const v=e.target.dataset.rv;if(v){await files.del('bible-'+v).catch(()=>{});D().versions=D().versions.filter(x=>x!==v);if(v==='NIV')s.nivFull=false;delete RUBIX_BIBLE[v];if(s.version===v)s.version='KJV';if(s.second===v)s.second='BSB';save();vSetup()}};
  }

  prev={type:'verse',i:SC.parse('John 3:16')[0].start};live={type:'logo'};draw();
  try{if(!hosted&&sessionStorage.getItem('rubix-sharing'))startCast()}catch{}
  (async()=>{try{await Promise.all([Rubix.bible('KJV'),Rubix.bible('BSB')]);
    await Promise.all([set().version,set().second].map(v=>Rubix.bible(v).catch(()=>{})));
    for(const v of new Set(['NIV',...D().versions])){const a=await files.get('bible-'+v).catch(()=>null);if(a)RUBIX_BIBLE[v]=a}
    ready=true;if(view==='live'){send();drawTray();drawHeard()}setTimeout(()=>SC.build(),300);
    if(!hosted&&navigator.serviceWorker)setTimeout(async()=>{if(navigator.serviceWorker.controller)for(const v in Rubix.BIBLES)await fetch('bible/'+v.toLowerCase()+'.js').catch(()=>{})},9000)}catch{toast('The Bible did not load. Check your internet and reload.')}})();
}
}
