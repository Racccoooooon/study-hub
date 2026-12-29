/* ---------- Today ---------- */
function goalRing(){const g=S.settings.goal;if(!g)return '';const x=S.days[today()]||0,p=Math.min(1,x/g),C=2*Math.PI*26;
 return '<button class="goalr'+(p>=1?' full':'')+'" data-a="goalset" aria-label="Daily goal: '+x+' of '+g+' XP"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26" fill="none" stroke="var(--line)" stroke-width="7"/><circle cx="32" cy="32" r="26" fill="none" stroke="'+(p>=1?'var(--ok)':'var(--sun)')+'" stroke-width="7" stroke-linecap="'+(x?'round':'butt')+'" stroke-dasharray="'+(C*p).toFixed(1)+' '+C.toFixed(1)+'" transform="rotate(-90 32 32)"/></svg><span><b>'+(p>=1?'Goal done':'Daily goal')+'</b><span class="small mute">'+x+' / '+g+' XP</span></span></button>'}
function vToday(){
 const t=today(),st=streakNow(),r=rankOf(S.xp),next=RANKS[r+1];
 const pct=next?Math.round((S.xp-RANKS[r][0])/(next[0]-RANKS[r][0])*100):100;
 if(!S.subjects.length)return '<h1>'+(S.tour?'Welcome, '+esc(S.settings.name):'Welcome')+'</h1><p class="mute">Your study base. Plan, understand, remember, and level up while you do it.</p>'+
  '<div class="hero"><div class="panel"><h2>Start in three steps</h2><div class="mission"><b class="big" style="font-size:28px">1</b><div class="t">Add your subjects</div></div><div class="mission"><b class="big" style="font-size:28px">2</b><div class="t">Upload a school file or photos. Your topics, key points and flashcards get built from it.</div></div><div class="mission"><b class="big" style="font-size:28px">3</b><div class="t">Add your next test date and get a day-by-day plan.</div></div>'+
  '<div class="row" style="margin-top:16px"><button class="go" data-a="nav" data-v="subjects">Add subjects</button><button class="ghost" data-a="example">Load an example subject</button></div></div>'+
  rankPanel()+'</div>';
 const todays=S.plan.filter(p=>p.date===t);
 const dueBy=S.subjects.map(s=>[s,due(s.id).length]).filter(x=>x[1]);
 const exams=S.exams.filter(e=>e.date>=t).sort((a,b)=>a.date<b.date?-1:1);
 const dropDone=S.drop===t;
 return '<div class="row sp"><div><h1>Today</h1><p class="mute">'+esc(pd(t).toLocaleDateString(LOC(),{weekday:'long',day:'numeric',month:'long'}))+'</p><p class="small mute syncmsg">'+esc(tr(syncMsg))+'</p></div>'+goalRing()+'</div>'+
 '<div class="hero"><div class="panel"><h2>Your missions</h2>'+
 (refs().length>=5?(()=>{const n=unlToday();return '<div class="mission unlm"><span class="dot" style="background:var(--sun)"></span><span class="t"><b>Unlock round</b><br>'+(n?'Passed '+n+'× today. Need more screen time? Do another.':'8 questions, about 5 minutes. Pass with 6 right.')+'</span><span class="tag">+10</span><button class="sm y" data-a="unlock">Start</button></div>'})():'')+
 (todays.map(p=>{const s=subj(p.subject);return '<div class="mission'+(p.done?' done':'')+'"><label class="ckl"><input type="checkbox" class="chk" data-a="sess" data-id="'+p.id+'"'+(p.done?' checked':'')+' aria-label="Done: '+esc(s?.name||'')+'"></label><span class="dot" style="background:'+(s?.color||'#888')+'"></span><span class="t"><b>'+(p.time?'<span class="tm">'+p.time+'</span> ':'')+esc(s?.name||'')+'</b><br><span class="uc">'+esc(p.own?p.text:tr(p.text))+'</span>'+(p.late?' <span class="tag">catch-up</span>':'')+'</span><span class="tag">+25</span>'+(p.done?'':'<button class="sm go" data-a="pgo" data-id="'+p.id+'">Go</button>')+'</div>'}).join('')||'<p class="mute small">No planned sessions today. Add a test date under Plan to get missions.</p>')+
 (tasksDue()?'<div class="mission"><span class="dot" style="background:var(--ok)"></span><span class="t"><b>Apply challenge</b><br>'+tasksDue()+' tasks: use what you know in real situations</span><span class="tag">+10</span><button class="sm" data-a="amix">Go</button></div>':'')+
 (()=>{const lt=lessonTopics().filter(([,x])=>!x.ld).sort((p,q)=>((q[1].lesson?.steps?.length||1)>1)-((p[1].lesson?.steps?.length||1)>1))[0];return lt?'<div class="mission"><span class="dot" style="background:var(--sky)"></span><span class="t"><b>Lesson of the day</b><br><span class="uc">'+esc(lt[1].title)+'</span></span><span class="tag">+15</span><button class="sm" data-a="lstart" data-id="'+lt[1].id+'">Learn</button></div>':''})()+
 (dueBy.length?dueBy.map(([s,n])=>'<div class="mission"><span class="dot" style="background:'+s.color+'"></span><span class="t"><b>'+esc(s.name)+'</b><br>'+n+' flashcard'+(n>1?'s':'')+' to review</span><button class="sm y" data-a="rev" data-id="'+s.id+'">Review</button></div>').join(''):'<div class="mission"><span class="t mute">No flashcards due. Nice.</span></div>')+
 '<div class="mission'+(dropDone?' done':'')+'"><span class="dot" style="background:var(--hot)"></span><span class="t"><b>Daily Drop</b><br>Finish any game in the Game Zone</span><span class="tag">+30</span>'+(dropDone?'':'<button class="sm go" data-a="nav" data-v="games">Play</button>')+'</div>'+
 '</div><div class="side">'+hwPanel()+rankPanel()+'</div></div>'+
 '<section><div class="sh"><h2>Coming up</h2><button class="sm ghost" data-a="nav" data-v="plan">Open plan</button></div>'+
 (exams.length?'<div class="grid g3">'+exams.slice(0,6).map(e=>{const s=subj(e.subject);const n=between(t,e.date);return '<div class="panel" style="border-top:6px solid '+(s?.color||'#888')+'"><div class="big">'+n+'</div><div class="small mute">day'+(n===1?'':'s')+' to go</div><h3 style="margin-top:8px">'+esc(e.title)+'</h3><p class="small mute">'+esc(s?.name||'')+' · '+fmt(e.date)+'</p></div>'}).join('')+'</div>':'<div class="empty">No tests added yet.</div>')+'</section>';
}
function hwWhen(d){const t=today(),n=between(t,d);return n<0?['late','Overdue']:n===0?['now','Due today']:n===1?['soon','Due tomorrow']:['',pd(d).toLocaleDateString(LOC(),{weekday:'short',day:'numeric',month:'short'})]}
function hwPanel(){const t=today();
 const open=S.hw.filter(h=>!h.done).sort((a,b)=>a.due<b.due?-1:1),doneT=S.hw.filter(h=>h.done&&h.dd===t);
 const row=hwRow;
 return '<section><div class="sh"><h2>Homework</h2><button class="sm y" data-a="hwadd">Add homework</button></div><div class="panel">'+
 (open.length||doneT.length?open.map(row).join('')+doneT.map(row).join(''):'<p class="mute small">Nothing written down. When a teacher gives homework or a project, add it here with the due date, so nothing gets forgotten.</p>')+'</div></section>'}
