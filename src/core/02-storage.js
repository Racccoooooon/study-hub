/* ---------- storage ---------- */
const LS='studyhub-v1';
let db=null,base='',loaded=false,dirty=new Set(),syncMsg='Saved on this device';
const clean=o=>JSON.parse(JSON.stringify(o));
function localSave(){try{localStorage.setItem(LS,JSON.stringify(S));localSave.w=0}catch(e){syncMsg=db?syncMsg:'Not saved on this device: storage full';if(!localSave.w){localSave.w=1;setTimeout(()=>toast(db?'This device is full. Your account still has everything.':'Storage is full! Copy a backup now.'),0)}}}
const isHex=c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c);
const sid=x=>String(x??'').replace(/[^a-z0-9_-]/gi,'').slice(0,40)||uid();
const num=(x,d=0)=>Number.isFinite(+x)?+x:d;
const str=(x,n=20000)=>String(x??'').slice(0,n);
const isD=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x);
const dstr=x=>isD(x)?x:today();
const arr=x=>Array.isArray(x)?x.filter(y=>y&&typeof y==='object'):[];
function normalize(v){
 if(!v||typeof v!=='object'||!Array.isArray(v.subjects))throw new Error('bad');
 const n=blank();
 n.xp=Math.max(0,Math.round(num(v.xp)));n.spent=Math.max(0,Math.min(Math.round(num(v.spent)),n.xp));
 n.days={};if(v.days&&typeof v.days==='object')for(const k in v.days)if(isD(k))n.days[k]=Math.max(0,num(v.days[k]));
 n.streak={n:Math.max(0,Math.round(num(v.streak?.n))),last:isD(v.streak?.last)?v.streak.last:''};
 n.badges=Array.isArray(v.badges)?v.badges.filter(b=>BADGES.some(x=>x[0]===b)):[];
 n.operator=OPERATORS.some(o=>o.id===v.operator)?v.operator:'scout';
 n.best={};if(v.best&&typeof v.best==='object')for(const k of ['storm','match','snake','run'])if(v.best[k]!=null)n.best[k]=Math.max(0,Math.round(num(v.best[k])));if(!(n.best.match>0))delete n.best.match;
 n.drop=isD(v.drop)?v.drop:'';n.hw=arr(v.hw).slice(-300).map(x=>({id:sid(x.id),subject:sid(x.subject),title:str(x.title||'Homework',120),due:dstr(x.due),done:!!x.done,dd:isD(x.dd)?x.dd:'',xp:!!x.xp}));n.unl=arr(v.unl).slice(-60).map(x=>({ts:num(x.ts),n:Math.max(0,Math.min(20,Math.round(num(x.n)))),ok:Math.max(0,Math.min(20,Math.round(num(x.ok)))),pass:!!x.pass,subj:str(x.subj,160)}));n.tour=!!v.tour;n.gone=(Array.isArray(v.gone)?v.gone:[]).map(sid).filter(Boolean).slice(-200);n.owner=typeof v.owner==='string'?v.owner.slice(0,80):'';n.ts=num(v.ts);
 n.cap={d:isD(v.cap?.d)?v.cap.d:'',s:{}};if(v.cap?.s&&typeof v.cap.s==='object')for(const k in v.cap.s)n.cap.s[sid(k)]=num(v.cap.s[k]);
 if(Array.isArray(v.rewards))n.rewards=arr(v.rewards).map(x=>({id:sid(x.id),title:str(x.title,80),cost:Math.max(1,Math.round(num(x.cost,100)))}));
 n.redeemed=arr(v.redeemed).slice(-300).map(x=>({title:str(x.title,80),date:dstr(x.date)}));
 const s0=v.settings&&typeof v.settings==='object'?v.settings:{};
 n.settings={name:str(s0.name||'',40),lang:['English','Deutsch'].includes(s0.lang)?s0.lang:'English',help:['German','English','Afrikaans'].includes(s0.help)?s0.help:'German',sound:s0.sound!==false,ui:s0.ui==='de'?'de':'en',relax:!!s0.relax,rmode:['mix','choice','type','think'].includes(s0.rmode)?s0.rmode:'mix',pin:/^\d{4}$/.test(s0.pin||'')?s0.pin:'',goal:[0,50,100,150,200].includes(s0.goal)?s0.goal:100,motion:s0.motion==='calm'?'calm':'auto'};
 n.subjects=arr(v.subjects).slice(0,80).map((s,i)=>({id:sid(s.id),...(s.ex?{ex:1}:{}),name:str(s.name||'Subject',60),color:isHex(s.color)?s.color:COLORS[i%COLORS.length],
  topics:arr(s.topics).slice(0,300).map(t=>({id:sid(t.id),title:str(t.title||'Topic',120),parent:t.parent?sid(t.parent):null,notes:str(t.notes),
   keys:(Array.isArray(t.keys)?t.keys:[]).map(k=>str(k,400)),extra:arr(t.extra).map(e=>({label:str(e.label,60),text:str(e.text,4000)})),
   cards:arr(t.cards).slice(0,1500).map(c=>({id:sid(c.id),q:str(c.q,500),a:str(c.a,800),hook:str(c.hook,300),pic:str(c.pic,300),box:Math.max(0,Math.min(6,Math.round(num(c.box)))),due:dstr(c.due),xd:isD(c.xd)?c.xd:'',lt:['choice','type','think'].includes(c.lt)?c.lt:''})),
   seqs:arr(t.seqs).filter(q=>Array.isArray(q.steps)).map(q=>({id:sid(q.id),title:str(q.title,120),steps:q.steps.map(x=>str(x,200)).slice(0,10),won:isD(q.won)?q.won:''})),
   done:!!t.done,xp:!!t.xp,lesson:normLesson(t.lesson),tasks:normTasks(t.tasks),ld:isD(t.ld)?t.ld:''}))}));
 n.exams=arr(v.exams).map(e=>({id:sid(e.id),subject:sid(e.subject),title:str(e.title||'Test',80),date:dstr(e.date),topics:(Array.isArray(e.topics)?e.topics:[]).map(sid)}));
 {const seen=new Set();const u=x=>{if(!x.id||seen.has(x.id))x.id=uid();seen.add(x.id)};for(const sb of n.subjects){u(sb);for(const t of sb.topics){u(t);for(const c of t.cards)u(c)}}}
 n.plan=arr(v.plan).map(x=>({id:sid(x.id),exam:sid(x.exam),subject:sid(x.subject),date:dstr(x.date),text:str(x.text,300),done:!!x.done,xp:!!x.xp,late:!!x.late,own:!!x.own,time:/^\d\d:\d\d$/.test(x.time||'')?x.time:''}));
 return n;
}
function localLoad(){try{const v=JSON.parse(localStorage.getItem(LS)||'null');if(v)S=normalize(v)}catch(e){S=blank()}}
function metaOf(){const m=clean(S);delete m.subjects;m.kind='meta';m.order=S.subjects.map(s=>s.id);return m}
function save(which='meta'){S.ts=Date.now();localSave();if(!db||!loaded)return;dirty.add(which);clearTimeout(save.t);save.t=setTimeout(flush,700)}
async function flush(){
 const items=[...dirty];dirty.clear();
 for(const w of items){
  try{
   if(w==='meta')await db.doc(base+'/meta').set(metaOf());
   else{const s=S.subjects.find(x=>x.id===w);if(s)await db.doc(base+'/s_'+w).set(Object.assign(clean(s),{kind:'subject'}));else await db.doc(base+'/s_'+w).delete()}
   syncMsg='Synced to your account';
  }catch(e){syncMsg='Saved on this device (sync failed)';dirty.add(w);clearTimeout(flush.r);flush.r=setTimeout(flush,8000)}
 }
}
const saveSub=s=>save(s.id);
async function initCloud(){
 try{
  if(!window.claude?.use)return;
  const [d,u]=await Promise.all([claude.use('db'),claude.use('user')]);
  if(!d||!u)return;
  const id=await u.id();if(!id)return;
  base='data/users/'+id;
  const snap=await Promise.race([d.collection(base).get(),new Promise((_,r)=>setTimeout(()=>r(new Error('timeout')),10000))]);
  const docs=snap.docs||[];
  if(!docs.length&&snap.metadata?.fromCache){if(S.owner&&S.owner!==id)S=blank();return}
  db=d;
  if(docs.length){
   let meta=null;const subs=[];
   for(const x of docs){const v=x.data();if(v.kind==='meta')meta=v;else if(v.kind==='subject')subs.push(v)}
   const raw=Object.assign({},meta||{});delete raw.kind;delete raw.order;
   const order=meta?.order||[];
   subs.sort((a,b)=>(order.indexOf(a.id)+1||999)-(order.indexOf(b.id)+1||999));
   raw.subjects=subs.map(s=>{const c={...s};delete c.kind;return c});
   let n;try{n=normalize(raw)}catch(e){n=blank()}
   const mine=S.owner===id&&(S.ts||0)>(n.ts||0);
   loaded=true;syncMsg='Synced to your account';
   if(mine){S.gone=[...new Set([...(S.gone||[]),...(n.gone||[])])].slice(-200);{const g=new Set(S.gone);S.subjects.filter(x=>g.has(x.id)).forEach(x=>save(x.id));S.subjects=S.subjects.filter(x=>!g.has(x.id));S.hw=S.hw.filter(h=>!g.has(h.id))}const keep=new Set(S.subjects.map(x=>x.id)),gone=new Set(S.gone||[]);n.subjects.forEach(x=>{if(keep.has(x.id))return;if(gone.has(x.id))save(x.id);else S.subjects.push(x)});const hk=new Set(S.hw.map(h=>h.id));n.hw.forEach(h=>{if(!hk.has(h.id)&&!(S.gone||[]).includes(h.id))S.hw.push(h)});save('meta');S.subjects.forEach(saveSub)}
   else{const loc=S;if(loc.subjects.length||loc.hw.length){try{localStorage.setItem(LS+'-prev',backupText())}catch(x){}}if(!loc.owner){const ids=new Set(n.subjects.map(x=>x.id)),hid=new Set(n.hw.map(h=>h.id)),g=new Set(n.gone||[]);loc.subjects.forEach(x=>{if(!ids.has(x.id)&&!g.has(x.id)){n.subjects.push(x);save(x.id)}});loc.hw.forEach(h=>{if(!hid.has(h.id)&&!g.has(h.id))n.hw.push(h)})}S=n;S.owner=id;localSave();if(!loc.owner&&(loc.subjects.length||loc.hw.length))save('meta')}
  }else{
   loaded=true;syncMsg='Synced to your account';
   if(S.owner&&S.owner!==id)S=blank();
   S.owner=id;save('meta');S.subjects.forEach(saveSub);
  }
  rollover();render();
  if(S.tour&&$('[data-a=tourend]'))closeM();
 }catch(e){}
}

