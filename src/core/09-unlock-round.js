/* ---------- Unlock round ---------- */
const unlToday=()=>S.unl.filter(x=>x.pass&&isoLocal(x.ts)===today()).length;
function isoLocal(ts){const d=new Date(ts);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function unlStart(used){
 used=used||new Set();const t=today();
 const all=refs();const fresh=all.filter(r=>!used.has(r.c.id));const pool=fresh.length>=5?fresh:all;
 const d=shuffle(pool.filter(r=>r.c.due<=t));const dIds=new Set(d.map(r=>r.c.id));
 const weak=shuffle(pool.filter(r=>!dIds.has(r.c.id))).sort((a,b)=>a.c.box-b.c.box);
 const tasks=shuffle(applyPool().filter(x=>!used.has(x[2].id)));const tops=[];for(const s of S.subjects)for(const tp of s.topics)tops.push([s,tp]);
 const ids=[];for(const [s,tp,k] of tasks){if(ids.length>=2)break;if(ids.some(x=>x.t===tp))continue;
  const others=shuffle(tops.filter(([s2,t2])=>t2!==tp)).sort((a,b)=>(a[0]===s?0:1)-(b[0]===s?0:1)).slice(0,3).map(x=>x[1]);
  if(others.length>=2)ids.push({kind:'id',s,t:tp,k,opts:shuffle([tp,...others])})}
 const n=Math.min(8,pool.length+ids.length);const cards=d.concat(weak).slice(0,n-ids.length);
 const canMC=new Set(all.map(z=>z.c.a)).size>=4;
 const items=cards.map(r=>{const ty=canMC&&(r.c.a.length>40||Math.random()<.6)?'choice':'type';return {kind:'card',r,ty,mc:ty==='choice'?mcFor(r):null}});
 for(const x of ids)items.splice(1+Math.floor(Math.random()*items.length),0,x);
 U={items,i:0,t0:Date.now(),fin:false,used:new Set([...used,...cards.map(r=>r.c.id),...ids.map(x=>x.k.id)])}}
function unlAnswer(i){const it=U.items[U.i];if(it.done)return;
 if(it.kind==='id'){it.pick=i;it.ok=it.opts[i]===it.t}
 else if(it.ty==='choice'){it.pick=i;it.ok=it.mc.opts[i]===it.mc.ans}
 else{const e=$('#uinp');it.inp=e?e.value.trim().slice(0,300):'';it.verdict=judge(it.inp,it.r.c.a,it.r.c.q,1);it.ok=it.verdict!=='wrong'}
 it.done=true;it.ok?good():bad();say((it.ok?'Correct':'Not quite')+'. ');
 if(it.kind==='card'){const c=it.r.c;if(it.ok){if(c.due<=today()){cloudReview(c,2,it.ty,false);c.box=Math.min(6,c.box+1);c.due=addDays(today(),INT[c.box])}}else{cloudReview(c,0,it.ty,false);c.box=0;c.due=today()}saveSub(it.r.s)}
 rerender();focusSel('[data-a=unext]')}
function unlNext(){U.i++;if(U.i>=U.items.length)unlFinish();rerender();scrollTo(0,0);focusSel('#uinp')}
function unlNeed(n){return Math.ceil(n*.75)}
function unlFinish(){U.fin=true;U.ts=Date.now();const n=U.items.length,ok=U.items.filter(x=>x.ok).length;U.pass=ok>=unlNeed(n);
 U.subj=[...new Set(U.items.map(x=>x.kind==='id'?x.s.name:x.r.s.name))].join(', ');
 cloudUnlock(n,ok,U.subj,U.ts);S.unl.push({ts:U.ts,n,ok,pass:U.pass,subj:U.subj});S.unl=S.unl.slice(-60);U.round=S.unl.filter(x=>isoLocal(x.ts)===today()).length;
 U.xp=award(ok*2+(U.pass?10:0),'review')||0;save('meta');U.pass?beep(1040,.3,'triangle'):bad()}
function unlProof(){const d=new Date(U.ts);return 'Study Hub · '+tr('Unlock round')+' '+(U.pass?'✓ '+tr('passed'):'✗ '+tr('not passed'))+' · '+U.items.filter(x=>x.ok).length+'/'+U.items.length+' · '+U.subj+' · '+d.toLocaleString(LOC(),{weekday:'short',day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})+' · '+tr('round')+' '+U.round+' '+tr('today')}
async function unlCopy(b){const t=unlProof();let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){}
 if(!ok){const ta=document.createElement('textarea');ta.value=t;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();try{ok=document.execCommand('copy')}catch(e){}ta.remove()}
 toast(ok?'Copied. Paste it into a message to your parents.':'Copy did not work. Take a screenshot instead.')}
