/* ---------- cloud: Übersetzung zwischen App-Zustand und Tabellen ---------- */
// Das Beispielfach hat kein eigenes Feld in der Datenbank. Erkannt wird es am Hauptthema.
const EXMAIN='Cells: the building blocks of life',isExample=ts=>!!ts?.some(t=>!t.parent_id&&(t.title===EXMAIN||t.title===EXDE[EXMAIN]));
const TABLES=['subjects','topics','cards','lessons','sequences','apply_tasks','exams','exam_topics','plan_items','homework'];
const PK={lessons:'topic_id'};
function rowsOf(s){
 const R0=Object.fromEntries(TABLES.map(t=>[t,{}])),L0=C.lid,sub=new Set(s.subjects.map(x=>x.id)),top=new Set(s.subjects.flatMap(x=>x.topics.map(t=>t.id)));
 const old=(t,id,k,v)=>isStudent()?v:(C.shadow?.[t]?.[id]?.[k]??(k==='level'?0:k==='learned'?false:null)); // nur das Kind ändert seinen Lernstand
 s.subjects.forEach((x,i)=>{
  R0.subjects[x.id]={name:x.name||'Subject',color:x.color,position:i};
  x.topics.forEach((t,j)=>{
   R0.topics[t.id]={subject_id:x.id,parent_id:t.parent&&t.parent!==t.id&&x.topics.some(y=>y.id===t.parent)?t.parent:null,title:str(t.title||'Topic',120),notes:str(t.notes),key_points:t.keys||[],extras:(t.extra||[]).map(e=>({label:e.label,text:e.text})),position:j,learned:old('topics',t.id,'learned',!!t.done),lesson_done_on:old('topics',t.id,'lesson_done_on',t.ld||null)};
   for(const c of t.cards)R0.cards[c.id]={topic_id:t.id,question:str(c.q||'?',500),answer:str(c.a,800),hook:str(c.hook,300),picture:str(c.pic,300)};
   if(t.lesson?.steps?.length)R0.lessons[t.id]={steps:t.lesson.steps,made_by_ai:!!t.lesson.ai};
   for(const q of t.seqs||[]){if(!q.id)q.id=uid();if(q.steps.length<2)continue;R0.sequences[q.id]={topic_id:t.id,title:str(q.title,120),steps:q.steps.slice(0,10).map(z=>str(z,200)),won_on:old('sequences',q.id,'won_on',q.won||null)}}
   for(const k of t.tasks||[])R0.apply_tasks[k.id]={topic_id:t.id,scenario:str(k.sc,600),question:str(k.q,300),hints:k.hints||[],steps:k.steps||[],answer:str(k.ans,400),level:old('apply_tasks',k.id,'level',k.lv),due_on:old('apply_tasks',k.id,'due_on',k.due)||k.due};
  })});
 const ex=new Set();
 for(const e of s.exams){if(!sub.has(e.subject))continue;ex.add(e.id);R0.exams[e.id]={subject_id:e.subject,title:str(e.title||'Test',80),held_on:e.date};for(const t of new Set(e.topics))if(top.has(t))R0.exam_topics[e.id+'|'+t]={exam_id:e.id,topic_id:t}}
 for(const p of s.plan)R0.plan_items[p.id]={exam_id:ex.has(p.exam)?p.exam:null,subject_id:sub.has(p.subject)?p.subject:null,title:str(p.text||'Study',300),planned_on:p.date,starts_at:p.time||null,is_own:!!p.own,is_late:!!p.late,done:!!p.done};
 for(const h of s.hw)R0.homework[h.id]={subject_id:sub.has(h.subject)?h.subject:null,title:str(h.title||'Homework',120),due_on:h.due,done_on:h.done?(h.dd||today()):null};
 return R0}
// Felder, die in der Datenbank anders heißen
function wire(t,r){const o={...r};
 if(t==='topics'&&'learned'in o){o.learned_at=o.learned?new Date().toISOString():null;delete o.learned}
 if(t==='plan_items'&&'done'in o){o.done_at=o.done?new Date().toISOString():null;delete o.done}
 if(t==='homework'&&'done_on'in o){o.done_at=o.done_on?o.done_on+'T12:00:00Z':null;delete o.done_on}
 return o}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function diffRows(a,b){ // a = bestätigt, b = jetzt
 const out={ins:{},upd:{},del:{},n:0};
 for(const t of TABLES){const A=a?.[t]||{},B=b[t];const ins=[],upd=[],del=[];
  for(const id in B){if(!A[id])ins.push(id);else if(!same(A[id],B[id])){const ch={};for(const k in B[id])if(!same(A[id][k],B[id][k]))ch[k]=B[id][k];upd.push([id,ch])}}
  for(const id in A)if(!B[id])del.push(id);
  out.ins[t]=ins;out.upd[t]=upd;out.del[t]=del;out.n+=ins.length+upd.length+del.length}
 return out}
