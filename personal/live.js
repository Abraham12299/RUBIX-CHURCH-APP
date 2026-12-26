// RUBIX CHURCH APP: shows the church screen on members' phones.
// The church laptop sends each slide straight to the phones that joined. Phones can only watch: nothing they send is used,
// and nothing from a member's notebook leaves their phone.
(() => {
const PRE='rubix-live-', ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789', MAX=80;
const newCode=()=>[...crypto.getRandomValues(new Uint8Array(8))].map(b=>ABC[b%32]).join('');
const clean=c=>String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,''), ok=c=>/^[A-Z2-9]{8}$/.test(c), pretty=c=>c.slice(0,4)+'-'+c.slice(4);
const load=async()=>{ if(!window.Peer) await Rubix.load('peerjs.js'); };

// On the laptop
function host(code,{count,state}){
  const phones=new Map(); let peer=null, last=null, over=false, t1=0;
  const tell=()=>count(phones.size), drop=c=>{ if(phones.delete(c)) tell(); try{c.close()}catch{} };
  const give=(c,m)=>{ const p=phones.get(c); if(!p||!c.open) return; let out=m; if(m.img){ out={...m,img:{id:m.img.id}}; if(!p.sent.has(m.img.id)){ out.img.data=m.img.data; p.sent.add(m.img.id); } } if(m.to) out={...out,to:0,left:Math.max(0,(m.to-Date.now())/1000)}; try{c.send(out)}catch{ drop(c) } };
  function open(){
    if(over) return; const p=peer=new Peer(PRE+code.toLowerCase(),window.RUBIX_PEER||{});
    p.on('open',()=>state('on')); p.on('disconnected',()=>setTimeout(()=>{ if(!over&&p===peer&&!p.destroyed) try{p.reconnect()}catch{} },3000));
    p.on('error',e=>{ if(over||p!==peer) return; if(['unavailable-id','network','server-error','socket-error','socket-closed'].includes(e.type)){ state('wait'); if(e.type==='unavailable-id'||p.destroyed){ p.destroy(); clearTimeout(t1); t1=setTimeout(open,4000); } } });
    p.on('connection',c=>{ c.on('open',()=>{ if(phones.size>=MAX){ c.send({k:'full'}); setTimeout(()=>c.close(),500); return; } phones.set(c,{seen:Date.now(),sent:new Set()}); tell(); if(last) give(c,last); });
      c.on('data',()=>{ const x=phones.get(c); if(x) x.seen=Date.now(); }); c.on('close',()=>drop(c)); c.on('error',()=>drop(c)); });
  }
  const beat=setInterval(()=>{ for(const [c,x] of [...phones]) if(Date.now()-x.seen>50000) drop(c); else give(c,{k:'beat'}); },10000);
  load().then(open).catch(()=>state('fail'));
  return { send(m){ last=m; for(const c of [...phones.keys()]) give(c,m); }, stop(){ over=true; clearInterval(beat); clearTimeout(t1); for(const c of [...phones.keys()]) try{c.send({k:'end'})}catch{} const p=peer; setTimeout(()=>p?.destroy(),600); phones.clear(); } };
}

// On a phone. state: connecting, live, off (no service right now), lost, full
function watch(code,{slide,state}){
  let peer=null, con=null, over=false, t=0, seen=0, now=''; const pics=new Map(), say=s=>{ if(s!==now){ now=s; state(s); } };
  const later=ms=>{ clearTimeout(t); if(!over) t=setTimeout(go,ms); };
  function bye(s,ms){ const c=con; con=null; try{c?.close()}catch{} say(s); later(ms); }
  function join(){ const c=con=peer.connect(PRE+code.toLowerCase(),{reliable:true}); seen=Date.now();
    c.on('data',m=>{ if(c!==con||!m) return; seen=Date.now(); if(m.k==='end') return bye('off',60000); if(m.k==='full') return bye('full',60000); if(m.k!=='slide'){ say('live'); return; }
      if(m.img){ if(m.img.data) pics.set(m.img.id,URL.createObjectURL(new Blob([m.img.data],{type:'image/jpeg'}))); m.src=pics.get(m.img.id)||''; } if(m.left!=null) m.to=Date.now()+m.left*1000; say('live'); slide(m); });
    c.on('close',()=>{ if(c===con) bye('lost',2500); }); later(15000); }
  function go(){
    if(over||!window.Peer) return; if(document.hidden){ later(15000); return; }
    if(con?.open){ later(15000); return; } if(now!=='live'&&now!=='lost') say(now||'connecting');
    if(peer&&!peer.destroyed&&peer.open){ join(); return; }
    peer?.destroy(); const p=peer=new Peer(window.RUBIX_PEER||{}); p.on('open',()=>p===peer&&!over&&join());
    p.on('error',e=>{ if(p!==peer||over) return; if(e.type==='peer-unavailable') bye('off',45000); else bye(now==='live'?'lost':now==='connecting'?'off':now||'off',12000); });
    later(20000);
  }
  const beat=setInterval(()=>{ if(con?.open){ try{con.send('here')}catch{} if(Date.now()-seen>28000) bye('lost',500); } },9000);
  const wake=()=>{ if(!document.hidden&&!over&&(!con?.open||Date.now()-seen>15000)){ con=null; clearTimeout(t); go(); } }; document.addEventListener('visibilitychange',wake);
  say('connecting'); load().then(go).catch(()=>say('off'));
  return { now:wake, get state(){ return now; }, stop(){ over=true; clearInterval(beat); clearTimeout(t); document.removeEventListener('visibilitychange',wake); try{con?.close()}catch{} peer?.destroy(); for(const u of pics.values()) URL.revokeObjectURL(u); } };
}
window.Live={host,watch,newCode,clean,ok,pretty};
})();
