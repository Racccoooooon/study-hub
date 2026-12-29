/* ---------- cloud: Abgleich ---------- */
const SB_URL=__SB_URL__,SB_KEY=__SB_KEY__;
const sb=createClient(SB_URL,SB_KEY,{auth:{storageKey:'study-hub-auth',detectSessionInUrl:false,flowType:'pkce'}});
class Offline extends Error{}class Later extends Error{}class Denied extends Error{}class Refused extends Error{}
async function call(q){ // Antwort oder ein klar einsortierter Fehler
 let r;try{r=await q}catch(e){throw new Offline(e?.message)}
 const {data,error,status}=r;if(!error)return data;
 const m=error.message||'',code=error.code||'';
 if(!status||/fetch|network|load failed/i.test(m)&&status<100)throw new Offline(m);
 if(status===401||code==='PGRST301'||code==='PGRST303')throw new Later('auth');
 if(status>=500||status===429||status===408)throw new Later(m);
 if(status===403||code==='42501'||/consent missing|not allowed/.test(m))throw new Denied(m);
 throw new Refused(m)}
const chunk=(a,n)=>Array.from({length:Math.ceil(a.length/n)},(_,i)=>a.slice(i*n,i*n+n));
const consentOK=()=>!!C.snap?.consents?.some(c=>c.kind==='data_storage');
function pending(){return diffRows(C.shadow,rowsOf(S)).n+C.outbox.length+extrasOf().length}
function extrasOf(){ // Einstellungen, Rekorde, Abzeichen: nur das Kind
 if(!isStudent()||!C.shadow)return [];const out=[],h=C.shadow._||{};
 const st=settingsOf(S);if(h.settings&&!same(h.settings,st))out.push(['settings',st]);
 for(const k in S.best)if(S.best[k]>0&&S.best[k]!==h.best?.[k])out.push(['best',k,S.best[k]]);
 for(const b of S.badges)if(!h.badges?.includes(b))out.push(['badge',b]);
 return out}
function confirm_(){C.shadow=rowsOf(S);C.shadow._={settings:settingsOf(S),best:{...S.best},badges:[...S.badges]}}

// normalize() kürzt sehr lange Listen. Was dabei wegfällt, ist nicht gelöscht: Es gilt als noch nicht geladen und kommt vom Server zurück.
function keepCut(raw){if(!C.shadow)return;const now=rowsOf(S),was=rowsOf(raw);for(const t of TABLES)for(const id in C.shadow[t])if(!now[t][id]&&was[t][id])delete C.shadow[t][id]}
async function push(){
 const now=rowsOf(S),d=diffRows(C.shadow,now),sh=C.shadow;let denied=null;
 // Abgelehntes wird übersprungen. Danach gilt wieder, was der Server sagt.
 const step=async(q,done)=>{try{await call(q())}catch(e){if(e instanceof Refused){C.dropped++;console.warn('abgelehnt:',e.message)}else if(e instanceof Denied&&consentOK()&&C.deniedOnce){C.dropped++;console.warn('nicht erlaubt:',e.message)}else throw e}done()};
 try{
  for(const t of TABLES){
   let ids=d.ins[t];
   if(t==='topics')ids=[...ids].sort((a,b)=>(now.topics[a].parent_id?1:0)-(now.topics[b].parent_id?1:0));
   const groups=t==='topics'?byDepth(ids,now.topics):[ids];
   for(const g of groups)for(const part of chunk(g,200)){
    const mk=id=>{const r={...wire(t,now[t][id]),learner_id:C.lid};if(t!=='exam_topics')r[PK[t]||'id']=id;return r};
    const conf=t==='exam_topics'?'exam_id,topic_id':PK[t]||'id';
    const ok=id=>{sh[t][id]=now[t][id]};
    try{await call(sb.from(t).upsert(part.map(mk),{onConflict:conf,ignoreDuplicates:true}));part.forEach(ok)}
    catch(e){if(!(e instanceof Refused))throw e;for(const id of part)await step(()=>sb.from(t).upsert([mk(id)],{onConflict:conf,ignoreDuplicates:true}),()=>ok(id))}}
   for(const [id,ch] of d.upd[t])await step(()=>sb.from(t).update(wire(t,ch)).eq(PK[t]||'id',id),()=>{sh[t][id]=now[t][id]})}
  const lost=C.dropped;while(C.outbox.length){const e=C.outbox[0];await step(()=>sb.rpc(e.fn,e.args),()=>{C.outbox.shift()});persist()}C.dropped=lost; // Wiederholungen gelöschter Karten braucht niemand mehr
  // Löschen erst jetzt: Verschobenes hängt nicht mehr am alten Fach.
  for(const t of [...TABLES].reverse())for(const ids of chunk(d.del[t],100)){
   if(t==='exam_topics'){for(const id of ids){const r=sh[t][id];await step(()=>sb.from(t).delete().match(r),()=>{delete sh[t][id]})}}
   else await step(()=>sb.from(t).delete().in(PK[t]||'id',ids),()=>{for(const id of ids)delete sh[t][id]})}
  for(const x of extrasOf()){const h=C.shadow._;
   if(x[0]==='settings')await step(()=>sb.from('learner_settings').update(x[1]).eq('learner_id',C.lid),()=>{h.settings=x[1]});
   if(x[0]==='best')await step(()=>sb.rpc('save_record',{learner:C.lid,game:x[1],best:x[2]}),()=>{h.best[x[1]]=x[2]});
   if(x[0]==='badge')await step(()=>sb.rpc('earn_badge',{learner:C.lid,badge:x[1]}),()=>{h.badges.push(x[1])})}
 }catch(e){if(e instanceof Denied)denied=e;else throw e}
 return denied}
