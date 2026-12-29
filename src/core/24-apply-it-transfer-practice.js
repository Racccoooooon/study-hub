/* ---------- Apply it (transfer practice) ---------- */
function normTasks(x){return arr(x).slice(0,12).map(k=>({id:sid(k.id),sc:str(k.sc,600),q:str(k.q,300),hints:(Array.isArray(k.hints)?k.hints:[]).slice(0,3).map(h=>str(h,200)),steps:(Array.isArray(k.steps)?k.steps:[]).slice(0,6).map(h=>str(h,300)),ans:str(k.ans,400),lv:Math.max(0,Math.min(2,Math.round(num(k.lv)))),due:dstr(k.due),xd:isD(k.xd)?k.xd:''})).filter(k=>k.q&&k.steps.length)}
let A=null,lTab='lessons';
const LV=['Worked example','Fill the gap','On your own'];
function taskTopics(){const out=[];for(const s of S.subjects)for(const t of s.topics)if(t.tasks&&t.tasks.length)out.push([s,t]);return out}
const tasksDue=()=>taskTopics().reduce((n,[,t])=>n+t.tasks.filter(k=>k.due<=today()).length,0);
function lvDots(t){const n=t.tasks.length,sum=t.tasks.reduce((a,k)=>a+k.lv,0);return '<span class="lvd" role="img" aria-label="'+sum+' of '+(n*2)+' level steps">'+t.tasks.map(k=>'<i class="l'+k.lv+'"></i>').join('')+'</span>'}
function sameAvail(){const by={};for(const [s,t,k] of applyPool())(by[t.id]=by[t.id]||{s,t,ks:[]}).ks.push(k);const L=Object.values(by);return {L,ok:L.filter(x=>x.ks.length>=2).length>=1&&L.length>=2&&L.reduce((n,x)=>n+x.ks.length,0)>=4}}
function sameStart(){const {L,ok}=sameAvail();if(!ok){toast('Needs tasks in at least two topics');return}
 const rounds=[];const twos=L.filter(x=>x.ks.length>=2);const usedPairs=new Set();
 for(let n=0;n<12&&rounds.length<5;n++){const A1=twos[Math.floor(Math.random()*twos.length)];const pr=shuffle(A1.ks).slice(0,2);const key=pr.map(k=>k.id).sort().join();if(usedPairs.has(key)&&n<10)continue;usedPairs.add(key);
  const others=shuffle(L.filter(x=>x!==A1));const odd=[];for(const o of others){if(odd.length>=2)break;odd.push({k:o.ks[Math.floor(Math.random()*o.ks.length)],t:o.t,s:o.s})}
  if(!odd.length)continue;
  const cards=shuffle([{k:pr[0],t:A1.t,s:A1.s,m:1},{k:pr[1],t:A1.t,s:A1.s,m:1},...odd.map(x=>({...x,m:0}))]);
  rounds.push({cards,picked:[],done:false,ok:false,idea:A1.t})}
 if(!rounds.length){toast('Needs tasks in at least two topics');return}
 SI={rounds,i:0,ok:0,fin:false,xp:0};lTab='apply';if(location.hash!=='#study')location.hash='study';else rerender();scrollTo(0,0)}
