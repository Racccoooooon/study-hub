/* ---------- Plan ---------- */
function weekStrip(){
 const sel=pd(cur.calDay),mon=new Date(sel);mon.setDate(sel.getDate()-((sel.getDay()+6)%7));const t=today();let ns=0,nh=0,nx=0,html='';
 for(let i=0;i<7;i++){const d=new Date(mon);d.setDate(mon.getDate()+i);const s=ymd(d);
  const ps=S.plan.filter(p=>p.date===s),hw=S.hw.filter(h=>h.due===s&&!h.done),ex=S.exams.filter(e=>e.date===s),dn=ps.filter(p=>p.done).length;
  ns+=ps.length;nh+=hw.length;nx+=ex.length;const load=ps.length-dn+hw.length+ex.length*2;
  html+='<button class="wd'+(s===t?' today':'')+(s===cur.calDay?' sel':'')+(ex.length?' exam':'')+'" data-a="day" data-d="'+s+'" aria-pressed="'+(s===cur.calDay)+'"'+(s===t?' aria-current="date"':'')+' aria-label="'+d.toLocaleDateString(LOC(),{weekday:'long',day:'numeric',month:'long'})+(isDE()?': '+dn+' von '+ps.length+' Einheiten erledigt'+(hw.length?', '+hw.length+' Hausaufgaben':'')+(ex.length?', Test':''):': '+dn+' of '+ps.length+' sessions done'+(hw.length?', '+hw.length+' homework':'')+(ex.length?', test':''))+'"><span class="small" aria-hidden="true">'+d.toLocaleDateString(LOC(),{weekday:'short'})+'</span><b>'+d.getDate()+'</b><span class="wl"><i style="width:'+Math.min(100,load*25)+'%;background:'+(load>=4?'var(--hot)':load>=2?'var(--sun)':'var(--ok)')+'"></i></span><span class="wn">'+(ex.length?'<em>TEST</em>':'')+(ps.length?'<span>'+dn+'/'+ps.length+'</span>':'')+(hw.length?'<span class="hwm">HW</span>':'')+'</span></button>'}
 const prev=ymd(new Date(mon.getFullYear(),mon.getMonth(),mon.getDate()-7)),next=ymd(new Date(mon.getFullYear(),mon.getMonth(),mon.getDate()+7));
 return '<div class="panel week"><div class="row sp"><h2 style="white-space:nowrap">This week</h2><div class="row" style="flex-wrap:nowrap"><button class="sm ghost" data-a="day" data-d="'+prev+'" aria-label="Previous week">‹</button><button class="sm ghost" data-a="day" data-d="'+t+'">Today</button><button class="sm ghost" data-a="day" data-d="'+next+'" aria-label="Next week">›</button></div></div><p class="small mute">'+ns+' sessions · '+nh+' homework · '+nx+' tests</p><div class="wk">'+html+'</div></div>'}