function vUnlock(){
 if(refs().length<5)return '<h1>Unlock round</h1><div class="panel" style="margin-top:16px"><p>An unlock round needs at least 5 flashcards. Add a topic with cards, or load the example subject.</p><p class="small mute">'+(isDE()?'Du hast '+refs().length+' von 5.':'You have '+refs().length+' of 5.')+'</p><div class="row" style="margin-top:14px"><button class="go" data-a="nav" data-v="subjects">Add cards</button><button class="ghost" data-a="nav" data-v="today">Back</button></div></div>';
 if(!U)unlStart();
 const n=U.items.length;
 if(U.fin){const ok=U.items.filter(x=>x.ok).length,wrong=U.items.filter(x=>!x.ok),d=new Date(U.ts);
  return '<h1>Unlock round</h1><div class="panel done-card unldone '+(U.pass?'pass':'fail')+'" style="margin-top:16px">'+
  (U.pass?'<div class="qcheck" aria-hidden="true"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="none" stroke="currentColor" stroke-width="3"/><path d="M14 25l7 7 13-15" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></div><h2>Unlocked</h2>':'<h2>Not yet</h2>')+
  '<p class="big" style="margin:10px 0;color:'+(U.pass?'var(--ok)':'var(--sun)')+'">'+ok+' / '+n+'</p>'+
  '<p class="mute">'+(U.pass?'':'You need '+unlNeed(n)+' right. Look at these, then try a new round. ')+'+'+U.xp+' XP</p>'+
  '<div class="proof"><div><span class="lbl">Subject</span><span class="uc">'+esc(U.subj)+'</span></div><div><span class="lbl">When</span><span>'+esc(d.toLocaleString(LOC(),{weekday:'short',day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}))+'</span></div><div><span class="lbl">Today</span><span>Round '+U.round+'</span></div></div>'+
  (wrong.length?'<div class="unlwrong"><h3>Check these again</h3>'+wrong.map(x=>x.kind==='id'?'<div class="uw"><span class="uc">'+esc(x.k.sc)+'</span><b class="uc">→ '+esc(x.t.title)+'</b></div>':'<div class="uw"><span class="uc">'+esc(x.r.c.q)+'</span><b class="uc">→ '+esc(x.r.c.a)+'</b></div>').join('')+'</div>':'')+
  '<div class="row" style="justify-content:center;margin-top:16px">'+(U.pass?'<button class="go" data-a="ucopy">Copy result for parents</button><button class="ghost" data-a="nav" data-v="today">Done</button>':'<button class="go" data-a="uagain">New round</button><button class="ghost" data-a="nav" data-v="today">Later</button>')+'</div></div>'}
 const it=U.items[U.i];
 const head='<div class="row sp"><div><div class="small mute">Pass with '+unlNeed(n)+' of '+n+'</div><h1 style="font-size:clamp(24px,4vw,34px)">Unlock round</h1></div><button class="sm ghost" data-a="ustop">Stop</button></div>'+
  '<div class="ldots">'+U.items.map((x,j)=>'<i class="'+(j<U.i?(x.ok?'done':'miss'):j===U.i?'on':'')+'"></i>').join('')+'</div>';
 const next=it.done?'<div class="row" style="margin-top:14px"><button class="go" data-a="unext">'+(U.i+1<n?'Next':'See result')+'</button></div>':'';
 if(it.kind==='id')return head+'<div class="panel"><div class="scen"><div class="lbl" style="color:var(--sky)">Situation</div><p class="uc">'+esc(it.k.sc)+'</p><p class="uc aq">'+esc(it.k.q)+'</p></div><h3 style="margin:16px 0 10px">Which idea do you need here?</h3><div class="opts">'+
  it.opts.map((t,j)=>'<button data-a="uopt" data-i="'+j+'" class="uc '+(it.done?(t===it.t?'right':j===it.pick?'wrong':''):'')+'"'+(it.done?' disabled':'')+'>'+(it.done&&t===it.t?'✓ ':it.pick===j?'✗ ':'')+esc(t.title)+'</button>').join('')+'</div>'+next+'</div>';
 const r=it.r,c=r.c;let body;
 if(it.ty==='choice')body='<div class="opts">'+it.mc.opts.map((o,j)=>'<button data-a="uopt" data-i="'+j+'" class="uc '+(it.done?(o===it.mc.ans?'right':j===it.pick?'wrong':''):'')+'"'+(it.done?' disabled':'')+'><span class="kb" aria-hidden="true">'+(j+1)+'</span>'+(it.done&&o===it.mc.ans?'✓ ':it.pick===j?'✗ ':'')+esc(o)+'</button>').join('')+'</div>';
 else body=it.done?'<div class="yours '+it.verdict+'"><span class="lbl">'+({right:'Correct',close:'Almost',wrong:'Not quite'})[it.verdict]+'</span><div class="uc">'+(it.inp?esc(it.inp):'<span class="mute">'+tr('(no answer)')+'</span>')+'</div></div><div style="font-size:20px" class="uc">'+esc(c.a)+'</div>'
  :'<div style="margin-top:auto"><label for="uinp">Your answer</label><div class="row" style="flex-wrap:nowrap"><input id="uinp" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="300" style="flex:1"><button class="go" data-a="ucheck">Check</button></div><p class="small mute">Keywords are enough. Small typos are fine.</p></div>';
 return head+'<div class="flash" style="border-color:'+r.s.color+'"><div class="row sp"><span class="small mute uc">'+esc(r.s.name)+' · '+esc(r.t.title)+'</span><span class="tag">'+(it.ty==='choice'?'Pick the answer':'Type the answer')+'</span></div><div class="q uc">'+esc(c.q)+'</div>'+body+next+'</div>'}