function sameCheck(){const r=SI.rounds[SI.i];if(r.picked.length!==2||r.done)return;r.done=true;r.ok=r.picked.every(i=>r.cards[i].m===1);if(r.ok){SI.ok++;good()}else bad();say(r.ok?'Correct':'Not quite. Both use: '+r.idea.title);rerender();focusSel('[data-a=snext]')}
function sameFinish(){SI.fin=true;SI.xp=award(SI.ok*5,'apply')||0;if(SI.ok===SI.rounds.length)beep(1040,.3,'triangle')}
function vSame(){
 const head='<div class="row sp"><div><div class="small mute">Learn · Apply it</div><h1 style="font-size:clamp(24px,4vw,34px)">Same idea?</h1></div><button class="sm ghost" data-a="squit">Close</button></div>';
 if(SI.fin)return head+'<div class="panel done-card" style="margin-top:16px"><p class="big" style="color:var(--sun)">'+SI.ok+' / '+SI.rounds.length+'</p><p class="mute">rounds right · +'+SI.xp+' XP</p><p style="margin-top:14px">Tests hide the same idea behind new stories. If you can spot it, you know which tool to use.</p><div class="row" style="justify-content:center;margin-top:16px"><button class="go" data-a="same">New round</button><button class="ghost" data-a="squit">Back</button></div></div>';
 const r=SI.rounds[SI.i];
 return head+'<div class="ldots">'+SI.rounds.map((x,j)=>'<i class="'+(j<SI.i?(x.ok?'done':'miss'):j===SI.i?'on':'')+'"></i>').join('')+'</div>'+
 '<p class="mute" style="margin-bottom:12px">Two of these situations work because of the same idea. Tap both.</p><div class="same">'+
 r.cards.map((c,i)=>{const sel=r.picked.includes(i);const cl=r.done?(c.m?'right':sel?'wrong':''):sel?'sel':'';
  return '<button class="scard uc '+cl+'" data-a="spick" data-i="'+i+'" aria-pressed="'+sel+'"'+(r.done?' disabled':'')+'><span>'+esc(c.k.sc)+'</span>'+(r.done?'<b class="sidea">'+(c.m?'✓ ':'')+esc(c.t.title)+'</b>':'')+'</button>'}).join('')+'</div>'+
 (r.done?'<div class="extra" style="margin-top:14px"><span class="lbl" style="color:var(--sky)">'+(r.ok?'Correct':'Not quite')+'</span><div>'+esc(tr('Both use:'))+' <b class="uc">'+esc(r.idea.title)+'</b></div><div class="small mute" style="margin-top:4px">'+esc(tr('Look past the story: what is actually happening?'))+'</div></div><div class="row" style="margin-top:14px"><button class="go" data-a="snext">'+(SI.i+1<SI.rounds.length?'Next':'See result')+'</button></div>'
  :'<div class="row" style="margin-top:14px"><button class="go" data-a="scheck"'+(r.picked.length===2?'':' disabled')+'>Check</button><span class="small mute">'+r.picked.length+' of 2 picked</span></div>')}
function vApplyHome(){
 const list=taskTopics(),all=list.reduce((n,[,t])=>n+t.tasks.length,0),due=tasksDue();
 let h='<div class="panel apply-hero"><div><h2>Use what you know</h2><p class="mute" style="margin-top:6px">Knowing a fact is not the same as using it. Here you solve real situations: try first, take a hint if you need one, then compare with the solution. Every task starts as a worked example and becomes harder as you get better.</p></div>'+
  '<div class="row" style="margin-top:14px"><button class="go" data-a="amix"'+(all<2?' disabled':'')+'>Mixed training'+(due?' ('+Math.min(due,6)+')':'')+'</button><span class="small mute">Tasks from different topics, mixed. First you decide which idea you need.</span></div>'+(sameAvail().ok?'<div class="row" style="margin-top:10px"><button class="y" data-a="same">Same idea?</button><span class="small mute">Find the two situations that work the same way. About 3 minutes.</span></div>':'')+'</div>';
 const cand=[];for(const s of S.subjects)for(const t of s.topics)if(!(t.tasks&&t.tasks.length)&&(t.notes.trim()||t.cards.length))cand.push([s,t]);
 h+=S.subjects.map(s=>{const ts=list.filter(x=>x[0]===s),cs=cand.filter(x=>x[0]===s);if(!ts.length&&!(ai&&cs.length))return '';
  return '<section><div class="sh"><h2 style="display:flex;align-items:center;gap:10px"><span class="dot" style="background:'+s.color+'"></span>'+esc(s.name)+'</h2></div><div class="grid g3">'+
  ts.map(([,t])=>'<div class="panel atile" style="border-top:4px solid '+s.color+'"><h3 class="uc">'+esc(t.title)+'</h3><p class="small mute" style="margin:6px 0"><span>'+t.tasks.length+' tasks</span> · <span>'+t.tasks.filter(k=>k.due<=today()).length+' due</span></p>'+lvDots(t)+'<div class="row" style="margin-top:12px"><button class="go sm" data-a="atopic" data-id="'+t.id+'">Train this topic</button>'+(ai?'<button class="sm ghost" data-a="amake" data-id="'+t.id+'">More tasks</button>':'')+'</div></div>').join('')+
  (ai?cs.map(([,t])=>'<div class="panel atile"><h3 class="uc">'+esc(t.title)+'</h3><p class="small mute" style="margin:6px 0">No tasks yet</p><button class="sm y" data-a="amake" data-id="'+t.id+'">Make tasks with Claude</button></div>').join(''):'')+'</div></section>'}).join('');
 if(!list.length&&!ai)h+='<div class="empty" style="margin-top:16px">Load the example subject to try it. Tasks for your own topics come in the next version.'+(S.subjects.length?'':'<div style="margin-top:12px"><button class="ghost" data-a="example">Load an example subject</button></div>')+'</div>';
 return h;
}
function applyStart(items,mixed){if(!items.length){toast('No tasks here yet');return}
 A={items:items.map(([s,t,k])=>({s,t,k,ph:mixed?'id':'work',pick:null,inp:'',hints:0,shown:false,fb:'',sug:null,why:''})),i:0,mixed,done:0,good:0,xp:0,fin:false};
 lTab='apply';L=null;if(location.hash!=='#study')location.hash='study';else rerender();scrollTo(0,0)}
