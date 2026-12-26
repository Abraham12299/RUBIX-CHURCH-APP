// RUBIX CHURCH APP: saving. Everything is kept in this browser; on claude.ai it is also kept in the person's private space.
(() => {
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
function open(key,defaults,onRemote){
  const box=read(key)||{at:0,synced:false,data:null};
  const api={data:Object.assign(structuredClone(defaults),box.data||{}),fresh:!box.data};
  let ref=null,ready=false,timer=0,busy=false,again=false;
  async function push(){
    if(!ready||!ref) return; if(busy){again=true;return}
    busy=true;
    try{await ref.set({at:box.at,json:JSON.stringify(api.data)});box.synced=true;write(key,{...box,data:api.data})}catch{}
    busy=false; if(again){again=false;push()}
  }
  api.save=()=>{box.at=Date.now();write(key,{...box,data:api.data});clearTimeout(timer);timer=setTimeout(push,1200)};
  (async()=>{
    if(!window.claude?.use) return;
    try{
      const [db,user]=await Promise.all([claude.use('db'),claude.use('user')]); if(!db||!user) return;
      const id=await user.id(); if(!id) return;
      ref=db.doc('data/users/'+id+'/'+key);
      const s=await ref.get();
      if(!s.exists&&s.metadata?.fromCache) return;
      if(s.exists){const d=s.data(); if(d.at>box.at||!box.synced){api.data=Object.assign(structuredClone(defaults),JSON.parse(d.json));box.at=d.at;box.synced=true;write(key,{...box,data:api.data});ready=true;onRemote?.();return}}
      ready=true; if(box.at) push();
    }catch{}
  })();
  return api;
}
// Pictures, videos, audio and imported Bibles
let dbp;
const idb=()=>dbp??=new Promise((ok,no)=>{const r=indexedDB.open('rubix-church',1);r.onupgradeneeded=()=>r.result.createObjectStore('files');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const tx=async(m,f)=>{const d=await idb();return new Promise((ok,no)=>{const r=f(d.transaction('files',m).objectStore('files'));r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})};
const urls=new Map();
const files={put:(k,v)=>tx('readwrite',s=>s.put(v,k)),get:k=>tx('readonly',s=>s.get(k)),del:k=>{urls.delete(k);return tx('readwrite',s=>s.delete(k))},
  async url(k){if(!urls.has(k)){const b=await files.get(k).catch(()=>null);if(!b)return'';urls.set(k,URL.createObjectURL(b))}return urls.get(k)}};
const load=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.append(s)});
// Save a file to the device. Returns false when the page is not allowed to.
async function download(name,data,type='text/plain'){
  if(window.claude?.use){try{const d=await claude.use('downloads');if(!d)return false;await d.save({filename:name,data:data instanceof Blob?data:new Blob([data],{type})});return true}catch{return false}}
  const a=document.createElement('a');a.href=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type}));a.download=name;a.click();return true;
}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const today=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
// Set by the choice page, so each app can offer a way back to it.
const leave=()=>window.RUBIX_LEAVE?window.RUBIX_LEAVE():location.href='../#choose';
const hub=()=>{if(window.RUBIX_LEAVE)return true;try{return !window.claude&&!!localStorage.getItem('rubix-hub')}catch{return false}};
// Bibles that come with the app. Each one is loaded the first time it is needed.
const BIBLES={KJV:'King James Version',BSB:'Berean Standard Bible',WEB:'World English Bible',ASV:'American Standard Version',YLT:"Young's Literal Translation"},coming={};
const bible=v=>!BIBLES[v]||window.RUBIX_BIBLE?.[v]?Promise.resolve():coming[v]??=load('bible/'+v.toLowerCase()+'.js').catch(e=>{delete coming[v];throw e});
// Some Android phones repeat earlier words in every new speech result. This keeps only what is new.
const fresh=()=>{let last='';return t=>{t=t.trim();const a=t.toLowerCase(),b=last.toLowerCase();last=t;if(b&&a===b)return'';return b&&a.startsWith(b+' ')?t.slice(b.length).trim():t}};
// Installing on a phone or computer
let ask=null;const changed=()=>dispatchEvent(new Event('rubix-install'));
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;changed()});addEventListener('appinstalled',()=>{ask=null;changed()});
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),android=/Android/.test(navigator.userAgent);
const install={
  can:()=>!window.claude&&window.top===window&&!matchMedia('(display-mode: standalone)').matches&&!navigator.standalone&&(!!ask||ios||android),
  html:()=>ask?'<button class="go" id="inGo">Install</button>':`<p>${ios?'1. Tap the <b>Share</b> button in Safari.<br>2. Choose <b>Add to Home Screen</b>, then <b>Add</b>.':'1. Open this page in Chrome and tap the three dots at the top.<br>2. Choose <b>Install app</b> or <b>Add to Home screen</b>.'}</p>`,
  bind(done){const b=document.getElementById('inGo');if(b)b.onclick=async()=>{const a=ask;ask=null;a.prompt();await a.userChoice.catch(()=>{});done()}}
};
window.Rubix={fresh,install,BIBLES,bible,hub,leave,open,files,load,download,esc,uid,today,hosted:!!window.claude};
if('serviceWorker'in navigator&&location.protocol==='https:'&&!window.claude&&window.top===window)navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