function byDepth(ids,rows){const set=new Set(ids),dep=(id,g=0)=>{const p=rows[id].parent_id;return p&&set.has(p)&&g<20?1+dep(p,g+1):0},out=[];for(const id of ids){const n=dep(id);(out[n]=out[n]||[]).push(id)}return out.filter(Boolean)}

const busyUI=()=>!!G||!!(R&&R.q.length)||!!(U&&!U.fin)||!!(A&&!A.fin)||!!(SI&&!SI.fin)||!!(L&&!L.fin)||!$('#modal').hidden||/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||'')||!!getSelection()?.toString();
async function peek(){C.snap=await call(sb.rpc('snapshot',{learner:C.lid}));C.lastPull=Date.now()}
async function pull(){
 const rev=C.rev;await peek();
 if(C.shadow&&(C.rev!==rev||pending()))return false; // seitdem wurde weitergelernt: erst das senden
 const before=JSON.stringify(S);mergeState(stateFrom(C.snap));confirm_();await persist();
 if(JSON.stringify(S)!==before||route()==='family')C.stale=true;
 return true}
async function sync(force){
 clearTimeout(C.t);if(!C.ready||C.frozen)return;
 if(C.run){if(!force){C.again=true;return C.run}await C.run}
 C.run=syncOnce(force);try{await C.run}finally{C.run=null}
 if(C.again){C.again=false;queueSync(300)}}
async function syncOnce(force){
 const lid=C.lid;let wait=0;
 try{
  setState('sync');
  for(let i=0;i<5;i++){
   if(!C.shadow){await pull();continue}
   let denied=null;if(pending())denied=await push();
   await persist();
   if(denied){await peek();if(consentOK()&&!C.deniedOnce){C.deniedOnce=true;continue}break} // ohne Zustimmung bleibt alles auf dem Gerät
   C.deniedOnce=false;
   if(!force&&Date.now()-C.lastPull<25000){if(pending())continue;wait=25000;break}
   if(await pull()&&!pending())break}
  setState(consentOK()?'ok':'consent');
 }catch(e){
  if(e instanceof Offline||!navigator.onLine){setState('offline');wait=20000}
  else if(e instanceof Denied){await lostAccess(lid);return}
  else if(e.message==='auth'){const r=await sb.auth.getSession().catch(()=>null);if(r&&!r.data?.session&&r.error?.name!=='AuthRetryableFetchError'){signedOut();return}setState('retry');wait=5000}
  else{console.warn('Abgleich:',e);setState('retry');wait=30000}
 }
 if(isStudent()&&C.snap&&C.ready){const g=$('#gate');if(!consentOK()&&(!g||g.hidden))gateWait();else if(consentOK()&&C.waiting)show()}
 if(C.dropped&&C.state==='ok'){C.dropped=0;toast('Some changes were not saved. Their subject, topic or test was deleted on another device.')}
 showFresh();if(wait)queueSync(wait)}
function showFresh(){if(C.stale&&C.ready&&!busyUI()){C.stale=false;rerender()}}
const MSG={sync:'Saving…',ok:'Saved to your family account',offline:'Offline. Saved on this device, syncs later.',retry:'Saved on this device. Trying again soon.',consent:'Waiting for a parent to allow saving',idle:''};
function setState(s){C.state=s;syncMsg=MSG[s]||'';document.querySelectorAll('.syncmsg').forEach(e=>{e.textContent=tr(syncMsg)})}
addEventListener('online',()=>queueSync(200));
addEventListener('offline',()=>setState('offline'));
addEventListener('focus',()=>queueSync(300));
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')queueSync(200);else if(C.ready&&C.shadow&&pending())sync()});
addEventListener('hashchange',()=>{setTimeout(showFresh,50);if(route()==='family'&&C.ready&&Date.now()-C.lastPull>3000)sync(true)});
// Auf der Familienseite wartet jemand auf Anfragen oder den Beitritt des Kindes: dort öfter nachsehen.
setInterval(()=>{if(document.visibilityState==='visible'&&C.ready&&route()==='family')sync(true)},20000);
setInterval(()=>{if(document.visibilityState==='visible')queueSync(0)},120000);
// Nur ein Fenster darf schreiben: Das zuletzt geöffnete gewinnt.
const chan='BroadcastChannel'in window?new BroadcastChannel('study-hub'):null;
if(chan)chan.onmessage=e=>{if(e.data==='open'&&C.ready&&!C.frozen){persist().then(()=>{C.frozen=true;clearTimeout(C.t);gate('<h1>Open in another window</h1><p>Your Study Hub is open in another tab or window.</p><button class="go" data-c="reload">Use it here</button>')})}};