function applyPool(filterT){const out=[];for(const s of S.subjects)for(const t of s.topics){if(filterT&&t.id!==filterT)continue;for(const k of (t.tasks||[]))out.push([s,t,k])}
 return out.sort((a,b)=>(a[2].due>b[2].due?1:a[2].due<b[2].due?-1:0)||a[2].lv-b[2].lv)}
function applyMixed(){const td=today();let pool=applyPool();const fresh=pool.filter(x=>x[2].xd!==td);if(fresh.length>=3)pool=fresh;pool=shuffle(pool).sort((a,b)=>((a[2].due||'')<=td?0:1)-((b[2].due||'')<=td?0:1)||(a[2].lv-b[2].lv));const byT={};for(const x of pool)(byT[x[1].id]=byT[x[1].id]||[]).push(x);
 const lanes=shuffle(Object.values(byT));const pick=[];let r=0;while(pick.length<6&&lanes.some(l=>l[r])){for(const l of lanes)if(l[r]&&pick.length<6)pick.push(l[r]);r++}
 applyStart(shuffle(pick),Object.keys(byT).length>1)}
function vApply(){
 if(A.fin)return '<div class="row sp"><h1>Training done</h1><button class="sm ghost" data-a="aquit">Close</button></div><div class="panel done-card" style="margin-top:16px"><p class="big" style="color:var(--sun)">'+A.good+' / '+A.done+'</p><p class="mute">tasks solved · +'+A.xp+' XP</p><p style="margin-top:14px">Tip: say out loud where else this idea shows up in real life. That is how knowledge becomes usable.</p><div class="row" style="justify-content:center;margin-top:16px"><button class="go" data-a="amix">Another round</button><button class="ghost" data-a="aquit">Back</button></div></div>';
 const it=A.items[A.i],k=it.k,n=A.items.length;
 const head='<div class="row sp"><div><div class="small mute uc">'+(it.ph==='id'?tr('Mixed training'):esc(it.s.name)+' · '+esc(it.t.title))+'</div><h1 style="font-size:clamp(24px,4vw,34px)">Apply it</h1></div><button class="sm ghost" data-a="aquit">Close</button></div>'+
  '<div class="ldots">'+A.items.map((x,j)=>'<i class="'+(j<A.i?'done':j===A.i?'on':'')+'"></i>').join('')+'</div>';
 const scen='<div class="scen"><div class="lbl" style="color:var(--sky)">Situation</div><p class="uc">'+esc(k.sc)+'</p><p class="uc aq">'+esc(k.q)+'</p></div>';
 if(it.ph==='id'){const opts=it.idOpts||(it.idOpts=shuffle([it.t,...shuffle(A.items.map(x=>x.t).filter((t,j,a)=>t!==it.t&&a.indexOf(t)===j)).slice(0,3)]));
  return head+'<div class="panel">'+scen+'<h3 style="margin:16px 0 10px">Which idea do you need here?</h3><div class="opts">'+opts.map((t,j)=>'<button data-a="aid" data-i="'+j+'" class="uc '+(it.pick!=null?(t===it.t?'right':j===it.pick?'wrong':''):'')+'"'+(it.pick!=null?' disabled':'')+'>'+(it.pick!=null&&t===it.t?'✓ ':it.pick===j?'✗ ':'')+esc(t.title)+'</button>').join('')+'</div>'+
  (it.pick!=null?'<p class="small mute" style="margin-top:10px">Spotting which idea fits is half of applying it.</p><div class="row" style="margin-top:10px"><button class="go" data-a="anext2">Solve it</button></div>':'')+'</div>';}
 const lv=k.lv,last=k.steps.length-1;
 const stepsHTML=(showAll)=>'<ol class="asteps">'+k.steps.map((x,j)=>(lv===1&&j===last&&!showAll)?'<li class="gap"><span class="mute">Your turn: what is the last step?</span></li>':'<li class="uc">'+esc(x)+'</li>').join('')+'</ol>';
 let body='<div class="row sp" style="margin-top:14px"><span class="tag lvtag l'+lv+'">'+LV[lv]+'</span>'+(lv===2&&!it.shown&&k.hints.length?'<button class="sm ghost" data-a="ahint"'+(it.hints>=k.hints.length?' disabled':'')+'>Hint ('+it.hints+'/'+k.hints.length+')</button>':'')+'</div>';
 if(lv===2)body+=k.hints.slice(0,it.hints).map((h,j)=>'<div class="bridge" style="border-color:var(--sky)"><span class="lbl" style="color:var(--sky)">Hint '+(j+1)+'</span> <span class="uc">'+esc(h)+'</span></div>').join('');
 if(lv===0)body+='<p class="small mute" style="margin-top:10px">Read the solution step by step. Then explain in your own words why the steps work.</p>'+stepsHTML(true)+'<div class="bridge"><span class="lbl">Answer</span> <span class="uc">'+esc(k.ans)+'</span></div>';
 if(lv===1)body+=stepsHTML(it.shown);
 if(!it.shown){
  const lab=lv===0?'Why does this work? Explain it in 1–2 sentences.':lv===1?'Write the missing last step':'Try first, even if you are not sure. Write your answer and why.';
  body+='<label for="ainp" style="margin-top:14px">'+lab+'</label><textarea id="ainp" rows="3" maxlength="800">'+esc(it.inp)+'</textarea><div class="row" style="margin-top:10px"><button class="go" data-a="acheck">'+(lv===0?'Done explaining':'Check')+'</button></div>';
 }else{
  if(lv===2)body+='<div class="lbl" style="margin-top:14px">Solution</div>'+stepsHTML(true);
  if(lv>0)body+='<div class="bridge"><span class="lbl">Answer</span> <span class="uc">'+esc(k.ans)+'</span></div>';
  body+='<div class="yours"><span class="lbl">You wrote</span><div class="uc">'+(it.inp?esc(it.inp):'<span class="mute">(nothing)</span>')+'</div></div>';
  if(it.fb)body+='<div class="extra"><span class="lbl" style="color:var(--sky)">Feedback</span><div class="uc">'+md(it.fb)+'</div></div>';
  else if(ai&&it.inp)body+='<div class="row" style="margin-top:10px"><button class="sm y" data-a="afb">Feedback from Claude</button></div>';
  body+='<p class="small mute" style="margin-top:12px">Compare honestly. How did it go?</p><div class="rate arate"><button style="background:#d4321d;color:#fff" data-a="arate" data-r="0"'+(it.sug===0?' data-sug="1"':'')+'>Not yet</button><button data-a="arate" data-r="1"'+(it.sug===1?' data-sug="1"':'')+'>Partly</button><button style="background:var(--ok);color:#06210f" data-a="arate" data-r="2"'+(it.sug===2?' data-sug="1"':'')+'>Got it</button></div>';
 }
 return head+'<div class="panel">'+scen+body+'</div>';
}
async function applyFeedback(btn){const it=A.items[A.i],k=it.k;if(btn){btn.disabled=true;btn.textContent='Checking…'}
 try{const r=await askJSON(langLine()+'\nA learner answered an application task. Judge whether the idea is right (wording and spelling do not matter). Be encouraging and specific: say what is right, what is missing, in max 60 words, in '+(S.settings.ui==='de'?'German':'English')+'. Return JSON {"verdict":"right|partly|wrong","feedback":""}.\nSituation: '+k.sc+'\nQuestion: '+k.q+'\nModel answer: '+k.ans+'\nModel steps: '+k.steps.join(' / ')+'\nLearner answer: """'+it.inp.slice(0,800)+'"""');
  it.fb=str(r?.feedback,600);it.sug={right:2,partly:1,wrong:0}[r?.verdict]??null;rerender();focusSel('[data-sug]')}
 catch(err){toast(err.message);if(btn){btn.disabled=false;btn.textContent='Feedback from Claude'}}}