const SET={lang:['content_lang',{English:'en',Deutsch:'de'}],help:['help_lang',{German:'de',English:'en',Afrikaans:'af'}]};
function settingsOf(s){const x=s.settings;return {content_lang:SET.lang[1][x.lang]||'en',help_lang:SET.help[1][x.help]||'de',review_mode:x.rmode,daily_goal:x.goal,sound:!!x.sound,calm_motion:x.motion==='calm',relaxed_games:!!x.relax,operator:s.operator}}
const flip=o=>Object.fromEntries(Object.entries(o).map(([a,b])=>[b,a]));

// Momentaufnahme des Servers → Zustand der App
function stateFrom(z){
 const refs=new Set(z.xp_refs),rev=new Set(z.reviewed_today),t0=today(),by=(a,k)=>{const m={};for(const x of a)(m[x[k]]=m[x[k]]||[]).push(x);return m};
 const T=by(z.topics,'subject_id'),K=by(z.cards,'topic_id'),Q=by(z.sequences,'topic_id'),A0=by(z.tasks,'topic_id'),L0=Object.fromEntries(z.lessons.map(l=>[l.topic_id,l]));
 const days=z.xp_days,past=Object.keys(days).filter(d=>days[d]>0||d>='2026-12-02').sort(),st=z.settings||{};
 const n=normalize({v:1,xp:z.overview.xp_total,spent:Math.max(0,z.overview.xp_total-z.overview.xp_balance),days,streak:{n:z.overview.streak,last:past[past.length-1]||''},
  badges:z.badges,best:z.records,operator:st.operator,drop:refs.has('drop:'+t0)?t0:S.drop===t0?t0:'',cap:{d:t0,s:z.day===t0?z.xp_today:{}},
  unl:z.unlocks.map(u=>({ts:Date.parse(u.at),n:u.n,ok:u.ok,pass:u.pass,subj:u.subjects})),
  rewards:z.rewards,redeemed:z.redemptions.filter(r=>r.status==='approved'&&r.title!=='Übernahme: bisher eingelöst').map(r=>({title:r.title,date:r.at.slice(0,10)})),
  settings:{name:z.learner.name,lang:flip(SET.lang[1])[st.content_lang],help:flip(SET.help[1])[st.help_lang],sound:st.sound,rmode:st.review_mode,goal:st.daily_goal,motion:st.calm_motion?'calm':'auto',relax:st.relaxed_games,ui:S.settings.ui},
  subjects:z.subjects.map(s=>({id:s.id,name:s.name,color:s.color,...(isExample(T[s.id])?{ex:1}:{}),topics:(T[s.id]||[]).map(t=>({id:t.id,title:t.title,parent:t.parent_id,notes:t.notes,keys:t.key_points,extra:t.extras,done:t.learned,xp:t.learned||refs.has('topic:'+t.id),ld:t.lesson_done_on||'',
   cards:(K[t.id]||[]).map(c=>({id:c.id,q:c.question,a:c.answer,hook:c.hook,pic:c.picture,box:c.box,due:c.due_on,lt:c.last_style||'',xd:rev.has(c.id)?t0:''})),
   seqs:(Q[t.id]||[]).map(q=>({id:q.id,title:q.title,steps:q.steps,won:q.won_on||''})),
   lesson:L0[t.id]?{steps:L0[t.id].steps,ai:L0[t.id].made_by_ai}:null,
   tasks:(A0[t.id]||[]).map(k=>({id:k.id,sc:k.scenario,q:k.question,hints:k.hints,steps:k.steps,ans:k.answer,lv:k.level,due:k.due_on,xd:refs.has('task:'+k.id+':'+t0)?t0:''}))}))})),
  exams:z.exams.map(e=>({id:e.id,subject:e.subject_id,title:e.title,date:e.held_on,topics:e.topics})),
  plan:z.plan.map(p=>({id:p.id,exam:p.exam_id||(p.is_own?'own':'none'),subject:p.subject_id||'none',date:p.planned_on,text:p.title,done:p.done,xp:p.done||refs.has('plan:'+p.id),late:p.is_late,own:p.is_own,time:p.starts_at||''})),
  hw:z.homework.map(h=>({id:h.id,subject:h.subject_id||'none',title:h.title,due:h.due_on,done:!!h.done_on,dd:h.done_on||'',xp:!!h.done_on||refs.has('hw:'+h.id)}))});
 n.tour=S.tour;n.ts=S.ts;return n}
// Bestehende Objekte weiterverwenden: Eine laufende Runde zeigt auf sie.
function mergeList(a,b,kids={}){const m=new Map((a||[]).map(x=>[x.id,x]));return b.map(n=>{const o=m.get(n.id);if(!o)return n;const keep={};for(const k in kids)keep[k]=mergeList(o[k],n[k]||[],kids[k]);return Object.assign(o,n,keep)})}
function mergeState(n){const o=S;n.subjects=mergeList(o.subjects,n.subjects,{topics:{cards:{},seqs:{},tasks:{}}});n.exams=mergeList(o.exams,n.exams);n.plan=mergeList(o.plan,n.plan);n.hw=mergeList(o.hw,n.hw);S=n}
