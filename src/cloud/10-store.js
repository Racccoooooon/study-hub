/* ---------- cloud: Zustand und Gerätespeicher ---------- */
// S ist weiterhin der Zustand der App. Dazu kommen:
//   shadow = Zeilen, wie sie der Server zuletzt bestätigt hat (Unterschied zu S = noch zu senden)
//   outbox = Lernereignisse (XP, Wiederholungen, Freischalt-Runden), jedes mit eigener Nummer
const C={user:null,role:null,lid:null,learners:[],snap:null,shadow:null,outbox:[],rev:0,run:null,again:false,lastPull:0,waiting:false,state:'idle',err:'',ready:false,frozen:false,t:null,dropped:0};
const isStudent=()=>C.role==='student',isParent=()=>C.role==='parent';
const kv={
 db:null,
 open(){return kv.db||(kv.db=new Promise((ok,no)=>{const r=indexedDB.open('study-hub',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}))},
 async run(mode,fn){const d=await kv.open();return new Promise((ok,no)=>{const t=d.transaction('kv',mode),q=fn(t.objectStore('kv'));t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>no(t.error)})},
 get:k=>kv.run('readonly',s=>s.get(k)),set:(k,v)=>kv.run('readwrite',s=>s.put(v,k)),del:k=>kv.run('readwrite',s=>s.delete(k)),delPrefix:p=>kv.run('readwrite',s=>s.delete(IDBKeyRange.bound(p,p+'\uffff')))};
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lsSet=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
const slot=()=>C.user.id+':'+C.lid;
let persistQ=Promise.resolve();
function persist(){
 if(!C.ready||C.frozen)return persistQ;
 const k=slot(),v=clean({S,shadow:C.shadow,outbox:C.outbox,snap:C.snap&&Object.fromEntries(['learner','family','members','consents','imported','redemptions','overview','settings'].map(x=>[x,C.snap[x]]))});
 persistQ=persistQ.catch(()=>{}).then(()=>kv.set(k,v)).catch(()=>{syncMsg='Not saved on this device: storage full'});return persistQ}

// Ersetzt Speichern und Laden der alten App (spätere Deklaration gewinnt)
function localSave(){persist()}
function localLoad(){}
function save(){S.ts=Date.now();lsSet('sh-ui',S.settings.ui);C.rev++;persist();queueSync(1500)}
async function flush(){}
async function initCloud(){}
async function initAI(){}
function queueSync(ms=0){if(!C.ready||C.frozen)return;clearTimeout(C.t);C.t=setTimeout(sync,ms)}

/* ---------- cloud: Lernereignisse ---------- */
// Gleicher Anlass = gleiche Nummer, damit der Server ihn nur einmal zählt.
function stableId(s){const h=seed=>{let a=0xdeadbeef^seed,b=0x41c6ce57^seed;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}
  a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return (b>>>0).toString(16).padStart(8,'0')+(a>>>0).toString(16).padStart(8,'0')};
 const x=h(1)+h(2);return x.slice(0,8)+'-'+x.slice(8,12)+'-5'+x.slice(13,16)+'-a'+x.slice(17,20)+'-'+x.slice(20,32)}
function event(fn,args){if(!isStudent()||!C.ready)return;C.outbox.push({fn,args});C.rev++;persist();queueSync(1500)}
function award(n,src,ref){
 if(!isStudent())return 0;
 const got=award0(n,src);
 // Karten und Freischalt-Runden schreibt der Server selbst gut.
 if(n>0&&src&&src!=='review')event('award_xp',{learner:C.lid,client_id:ref?stableId(C.lid+'|'+ref):uid(),source:src,amount:Math.min(300,Math.round(n)),at:new Date().toISOString(),ref:ref||null});
 return got}
function cloudReview(c,rating,style,xp){event('record_review',{card:c.id,client_id:uid(),rating,style:style||null,at:new Date().toISOString(),with_xp:!!xp})}
function cloudUnlock(n,ok,subj,ts){event('finish_unlock',{learner:C.lid,client_id:uid(),questions:n,correct:ok,subjects:String(subj||'').slice(0,160),at:new Date(ts).toISOString()})}