function applyRate(r){const it=A.items[A.i],k=it.k;
 if(r===2){k.lv=Math.min(2,k.lv+1);k.due=addDays(today(),[1,3,7][k.lv])}else if(r===1){k.due=addDays(today(),1)}else{k.lv=Math.max(0,k.lv-1);k.due=today()}
 A.done++;if(r===2)A.good++;let x=r===2?10:r===1?5:2;if(k.xd===today())x=0;else k.xd=today();if(x)A.xp+=award(x,'apply','task:'+k.id+':'+today())||0;saveSub(it.s);
 r===2?good():beep(520,.08,'triangle');A.i++;if(A.i>=A.items.length){A.fin=true;beep(1040,.3,'triangle');rerender();scrollTo(0,0);burstAt(rectOf('.done-card .big'),PAL,24);return}
 rerender();scrollTo(0,0);focusSel('#ainp,[data-a=aid]')}
async function makeTasks(s,t,btn){if(btn){btn.disabled=true;btn.textContent='Writing tasks…'}
 try{const r=await askJSON(langLine()+'\nWrite 4 application tasks that make the learner USE this topic in new, everyday situations (transfer), not repeat definitions. Mix kinds: explain something from daily life, predict what happens if…, solve a small problem, spot the mistake. Each task: "sc" (a concrete situation, 1-2 sentences), "q" (the question), "hints" (3 hints from gentle to strong, never giving the answer away fully), "steps" (3-5 short reasoning steps of a model solution, the last one is the conclusion), "ans" (the model answer in 1-2 sentences). Return JSON {"tasks":[...]}. Do not repeat: '+JSON.stringify((t.tasks||[]).map(k=>k.q))+'\nSubject: '+s.name+'\nTopic: '+t.title+'\nKey points: '+JSON.stringify(t.keys)+'\nNotes:\n"""'+t.notes.slice(0,8000)+'"""\nCards: '+JSON.stringify(t.cards.slice(0,20).map(c=>c.q+' = '+c.a)));
  const nt=normTasks((r?.tasks||[]).map(k=>Object.assign({},k,{id:uid(),lv:0,due:today()})));if(!nt.length)throw new Error('Claude sent no usable tasks. Try again.');
  t.tasks=(t.tasks||[]).concat(nt).slice(-12);saveSub(s);award(10,'upload');toast(nt.length+' added');rerender()}
 catch(err){toast(err.message);if(btn){btn.disabled=false;btn.textContent='Make tasks with Claude'}}}
