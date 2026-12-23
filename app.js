{
const CH=/\[([A-G][#b]?(?:maj|min|m|sus|add|dim|aug)?\d*(?:\/[A-G][#b]?)?)\]/g;
const {esc,uid,today,files,hosted}=Rubix, $=s=>document.querySelector(s), SC=window.Scripture;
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
  set:{church:'RUBIX CHURCH',link:'',version:'KJV',second:'BSB',two:false,fx:'fade',lang:'en-GH',voice:false,green:false,lines:4,sermon:40,bg:''},
  songs:[{id:'s1',title:'Amazing Grace',by:'John Newton',key:'G',text:HYMN1},{id:'s2',title:'Blessed Assurance',by:'Fanny Crosby',key:'D',text:HYMN2}],
  anns:[{id:'a1',title:'Welcome to church',body:'We are glad you are here'},{id:'a2',title:'Offering',body:'God loves a cheerful giver\n2 Corinthians 9:7'},{id:'a3',title:'Walking by Faith',body:'Sunday sermon'}],
  media:[],versions:[],
  plan:{topic:'Walking by Faith',items:[
    {id:'p1',title:'Countdown',type:'count',link:'5',who:'Media',min:5},{id:'p2',title:'Welcome',type:'ann',link:'a1',who:'Host',min:5},
    {id:'p3',title:'Praise & Worship',type:'song',link:'s1',who:'Choir',min:25},{id:'p4',title:'Scripture Reading',type:'verse',link:'Hebrews 11:1-6',who:'Reader',min:5},
    {id:'p5',title:'Sermon',type:'ann',link:'a3',who:'Pastor',min:40},{id:'p6',title:'Offering',type:'ann',link:'a2',who:'Ushers',min:10}]},
  log:[],archive:[]
};
const store=Rubix.open('rubix-media-v1',DEF,()=>{cur=null;draw()});
const D=()=>store.data, save=()=>store.save();

/* ---------- slides ---------- */
const fit=(t,two)=>{const l=Math.max(12,t.length);return Math.min(two?4.6:6.2,(two?45:64)/Math.sqrt(l))};
const songFit=t=>{const L=t.split('\n'),m=Math.max(...L.map(x=>x.length),1);return Math.min(5.6,170/m,36/(L.length*1.24))};
const mmss=s=>{const n=s<0,a=Math.abs(Math.round(s)),h=Math.floor(a/3600);return(n?'-':'')+(h?h+':'+String(Math.floor(a%3600/60)).padStart(2,'0'):Math.floor(a/60))+':'+String(a%60).padStart(2,'0')};
async function paint(el,s,fx){
  el.className='slide'+(s?.lower?' lower'+(s.green?' key':''):'')+(fx?' fx-'+fx:'');
  let h='';
  if(!s||s.kind==='black'){el.innerHTML='';return}
  if(s.kind==='verse'){const two=s.cols.length>1&&!s.lower;
    h=two?`<div class="two">${s.cols.map(c=>`<div><div class="t" style="font-size:${fit(c.text,1)}cqw">${esc(c.text)}</div><div class="f">${esc(s.label+' '+c.ver)}</div></div>`).join('')}</div>`
      :`<div class="t" style="font-size:${s.lower?Math.min(3,34/Math.sqrt(s.cols[0].text.length)):fit(s.cols[0].text)}cqw">${esc(s.cols[0].text)}</div><div class="f">${esc(s.label+' '+s.cols[0].ver)}</div>`}
  if(s.kind==='song')h=`<div class="t" style="font-size:${s.lower?2.6:songFit(s.text)}cqw">${esc(s.text)}</div>`;
  if(s.kind==='ann')h=`<div class="title" style="${s.lower?'font-size:4cqw':''}">${esc(s.title)}</div><div class="body" style="font-size:${s.lower?2.4:Math.min(3.6,46/Math.sqrt(Math.max(1,s.body.length)))}cqw">${esc(s.body)}</div>`;
  if(s.kind==='count')h=`<div class="body">${esc(s.label)}</div><div class="big" data-to="${+s.to}">${mmss(Math.max(0,(s.to-Date.now())/1000))}</div>`;
  if(s.kind==='qr')h=`<div class="title" style="font-size:4.6cqw">Take today's word home</div><svg viewBox="0 0 ${+s.n+8} ${+s.n+8}" style="width:29cqw;height:29cqw;background:#fff" shape-rendering="crispEdges"><path d="${esc(s.path)}" fill="#000"/></svg><div class="f">${esc(s.label)}</div>`;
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
if(role==='output'||role==='stage'){
  $('#app').remove(); document.title='RUBIX '+(role==='output'?'projector':'stage display');
  const box=document.createElement('div'); document.body.append(box);
  if(role==='output'){box.className='full';box.innerHTML='<div class="slide"></div>';box.onclick=()=>document.documentElement.requestFullscreen?.().catch(()=>{})}
  else box.className='stage';
  let last='',st=null;
  chan?.addEventListener('message',e=>{if(e.data.type!=='state')return;st=e.data;
    if(role==='output'){const k=JSON.stringify(st.live);if(k!==last){last=k;paint(box.firstChild,st.live,st.fx)}}else drawStage(box,st)});
  chan?.postMessage({type:'hello'});
  if(role==='stage')setInterval(()=>st&&drawStage(box,st),500);
  addEventListener('keydown',e=>chan?.postMessage({type:'key',key:e.key}));
}else start();
function drawStage(el,s){
  const left=s.timer.at?s.timer.min*60-(Date.now()-s.timer.at)/1000:s.timer.min*60, now=new Date().toTimeString().slice(0,5);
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
  const vers=()=>['KJV','BSB',...D().versions];

  // A "source" is something that can be shown and stepped through: {type,...}
  function songSlides(s){
    const out=[];let name='Verse',buf=[];
    const flush=()=>{const L=buf.join('\n').trim().split('\n').filter((x,i,a)=>x.trim());for(let i=0;i<L.length;i+=+set().lines)out.push({name:name+(L.length>set().lines?' ('+(i/set().lines+1)+')':''),raw:L.slice(i,i+ +set().lines).join('\n')});buf=[]};
    for(const l of s.text.split('\n')){const h=l.trim().match(/^\[([^\]]{3,})\]$/);if(h&&!CH.test(l.trim())){flush();name=h[1]}else if(!l.trim()&&buf.length){flush()}else buf.push(l);CH.lastIndex=0}
    flush();return out.map(o=>({...o,text:o.raw.replace(CH,'').trim()}));
  }
  const bgOf=()=>{const m=D().media.find(m=>m.id===set().bg);return m?{bg:m.id,bgv:m.video}:{}};
  function slide(src){
    if(!src)return null; const lo={lower:!!src.lower,green:set().green};
    if(src.type==='verse'){const r=SC.fromIndex(src.i),v=[src.ver||set().version];if(set().two&&set().second&&set().second!==v[0])v.push(set().second);
      return{kind:'verse',label:r.label,cols:v.map(x=>({ver:x,text:SC.text(r,x)||(ready?'(This verse is not in '+x+')':'Loading the Bible…')})),...bgOf(),...lo}}
    if(src.type==='song'){const s=D().songs.find(x=>x.id===src.id),p=s&&songSlides(s)[src.n];return p?{kind:'song',text:p.text,...bgOf(),...lo}:null}
    if(src.type==='ann'){const a=D().anns.find(x=>x.id===src.id);return a?{kind:'ann',title:a.title,body:a.body,...bgOf(),...lo}:null}
    if(src.type==='count')return{kind:'count',to:src.to||Date.now()+src.min*60000,label:src.label||'Service starts in',...bgOf()};
    if(src.type==='media'){const m=D().media.find(x=>x.id===src.id);return m?{kind:'media',id:m.id,video:m.video,sound:src.sound}:null}
    if(src.type==='qr'){const q=qr(memberLink()+'#'+code()),n=D().log.filter(l=>l.type==='verse').length;return{kind:'qr',...q,label:[D().plan.topic,n+' scripture'+(n===1?'':'s')+' from today. Scan with your camera.'].filter(Boolean).join(', ')}}
    if(src.type==='logo')return{kind:'logo',church:set().church};
  }
  function step(src,d){
    if(!src)return null;
    if(src.type==='verse'){const i=src.i+d;return i<0||i>31101?null:{...src,i}}
    if(src.type==='song'){const s=D().songs.find(x=>x.id===src.id),n=src.n+d;return s&&n>=0&&n<songSlides(s).length?{...src,n}:null}
    return null;
  }
  const plain=s=>!s?'':s.kind==='verse'?s.cols[0].text+'\n'+s.label:s.kind==='song'?s.text:s.kind==='ann'?s.title+'\n'+s.body:s.kind==='count'?s.label:s.kind==='qr'?'Scan to get today\'s scriptures':'';
  function send(){
    const out=black?{kind:'black'}:slide(live)?{...slide(live),sound:true}:{kind:'black'};
    const n=step(live,1), msg={type:'state',live:out,fx:set().fx==='cut'?'':set().fx,now:plain(slide(live)),next:plain(slide(n)),timer};
    if(!rehearse){chan?.postMessage(msg);lastMsg=msg}
    tellRemote(msg);
    if(view==='live'){paintLive(out,msg)}
    if(full&&!rehearse)paint(full.firstChild,out,msg.fx);
  }
  let lastLive='';
  function paintLive(out,msg){
    const a=$('#pv'),b=$('#lv');if(!a)return;
    paint(a,slide(prev));const k=JSON.stringify(out);if(k!==lastLive||!b.innerHTML){lastLive=k;paint(b,{...out,sound:false},msg.fx)}
    $('#pvName').textContent=name(prev);$('#lvName').textContent=black?'Black screen':name(live);
    $('#stagePrev').innerHTML=`<p style="margin:0">${esc(msg.next?msg.next.slice(0,130):'Nothing after this')}</p>`;
    $('#takeBtn').disabled=!prev;
  }
  const name=s=>!s?'Empty':s.type==='verse'?SC.fromIndex(s.i).label:s.type==='song'?(D().songs.find(x=>x.id===s.id)?.title||''):s.type==='ann'?(D().anns.find(x=>x.id===s.id)?.title||''):s.type==='count'?'Countdown':s.type==='logo'?'Logo':s.type==='qr'?'Scan code':'Media';
  function preview(src){prev=src;if(src?.type==='verse'){const r=SC.fromIndex(src.i);bible={b:r.b,c:r.c,v:r.v}}if(src?.type==='song')songSel=src.id;send();drawTray()}
  function go(src){
    live=src.type==='count'&&!src.to?{...src,to:Date.now()+src.min*60000}:src;black=false;
    const lab=src.type==='verse'||src.type==='song'?name(src):null;
    if(lab&&!rehearse&&!(D().log.some(l=>l.name===lab)))
      {D().log.push({t:new Date().toTimeString().slice(0,5),type:src.type,name:lab});save()}
    if(src.type==='verse')lastRef=SC.fromIndex(src.i);
    const n=step(src,1);if(n)prev=n;
    send();drawTray();drawDock();count();
  }
  const count=()=>{const e=$('#linkN');if(e)e.textContent=D().log.filter(l=>l.type==='verse').length+' scriptures used so far'};
  function move(d){const n=step(live,d);if(n)go(n)}

  /* detection */
  function detect(text,typed){
    const tail=typed?text:text.split(' ').slice(-30).join(' ');let hits=[];
    const refs=SC.parse(tail);
    if(refs.length){const r=refs.at(-1);hits=[{i:r.start,label:r.label,score:!typed&&r.whole&&!/chapter|psalm/i.test(tail)?.7:.99,ver:set().version,why:'Reference'}]}
    else{
      const m=!typed&&lastRef&&SC.clean(tail).match(/\bverse (\d+)(?!.*\bverse \d)/);
      if(m&&+m[1]>=1&&+m[1]<=SC.COUNTS[lastRef.b][lastRef.c-1]){const r=SC.mk(lastRef.b,lastRef.c,+m[1],+m[1]);hits=[{i:r.start,label:r.label,score:.95,ver:set().version,why:'Same chapter'}]}
      else if(ready)hits=SC.quote(tail).filter(q=>q.score>=(typed?.3:.5)).map(q=>({i:q.ref.start,label:q.ref.label,score:q.score,ver:q.ver,why:'Quote'}));
    }
    hits=hits.filter(h=>typed||!(ignored[h.label]>Date.now()));
    if(!hits.length){if(typed){pend=null;drawHeard();toast(ready?'No verse found. Try a reference like John 3:16.':'The Bible is still loading. Try again in a moment.')}return}
    const sure=hits[0].score>=.75&&(!hits[1]||hits[0].score-hits[1].score>=.12);
    const key=hits.map(h=>h.label).join();if(pend?.key===key&&pend.sure===sure)return;
    pend={key,sure,hits:sure?[hits[0]]:hits};drawHeard();
    if(sure)preview({type:'verse',i:hits[0].i});
  }
  function accept(n=0){if(!pend)return;const h=pend.hits[n];if(!h)return;ignored[h.label]=Date.now()+45000;heard='';pend=null;go({type:'verse',i:h.i});drawHeard()}
  function dismiss(){if(!pend)return;for(const h of pend.hits)ignored[h.label]=Date.now()+45000;heard='';pend=null;drawHeard()}
  function take(){if(pend?.sure)accept(0);else if(prev)go(prev)}

  /* microphone */
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  function listen(on){
    want=on;
    if(!on){rec?.stop();mic('Not listening',false);return}
    if(!SR){want=false;toast('This browser cannot listen. Use Chrome or Edge, or type what you hear.');return}
    rec=new SR();rec.continuous=true;rec.interimResults=true;rec.lang=set().lang;let done='';
    rec.onstart=()=>mic('Listening',true);
    rec.onresult=e=>{let part='';
      for(let i=e.resultIndex;i<e.results.length;i++){const t=e.results[i][0].transcript;
        if(e.results[i].isFinal){heard=(heard+' '+t.trim()).split(' ').slice(-45).join(' ');
          if(set().voice&&/\bnext (slide|verse)\W*$/i.test(t)){move(1);heard=''}
          else if(set().voice&&/\b(previous (slide|verse)|go back)\W*$/i.test(t)){move(-1);heard=''}
        }else part+=t}
      const all=(heard+' '+part).trim();const w=$('#words');if(w)w.textContent=all.split(' ').slice(-24).join(' ');if(all)detect(all)};
    rec.onerror=e=>{if(['not-allowed','service-not-allowed','audio-capture'].includes(e.error)){want=false;mic('Mic blocked',false);toast(hosted?'The microphone is not available here. Open the app in Chrome from your own site, or type what you hear.':'Allow the microphone in your browser, then press Listen again.')}else if(e.error==='network')toast('Speech needs internet. You can still type what you hear.')};
    rec.onend=()=>{if(want)setTimeout(()=>{try{want&&rec.start()}catch{}},250);else mic('Not listening',false)};
    try{rec.start()}catch{mic('Not listening',false)}
  }
  function mic(t,on){$('#micText').textContent=t;$('#mic').classList.toggle('hearing',on);$('#micBtn').textContent=on?'Stop':'Listen'}
  $('#micBtn').onclick=()=>listen(!want);

  /* drawing */
  const VIEWS={live:'Live',songs:'Songs',plan:'Planner',media:'Media',archive:'Services',setup:'Settings'};
  function drawNav(){$('#nav').innerHTML=Object.entries(VIEWS).map(([k,v])=>`<button data-v="${k}" class="${k===view?'on':''}">${v}</button>`).join('')}
  $('#nav').onclick=e=>{const v=e.target.dataset.v;if(v){view=v;draw()}};
  window.draw=draw;
  function draw(){lastLive='';drawNav();$('#dock').hidden=view!=='live';({live:vLive,songs:vSongs,plan:vPlan,media:vMedia,archive:vArchive,setup:vSetup})[view]()}

  function vLive(){
    $('#main').innerHTML=`<div id="live">
    <aside id="order"><h3>Order of service</h3><ol></ol></aside>
    <section>
      <div id="screens"><div class="screen"><div class="cap"><span>Preview</span><span class="dim small" id="pvName"></span></div><div class="slide" id="pv"></div></div>
      <div class="screen isl"><div class="cap"><span class="tag">LIVE</span><span class="dim small" id="lvName"></span></div><div class="slide" id="lv"></div></div></div>
      <div id="take"><button data-a="back">Back<kbd>←</kbd></button><button class="go" id="takeBtn" data-a="take">Send preview live<kbd>Space</kbd></button><button data-a="next">Next<kbd>→</kbd></button></div>
      <div id="heard"></div><div id="tray"></div>
    </section>
    <aside id="side">
      <div class="stack" style="gap:8px"><h3>Screens</h3><button data-a="out">Open projector</button><button data-a="stage">Open stage display</button><button data-a="remote">Phone remote</button><button data-a="rehearse" class="${rehearse?'on':''}">${rehearse?'End rehearsal':'Rehearse'}</button></div>
      <div class="stack" style="gap:8px"><h3>Bible version</h3><div class="row wrap" id="vers"></div>
      <label class="check"><input type="checkbox" id="two" ${set().two?'checked':''}>Show 2 versions</label><select id="second" aria-label="Second version" ${set().two?'':'hidden'}>${vers().map(v=>`<option ${v===set().second?'selected':''}>${esc(v)}</option>`).join('')}</select></div>
      <div><h3 style="margin-bottom:6px">Pastor's timer</h3><div class="row"><b id="tm" style="font:800 30px Archivo,Inter,sans-serif;flex:1"></b><button data-a="timer">${timer.at?'Reset':'Start'}</button></div></div>
      <div><h3 style="margin-bottom:6px">Next on stage</h3><div id="stagePrev" class="dim small"></div></div>
      <div><h3 style="margin-bottom:6px">Sunday Link</h3><p class="dim small" id="linkN" style="margin:0 0 8px"></p><div class="stack" style="gap:8px"><button data-a="qr">Show scan code</button><button data-a="link">Copy code for members</button></div></div>
    </aside></div>`;
    drawVers();drawOrder();drawHeard();drawTray();drawDock();send();count();tick();
    $('#two').onchange=e=>{set().two=e.target.checked;$('#second').hidden=!set().two;save();send()};
    $('#second').onchange=e=>{set().second=e.target.value;save();send()};
  }
  const drawVers=()=>$('#vers').innerHTML=vers().map(v=>`<button data-ver="${esc(v)}" class="${v===set().version?'on':''}">${esc(v)}</button>`).join('');
  function drawOrder(){$('#order ol').innerHTML=D().plan.items.map(p=>`<li class="${item.id===p.id?'cur':''}"><button data-item="${p.id}"><span>${esc(p.title)}</span><span class="dim" ${item.id===p.id?'id="itemT"':''}>${+p.min} min</span><span class="small">${esc(p.who)}</span></button></li>`).join('')||'<li class="dim">Add items in the Planner.</li>'}
  function drawHeard(){
    const h=$('#heard');if(!h)return;const typed=$('#find')?.value||'',had=document.activeElement?.id==='find';
    h.className=pend?'hit':'';const tb=$('#takeBtn');tb.className=pend?.sure?'':'go';tb.innerHTML='Send preview live'+(pend?.sure?'':'<kbd>Space</kbd>');
    let m='';
    if(pend?.sure){const x=pend.hits[0];m=`<div id="match"><div class="v"><b>${esc(x.label)}</b> <span class="dim">${esc(x.why)}, ${Math.round(x.score*100)}% match</span><p>${esc(ready?SC.text(SC.fromIndex(x.i),set().version):'')}</p></div><button class="go" data-a="accept" style="min-height:56px;padding:0 24px">Send live<kbd>Space</kbd></button><button class="bare" data-a="dismiss">Dismiss<kbd>Esc</kbd></button></div>`}
    else if(pend)m=`<div id="opts"><div class="row"><span class="grow">Not sure which verse. Pick one or search.</span><button class="bare" data-a="dismiss">Dismiss<kbd>Esc</kbd></button></div>${pend.hits.map((x,n)=>`<button data-opt="${n}"><b>${n+1}</b><b>${esc(x.label)}</b><span>${esc(SC.text(SC.fromIndex(x.i),x.ver))}</span><span>${Math.round(x.score*100)}%</span></button>`).join('')}</div>`;
    h.innerHTML=`<div id="words">${esc(heard||(want?'Waiting for the preacher…':'Press Listen to follow the preacher, or type below.'))}</div>
      <form class="row" id="findF" style="margin-top:8px"><input id="find" placeholder="John 3:16, or: for God so loved the world" aria-label="Find a verse" autocomplete="off"><button>Find<kbd>/</kbd></button></form>${m}`;
    $('#find').value=typed;if(had)$('#find').focus();
    $('#findF').onsubmit=e=>{e.preventDefault();const v=$('#find').value.trim();if(!v)return;$('#find').blur();pend=null;detect(v,true)};
  }
  const TABS={bible:'Bible',song:'Lyrics',media:'Media',ann:'Announcements',count:'Countdown'};
  let lower=false;
  function drawDock(){$('#dock').innerHTML=Object.entries(TABS).map(([k,v])=>`<button data-t="${k}" class="${tab===k?'on':''}">${v}</button>`).join('')+`<button data-a="lower" class="${lower?'on':''}">Lower third</button><button data-a="logo">Logo<kbd>L</kbd></button><button data-a="black" class="blk ${black?'on':''}">Black screen<kbd>B</kbd></button>`}
  function drawTray(){
    const t=$('#tray');if(!t)return;const y=t.parentElement.scrollTop;
    if(tab==='bible'){const n=SC.COUNTS[bible.b][bible.c-1],s=SC.START[bible.b][bible.c-1];
      t.innerHTML=`<div class="row"><select id="bb" aria-label="Book">${SC.NAMES.map((x,i)=>`<option value="${i}" ${i===bible.b?'selected':''}>${x}</option>`).join('')}</select><select id="bc" aria-label="Chapter">${SC.COUNTS[bible.b].map((_,i)=>`<option ${i+1===bible.c?'selected':''}>${i+1}</option>`).join('')}</select></div><div class="verses">${Array.from({length:n},(_,i)=>`<button data-verse="${s+i}" class="${prev?.type==='verse'&&prev.i===s+i?'on':''}"><b>${i+1}</b>${esc(ready?SC.text(SC.fromIndex(s+i),set().version):'…')}</button>`).join('')}</div>`;
      $('#bb').onchange=e=>{bible={b:+e.target.value,c:1,v:1};drawTray()};$('#bc').onchange=e=>{bible={...bible,c:+e.target.value,v:1};drawTray()}}
    if(tab==='song'){const s=D().songs.find(x=>x.id===songSel);
      t.innerHTML=`<div class="row"><select id="ss" aria-label="Song">${D().songs.map(x=>`<option value="${x.id}" ${x.id===songSel?'selected':''}>${esc(x.title)}</option>`).join('')}</select></div><div class="thumbs" style="margin-top:12px">${s?songSlides(s).map((p,n)=>`<button class="thumb ${prev?.type==='song'&&prev.id===s.id&&prev.n===n?'sel':''}" data-song="${n}"><div class="slide"><div class="in"><div class="t" style="font-size:${songFit(p.text)}cqw">${esc(p.text)}</div></div></div><span class="n">${esc(p.name)}</span></button>`).join(''):''}</div>`;
      $('#ss').onchange=e=>{songSel=e.target.value;drawTray()}}
    if(tab==='media'){t.innerHTML=D().media.length?mediaGrid():'<p class="dim">No pictures or videos yet. Add them in Media.</p>';fillMedia(t)}
    if(tab==='ann')t.innerHTML=`<div class="thumbs">${D().anns.map(a=>`<button class="thumb" data-ann="${a.id}"><div class="slide"><div class="in"><div class="title">${esc(a.title)}</div><div class="body">${esc(a.body)}</div></div></div><span class="n">${esc(a.title)}</span></button>`).join('')}</div><form id="af" class="row wrap" style="margin-top:14px"><input id="at" placeholder="Title" aria-label="Title" style="flex:1 1 160px"><input id="ab" placeholder="Second line" aria-label="Second line" style="flex:2 1 200px"><button>Add slide</button></form><form id="tf" class="stack" style="margin-top:18px;gap:8px"><h3>Testimony slide</h3><textarea id="tt" rows="3" aria-label="Testimony" placeholder="Paste a testimony that the member agreed to share"></textarea><div class="row"><input id="tn" placeholder="First name, or leave empty" aria-label="First name"><button style="white-space:nowrap">Add testimony</button></div></form>`,$('#tf').onsubmit=e=>{e.preventDefault();const t=$('#tt').value.trim().slice(0,420);if(!t)return;const a={id:uid(),title:'Testimony',body:t+($('#tn').value.trim()?'\n'+$('#tn').value.trim():'')};D().anns.push(a);save();preview({type:'ann',id:a.id})},$('#af').onsubmit=e=>{e.preventDefault();if(!$('#at').value.trim())return;const a={id:uid(),title:$('#at').value,body:$('#ab').value};D().anns.push(a);save();preview({type:'ann',id:a.id,lower})};
    if(tab==='count')t.innerHTML=`<div class="row wrap">${[1,3,5,10,15,30].map(m=>`<button data-min="${m}">${m} min</button>`).join('')}</div><label style="margin-top:12px">Words above the clock<input id="cl" value="Service starts in"></label>`;
    t.parentElement.scrollTop=y;
  }
  const mediaGrid=x=>`<div class="thumbs">${D().media.filter(m=>!x||(m.name+' '+m.tags).toLowerCase().includes(x)).map(m=>`<div><button class="thumb" style="width:100%" data-med="${m.id}"><div class="slide" data-fill="${m.id}" data-vid="${m.video?1:''}"></div><span class="n">${esc(m.name)}</span></button>${view==='media'?`<div class="row wrap" style="margin-top:6px"><button data-bg="${m.id}" class="${set().bg===m.id?'on':''}">Background</button><button class="bare" data-del="${m.id}">Delete</button></div><input data-tag="${m.id}" value="${esc(m.tags)}" placeholder="Tags" aria-label="Tags for ${esc(m.name)}" style="margin-top:6px">`:''}</div>`).join('')}</div>`;
  async function fillMedia(el){for(const x of el.querySelectorAll('[data-fill]')){const u=await files.url(x.dataset.fill).catch(()=>'');if(u)x.innerHTML=x.dataset.vid?`<video class="bg" src="${u}#t=1" muted preload="metadata"></video>`:`<img class="bg" src="${u}" alt="">`}}

  function pickItem(id){const p=D().plan.items.find(x=>x.id===id);if(!p)return;item={id,at:Date.now()};
    if(p.type==='song'){tab='song';preview({type:'song',id:p.link,n:0})}
    else if(p.type==='verse'){const r=SC.parse(p.link)[0];tab='bible';if(r)preview({type:'verse',i:r.start});else toast('Check the scripture for this item in the Planner.')}
    else if(p.type==='ann'){tab='ann';preview({type:'ann',id:p.link})}
    else if(p.type==='count'){tab='count';preview({type:'count',min:+p.link||5})}
    drawOrder();drawDock();drawTray()}
  let rehearse=false,lastMsg=null,saved=null;
  const memberLink=()=>set().link||(hosted?'':new URL('../personal/',location.href.split('#')[0]).href);
  function qr(text){const q=qrcode(0,'L');q.addData(text);q.make();const n=q.getModuleCount();let p='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))p+=`M${x+4} ${y+4}h1v1h-1z`;return{n,path:p}}
  function setRehearse(on){
    if(on)saved={live,black,timer};else if(saved){({live,black,timer}=saved);saved=null}
    rehearse=on;document.body.classList.toggle('rehearse',on);draw();toast(on?'Rehearsal is on. The projector stays as it is.':'Rehearsal ended. You are live again.');
  }
  /* Phone remote: a direct link between this computer and the phone. The long random name is the key. */
  let peer=null,phones=new Set(),box=null;
  const tellRemote=m=>{for(const c of phones)if(c.open)c.send({now:m.now,next:m.next,black,rehearse})};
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
  const code=()=>SC.encodeService({d:today(),t:D().plan.topic,c:set().church,s:D().log.filter(l=>l.type==='verse').map(l=>l.name)});
  async function copy(t,msg){try{await navigator.clipboard.writeText(t);toast(msg)}catch{toast('Copy was blocked. Select the code and copy it by hand in Services.')}}
  function openWin(kind){
    const w=(()=>{try{return hosted?null:window.open(location.pathname+'#'+kind,'rubix-'+kind,'width=1280,height=720')}catch{return null}})();
    if(w){toast(kind==='output'?'Drag this window to the projector, then click it to fill the screen.':'Drag this window to the pastor\'s screen.');setTimeout(send,800);return}
    if(kind==='stage'){toast('A second window needs the version on your own site.');return}
    full=document.createElement('div');full.className='full';full.innerHTML='<div class="slide"></div>';full.onclick=close;document.body.append(full);full.requestFullscreen?.().catch(()=>{});send();toast('Click the screen to come back. The keys still work.');
  }
  const close=()=>{full?.remove();full=null;if(document.fullscreenElement)document.exitFullscreen()};
  document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&full)close()});

  const ACT={take,remote,rehearse:()=>setRehearse(!rehearse),qr:()=>{if(!D().log.some(l=>l.type==='verse'))return toast('Send a scripture live first.');if(!memberLink()){toast('Add the address of your Personal app in Settings first.');return}preview({type:'qr'});toast('The scan code is in Preview. Press Space to show it.')},next:()=>move(1),back:()=>move(-1),accept:()=>accept(0),dismiss,out:()=>openWin('output'),stage:()=>openWin('stage'),
    timer:()=>{timer={at:timer.at?0:Date.now(),min:+set().sermon};$('[data-a=timer]').textContent=timer.at?'Reset':'Start';tick();send()},
    link:()=>D().log.some(l=>l.type==='verse')?copy(code(),'Copied. Members paste it in Notes on their phone.'):toast('Send a scripture live first.'),
    logo:()=>go({type:'logo'}),black:()=>{black=!black;send();drawDock()},lower:()=>{lower=!lower;if(prev)prev={...prev,lower};send();drawDock()}};
  $('#app').addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(e.detail)b.blur();
    if(d.a&&ACT[d.a])return ACT[d.a]();
    if(d.t){tab=d.t;drawTray();drawDock();return}
    if(d.ver){set().version=d.ver;save();drawVers();drawTray();drawHeard();send();return}
    if(d.item)return pickItem(d.item);
    if(d.opt)return accept(+d.opt);
    if(d.verse)return preview({type:'verse',i:+d.verse,lower});
    if(d.song)return preview({type:'song',id:songSel,n:+d.song,lower});
    if(d.ann)return preview({type:'ann',id:d.ann,lower});
    if(d.min)return preview({type:'count',min:+d.min,label:$('#cl').value});
    if(d.med&&view==='live')return preview({type:'media',id:d.med});
  });
  $('#app').addEventListener('dblclick',e=>{if(e.target.closest('[data-verse],[data-song],[data-ann]')&&prev)go(prev)});
  function key(k){
    if(k===' '||k==='Spacebar'){take();return 1}if(k==='ArrowRight'||k==='PageDown'){move(1);return 1}if(k==='ArrowLeft'||k==='PageUp'){move(-1);return 1}
    if(k==='Escape'){full?close():dismiss();return 1}if(/^[1-3]$/.test(k)&&pend&&!pend.sure){accept(k-1);return 1}
    if(/^b$/i.test(k)){ACT.black();return 1}if(/^l$/i.test(k)){ACT.logo();return 1}if(k==='/'){$('#find')?.focus();return 1}
  }
  addEventListener('keydown',e=>{if(view!=='live'||e.ctrlKey||e.metaKey||e.altKey)return;const a=document.activeElement;
    if(/INPUT|TEXTAREA|SELECT/.test(a.tagName)&&a.type!=='checkbox'){if(e.key==='Escape')a.blur();return}
    if(e.key===' '&&a.tagName==='BUTTON')return; if(key(e.key))e.preventDefault()});
  chan?.addEventListener('message',e=>{if(e.data.type==='hello'){if(rehearse)chan.postMessage(lastMsg||{type:'state',live:{kind:'logo',church:set().church},fx:'',now:'',next:'',timer});else send()}if(e.data.type==='key'&&view==='live'&&e.data.key!=='/')key(e.data.key)});
  function tick(){$('#clock').textContent=new Date().toTimeString().slice(0,5);
    const t=$('#tm');if(t){const l=timer.at?timer.min*60-(Date.now()-timer.at)/1000:timer.min*60;t.textContent=mmss(l);t.className=l<0?'over':''}
    const i=$('#itemT');if(i&&item.at){const p=D().plan.items.find(x=>x.id===item.id),s=(Date.now()-item.at)/1000;if(p){i.textContent=mmss(s)+' / '+p.min;i.className=s>p.min*60?'over':'dim'}}}
  setInterval(tick,1000);

  /* songs */
  let chordView=false,q='';
  function vSongs(){
    const s=D().songs.find(x=>x.id===songSel)||D().songs[0];songSel=s?.id;
    $('#main').innerHTML=`<div class="page"><div class="row wrap"><h2 class="grow">Songs</h2><button id="newS" class="go">New song</button></div><div class="cols"><div><input id="sq" placeholder="Title, artist or a line" aria-label="Search songs" value="${esc(q)}"><div class="pick" id="sl"></div></div>
    ${s?`<div class="stack"><div class="row wrap"><label style="flex:2 1 200px">Title<input id="s-title" value="${esc(s.title)}"></label><label style="flex:1 1 140px">Artist<input id="s-by" value="${esc(s.by)}"></label><label style="flex:0 1 80px">Key<input id="s-key" value="${esc(s.key)}"></label></div>
    <div class="row wrap"><button id="cv" class="${chordView?'on':''}">Chord view</button><button id="addP">Add to service</button><button id="toL">Open in Live</button><button id="delS" class="bare">Delete</button></div>
    ${chordView?`<div class="chords">${esc(s.text).replace(/\[([A-G][#b]?[a-z0-9/#]*)\]/g,'<i>$1</i>')}</div>`:`<label>Lyrics. Put [Verse 1] or [Chorus] on its own line, and chords like [G] before a word.<textarea id="s-text" rows="14">${esc(s.text)}</textarea></label>`}
    <div class="thumbs" id="st"></div></div>`:'<p class="dim">Add your first song.</p>'}</div></div>`;
    const list=()=>$('#sl').innerHTML=D().songs.filter(x=>(x.title+' '+x.by+' '+x.text).toLowerCase().includes(q.toLowerCase())).map(x=>`<button data-sid="${x.id}" class="${x.id===songSel?'on':''}"><b>${esc(x.title)}</b><br><span class="dim small">${esc(x.by)}</span></button>`).join('')||'<p class="dim">No song matches.</p>';
    const th=()=>$('#st').innerHTML=songSlides(s).map(p=>`<div class="thumb" style="border:1px solid var(--line);border-radius:8px"><div class="slide"><div class="in"><div class="t" style="font-size:${songFit(p.text)}cqw">${esc(p.text)}</div></div></div><span class="n">${esc(p.name)}</span></div>`).join('');
    list();$('#sq').oninput=e=>{q=e.target.value;list()};$('#sl').onclick=e=>{const b=e.target.closest('[data-sid]');if(b){songSel=b.dataset.sid;vSongs()}};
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
    $('#main').innerHTML=`<div class="page"><div class="row wrap"><h2 class="grow">Service planner</h2><button id="addI">Add item</button><button id="goL" class="go">Start service</button></div>
    <label style="margin-top:14px">Sermon topic<input id="topic" value="${esc(P.topic)}"></label>
    <table id="plan"><thead><tr><th>Order</th><th>Item</th><th>Type</th><th>Slide</th><th>Person</th><th style="width:90px">Minutes</th><th></th></tr></thead><tbody>${P.items.map((p,i)=>`<tr draggable="true" data-id="${p.id}"><td class="h"><button data-up="${i}" aria-label="Move up" ${i?'':'disabled'}>↑</button> <button data-dn="${i}" aria-label="Move down" ${i<P.items.length-1?'':'disabled'}>↓</button></td><td><input data-f="title" value="${esc(p.title)}" aria-label="Item"></td><td><select data-f="type" aria-label="Type">${Object.entries(TY).map(([k,v])=>`<option value="${k}" ${k===p.type?'selected':''}>${v}</option>`).join('')}</select></td><td>${link(p)}</td><td><input data-f="who" value="${esc(p.who)}" placeholder="Name" aria-label="Person"></td><td><input data-f="min" type="number" min="0" value="${+p.min}" aria-label="Minutes"></td><td><button class="bare" data-rm="${i}">Remove</button></td></tr>`).join('')}</tbody></table>
    <p id="tot" class="${tot>120?'over':'dim'}"></p></div>`;
    const total=()=>{const t=P.items.reduce((a,p)=>a+(+p.min||0),0),e=$('#tot');e.textContent='Total '+Math.floor(t/60)+' h '+t%60+' min.'+(t>120?' This is over 2 hours.':'');e.className=t>120?'over':'dim'};total();
    $('#topic').oninput=e=>{P.topic=e.target.value;save()};
    $('#addI').onclick=()=>{P.items.push({id:uid(),title:'New item',type:'none',link:'',who:'',min:5});save();vPlan()};
    $('#goL').onclick=()=>{view='live';if(P.items[0])item={id:null,at:0};draw();if(P.items[0])pickItem(P.items[0].id)};
    const body=$('#plan tbody');let drag=null;
    body.oninput=e=>{const p=P.items.find(x=>x.id===e.target.closest('tr').dataset.id),f=e.target.dataset.f;if(!f)return;p[f]=e.target.value;if(f==='type')p.link='';save();if(f==='type')vPlan();else total()};
    body.onclick=e=>{const d=e.target.dataset;const mv=(a,b)=>{P.items.splice(b,0,P.items.splice(a,1)[0]);save();vPlan()};if(d.up)mv(+d.up,d.up-1);if(d.dn)mv(+d.dn,+d.dn+1);if(d.rm){P.items.splice(d.rm,1);save();vPlan()}};
    body.ondragstart=e=>{if(/INPUT|SELECT/.test(document.activeElement.tagName)&&e.target.contains(document.activeElement)){e.preventDefault();return}drag=e.target.closest('tr');drag.classList.add('drag')};
    body.ondragover=e=>{e.preventDefault();const r=e.target.closest('tr');if(drag&&r&&r!==drag){const b=r.getBoundingClientRect();r[e.clientY<b.top+b.height/2?'before':'after'](drag)}};
    body.ondragend=()=>{if(!drag)return;P.items=[...body.children].map(r=>P.items.find(p=>p.id===r.dataset.id));drag=null;save();vPlan()};
  }

  /* media */
  function vMedia(){
    $('#main').innerHTML=`<div class="page"><div class="row wrap"><h2 class="grow">Media</h2><label style="color:var(--ink)"><span class="small dim">Add pictures or videos</span><input type="file" id="up" multiple accept="image/*,video/*"></label></div><p class="dim">Files stay on this computer. Pick one as the background and it shows behind verses, songs and announcements.</p><div class="row"><input id="mq" placeholder="Search name or tag" aria-label="Search media">${set().bg?'<button id="nobg">Clear background</button>':''}</div><div id="mg" style="margin-top:14px"></div></div>`;
    const list=()=>{$('#mg').innerHTML=D().media.length?mediaGrid($('#mq').value.toLowerCase()):'<p class="dim">Nothing here yet.</p>';fillMedia($('#mg'))};list();$('#mq').oninput=list;
    if($('#nobg'))$('#nobg').onclick=()=>{set().bg='';save();vMedia()};
    $('#up').onchange=async e=>{for(const f of e.target.files){const id=uid();try{await files.put(id,f)}catch{toast('No space left to save '+f.name);continue}D().media.unshift({id,name:f.name,video:f.type.startsWith('video'),tags:f.type.startsWith('video')?'video':'picture'})}save();vMedia()};
    $('#mg').onclick=async e=>{const d=e.target.dataset;if(d.bg){set().bg=set().bg===d.bg?'':d.bg;save();vMedia()}if(d.del){await files.del(d.del).catch(()=>{});D().media=D().media.filter(m=>m.id!==d.del);if(set().bg===d.del)set().bg='';save();vMedia()}};
    $('#mg').oninput=e=>{const m=D().media.find(m=>m.id===e.target.dataset.tag);if(m){m.tags=e.target.value;save()}};
  }

  /* services */
  function vArchive(){
    const row=(a,now)=>`<div class="svc"><div class="row wrap"><h3 class="grow">${esc(a.topic||'Service')} <span class="dim">${esc(a.date)}</span></h3>${now?'<button id="end" class="go">Finish and save service</button>':`<button data-dl="${a.id}">Download list</button><button class="bare" data-rma="${a.id}">Delete</button>`}</div><p>${a.log.map(l=>`${esc(l.t)} ${esc(l.name)}`).join(' · ')||'<span class="dim">Nothing sent live yet. Scriptures and songs appear here by themselves.</span>'}</p>${a.log.some(l=>l.type==='verse')?`<div class="row"><code class="grow">${esc(a.code)}</code><button data-cp="${esc(a.code)}">Copy code</button></div>`:''}</div>`;
    $('#main').innerHTML=`<div class="page"><h2>Services</h2><p class="dim">Every scripture and song you send live is saved. Share the Sunday Link code and members get the scriptures in their notes.</p>${row({topic:D().plan.topic,date:'Today',log:D().log,code:code()},true)}${D().archive.map(a=>row(a)).join('')}</div>`;
    $('#end').onclick=()=>{if(!D().log.length)return toast('Nothing has been sent live yet.');D().archive.unshift({id:uid(),topic:D().plan.topic,date:today(),log:D().log,code:code()});D().log=[];save();vArchive();toast('Service saved.')};
    $('#main').firstChild.onclick=async e=>{const d=e.target.dataset;if(d.cp)copy(d.cp,'Copied. Members paste it in Notes on their phone.');if(d.rma){D().archive=D().archive.filter(a=>a.id!==d.rma);save();vArchive()}
      if(d.dl){const a=D().archive.find(a=>a.id===d.dl);if(!await Rubix.download('service '+a.date+'.txt',`${a.topic}\n${a.date}\n\n`+a.log.map(l=>l.t+'  '+l.name).join('\n')))toast('Download was not allowed here.')}};
  }

  /* settings */
  function vSetup(){
    const s=set();
    $('#main').innerHTML=`<div class="page stack" style="max-width:680px"><h2>Settings</h2>
    <label>Church name on the logo screen<input id="c-church" value="${esc(s.church)}"></label>
    <label>Address of your Personal app, for the scan code<input id="c-link" type="url" value="${esc(s.link)}" placeholder="${esc(memberLink()||'https://yourname.github.io/church/personal/')}"></label>
    <label>Listening accent<select id="c-lang">${Object.entries({'en-GH':'English, Ghana','en-NG':'English, Nigeria','en-GB':'English, UK','en-US':'English, US','en-ZA':'English, South Africa','en-KE':'English, Kenya'}).map(([k,v])=>`<option value="${k}" ${k===s.lang?'selected':''}>${v}</option>`).join('')}</select></label>
    <label>Change between slides<select id="c-fx">${['fade','cut','slide'].map(x=>`<option value="${x}" ${x===s.fx?'selected':''}>${x[0].toUpperCase()+x.slice(1)}</option>`).join('')}</select></label>
    <div class="row"><label class="grow">Lines on each lyric slide<input id="c-lines" type="number" min="1" max="8" value="${+s.lines}"></label><label class="grow">Pastor's timer, minutes<input id="c-sermon" type="number" min="1" value="${+s.sermon}"></label></div>
    <label class="check"><input type="checkbox" id="c-voice" ${s.voice?'checked':''}>Move slides when the preacher says "next slide" or "next verse"</label>
    <label class="check"><input type="checkbox" id="c-green" ${s.green?'checked':''}>Green behind lower thirds, for OBS chroma key</label>
    <h3 style="margin-top:14px">Bible versions</h3><p class="dim" style="margin:0">KJV and BSB are included in full. To add Twi, NIV or another version, use a text file that you have the right to use, with one verse on each line, like this: John 3:16 then a space and the verse.</p>
    ${D().versions.map(v=>`<div class="row"><span class="grow">${esc(v)}</span><button class="bare" data-rv="${esc(v)}">Remove</button></div>`).join('')}
    <div class="row wrap"><input id="vn" placeholder="Short name, such as TWI" aria-label="Version short name" maxlength="8" style="flex:1 1 180px"><input type="file" id="vf" accept=".txt,.csv,.tsv" aria-label="Bible text file" style="flex:1 1 220px"></div></div>`;
    for(const k of['church','lang','fx','lines','sermon'])$('#c-'+k).onchange=e=>{let v=e.target.value;if(k==='lines'||k==='sermon')v=Math.max(1,+v||1);s[k]=v;if(k==='sermon'&&!timer.at)timer.min=v;save()};
    $('#c-link').onchange=e=>{let v=e.target.value.trim();if(v&&!/^https?:\/\//.test(v))v='https://'+v;s.link=v.split('#')[0];e.target.value=s.link;save()};
    for(const k of['voice','green'])$('#c-'+k).onchange=e=>{s[k]=e.target.checked;save()};
    $('#vf').onchange=async e=>{const n=$('#vn').value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(!n||n==='KJV'||n==='BSB'){toast('Type a short name first, then choose the file.');e.target.value='';return}
      const arr=[];let c=0;for(const l of(await e.target.files[0].text()).split(/\r?\n/)){const m=l.match(/^\W*(.+?\d+\s*:\s*\d+)[\s,;:|"-]+(.+?)"?\s*$/);const r=m&&SC.parse(m[1])[0];if(r){arr[r.start]=m[2];c++}}
      if(!c)return toast('No verses found. Each line must start with a reference like John 3:16.');
      await files.put('bible-'+n,arr);RUBIX_BIBLE[n]=arr;if(!D().versions.includes(n))D().versions.push(n);save();vSetup();toast(c.toLocaleString()+' verses added as '+n)};
    $('#main').firstChild.onclick=async e=>{const v=e.target.dataset.rv;if(v){await files.del('bible-'+v).catch(()=>{});D().versions=D().versions.filter(x=>x!==v);if(s.version===v)s.version='KJV';if(s.second===v)s.second='BSB';save();vSetup()}};
  }

  prev={type:'verse',i:SC.parse('John 3:16')[0].start};live={type:'logo'};draw();
  (async()=>{try{await Promise.all([Rubix.load('bible/kjv.js'),Rubix.load('bible/bsb.js')]);
    for(const v of D().versions){const a=await files.get('bible-'+v).catch(()=>null);if(a)RUBIX_BIBLE[v]=a}
    ready=true;if(view==='live'){send();drawTray();drawHeard()}setTimeout(()=>SC.build(),300)}catch{toast('The Bible did not load. Check your internet and reload.')}})();
}
}