function startReview(sid,all){
 let q=all?refs(sid||null):due(sid||null);
 q=shuffle(q).slice(0,40);
 if(!q.length){toast(all?'No cards in this subject yet':'Nothing due right now');return}
 {const sr=$('#sr');if(sr)sr.textContent=''}R={q,n0:q.length,i:0,show:false,done:0,right:0,xp:0,de:'',seen:new Set(),fin:false};location.hash='review';render();scrollTo(0,0);const ti=$('#rtype');if(ti)ti.focus({preventScroll:true});
}
function vSession(){
 const r=R.q[R.i],c=r.c;if(!R.ty){R.ty=pickType(r);if(R.ty==='choice')R.mc=mcFor(r)}
 const lbl={choice:'Pick the answer',type:'Type the answer',think:'Think, then reveal'}[R.ty];
 const extras=()=>(c.hook?'<div><span class="lbl">Memory bridge</span><br><span class="uc">'+esc(c.hook)+'</span></div>':'')+(c.pic?'<div><span class="lbl" style="color:var(--sky)">Picture it</span><br><span class="uc">'+esc(c.pic)+'</span></div>':'')+
  (R.de?'<div class="extra">'+md(R.de)+'</div>':ai?'<div><button class="sm ghost" data-a="cardhelp">Explain in '+esc(S.settings.help)+'</button></div>':'');
 const rateRow=(sug,max=3)=>'<div class="rate">'+[[0,'Again','background:#d4321d;color:#fff',''],[1,'Hard','',''],[2,'Good','background:var(--ok);color:#06210f',''],[3,'Easy','','y']].filter(x=>x[0]<=max).map(([v,l,st,cl])=>'<button class="'+cl+'" style="'+st+'" data-a="rate" data-r="'+v+'"'+(sug===v?' data-sug="1"':'')+'>'+l+'</button>').join('')+'</div>';
 let body;
 if(R.ty==='choice'){const q=R.mc;
  body='<div class="opts">'+q.opts.map((o,i)=>'<button data-a="rchoice" data-i="'+i+'" class="uc '+(R.pk!=null?(o===q.ans?'right':i===R.pk?'wrong':''):'')+'"'+(R.pk!=null?' disabled':'')+'><span class="kb" aria-hidden="true">'+(i+1)+'</span>'+(R.pk!=null&&o===q.ans?'✓ ':R.pk===i?'✗ ':'')+esc(o)+'</button>').join('')+'</div>'+
  (R.pk!=null?extras()+'<div class="row"><button class="go" id="rnext" data-a="rate" data-r="'+(q.opts[R.pk]===q.ans?2:0)+'">Next</button></div>':'');
 }else if(R.ty==='type'){
  body=R.show?'<div class="yours '+R.verdict+'"><span class="lbl">'+({right:'Correct',close:'Almost',wrong:'Not quite'})[R.verdict]+'</span><div class="uc">'+(R.inp?esc(R.inp):'<span class="mute">'+tr('(no answer)')+'</span>')+'</div></div><div style="font-size:20px" class="uc">'+esc(c.a)+'</div>'+extras()+'<p class="small mute">How well did you know it?</p>'+rateRow({right:2,close:1,wrong:0}[R.verdict],R.verdict==='wrong'?1:3)
  :'<div style="margin-top:auto"><label for="rtype">Your answer</label><div class="row ansrow"><input id="rtype" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="300" style="flex:1 1 220px;min-width:0"><button class="go" data-a="rcheck">Check</button><button class="ghost" data-a="rdunno">I don\'t know</button></div><p class="small mute">Keywords are enough. Small typos are fine.</p></div>';
 }else{
  body=R.show?'<div style="font-size:20px" class="uc">'+esc(c.a)+'</div>'+extras()+rateRow(-1)
  :'<div style="margin-top:auto"><button class="go" data-a="show" style="width:100%">Show answer</button><p class="small mute">Say the answer out loud or in your head first. That is what makes it stick.</p></div>';
 }
 return '<div class="row sp"><h1>Review</h1><button class="sm ghost" data-a="endrev">End session</button></div>'+
 '<div class="meter" style="margin:14px 0"><i style="width:'+Math.round(R.i/R.q.length*100)+'%"></i></div>'+
 '<div class="flash" style="border-color:'+(R.show&&R.verdict==='wrong'?'var(--hot)':R.show&&R.verdict==='close'?'var(--sun)':r.s.color)+'"><div class="row sp"><span class="small mute">'+esc(r.s.name)+' · '+esc(r.t.title)+' · '+Math.min(R.i+1,R.n0||R.q.length)+' of '+(R.n0||R.q.length)+(R.q.length>(R.n0||0)&&R.n0?' (+'+(R.q.length-R.n0)+' again)':'')+'</span><span class="tag rtype">'+lbl+'</span></div><div class="q uc">'+esc(c.q)+'</div>'+body+'</div>';
}
function rate(r){
 const c=R.q[R.i].c;
 if(R.ty==='type'&&R.verdict==='wrong'&&r>1)r=1;
 cloudReview(c,r,R.ty,true);if(r===0){c.box=0;c.due=today();R.q.push(R.q[R.i])}
 else if(r===1){c.due=addDays(today(),Math.max(1,Math.floor(INT[c.box]/2)))}
 else{c.box=Math.min(6,c.box+(r===3?2:1));c.due=addDays(today(),INT[c.box])}
 const first=!R.seen.has(c.id);R.seen.add(c.id);
 if(first){R.done++;if(r>=2)R.right++}
 let x=0;if(r>0&&c.xd!==today()){x=r>=2?5:2;c.xd=today()}
 earn('first');
 saveSub(R.q[R.i].s);R.i++;R.show=false;R.de='';R.prevTy=R.ty;R.ty=null;R.mc=null;R.pk=null;R.inp='';R.verdict=null;
 if(x)R.xp+=award(x,'review')||0;
 if(R.i>=R.q.length){R.q=[];R.fin=true;beep(1040,.3,'triangle')}
 rerender();const ti=$('#rtype');if(ti)ti.focus({preventScroll:true});
}