function vPlan(){
 const t=today(),[yy,mm]=cur.calMonth.split('-').map(Number);
 const first=new Date(yy,mm-1,1),start=new Date(first);start.setDate(1-((first.getDay()+6)%7));
 let cells='';for(let i=0;i<42;i++){const d=new Date(start);d.setDate(start.getDate()+i);const s=ymd(d);
  const ps=S.plan.filter(p=>p.date===s),ex=S.exams.filter(e=>e.date===s),hw=S.hw.filter(h=>h.due===s&&!h.done);
  cells+='<button class="'+(d.getMonth()!==mm-1?'out ':'')+(s===t?'today ':'')+(s===cur.calDay?'sel ':'')+(ex.length?'exam':'')+'" data-a="day" data-d="'+s+'" aria-label="'+esc(fmt(s)+': '+tr(ps.length+' sessions, '+hw.length+' homework'+(ex.length?', test':'')))+'">'+d.getDate()+(ex.length?'<em>TEST</em>':'')+(hw.length?'<b class="hwm">'+(hw.length>1?hw.length+' HW':'HW')+'</b>':'')+ps.slice(0,3).map(p=>'<i style="background:'+(subj(p.subject)?.color||'#888')+(p.done?';opacity:.35':'')+'"></i>').join('')+'</button>'}
 const day=S.plan.filter(p=>p.date===cur.calDay),dex=S.exams.filter(e=>e.date===cur.calDay),dhw=S.hw.filter(h=>h.due===cur.calDay);
 const exams=[...S.exams].sort((a,b)=>a.date<b.date?-1:1);
 return '<div class="sh"><div><h1>Study plan</h1><p class="mute">Add a test, pick its topics, and the plan counts back from the date: learn first, then review, then a practice test.</p></div><button class="go" data-a="addexam">Add test or exam</button></div>'+
 weekStrip()+'<div class="layout plan"><div class="panel monthp'+(cur.showMonth?' open':'')+'"><button class="sm ghost mtog" data-a="mtog" aria-expanded="'+!!cur.showMonth+'">'+(cur.showMonth?'Hide month':'Show month')+'</button><div class="row sp"><button class="sm ghost" data-a="mon" data-n="-1" aria-label="Previous month">‹</button><h2>'+first.toLocaleDateString(LOC(),{month:'long',year:'numeric'})+'</h2><button class="sm ghost" data-a="mon" data-n="1" aria-label="Next month">›</button></div>'+
 '<div class="cal" style="margin-top:10px">'+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>'<div class="h">'+d+'</div>').join('')+cells+'</div></div>'+
 '<div class="panel dayp"><h2>'+fmt(cur.calDay)+'</h2><div class="dayadd"><button class="sm" data-a="seadd" data-d="'+cur.calDay+'">+ Session</button><button class="sm" data-a="hwadd" data-d="'+cur.calDay+'">+ Homework</button><button class="sm" data-a="addexam" data-d="'+cur.calDay+'">+ Test</button></div>'+
 dex.map(e=>'<div class="mission dayx"><span class="dot" style="background:var(--hot)"></span><span class="t"><b>TEST: <span class="uc">'+esc(e.title)+'</span></b><br><span class="small mute uc">'+esc(subj(e.subject)?.name||'')+'</span></span><button class="sm ghost" data-a="xedit" data-id="'+e.id+'" aria-label="Edit test">'+PEN+'</button></div>').join('')+dhw.map(hwRow).join('')+
 (day.sort((a,b)=>(a.time||'99')<(b.time||'99')?-1:1).map(p=>{const s=subj(p.subject);return '<div class="mission'+(p.done?' done':'')+'"><label class="ckl"><input type="checkbox" class="chk" data-a="sess" data-id="'+p.id+'"'+(p.done?' checked':'')+' aria-label="'+(isDE()?'Erledigt: ':'Done: ')+esc(s?.name||'')+' – '+esc(p.own?p.text:tr(p.text))+'"></label><span class="dot" style="background:'+(s?.color||'#888')+'"></span><span class="t"><b>'+(p.time?'<span class="tm">'+p.time+'</span> ':'')+esc(s?.name||'')+'</b><br><span class="uc">'+esc(p.own?p.text:tr(p.text))+'</span></span><button class="sm ghost" data-a="seedit" data-id="'+p.id+'" aria-label="Edit session">'+PEN+'</button></div>'}).join('')||(dex.length||dhw.length?'':'<p class="mute small" style="margin-top:10px">Nothing planned. Add a study session, homework or a test for this day.</p>'))+'</div></div>'+
 '<section><h2>Tests and exams</h2>'+(exams.length?'<div class="grid g3" style="margin-top:10px">'+exams.map(e=>{const s=subj(e.subject),n=S.plan.filter(p=>p.exam===e.id),d=n.filter(p=>p.done).length;
  return '<div class="panel" style="border-top:6px solid '+(s?.color||'#888')+'"><h3>'+esc(e.title)+'</h3><p class="small mute">'+esc(s?.name||'')+' · '+fmt(e.date)+(e.date>=t?' · in '+between(t,e.date)+' days':' · done')+'</p><div class="meter" style="margin:8px 0"><i style="width:'+(n.length?Math.round(d/n.length*100):0)+'%"></i></div><p class="small">'+d+' of '+n.length+' sessions done</p><div class="row" style="margin-top:8px"><button class="sm '+(n.length?'ghost':'y')+'" data-a="mkplan" data-id="'+e.id+'">'+(n.length?'Rebuild plan':'Make plan')+'</button><button class="sm ghost" data-a="xedit" data-id="'+e.id+'">Edit</button></div></div>'}).join('')+'</div>':'<div class="empty" style="margin-top:10px">No tests yet.</div>')+'</section>';
}
function makePlan(e){
 const s=subj(e.subject);if(!s)return;const t=today();
 S.plan=S.plan.filter(p=>p.exam!==e.id||p.done||p.own);
 const start=t,n=between(start,e.date);
 if(n<1){toast('The test is too close to plan. Review your cards instead!');return}
 let tops=(e.topics||[]).map(id=>s.topics.find(x=>x.id===id)).filter(Boolean);
 if(!tops.length)tops=s.topics.filter(x=>!x.parent);
 const doneT=new Set(S.plan.filter(p=>p.exam===e.id&&p.done).map(p=>p.text));
 const add=(off,text)=>{if(off<0||off>=n||doneT.has(text))return;const date=addDays(start,off);if(S.plan.some(p=>p.subject===s.id&&p.date===date&&p.text===text))return;const o={id:uid(),exam:e.id,subject:s.id,date,text,done:false};S.plan.push(o);return o};
 const L=Math.max(1,Math.floor(n*0.6));
 if(tops.length){
  tops.forEach((tp,k)=>{const d=Math.floor(k*L/tops.length);{const lo=add(d,'Learn: '+tp.title+' (read notes, mark key points, make cards)');if(lo&&(tp.ld||tp.cards.length>=4)){lo.done=true;lo.xp=1}}add(d+2,'Review: '+tp.title+' (flashcards + Boss Battle)');if(d+6<n-2)add(d+6,'Recap: '+tp.title+' (explain it out loud)')});
 }else for(let d=0;d<L;d+=2)add(d,'Study session: work through your notes and make cards');
 if(n>=4)add(n-2,'Practice test under exam conditions (past paper or Storm Run on all topics)');
 add(n-1,'Final review: key points and all due flashcards. Early night!');
 save('meta');toast('Plan ready: '+S.plan.filter(p=>p.exam===e.id&&!p.done).length+' sessions');
}

