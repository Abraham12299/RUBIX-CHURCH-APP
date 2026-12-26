// RUBIX CHURCH APP: follows the singing.
// Follower keeps the place in one song and says when to change slide. findSong works out which song has started.
(() => {
const norm=t=>t.toLowerCase().replace(/['\u2018\u2019`]/g,'').replace(/\b(x\d|\d+x)\b/g,' ').replace(/[^a-z\u00c0-\u024f\u0250-\u02af]+/g,' ').trim().split(' ').filter(Boolean);
const SMALL=new Set('the and of to a i in is it you my me we your our be for that this with on oh o so as are he his him will all no yeah hey la na ooh ah'.split(' '));
function lev(a,b,max){ // small spelling distance, for words heard slightly wrong
  if(Math.abs(a.length-b.length)>max) return max+1; let p=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){ const c=[i]; for(let j=1;j<=b.length;j++) c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1)); p=c; } return p[b.length];
}
const memo=new Map();
function same(a,b){ if(a===b) return 1; if(a.length<4||b.length<4) return 0; const k=a+'|'+b; let v=memo.get(k); if(v===undefined){ if(memo.size>20000) memo.clear(); const m=Math.max(a.length,b.length)>6?2:1; v=lev(a,b,m)<=m?.75:0; memo.set(k,v); } return v; }
const worth=w=>SMALL.has(w)?.6:1.5;
// Best line-up of the heard words with the song, for every place in the song where the last heard words could sit.
function ends(heard,song){
  const m=song.length; let S=new Float32Array(m+1), N=new Uint8Array(m+1); const E=new Float32Array(m), C=new Uint8Array(m);
  for(let x=0;x<heard.length;x++){
    const s=new Float32Array(m+1), n=new Uint8Array(m+1);
    for(let y=1;y<=m;y++){ const k=same(heard[x],song[y-1]), d=S[y-1]+(k?worth(song[y-1])*k:-.9), u=S[y]-.6, l=s[y-1]-.7, v=Math.max(0,d,u,l); s[y]=v; n[y]=!v?0:v===d?N[y-1]+(k?1:0):v===u?N[y]:n[y-1];
      if(k&&v===d&&x>=heard.length-2){ const q=v-(heard.length-1-x)*.3; if(q>E[y-1]){ E[y-1]=q; C[y-1]=n[y]; } } }
    S=s; N=n;
  }
  return {E,C};
}
class Follower{
  constructor(slides,at=0,count=0){ this.w=[]; this.s=[]; this.start=[]; slides.forEach((t,i)=>{ this.start[i]=this.w.length; for(const x of norm(t)){ this.w.push(x); this.s.push(i); } }); this.start.push(this.w.length); this.last=slides.length-1; this.put(at,count); }
  put(n,count){ this.cur=n; this.pos=this.start[n]-1; this.base=count; this.len=count; this.avoid=null; }
  // The operator moved. Their choice stands: nothing moves for a moment, and the slide they left is not brought straight back.
  manual(n,count,now){ const left=this.cur; this.put(n,count); this.hold=now+4000; this.avoid={s:left,until:now+15000}; }
  // all = every word heard so far. Returns the slide to change to, or null.
  step(all,now){
    const heard=all.slice(Math.max(this.base,all.length-12)); if(heard.length<2||!this.w.length) return null;
    const {E,C}=ends(heard,this.w), expect=this.pos+Math.max(0,all.length-this.len); let best=-1, top=-9;
    for(let y=0;y<this.w.length;y++){ if(!E[y]) continue; const sl=this.s[y], d=sl-this.cur, need=d===0||d===1?2.4:d===-1?4:4.6, cnt=d===0||d===1?2:4;
      if(E[y]<need||C[y]<cnt) continue; if(this.avoid&&now<this.avoid.until&&sl===this.avoid.s) continue;
      const v=E[y]+(d===0?1.1-Math.min(1.2,Math.abs(y-expect)*.12):d===1?.5:-.1*Math.abs(d)-(d<0?.2:0)); if(v>top){ top=v; best=y; } }
    if(best<0) return null;
    const sl=this.s[best]; this.pos=best; this.len=all.length; let to=null;
    if(sl!==this.cur) to=sl;
    const left=this.start[sl+1]-1-best; // words still to come on this slide
    if(sl<this.last&&left<=(this.start[sl+1]-this.start[sl]>14?1:0)&&best-this.start[sl]>=2) to=sl+1;
    if(to==null||now<(this.hold||0)) return null;
    if(to!==sl){ this.put(to,all.length); } else this.cur=to;
    return to;
  }
}
// Which song in the library is this? songs = [{id,slides:[text]}]
const cache=new Map();
function findSong(all,songs){
  const heard=all.slice(-14); if(heard.length<5) return null; const r=[];
  for(const s of songs){ const key=s.slides.join('\n'); let c=cache.get(s.id); if(!c||c.key!==key){ const w=[],q=[]; s.slides.forEach((t,i)=>{ for(const x of norm(t)){ w.push(x); q.push(i); } }); cache.set(s.id,c={key,w,q,set:new Set(w)}); }
    if(heard.filter(x=>c.set.has(x)).length<4) continue; const {E,C}=ends(heard,c.w); let b=-1; for(let y=0;y<E.length;y++) if(E[y]>(b<0?0:E[b])) b=y; if(b>=0) r.push({id:s.id,n:c.q[b],score:E[b],words:C[b]}); }
  r.sort((a,b)=>b.score-a.score); const t=r[0]; if(!t||t.words<5||t.score<5.4||(r[1]&&t.score-r[1].score<1)) return null; return t;
}
// Typed title, artist or line of a song
function lookup(q,songs){ const w=norm(q); if(!w.length) return []; return songs.map(s=>{ const t=norm(s.title),b=norm(s.by||''),x=norm(s.text||''); let v=0; const hit=(l,a)=>l.some(y=>y===a||(a.length>1&&y.startsWith(a)));
    const tt=w.filter(a=>hit(t,a)).length/w.length, bb=w.filter(a=>hit(b,a)).length/w.length; v=tt*3+bb; if(t.join(' ').startsWith(w.join(' '))) v+=2; if(w.length>2&&x.join(' ').includes(w.join(' '))) v+=2.5; return {s,v,full:tt===1||bb===1||v>=2.5}; }).filter(x=>x.full&&x.v>=1).sort((a,b)=>b.v-a.v).map(x=>x.s); }
// Song files: plain text, Word and PowerPoint. Every PowerPoint slide becomes one part of the song.
async function unzip(file){
  const b=new Uint8Array(await file.arrayBuffer()), v=new DataView(b.buffer), out={}; let e=b.length-22; while(e>=0&&v.getUint32(e,true)!==0x06054b50) e--; if(e<0) throw Error('zip');
  let p=v.getUint32(e+16,true); const n=v.getUint16(e+10,true), td=new TextDecoder();
  for(let i=0;i<n;i++){ const m=v.getUint16(p+10,true), size=v.getUint32(p+20,true), nl=v.getUint16(p+28,true), at=v.getUint32(p+42,true), name=td.decode(b.subarray(p+46,p+46+nl));
    out[name]=async()=>{ const s=at+30+v.getUint16(at+26,true)+v.getUint16(at+28,true), raw=b.subarray(s,s+size); return m?new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text():td.decode(raw); };
    p+=46+nl+v.getUint16(p+30,true)+v.getUint16(p+32,true); }
  return out;
}
const lines=(doc,P,T,B)=>[...doc.getElementsByTagName(P)].map(p=>[...p.getElementsByTagName('*')].map(x=>x.tagName===T?x.textContent:x.tagName===B?'\n':'').join('').replace(/\u000b/g,'\n'));
async function readSong(file){
  const title=file.name.replace(/\.\w+$/,'').replace(/[_]+/g,' ').trim(), xml=t=>new DOMParser().parseFromString(t,'application/xml');
  if(/\.pptx$/i.test(file.name)){
    const z=await unzip(file), rel={}; for(const r of xml(await z['ppt/_rels/presentation.xml.rels']()).getElementsByTagName('Relationship')) rel[r.getAttribute('Id')]='ppt/'+r.getAttribute('Target').replace(/^\/?(ppt\/)?/,'');
    const parts=[]; for(const s of xml(await z['ppt/presentation.xml']()).getElementsByTagName('p:sldId')){ const f=z[rel[s.getAttribute('r:id')]]; if(!f) continue; const t=lines(xml(await f()),'a:p','a:t','a:br').join('\n').split('\n').map(x=>x.trim()).filter(Boolean); if(t.length) parts.push('[Slide '+(parts.length+1)+']\n'+t.join('\n')); }
    return {title,text:parts.join('\n\n')};
  }
  if(/\.docx$/i.test(file.name)) return {title,text:lines(xml(await (await unzip(file))['word/document.xml']()),'w:p','w:t','w:br').join('\n').trim()};
  if(/\.(txt|text)$/i.test(file.name)) return {title,text:(await file.text()).replace(/\r/g,'').trim()};
  throw Error('type');
}
window.Follow={readSong,Follower,findSong,lookup,norm};
})();
