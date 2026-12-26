// RUBIX CHURCH APP: scripture engine shared by both apps.
// Finds references ("John 3:16", "first corinthians thirteen verse four") and partial quotes.
(() => {
const COUNTS = [[31,25,24,26,32,22,24,22,29,32,32,20,18,24,21,16,27,33,38,18,34,24,20,67,34,35,46,22,35,43,55,32,20,31,29,43,36,30,23,23,57,38,34,34,28,34,31,22,33,26],[22,25,22,31,23,30,25,32,35,29,10,51,22,31,27,36,16,27,25,26,36,31,33,18,40,37,21,43,46,38,18,35,23,35,35,38,29,31,43,38],[17,16,17,35,19,30,38,36,24,20,47,8,59,57,33,34,16,30,37,27,24,33,44,23,55,46,34],[54,34,51,49,31,27,89,26,23,36,35,16,33,45,41,50,13,32,22,29,35,41,30,25,18,65,23,31,40,16,54,42,56,29,34,13],[46,37,29,49,33,25,26,20,29,22,32,32,18,29,23,22,20,22,21,20,23,30,25,22,19,19,26,68,29,20,30,52,29,12],[18,24,17,24,15,27,26,35,27,43,23,24,33,15,63,10,18,28,51,9,45,34,16,33],[36,23,31,24,31,40,25,35,57,18,40,15,25,20,20,31,13,31,30,48,25],[22,23,18,22],[28,36,21,22,12,21,17,22,27,27,15,25,23,52,35,23,58,30,24,42,15,23,29,22,44,25,12,25,11,31,13],[27,32,39,12,25,23,29,18,13,19,27,31,39,33,37,23,29,33,43,26,22,51,39,25],[53,46,28,34,18,38,51,66,28,29,43,33,34,31,34,34,24,46,21,43,29,53],[18,25,27,44,27,33,20,29,37,36,21,21,25,29,38,20,41,37,37,21,26,20,37,20,30],[54,55,24,43,26,81,40,40,44,14,47,40,14,17,29,43,27,17,19,8,30,19,32,31,31,32,34,21,30],[17,18,17,22,14,42,22,18,31,19,23,16,22,15,19,14,19,34,11,37,20,12,21,27,28,23,9,27,36,27,21,33,25,33,27,23],[11,70,13,24,17,22,28,36,15,44],[11,20,32,23,19,19,73,18,38,39,36,47,31],[22,23,15,17,14,14,10,17,32,3],[22,13,26,21,27,30,21,22,35,22,20,25,28,22,35,22,16,21,29,29,34,30,17,25,6,14,23,28,25,31,40,22,33,37,16,33,24,41,30,24,34,17],[6,12,8,8,12,10,17,9,20,18,7,8,6,7,5,11,15,50,14,9,13,31,6,10,22,12,14,9,11,12,24,11,22,22,28,12,40,22,13,17,13,11,5,26,17,11,9,14,20,23,19,9,6,7,23,13,11,11,17,12,8,12,11,10,13,20,7,35,36,5,24,20,28,23,10,12,20,72,13,19,16,8,18,12,13,17,7,18,52,17,16,15,5,23,11,13,12,9,9,5,8,28,22,35,45,48,43,13,31,7,10,10,9,8,18,19,2,29,176,7,8,9,4,8,5,6,5,6,8,8,3,18,3,3,21,26,9,8,24,13,10,7,12,15,21,10,20,14,9,6],[33,22,35,27,23,35,27,36,18,32,31,28,25,35,33,33,28,24,29,30,31,29,35,34,28,28,27,28,27,33,31],[18,26,22,16,20,12,29,17,18,20,10,14],[17,17,11,16,16,13,13,14],[31,22,26,6,30,13,25,22,21,34,16,6,22,32,9,14,14,7,25,6,17,25,18,23,12,21,13,29,24,33,9,20,24,17,10,22,38,22,8,31,29,25,28,28,25,13,15,22,26,11,23,15,12,17,13,12,21,14,21,22,11,12,19,12,25,24],[19,37,25,31,31,30,34,22,26,25,23,17,27,22,21,21,27,23,15,18,14,30,40,10,38,24,22,17,32,24,40,44,26,22,19,32,21,28,18,16,18,22,13,30,5,28,7,47,39,46,64,34],[22,22,66,22,22],[28,10,27,17,17,14,27,18,11,22,25,28,23,23,8,63,24,32,14,49,32,31,49,27,17,21,36,26,21,26,18,32,33,31,15,38,28,23,29,49,26,20,27,31,25,24,23,35],[21,49,30,37,31,28,28,27,27,21,45,13],[11,23,5,19,15,11,16,14,17,15,12,14,16,9],[20,32,21],[15,16,15,13,27,14,17,14,15],[21],[17,10,10,11],[16,13,12,13,15,16,20],[15,13,19],[17,20,19],[18,15,20],[15,23],[21,13,10,14,11,15,14,23,17,12,17,14,9,21],[14,17,18,6],[25,23,17,25,48,34,29,34,38,42,30,50,58,36,39,28,27,35,30,34,46,46,39,51,46,75,66,20],[45,28,35,41,43,56,37,38,50,52,33,44,37,72,47,20],[80,52,38,44,39,49,50,56,62,42,54,59,35,35,32,31,37,43,48,47,38,71,56,53],[51,25,36,54,47,71,53,59,41,42,57,50,38,31,27,33,26,40,42,31,25],[26,47,26,37,42,15,60,40,43,48,30,25,52,28,41,40,34,28,41,38,40,30,35,27,27,32,44,31],[32,29,31,25,21,23,25,39,33,21,36,21,14,23,33,27],[31,16,23,21,13,20,40,13,27,33,34,31,13,40,58,24],[24,17,18,18,21,18,16,24,15,18,33,21,14],[24,21,29,31,26,18],[23,22,21,32,33,24],[30,30,21,23],[29,23,25,18],[10,20,13,18,28],[12,17,18],[20,15,16,16,25,21],[18,26,17,22],[16,15,15],[25],[14,18,19,16,14,20,28,13,28,39,40,29,25],[27,26,18,17,20],[25,25,22,19,14],[21,22,18],[10,29,24,21,21],[13],[14],[25],[20,29,22,11,14,17,17,13,21,11,19,17,18,20,8,21,18,24,21,15,27,21]];
const NAMES = 'Genesis|Exodus|Leviticus|Numbers|Deuteronomy|Joshua|Judges|Ruth|1 Samuel|2 Samuel|1 Kings|2 Kings|1 Chronicles|2 Chronicles|Ezra|Nehemiah|Esther|Job|Psalm|Proverbs|Ecclesiastes|Song of Solomon|Isaiah|Jeremiah|Lamentations|Ezekiel|Daniel|Hosea|Joel|Amos|Obadiah|Jonah|Micah|Nahum|Habakkuk|Zephaniah|Haggai|Zechariah|Malachi|Matthew|Mark|Luke|John|Acts|Romans|1 Corinthians|2 Corinthians|Galatians|Ephesians|Philippians|Colossians|1 Thessalonians|2 Thessalonians|1 Timothy|2 Timothy|Titus|Philemon|Hebrews|James|1 Peter|2 Peter|1 John|2 John|3 John|Jude|Revelation'.split('|');
// Short forms. Ones that are also ordinary words are left out.
const SHORT = {gen:0,ex:1,exod:1,lev:2,num:3,deut:4,josh:5,judg:6,'1 sam':8,'2 sam':9,'1 kgs':10,'2 kgs':11,'1 chron':12,'2 chron':13,'1 chr':12,'2 chr':13,neh:15,est:16,psalms:18,ps:18,psa:18,proverb:19,prov:19,eccl:20,ecc:20,'song of songs':21,isa:22,jer:23,lam:24,ezek:25,dan:26,hos:27,obad:30,mic:32,nah:33,hab:34,zeph:35,hag:36,zech:37,mal:38,matt:39,mt:39,mk:40,lk:41,jn:42,rom:44,'1 cor':45,'2 cor':46,gal:47,eph:48,phil:49,col:50,'1 thess':51,'2 thess':52,'1 tim':53,'2 tim':54,tit:55,philem:56,heb:57,jas:58,'1 pet':59,'2 pet':60,'1 jn':61,'2 jn':62,'3 jn':63,rev:65,revelations:65};
const BOOK = {...SHORT}; NAMES.forEach((n,i)=>BOOK[n.toLowerCase()]=i);
const START = []; let total = 0;
COUNTS.forEach((cs,b)=>{START[b]=[];cs.forEach((n,c)=>{START[b][c]=total;total+=n})});
const ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
const TENS = {twenty:20,thirty:30,forty:40,fourty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};

// "one hundred and nineteen" -> 119, but "three sixteen" -> 3 16
function digits(text){
  const w = text.split(' '), out = [];
  for(let i=0;i<w.length;i++){
    const one = ONES.indexOf(w[i]);
    if(one<0 && !(w[i] in TENS)){ out.push(w[i]); continue; }
    let n = one>=0 ? one : TENS[w[i]];
    if(one<0){ const u=ONES.indexOf(w[i+1]); if(u>0&&u<10){ n+=u; i++; } }
    if(w[i+1]==='hundred'){
      n*=100; i++;
      let j = w[i+1]==='and' ? i+2 : i+1, o=ONES.indexOf(w[j]);
      if(w[j] in TENS){ n+=TENS[w[j]]; i=j; const u=ONES.indexOf(w[j+1]); if(u>0&&u<10){ n+=u; i++; } }
      else if(o>0){ n+=o; i=j; }
    }
    out.push(String(n));
  }
  return out.join(' ');
}
const ORD='first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth thirteenth fourteenth fifteenth sixteenth seventeenth eighteenth nineteenth twentieth'.split(' ');
const ORDRE=new RegExp('\\b(?:('+Object.keys(TENS).join('|')+') )?('+ORD.join('|')+') (chapter|verse)\\b','g');
function clean(t){
  t = t.toLowerCase().replace(/[\u2010-\u2015]/g,'-').replace(/[\u2018\u2019']/g,'').replace(/(\d)\s*:\s*(\d)/g,'$1:$2').replace(/(\d)\s*-\s*(\d)/g,'$1-$2').replace(/[^a-z0-9:\- ]+/g,' ').replace(/\s+/g,' ').trim();
  t = t.replace(ORDRE,(_,a,b,c)=>c+' '+((a?TENS[a]:0)+(b?ORD.indexOf(b)+1:0))).replace(/\b(\d+)(?:st|nd|rd|th) (chapter|verse)\b/g,'$2 $1').replace(/\b(matthew|mark|luke|john)s gospel\b/g,'$1').replace(/\bchapter and verse\b/g,'');
  t = digits(t);
  return t.replace(/\b(first|1st|i) (?=[a-z])/g,'1 ').replace(/\b(second|2nd|ii) (?=[a-z])/g,'2 ').replace(/\b(third|3rd|iii) (?=[a-z])/g,'3 ');
}
const ALT = Object.keys(BOOK).sort((a,b)=>b.length-a.length).join('|');
const RE = new RegExp('\\b('+ALT+')\\.? (?:the )?(?:book )?(?:chapter |chapters )?(\\d+)(?:(?::| verses? | from verses? | v | )(\\d+))?(?:(?:-| to | through | and )(?:verses? )?(\\d+))?(?![\\d:])','g');

function valid(b,c,v){ return COUNTS[b]&&COUNTS[b][c-1]&&(v==null||(v>=1&&v<=COUNTS[b][c-1])); }
function mk(b,c,v,e){ const s=START[b][c-1]+v-1; return {b,c,v,e,start:s,end:s+(e-v),label:NAMES[b]+' '+c+':'+v+(e>v?'-'+e:'')}; }

function parse(text){
  const t = clean(text), found = [], seen = new Set(); let m; RE.lastIndex=0;
  while((m=RE.exec(t))){
    const b=BOOK[m[1]]; let c=+m[2], v=m[3]?+m[3]:null, e=m[4]?+m[4]:null;
    if(v==null&&e!=null&&/verse/.test(m[0])){ v=e; e=null; }     // "John 3 and verse 16"
    if(v==null){                                                 // "John chapter 3 ... let us read from verse 16"
      const rest=t.slice(RE.lastIndex), g=rest.match(/^(?: (?!verse)\S+){0,9}? verses? (\d+)(?:(?:-| to | through | and )(?:verses? )?(\d+))?/);
      if(g&&!new RegExp('\\b(?:'+ALT+') (?:chapter )?\\d').test(g[0])&&valid(b,c,+g[1])){ v=+g[1]; e=g[2]?+g[2]:null; }
    }
    if(COUNTS[b].length===1 && v==null){ v=c; c=1; }            // Jude 5
    if(!valid(b,c,null) && v==null){                             // "John 316" heard as one number
      const s=m[2];
      for(let k=1;k<s.length;k++){ const cc=+s.slice(0,k), vv=+s.slice(k); if(s[k]!=='0'&&valid(b,cc,vv)){ c=cc; v=vv; break; } }
    }
    if(!valid(b,c,v)) continue;
    const whole = v==null; if(whole){ v=1; }
    if(e==null||e<v||!valid(b,c,e)) e=v;
    const r=mk(b,c,v,e); r.whole=whole; if(!seen.has(r.label)){ seen.add(r.label); found.push(r); }
  }
  return found;
}
function fromIndex(i){ let b=65; while(START[b][0]>i) b--; let c=START[b].length-1; while(START[b][c]>i) c--; const v=i-START[b][c]+1; return mk(b,c+1,v,v); }
function text(r,ver){ const B=(window.RUBIX_BIBLE||{})[ver]; if(!B) return ''; let o=[]; for(let i=r.start;i<=r.end;i++) if(B[i]) o.push(B[i]); return o.join(' '); }

// Quote search: rare words count more, and words in the right order count too.
const STOP=new Set('the and of to that in he a i for is it his they be with unto not him them was as shall said all my thy have which are me ye you but we on will your our this were there so by from had her she their or an at if who has'.split(' '));
const norm = t => t.toLowerCase().replace(/['\u2018\u2019]/g,'').replace(/[^a-z]+/g,' ').trim().split(' ').filter(Boolean);
let index=null;
function learn(ver){
  const B=(window.RUBIX_BIBLE||{})[ver]; if(!B||!index) return; const post=new Map();
  B.forEach((t,i)=>{ if(t) for(const w of new Set(norm(t))) if(!STOP.has(w)){ let p=post.get(w); if(!p) post.set(w,p=[]); p.push(i); } });
  index[ver]=post; seenWin.clear(); delete toks[ver];
}
function build(){ if(index) return; index={}; learn('KJV'); learn('BSB'); learn('NIV'); }
const FILL=/^(the bible says|the bible said|the verse that says|the word of god says|the scripture says|it says|it is written( that)?|remember( that)?)\s+/;
function scoreIn(ver,q){
  const post=index[ver], keys=[...new Set(q.filter(w=>!STOP.has(w)))]; if(keys.length<2) return [];
  let sum=0; const idf={}, sc=new Map();
  for(const k of keys){ const p=post.get(k); idf[k]=Math.log(31102/((p?p.length:0)+1)); sum+=idf[k]; }
  for(const k of keys){ const p=post.get(k); if(p) for(const i of p) sc.set(i,(sc.get(i)||0)+idf[k]); }
  const top=[...sc].sort((a,b)=>b[1]-a[1]).slice(0,40), bi=[]; for(let i=0;i<q.length-1;i++) bi.push(q[i]+' '+q[i+1]);
  return top.map(([i,s])=>{
    const vt=' '+norm(window.RUBIX_BIBLE[ver][i]).join(' ')+' '; let hit=0; for(const g of bi) if(vt.includes(' '+g+' ')) hit++;
    return {i,ver,score:(.5*s/sum+.5*hit/bi.length)*Math.min(1,.6+q.length*.07)};
  });
}
function quote(input,{windows=true}={}){
  build(); let t=norm(input).join(' '); while(FILL.test(t)) t=t.replace(FILL,'');
  const q=t.split(' ').filter(Boolean); if(q.length<4) return [];
  const spans = windows&&q.length>8 ? [8,12,18].filter(n=>n<=q.length+3).map(n=>q.slice(-n)) : [q.slice(-40)];
  const best=new Map();
  for(const s of spans) for(const ver in index) for(const r of scoreIn(ver,s)){ const o=best.get(r.i); if(!o||o.score<r.score) best.set(r.i,r); }
  return [...best.values()].sort((a,b)=>b.score-a.score||a.i-b.i).slice(0,3).map(r=>({ref:fromIndex(r.i),ver:r.ver,score:Math.min(.99,r.score)}));
}
// Listening to a running conversation. Finds the stretch of speech that lines up best with a verse,
// so ordinary talk before and after it does not matter, and a few wrong or missing words are forgiven.
// Words people say all the time in church. They help a match a little, but never make one.
const CHAT=new Set('do does did done know knows knew what when where why how even up down out go going goes went come comes came now then than can could would should am been being very good morning night again because about some any every more much many man men get got let say says saying speak told tell amen hallelujah thank thanks praise glory lord god jesus christ father holy name people day today things thing one two time over after before into here back look see make made take way who whom these those us myself himself themselves pray wait give want just like think need always never everything nothing something right left stand sit please brother brothers sister sisters son house church'.split(' '));
const FAMOUS=new Set(); // verses preached most often: a slightly weaker match is enough
'Genesis 1:1-3,Genesis 1:26-28,Genesis 12:2-3,Genesis 28:15-16,Genesis 50:20,Exodus 14:13-14,Exodus 20:3-17,Exodus 33:14,Numbers 6:24-26,Numbers 23:19,Deuteronomy 6:4-7,Deuteronomy 8:18,Deuteronomy 28:1-13,Deuteronomy 31:6,Joshua 1:8-9,Joshua 24:15,1 Samuel 16:7,2 Chronicles 7:14,Nehemiah 8:10,Job 1:21,Job 19:25,Job 22:28,Psalm 1:1-3,Psalm 19:14,Psalm 23:1-6,Psalm 24:1,Psalm 24:7,Psalm 27:1-4,Psalm 30:5,Psalm 34:8,Psalm 34:19,Psalm 37:4-5,Psalm 37:25,Psalm 42:1,Psalm 46:1,Psalm 46:10,Psalm 51:10,Psalm 55:22,Psalm 91:1-11,Psalm 100:1-5,Psalm 103:1-5,Psalm 118:24,Psalm 119:11,Psalm 119:105,Psalm 121:1-8,Psalm 122:1,Psalm 127:1-3,Psalm 133:1,Psalm 139:14,Psalm 150:6,Proverbs 3:5-10,Proverbs 4:23,Proverbs 16:3,Proverbs 18:21-24,Proverbs 22:6,Proverbs 27:17,Proverbs 29:18,Ecclesiastes 3:1,Isaiah 1:18,Isaiah 7:14,Isaiah 9:6,Isaiah 26:3,Isaiah 40:28-31,Isaiah 41:10,Isaiah 43:2,Isaiah 43:18-19,Isaiah 53:4-5,Isaiah 54:17,Isaiah 55:8-11,Isaiah 60:1,Isaiah 61:1,Jeremiah 1:5,Jeremiah 29:11-13,Jeremiah 33:3,Lamentations 3:22-23,Ezekiel 37:3-4,Daniel 3:17-18,Hosea 4:6,Joel 2:25-28,Micah 6:8,Habakkuk 2:2-4,Zechariah 4:6,Malachi 3:8-10,Matthew 4:4,Matthew 5:3-16,Matthew 6:9-13,Matthew 6:19-21,Matthew 6:33-34,Matthew 7:1,Matthew 7:7-12,Matthew 11:28-30,Matthew 16:18,Matthew 16:24-26,Matthew 17:20,Matthew 18:18-20,Matthew 19:26,Matthew 21:22,Matthew 22:37-39,Matthew 24:35,Matthew 28:18-20,Mark 9:23,Mark 10:27,Mark 11:22-25,Mark 16:15-18,Luke 1:37,Luke 6:31,Luke 6:38,Luke 10:19,Luke 11:9,John 1:1-5,John 1:12,John 1:14,John 3:3,John 3:16-17,John 4:24,John 8:12,John 8:32,John 8:36,John 10:10-11,John 11:25,John 11:35,John 13:34-35,John 14:1-6,John 14:27,John 15:5,John 15:7,John 15:13,John 16:33,Acts 1:8,Acts 2:38,Acts 3:6,Acts 4:12,Acts 16:31,Acts 17:28,Romans 1:16,Romans 3:23,Romans 5:8,Romans 6:23,Romans 8:1,Romans 8:18,Romans 8:26,Romans 8:28,Romans 8:31,Romans 8:37-39,Romans 10:9-10,Romans 10:17,Romans 12:1-2,1 Corinthians 2:9,1 Corinthians 6:19,1 Corinthians 10:13,1 Corinthians 13:4-8,1 Corinthians 13:13,1 Corinthians 15:55-58,2 Corinthians 3:17,2 Corinthians 4:18,2 Corinthians 5:7,2 Corinthians 5:17,2 Corinthians 5:21,2 Corinthians 8:9,2 Corinthians 9:6-8,2 Corinthians 10:4-5,2 Corinthians 12:9,Galatians 2:20,Galatians 5:22-23,Galatians 6:7-9,Ephesians 2:8-10,Ephesians 3:20,Ephesians 4:32,Ephesians 6:1-2,Ephesians 6:10-17,Philippians 1:6,Philippians 2:5-11,Philippians 3:13-14,Philippians 4:4-8,Philippians 4:13,Philippians 4:19,Colossians 3:2,Colossians 3:23,1 Thessalonians 5:16-18,2 Thessalonians 3:3,1 Timothy 6:10,1 Timothy 6:12,2 Timothy 1:7,2 Timothy 2:15,2 Timothy 3:16,2 Timothy 4:7,Hebrews 4:12,Hebrews 4:16,Hebrews 10:25,Hebrews 11:1,Hebrews 11:6,Hebrews 12:1-2,Hebrews 13:5,Hebrews 13:8,James 1:2-5,James 1:22,James 2:17,James 4:7-8,James 5:14-16,1 Peter 2:9,1 Peter 2:24,1 Peter 5:7-8,2 Peter 3:9,1 John 1:9,1 John 3:16,1 John 4:4,1 John 4:7-8,1 John 5:14,3 John 1:2,Revelation 3:20,Revelation 12:11,Revelation 21:4'.split(',').forEach(x=>{const f=parse(x)[0];if(f)for(let i=f.start;i<=f.end;i++)FAMOUS.add(i)});
const seenWin=new Map(), toks={}, acc=new Float32Array(31102);
const tok=(ver,i)=>(toks[ver]??=[])[i]??=norm(window.RUBIX_BIBLE[ver][i]||'');
const idfOf=(ver,w)=>{const p=index[ver].get(w);return p?Math.min(8,Math.log(31102/(p.length+1))):0};
const near=(a,b)=>a===b||(a.length>3&&b.length>3&&Math.abs(a.length-b.length)<4&&(a.startsWith(b)||b.startsWith(a)));
function candidates(win){
  const key=win.join(' '); let out=seenWin.get(key); if(out) return out; out=[];
  for(const ver in index){
    const touched=[]; for(const w of new Set(win)){ if(STOP.has(w)) continue; const p=index[ver].get(w); if(!p||p.length>5000) continue; const v=idfOf(ver,w); for(const i of p){ if(!acc[i]) touched.push(i); acc[i]+=v; } }
    const top=[]; for(const i of touched){ if(acc[i]>5&&(top.length<14||acc[i]>acc[top[13]])){ let k=top.length<14?top.length:13; while(k>0&&acc[top[k-1]]<acc[i]){ top[k]=top[k-1]; k--; } top[k]=i; } }
    for(const i of touched) if(acc[i]>4.5&&FAMOUS.has(i)&&!top.includes(i)) top.push(i); for(const i of top) out.push([ver,i]); for(const i of touched) acc[i]=0;
  }
  if(seenWin.size>400) seenWin.clear(); seenWin.set(key,out); return out;
}
function align(a,ver,i){
  const b=tok(ver,i), m=b.length, S=[new Float32Array(m+1),new Float32Array(m+1)], M=[Array(m+1).fill(null),Array(m+1).fill(null)]; let best=null, top=0;
  for(let x=1;x<=a.length;x++){
    const P=S[(x-1)&1], C=S[x&1], PM=M[(x-1)&1], CM=M[x&1]; C[0]=0;
    for(let y=1;y<=m;y++){
      const hit=near(a[x-1],b[y-1]), g=hit?(STOP.has(b[y-1])?1:CHAT.has(b[y-1])?1.3:Math.max(1.5,idfOf(ver,b[y-1])*(a[x-1]===b[y-1]?1:.8))):0;
      const d=P[y-1]+(hit?g:-2.5), u=P[y]-1.5, l=C[y-1]-1.5, v=Math.max(0,d,u,l); C[y]=v;
      if(!v){ CM[y]=null; continue; }
      if(v===d){ const o=P[y-1]>0?PM[y-1]:null; CM[y]=hit?{x0:o?o.x0:x,y0:o?o.y0:y,n:(o?o.n:0)+1,k:(o?o.k:0)+(STOP.has(b[y-1])||CHAT.has(b[y-1])?0:1),info:(o?o.info:0)+g}:o; }
      else CM[y]=v===u?PM[y]:CM[y-1];
      if(hit&&v>top&&CM[y]){ top=v; best={...CM[y],x1:x,y1:y}; }
    }
  }
  if(!best) return null;
  const span=(best.x1-best.x0+1)+(best.y1-best.y0+1), full=best.n/m;
  best.score=2*best.n/span*Math.min(1,Math.max(best.info/14,full>.85&&best.n>3?.9:0)); return best;
}
function hear(input,{min=5,floor=.55,keep=3}={}){
  build(); const a=norm(input).slice(-45); if(a.length<min) return [];
  const cand=new Map(), W=9; for(let s=Math.max(0,a.length-W);;s-=3){ const q=Math.max(0,s); for(const c of candidates(a.slice(q,q+W))) cand.set(c[0]+c[1],c); if(s<=0) break; }
  const best=new Map();
  for(const [ver,i] of cand.values()){ const r=align(a,ver,i); if(!r||r.n<min) continue; if(FAMOUS.has(i)&&r.k) r.score*=1.25; if((r.k<2&&!FAMOUS.has(i))||!r.k||r.score<(FAMOUS.has(i)?floor*.8:floor)) continue; const o=best.get(i); if(!o||o.score<r.score) best.set(i,{...r,i,ver}); }
  const all=[...best.values()].sort((p,q)=>q.score-p.score||q.info-p.info||p.i-q.i);
  // A phrase that many verses share ("give thanks to the Lord") says nothing about which verse it is.
  if(all.length>3&&!FAMOUS.has(all[0].i)&&all[0].info-all[3].info<2&&all[0].score-all[3].score<.05) return [];
  return all.slice(0,keep).map(r=>({ref:fromIndex(r.i),ver:r.ver,score:Math.min(.99,r.score),info:r.info,from:r.x0-1,to:r.x1,back:a.length-r.x1,words:a.slice(r.x0-1,r.x1).join(' ')}));
}
// What the operator selected or typed: a reference, a quote, or just a few key words.
function search(input,keep=8){
  const refs=parse(input); if(refs.length) return refs.slice(0,keep).map(ref=>({ref,score:.99}));
  build(); const q=[...new Set(norm(input))], out=new Map();
  for(const h of hear(input,{min:3,floor:.4,keep})) out.set(h.ref.start,{ref:h.ref,score:h.score,ver:h.ver});
  const k=q.filter(w=>!STOP.has(w)); const use=k.length?k:q;
  for(const ver in index){
    const val=w=>idfOf(ver,w)*(CHAT.has(w)?.3:1)**2, tot=use.reduce((a,w)=>a+(Math.max(...Object.keys(index).map(v=>idfOf(v,w)))||8)*(CHAT.has(w)?.09:1),0)||1, n=new Map(); for(const w of use) for(const i of index[ver].get(w)||[]) n.set(i,(n.get(i)||0)+val(w)*(FAMOUS.has(i)?1.1:1));
    for(const [i,c] of [...n].filter(x=>x[1]>=tot*.3).sort((x,y)=>y[1]-x[1]||tok(ver,x[0]).length-tok(ver,y[0]).length).slice(0,keep)) { const sc=Math.min(.5,.5*c/tot), o=out.get(i); if(!o||o.score<sc) out.set(i,{ref:fromIndex(i),score:sc,ver}); }
  }
  return [...out.values()].sort((x,y)=>y.score-x.score).slice(0,keep);
}
// Sunday Link: the small code that carries a service from the media desk to members.
const enc=o=>'RUBIX2.'+o.d.replace(/-/g,'')+'.'+btoa(String.fromCharCode(...new TextEncoder().encode(String(o.t||'').slice(0,80)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')+'.'+o.s.map(x=>parse(x)[0]).filter(Boolean).map(r=>r.start.toString(36)).join('-');
const un64=x=>new TextDecoder().decode(Uint8Array.from(atob(x.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)));
function dec(s){ try{ const k=String(s).match(/RUBIX2\.(\d{4})(\d\d)(\d\d)\.([\w-]*)\.([0-9a-z-]*)/); if(k) return {d:k[1]+'-'+k[2]+'-'+k[3],t:un64(k[4]),s:k[5].split('-').map(x=>parseInt(x,36)).filter(i=>i>=0&&i<31102).slice(0,80).map(i=>fromIndex(i).label)}; const m=String(s).match(/RUBIX1\.([\w-]+)/); if(!m) return null; const o=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)))); return o&&Array.isArray(o.s)?o:null; }catch{ return null; } }
window.Scripture={learn,hear,search,NAMES,COUNTS,START,parse,quote,text,fromIndex,mk,build,clean,encodeService:enc,decodeService:dec};
})();