function exampleTasks(a,b){const T=(sc,q,hints,steps,ans)=>({id:uid(),sc,q,hints,steps,ans,lv:0,due:today()});
 a.tasks=[T('A runner\'s leg muscles need a lot of energy during a race.','Which cell part would you expect muscle cells to have lots of? Explain why.',['What do muscles need lots of when they work hard?','Which part of the cell releases energy?','Think of the power station.'],['Cells release energy from food in respiration.','Respiration happens in the mitochondria.','Hard-working muscles need lots of energy.','So muscle cells have many mitochondria.'],'Many mitochondria, because they release the energy the muscles need.'),
  T('A tree stays upright in strong wind, but a jellyfish collapses when you lift it out of the water.','Which parts of plant cells help explain the difference?',['What do plant cells have that animal cells do not?','Which of those parts is stiff?','What happens when a vacuole is full of water?'],['Plant cells have a cell wall, animal cells do not.','The cell wall is stiff and supports the cell.','A full vacuole pushes outwards and keeps the cell firm.','So plant tissue holds its shape; jellyfish cells have nothing like that.'],'The stiff cell wall and the full vacuole make plant cells firm; animal cells like the jellyfish\'s have no wall.'),
  T('In an experiment a scientist removes the nucleus from a cell.','Predict what will happen to the cell and explain why.',['What is stored in the nucleus?','What are those instructions used for?','Can a cell repair itself or divide without instructions?'],['The nucleus holds the DNA.','DNA is the set of instructions for running the cell and for dividing.','Without the instructions the cell cannot make what it needs or divide.','So the cell stops working properly and eventually dies.'],'It cannot run itself or divide any more and eventually dies, because the DNA instructions are gone.')];
 b.tasks=[T('You sprinkle salt on cucumber slices. After 20 minutes there is water on the plate and the slices are floppy.','Explain what happened.',['Where is there more water: inside the cucumber cells or in the salty layer outside?','Which way does water move by osmosis?','What happens to a cell that loses water?'],['The salt makes the water concentration outside the cells lower.','Inside the cucumber cells there is more water.','Water moves by osmosis through the membrane towards the salty side.','The cells lose water, go floppy, and the water collects on the plate.'],'Water left the cells by osmosis towards the salty side, so the cells lost water and went floppy.'),
  T('Someone sprays deodorant at the front of the classroom. A minute later people at the back can smell it.','Which process explains this, and how does it work?',['Where are most of the particles at the start?','Is it the same process as osmosis, or a more general one?','Particles move from … to … concentration.'],['At the start the particles are all in one place: high concentration.','The back of the room has almost none: low concentration.','Particles move from high to low concentration. This is diffusion.','They spread out until they reach the back, so people smell it.'],'Diffusion: the particles spread from high to low concentration across the room.'),
  T('Wilted lettuce is put in a bowl of fresh water. An hour later it is crisp again.','Explain why.',['What did the wilted cells lose?','Is there more water inside or outside the cells now?','What does a full vacuole do to a plant cell?'],['The wilted lettuce cells have lost water.','The fresh water outside has more water than the inside of the cells.','Water moves into the cells by osmosis through the partially permeable membrane.','The vacuoles fill up and push outwards, so the leaves become firm and crisp.'],'Water moves into the cells by osmosis, the vacuoles fill up and the cells become firm again.')];
}