function hwRow(h){{const s=subj(h.subject),[cl,lb]=hwWhen(h.due);return '<div class="mission hw'+(h.done?' done':'')+'"><label class="ckl"><input type="checkbox" class="chk" data-a="hwdone" data-id="'+h.id+'"'+(h.done?' checked':'')+' aria-label="Done: '+esc(h.title)+'"></label><span class="dot" style="background:'+(s?.color||'#888')+'"></span><span class="t"><b class="uc">'+esc(h.title)+'</b><br><span class="small mute uc">'+esc(s?.name||'')+'</span>'+(h.done?'':' <span class="tag hwd '+cl+'">'+lb+'</span>')+'</span><button class="sm ghost" data-a="hwedit" data-id="'+h.id+'" aria-label="Edit homework">'+PEN+'</button></div>'}}
const PEN='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/></svg>';
const subOpts=sel=>S.subjects.map(x=>'<option value="'+x.id+'"'+(x.id===sel?' selected':'')+'>'+esc(x.name)+'</option>').join('');
function hwForm(h,d){return mHead(h?'Edit homework':'Add homework')+'<label for="hwT">What do you have to do?</label><input id="hwT" maxlength="120" placeholder="e.g. Maths p. 42, exercises 1 to 6" value="'+esc(h?.title||'')+'"><label for="hwS">Subject</label><select id="hwS">'+subOpts(h?.subject)+'</select><label for="hwD">Due</label><input id="hwD" type="date" value="'+d+'">'+
 '<div class="row" style="margin-top:14px"><button class="go" data-a="hwsave"'+(h?' data-id="'+h.id+'"':'')+'>Save</button>'+(h?'<button class="ghost danger" data-a="hwdel" data-id="'+h.id+'">Delete</button>':'<button class="ghost" data-a="close">Cancel</button>')+'</div>'}
const SESS_PRE=['Learn','Review flashcards','Practice test','Read and summarise','Apply it: solve tasks'];
function sessForm(p,d){return mHead(p?'Edit study session':'Add study session')+'<label for="seS">Subject</label><select id="seS">'+subOpts(p?.subject)+'</select>'+
 '<label for="seT">What will you do?</label><input id="seT" maxlength="300" value="'+esc(p?.text||'')+'" placeholder="e.g. Learn: photosynthesis"><div class="chips" style="margin-top:8px;flex-wrap:wrap;overflow:visible">'+SESS_PRE.map(x=>'<button class="sm" data-a="sepre" data-v="'+esc(x)+'">'+esc(x)+'</button>').join('')+'</div>'+
 '<div class="grid g2" style="gap:10px"><div><label for="seD">Day</label><input id="seD" type="date" value="'+d+'"></div><div><label for="seH">Time (optional)</label><input id="seH" type="time" value="'+(p?.time||'')+'"></div></div>'+
 '<div class="row" style="margin-top:14px"><button class="go" data-a="sesave"'+(p?' data-id="'+p.id+'"':'')+'>Save</button>'+(p?'<button class="ghost danger" data-a="sedel" data-id="'+p.id+'">Delete</button>':'<button class="ghost" data-a="close">Cancel</button>')+'</div>'}
function examEditForm(e){const s=subj(e.subject);return mHead('Edit test')+'<label for="xeT">Name</label><input id="xeT" maxlength="80" value="'+esc(e.title)+'"><label for="xeD">Date</label><input id="xeD" type="date" value="'+e.date+'">'+
 '<label>Topics in this test</label>'+(s&&s.topics.length?s.topics.map(t=>'<label class="cbx'+(t.parent?' sub':'')+'"><input type="checkbox" class="xeTop" value="'+t.id+'"'+(e.topics.includes(t.id)?' checked':'')+'><span class="uc">'+esc(t.title)+'</span></label>').join(''):'<p class="small mute">No topics yet.</p>')+
 '<p class="small mute" style="margin-top:8px">Saving rebuilds the plan for this test. Finished and your own sessions stay.</p><div class="row" style="margin-top:14px"><button class="go" data-a="xesave" data-id="'+e.id+'">Save</button><button class="ghost danger" data-a="delexam" data-id="'+e.id+'">Delete test</button></div>'}
function rankPanel(){
 const r=rankOf(S.xp),next=RANKS[r+1],st=streakNow();
 const pct=next?Math.round((S.xp-RANKS[r][0])/(next[0]-RANKS[r][0])*100):100;
 const sx=seasonXP(),tier=Math.min(10,Math.floor(sx/TIER));
 return '<div class="panel"><div class="row"><div class="rank">'+rankSVG(r)+'</div><div style="flex:1"><div class="small mute">Rank</div><h2>'+RANKS[r][1]+'</h2><div class="meter" style="margin-top:8px"><i style="width:'+pct+'%"></i></div><div class="small mute" style="margin-top:4px">'+S.xp+' XP'+(next?' · '+(next[0]-S.xp)+' to '+next[1]:'')+'</div></div></div>'+
 '<div class="grid" style="grid-template-columns:repeat(3,minmax(0,1fr));margin-top:16px;text-align:center"><div><div class="big" style="color:var(--hot)">'+st+'</div><div class="small mute">day streak</div></div><div><div class="big" style="color:var(--sun)">'+tier+'</div><div class="small mute">season tier</div></div><div><div class="big" style="color:var(--sky)">'+mastered()+'</div><div class="small mute">cards mastered</div></div></div></div>';
}
function rankSVG(r){
 const c=['#9db1bd','#cd7f32','#c0c0c0','#ffd23f','#4cc9f0','#ff4f3a','#b4a7ff'][r];
 let ch='';for(let i=0;i<=Math.min(r,3);i++)ch+='<path d="M22 '+(58-i*9)+' 42 '+(46-i*9)+' 62 '+(58-i*9)+'" fill="none" stroke="#0f1a22" stroke-width="5"/>';
 return '<svg viewBox="0 0 84 84" aria-label="Rank emblem"><path d="M42 4 76 18v26c0 20-16 32-34 38C24 76 8 64 8 44V18z" fill="'+c+'"/>'+ch+(r>=4?'<circle cx="42" cy="22" r="'+(r-2)*2+'" fill="#0f1a22"/>':'')+'</svg>';
}