document.addEventListener('input',e=>{if(e.target.id==='ainp'&&A&&A.items[A.i])A.items[A.i].inp=e.target.value;if(e.target.id==='lwhy'&&L)L.why=e.target.value});
/* drag to sort (old Defuse, unused) */
let drag=null;
document.addEventListener('pointerdown',e=>{const li=e.target.closest('#drag li');if(!li||e.target.closest('button')||!G||G.over)return;drag={li,y:e.clientY,id:e.pointerId};li.classList.add('dragging');try{li.setPointerCapture(e.pointerId)}catch(x){}e.preventDefault()});
document.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const li=drag.li,list=li.parentElement;
 let before=null;for(const s of list.children){if(s===li)continue;const r=s.getBoundingClientRect();if(e.clientY<r.top+r.height/2){before=s;break}}
 if(before!==li.nextElementSibling){const t0=li.offsetTop;list.insertBefore(li,before);drag.y+=li.offsetTop-t0}
 li.style.transform='translateY('+(e.clientY-drag.y)+'px)'});
const endDrag=()=>{if(!drag)return;const list=drag.li.parentElement;drag.li.style.transform='';drag.li.classList.remove('dragging');
 const ids=[...list.children].map(x=>+x.dataset.i);drag=null;if(G&&G.mode==='defuse'){G.order=ids.map(i=>G.order.find(o=>o.i===i));G.lock=null;beep(440,.05);rerender()}};
document.addEventListener('pointerup',endDrag);document.addEventListener('pointercancel',endDrag);

/* intro tour */
let tourStep=+(sessionStorage.getItem('tourStep')||0);sessionStorage.removeItem('tourStep');
function tourHTML(){
 const st=[
  ['Welcome to your Study Hub','<p>This is your place for school: plan, learn, play.</p><div class="lbl2">Language</div><div class="row"><button class="sm '+(isDE()?'ghost':'y')+'" data-a="tlang" data-v="en" aria-pressed="'+!isDE()+'">English</button><button class="sm '+(isDE()?'y':'ghost')+'" data-a="tlang" data-v="de" aria-pressed="'+isDE()+'">Deutsch</button></div>'],
  ['Plan it','<p>Every day, Today tells you exactly what to do: which topic to learn and which cards to review. Add a test under Plan and the app builds the days for you.</p>'],
  ['Understand and remember','<p>Upload your school files. They get sorted into topics, with key points and flashcards.</p>'],
  ['Play to learn','<p>Boss Battles, Storm Runs and bomb defusing, all with your own school stuff. Every game, card and session earns XP for your rank, season and the rewards shop.</p>'],
  ['Your family','<p>Your parents have their own login. They set up rewards and say yes when you want to spend XP. Everyone in your family can see your progress.</p>'],
  ['Pick your operator','<p class="small mute">Your helper in games: one special power per game. You can change it any time in your profile.</p><div class="ops" style="margin-top:10px">'+OPERATORS.map(o=>'<button class="'+(S.operator===o.id?'on':'')+'" data-a="top" data-id="'+o.id+'" aria-pressed="'+(S.operator===o.id)+'">'+opSVG(o.id,64)+'<b class="disp" style="font-size:20px;color:'+o.c+'">'+o.name+'</b><span class="small">'+o.power+'</span></button>').join('')+'</div>']];
 tourStep=Math.max(0,Math.min(tourStep,st.length-1));
 const [t,body]=st[tourStep],last=tourStep===st.length-1;
 return '<div class="row sp" style="margin-bottom:8px"><span class="small mute">Step '+(tourStep+1)+' of '+st.length+'</span><button class="sm ghost" data-a="tourend">Skip</button></div><div class="dots" aria-hidden="true">'+st.map((x,i)=>'<i class="'+(i<=tourStep?'on':'')+'"></i>').join('')+'</div><h2 id="mtitle" style="margin:14px 0 10px">'+t+'</h2>'+body+
 '<div class="row" style="margin-top:18px">'+(tourStep?'<button class="ghost" data-a="tourstep" data-n="-1">Back</button>':'')+(last?'<button class="go" data-a="tourdone" data-v="subjects">Add my subjects</button><button data-a="tourdone" data-v="example">Try the example</button>':'<button class="go" data-a="tourstep" data-n="1">Next</button>')+'</div>';
}
function showTour(){modal(tourHTML())}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
 if(a==='tour'){tourStep=0;showTour()}
 if(a==='tourstep'){tourStep+= +b.dataset.n;modal(tourHTML())}
 if(a==='tpin'){const v=($('#tPin')?.value||'').trim();if(!/^\d{4}$/.test(v)){toast('The PIN needs 4 digits');return}S.settings.pin=v;save('meta');toast('Parent PIN set');modal(tourHTML())}
 if(a==='tlang'){if(S.settings.ui!==b.dataset.v){S.settings.ui=b.dataset.v;save('meta');sessionStorage.setItem('tourStep','0');sessionStorage.setItem('tourOpen','1');setTimeout(()=>location.reload(),300)}}
 if(a==='top'){S.operator=b.dataset.id;save('meta');modal(tourHTML())}
 if(a==='tourend'||a==='tourdone'){S.tour=true;save('meta');closeM();if(b.dataset.v==='example')example();else if(b.dataset.v==='subjects'){location.hash='subjects';rerender()}else rerender()}
});

function start(){
 localLoad();rollover();
 const after=()=>{if(sessionStorage.getItem('tourOpen')){sessionStorage.removeItem('tourOpen');showTour()}else if(!S.tour&&!S.subjects.length)showTour()};
 if(window.claude?.use){let done=false;const go=()=>{if(done)return;done=true;render();after()};initCloud().finally(go);setTimeout(go,4000)}
 else{render();after()}
 initAI();
}
