/* ---------- Games ---------- */
const MODES=[
 {id:'boss',name:'Boss Battle',c:'#ff4f3a',d:'Every topic is a boss. 15 seconds per question, three right in a row land a critical hit. Below half health the boss gets angry and faster.',need:'4 cards'},
 {id:'run',name:'Rooftop Run',c:'#b4a7ff',d:'Jump over gaps and spikes and grab coins. Every few seconds a checkpoint stops the run for a question: right gives coins and a boost, wrong costs a life.',need:'4 cards'},
 {id:'defuse',name:'Defuse',c:'#ffd23f',d:'Cut the wires in the right order before the bomb blows. Wrong wire: minus 5 seconds and the clock speeds up.',need:'1 sequence'},
 {id:'storm',name:'Storm Run',c:'#4cc9f0',d:'The storm closes in: every right answer makes the timer shorter. Get 10 to 20 right (more cards, longer storm) to clear it. Three misses and you are out.',need:'4 cards'},
 {id:'match',name:'Speed Match',c:'#57d68d',d:'Connect each term with its answer as fast as you can. Wrong pair adds 3 seconds.',need:'4 cards'}];
function modeIcon(id,c){
 const p={boss:'<path d="M8 40 14 14l10 10 8-16 8 16 10-10 6 26z" fill="'+c+'"/><rect x="10" y="42" width="44" height="8" rx="3" fill="'+c+'"/>',
 storm:'<path d="M36 4 14 36h16l-6 24 26-36H34z" fill="'+c+'"/>',
 defuse:'<circle cx="28" cy="36" r="20" fill="'+c+'"/><path d="M40 20 50 8" stroke="'+c+'" stroke-width="5"/><circle cx="52" cy="6" r="4" fill="#ff4f3a"/>',
 run:'<rect x="4" y="50" width="24" height="10" fill="'+c+'"/><rect x="38" y="42" width="22" height="18" fill="'+c+'"/><rect x="14" y="20" width="14" height="16" rx="4" fill="#ffd23f"/><path d="M30 24q8-14 18 4" fill="none" stroke="'+c+'" stroke-width="3" stroke-dasharray="4 4"/>',
 snakeOld:'<path d="M10 50h20a8 8 0 0 0 8-8V26a8 8 0 0 1 8-8h8" fill="none" stroke="'+c+'" stroke-width="9" stroke-linecap="round"/><circle cx="56" cy="18" r="6" fill="'+c+'"/><rect x="6" y="6" width="12" height="12" rx="3" fill="#ffd23f"/>',
 match:'<rect x="4" y="10" width="22" height="16" rx="4" fill="'+c+'"/><rect x="38" y="38" width="22" height="16" rx="4" fill="'+c+'"/><path d="M26 18 C40 18 24 46 38 46" stroke="'+c+'" stroke-width="4" fill="none"/>'}[id];
 return '<svg viewBox="0 0 64 64" aria-hidden="true">'+p+'</svg>';
}
function vGames(){
 if(G)return vGame();
 const s=subj(cur.gsub);
 const op=OPERATORS.find(o=>o.id===S.operator);
 const nAns=new Set(refs(cur.gsub||null,cur.gtop||null).map(p=>p.c.a)).size;let nSeqs=0;for(const x of S.subjects){if(cur.gsub&&x.id!==cur.gsub)continue;for(const t of x.topics){if(cur.gtop&&t.id!==cur.gtop&&t.parent!==cur.gtop)continue;nSeqs+=t.seqs.filter(q=>q.steps.length>=3).length}}
 return '<div class="sh"><div><h1>Game Zone</h1><p class="mute">Every game uses your own flashcards and topics. Missed cards go straight back into your review.</p></div><div class="panel row" style="padding:10px 14px">'+opSVG(op.id,48)+'<div><div class="small mute">Operator</div><b style="color:'+op.c+'">'+op.name+'</b> <span class="small mute">'+charges()+' charge'+(charges()>1?'s':'')+'</span> <a href="#profile" class="lnk">change</a></div></div></div>'+
 '<div class="panel row" style="margin:16px 0"><div style="flex:1;min-width:200px"><label for="gsub">Subject</label><select id="gsub" data-f="gsub"><option value="">'+tr('All subjects')+'</option>'+S.subjects.map(x=>'<option value="'+x.id+'"'+(x.id===cur.gsub?' selected':'')+'>'+esc(x.name)+'</option>').join('')+'</select></div>'+
 '<div style="flex:1;min-width:200px"><label for="gtop">Topic</label><select id="gtop" data-f="gtop"><option value="">'+tr('All topics')+'</option>'+(s?s.topics.filter(t=>!t.parent).map(t=>'<option value="'+t.id+'"'+(t.id===cur.gtop?' selected':'')+'>'+esc(t.title)+'</option>').join(''):'')+'</select></div></div>'+
 '<div class="grid g2">'+MODES.map(m=>{const okm=m.id==='defuse'?nSeqs>0:nAns>=4;return '<div class="mode" style="--c:'+m.c+'"><div class="row">'+modeIcon(m.id,m.c)+'<div><h2>'+m.name+'</h2><span class="small mute">Needs '+m.need+(S.best[m.id]!=null?' · best: '+S.best[m.id]+(m.id==='match'?'s':''):'')+'</span></div></div><p>'+m.d+'</p>'+(okm?'':'<p class="why">'+(m.id==='defuse'?'Add a sequence to a topic first (Subjects → topic → Defuse sequences).':'Add at least 4 flashcards with different answers here first.')+'</p>')+'<button class="go" style="background:'+m.c+';color:#10161a" data-a="play" data-m="'+m.id+'"'+(okm?'':' disabled')+'>Play</button></div>'}).join('')+'</div>';
}
const charges=()=>1+(streakNow()>=3?1:0);
function mcq(ref,pool){
 const ra=ref.c.a.toLowerCase();const wrong=shuffle([...new Set(pool.filter(p=>p.c.a!==ref.c.a).map(p=>p.c.a))].filter(a=>{const x=a.toLowerCase();return !x.includes(ra)&&!ra.includes(x)})).slice(0,3);
 return {ref,opts:shuffle([ref.c.a,...wrong]),ans:ref.c.a,hide:[]};
}
function startGame(m){
 const pool=refs(cur.gsub||null,cur.gtop||null);
 if(m==='defuse'){
  const seqs=[];for(const s of S.subjects){if(cur.gsub&&s.id!==cur.gsub)continue;for(const t of s.topics){if(cur.gtop&&t.id!==cur.gtop&&t.parent!==cur.gtop)continue;t.seqs.forEach(q=>q.steps.length>=3&&seqs.push({s,t,q}))}}
  if(!seqs.length){toast('No sequences here yet. Add one in a topic.');return}
  const pick=seqs[Math.floor(Math.random()*seqs.length)];
  let order;do{order=shuffle(pick.q.steps.map((x,i)=>({x,i})))}while(order.every((o,k)=>o.i===k));
  G=defuseStart(pick);
 }else{
  if(new Set(pool.map(p=>p.c.a)).size<4){toast('You need at least 4 flashcards with different answers here.');return}
  if(m==='boss'){const qs=shuffle(pool).slice(0,10);const tt=cur.gtop?topicOf(cur.gtop)[1]?.title||'Topic':(subj(cur.gsub)?.name||tr('All topics, mixed'));
   G={mode:'boss',pool,qs,i:0,cur:mcq(qs[0],pool),hp:qs.length,max:qs.length,left:15,lim:15,combo:0,lives:3,ch:charges(),shield:false,name:tt,picked:null,miss:[]}}
  if(m==='snake')G=snakeStart(pool);
  if(m==='run'){G=runStart(pool)}
  if(m==='storm'){const qs=shuffle(pool);G={mode:'storm',goal:Math.min(20,Math.max(10,pool.length*3)),combo:0,pool,qs,i:0,cur:mcq(qs[0],pool),limit:15,left:15,lives:3,score:0,ch:charges(),shield:false,picked:null}}
  if(m==='match'){const ps=shuffle(pool).filter((p,i,a)=>a.findIndex(z=>z.c.a===p.c.a)===i).slice(0,5);G={mode:'match',ps,L:shuffle(ps.map(p=>p.c.id)),Rt:shuffle(ps.map(p=>p.c.id)),selL:null,selR:null,got:[],t0:Date.now(),pen:0,sec:0}}
 }
 $('#toast').innerHTML='';if(G.mode==='defuse')G.timer=setInterval(gameTick(defuseTick,100),100);else if(G.mode!=='snake'&&G.mode!=='run')G.timer=setInterval(gameTick(tick,1000),1000);if(location.hash!=='#games')history.pushState(null,'','#games');render();scrollTo(0,0);if(G.mode==='snake'||G.mode==='run'){G.mode==='run'?runLoop(G):snakeLoop(G);if(innerWidth<760){const h=$('#view h2');h&&h.scrollIntoView({block:'start'})}}
}
function tick(){
 if(!G)return;
 if(S.settings.relax&&G.mode!=='match')return;
 if(G.mode==='storm'&&G.picked==null&&!G.sdrop){G.left--;if(G.left<=0)answer(null);else upd('#tleft',G.left)}
 if(G.mode==='boss'&&G.picked==null&&!G.over){G.left--;if(G.left<=0)answer(null);else upd('#tleft',G.left)}
 if(G.mode==='match'&&!G.over){G.sec=Math.round((Date.now()-G.t0)/1000)+G.pen;upd('#tleft',G.sec+'s')}
}
const upd=(s,v)=>{const e=$(s);if(e)e.textContent=v};
const BOSSES=[['#ff4f3a','#ffb3a8','Warden'],['#b4a7ff','#e6e1ff','Phantom'],['#4cc9f0','#c4f1ff','Glitch'],['#57d68d','#cdf6dd','Hydra']];
const bossOf=n=>{let h=0;for(const ch of String(n))h=(h*31+ch.charCodeAt(0))>>>0;return BOSSES[h%BOSSES.length]};
function bossSVG(hit,pal,rage){pal=pal||BOSSES[0];const c=rage?'#ffd23f':pal[0];
 return '<svg viewBox="0 0 200 160" class="'+(hit?'hit':'')+(rage?' rg':'')+'" aria-hidden="true"><path d="M100 8 170 40v56l-70 56-70-56V40z" fill="#1a2630" stroke="#3b5566" stroke-width="2"/><path d="M100 26 152 50v38l-52 42-52-42V50z" fill="#22323e"/><path d="M52 70h96l-8 12H60z" fill="'+c+'"/><path d="M60 76h80" stroke="'+pal[1]+'" stroke-width="2"/><path d="M30 40 8 30M170 40l22-10M30 96 10 112M170 96l20 16" stroke="#3b5566" stroke-width="3"/><circle cx="100" cy="112" r="6" fill="'+c+'" opacity=".7"/>'+(rage?'<path d="M58 58l30 10M142 58l-30 10" stroke="'+c+'" stroke-width="5" stroke-linecap="round"/>':'')+'</svg>';
}
function vGame(){
 const g=G,op=OPERATORS.find(o=>o.id===S.operator);
 const ab=g.ch>0&&!g.over&&g.mode!=='match'&&g.mode!=='run'&&g.picked==null?'<button class="sm row" style="background:'+op.c+';color:#10161a;gap:6px;padding:2px 12px 2px 4px" data-a="ability">'+opSVG(op.id,36)+'<span>'+op.name+' ability ('+g.ch+')</span></button>':'';
 const top='<div class="row sp" style="margin-bottom:14px"><h2>'+MODES.find(m=>m.id===g.mode).name+'</h2>'+(g.over?'':'<div class="row">'+ab+'<button class="sm ghost'+(g.qsure&&Date.now()-g.qsure<3000?' danger':'')+'" data-a="quit">'+(g.qsure&&Date.now()-g.qsure<3000?'Sure? Tap again':'Quit')+'</button></div>')+'</div>';
 const STAR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.8 5.7 21.4l1.5-7.1L1.8 9.4 9 8.6z"/></svg>';
 if(g.over)return top+'<div class="arena result" style="text-align:center"><div class="stars" role="img" aria-label="'+(g.stars||0)+' of 3 stars">'+[0,1,2].map(i=>'<span class="'+(i<(g.stars||0)?'on':'')+'" style="animation-delay:'+(i*.15)+'s">'+STAR+'</span>').join('')+'</div>'+(g.rec?'<span class="recchip">New record</span>':'')+'<h1>'+esc(g.over==='win'?'Victory!':g.over==='boom'?'Boom!':g.mode==='boss'?'Boss survived':'Run over')+'</h1><p class="big" style="margin:16px 0;color:var(--sun)">+'+(g.xp+(g.xp?(g.drop||0):0))+' XP</p>'+(g.drop?'<p class="why">'+(g.xp?'incl. +30 XP Daily Drop':tr('Bonus: +30 XP Daily Drop for your first game today'))+'</p>':'')+'<p>'+esc(g.msg||'')+'</p><div class="row" style="justify-content:center;margin-top:16px"><button class="go" data-a="play" data-m="'+g.mode+'">Play again</button><button class="ghost" data-a="quit">Back to Game Zone</button></div></div>';
 const lives=n=>'<span class="lives" role="img" aria-label="'+n+' of 3 lives">'+[0,1,2].map(i=>'<i class="'+(i<n?'':'off')+'"></i>').join('')+'</span>'+(g.shield?' <span class="tag" style="color:var(--ok)">shield up</span>':'');
 if(g.mode==='boss'||g.mode==='storm'){
  const q=g.cur,c=q.ref.c;
  const bp=bossOf(g.name);const head=g.mode==='boss'?'<div class="boss" style="--bc:'+bp[0]+'">'+bossSVG(g.hitAnim,bp,g.rage)+'</div><div class="row sp"><div><span class="small mute">'+bp[2]+(g.rage?' · <b style="color:var(--sun)">Phase 2</b>':'')+'</span> <b class="uc">'+esc(g.name)+'</b></div>'+lives(g.lives)+'</div><div class="hp" role="progressbar" aria-label="Boss health" aria-valuemin="0" aria-valuemax="'+g.max+'" aria-valuenow="'+g.hp+'"><i style="width:'+Math.round(g.hp/g.max*100)+'%"></i></div>'
   :'<div class="stormtop">'+stormRing(g)+'<div class="stormside"><div class="small mute">Next supply drop</div><div class="sdots">'+[1,2,3,4,5].map(i=>'<i class="'+(g.score%5>=i||(g.score%5===0&&g.score>0&&g.sdrop)?'f':'')+'"></i>').join('')+'</div><div class="small mute" style="margin-top:4px">Every 5 right: pick a bonus</div>'+(g.shield?'<span class="tag" style="color:var(--ok)">Shield up</span>':'')+'</div></div><div class="row sp" style="margin-top:10px">'+(S.settings.relax?'':'<div style="text-align:center"><div class="small mute">Time</div><div class="big" id="tleft" style="color:var(--sky)" role="timer">'+g.left+'</div></div>')+''+lives(g.lives)+'</div>';
  const bar=S.settings.relax||g.picked!=null?'':'<div class="qbar'+(g.mode==='boss'&&g.rage?' rage':'')+'" aria-hidden="true"><i style="animation-duration:'+(g.mode==='boss'?g.left:g.left)+'s"></i></div>';
  const combo=((g.combo||0)>=2?'<span class="combo">Combo ×'+g.combo+'</span>':'')+(g.mode==='boss'?'<span role="group" class="ult'+(g.ultOn?' on':'')+'" aria-label="'+(isDE()?'Ultimate-Ladung '+(g.ult||0)+' von 4':'Ultimate charge '+(g.ult||0)+' of 4')+'">'+[0,1,2,3].map(i=>'<i class="'+(i<(g.ult||0)||g.ultOn?'f':'')+'"></i>').join('')+((g.ult||0)>=4&&!g.ultOn&&g.picked==null?'<button class="sm y" data-a="ult">Ultimate</button>':g.ultOn?'<b>Armed: next hit −3</b>':'')+'</span>':'');
  if(g.mode==='storm'&&g.sdrop)return top+'<div class="arena">'+head+'<div class="drop"><h3>Supply drop!</h3><p class="mute">5 right in a row of the storm. Pick one perk.</p><div class="perks">'+PERKS.map(p=>'<button data-a="perk" data-v="'+p[0]+'"><b>'+p[1]+'</b><span>'+p[2]+'</span></button>').join('')+'</div></div></div>';
  return top+'<div class="arena'+(g.mode==='boss'&&g.rage?' rage':'')+'">'+head+bar+'<div class="row sp" style="margin-top:14px">'+(g.mode==='boss'&&!S.settings.relax?'<span class="small mute"><span id="tleft" role="timer">'+g.left+'</span> s</span>':'<span></span>')+combo+'</div><h3 class="uc" style="margin:8px 0 12px;font-size:22px">'+esc(c.q)+'</h3>'+(g.hint?'<p class="extra"><span class="lbl">Recon</span> '+esc(g.hint)+'</p>':'')+
  '<div class="opts">'+q.opts.map((o,i)=>q.hide.includes(o)?'':'<button data-a="ans" data-i="'+i+'" class="'+(g.picked!=null?(o===q.ans?'right':i===g.picked?'wrong':''):'')+'"'+(g.picked!=null?' disabled':'')+'>'+(g.picked!=null&&o===q.ans?'✓ ':g.picked===i?'✗ ':'')+esc(o)+'</button>').join('')+'</div>'+
  (g.picked!=null?'<div class="row" style="margin-top:14px">'+(c.hook&&q.opts[g.picked]!==q.ans?'<p style="flex:1"><span class="lbl">Memory bridge</span> '+esc(c.hook)+'</p>':'<span style="flex:1"></span>')+'<button class="go" data-a="nextq">Next</button></div>':'')+'</div>';
 }
 if(g.mode==='defuse')return top+vDefuse(g);
 if(g.mode==='run')return top+vRun(g);
 if(g.mode==='snake')return top+'<div class="arena"><div class="snk"><div class="sq"><div class="row sp"><div><div class="small mute">Score</div><div class="big" id="sScore">'+g.score+'</div></div><span class="lives" id="sLives" role="img"></span></div><h3 id="sQ" class="uc" style="margin:12px 0 4px;font-size:20px"></h3><p id="sHint" class="extra uc"'+(g.hint?'':' hidden')+'>'+esc(g.hint||'')+'</p><div id="sOpts"></div><p id="sFb" class="small uc" style="min-height:1.5em;margin-top:8px"></p></div>'+
  '<div class="sc"><div style="position:relative"><canvas id="snk" role="img" aria-label="Snake game board"></canvas><div id="sTap" class="stap"'+(g.started?' hidden':'')+'><span>Swipe, tap the arrows or use the arrow keys to start</span></div></div>'+
  '<div class="dpad"><span></span><button data-a="sdir" data-d="up" aria-label="Up">▲</button><span></span><button data-a="sdir" data-d="left" aria-label="Left">◀</button><button data-a="sdir" data-d="down" aria-label="Down">▼</button><button data-a="sdir" data-d="right" aria-label="Right">▶</button></div></div></div></div>';
 if(g.mode==='match'){
  const by=id=>g.ps.find(p=>p.c.id===id).c;
  const n=g.ps.length;return top+'<div class="arena"><div class="row sp"><div><p class="mute">Pick a question, then its answer.</p><p class="small"><span>'+(n-g.got.length)+(n-g.got.length===1?' pair left':' pairs left')+'</span>'+((g.mc||0)>=2?' <span class="combo">Chain ×'+g.mc+'</span>':'')+'</p><p class="small mute">★★★ under '+n*4+' s · ★★ under '+n*7+' s</p></div><div class="timer" id="tleft" style="font-size:40px;color:var(--ok)">'+g.sec+'s</div></div><div class="pairs"><div>'+
  g.L.map(id=>'<button class="'+(g.got.includes(id)?'gone':g.selL===id?'sel':'')+'" data-a="mL" data-id="'+id+'">'+esc(by(id).q.replace(/^(Fill the gap|Lücke füllen|Fülle die Lücke):\s*/i,''))+'</button>').join('')+'</div><div>'+
  g.Rt.map(id=>'<button class="'+(g.got.includes(id)?'gone':g.selR===id?'sel':'')+'" data-a="mR" data-id="'+id+'">'+esc(by(id).a)+'</button>').join('')+'</div></div></div>';
 }
}
const PERKS=[['shield','Shield','Blocks your next miss.'],['heal','Med kit','+1 life (max 3).'],['calm','Calm storm','+4 seconds on every question.']];
function stormPerk(v){const g=G;if(!g||!g.sdrop)return;if(v==='shield')g.shield=true;if(v==='heal')g.lives=Math.min(3,g.lives+1);if(v==='calm')g.limit=Math.min(15,g.limit+4);g.sdrop=false;good();toast(PERKS.find(p=>p[0]===v)[1]+'!');g.i++;if(g.i>=g.qs.length)g.qs=g.qs.concat(shuffle(g.pool));g.cur=mcq(g.qs[g.i],g.pool);g.left=g.limit;g.picked=null;rerender()}
function stormRing(g){const op=OPERATORS.find(o=>o.id===S.operator);const d=S.settings.relax?0:g.left;
 return '<div class="storm" aria-hidden="true"><svg viewBox="0 0 200 200"><defs><radialGradient id="stg" cx="50%" cy="50%" r="50%"><stop offset="60%" stop-color="#3a1d5c"/><stop offset="100%" stop-color="#7b3fe4"/></radialGradient></defs><rect width="200" height="200" rx="24" fill="url(#stg)"/>'+
 '<g class="safe'+(d&&g.picked==null&&!g.sdrop?' run':'')+'" style="--d:'+d+'s"><circle cx="100" cy="100" r="88" fill="#0b141a"/><circle cx="100" cy="100" r="88" fill="none" stroke="#d9c4ff" stroke-width="3" stroke-dasharray="6 6"/></g>'+
 '<circle cx="100" cy="100" r="9" fill="'+op.c+'"/><circle cx="100" cy="100" r="15" fill="none" stroke="'+op.c+'" stroke-opacity=".5" stroke-width="2"/></svg>'+
 '<div class="stl"><b>'+g.score+'</b><span>/ 20</span></div></div>'}
function miss(ref){cloudReview(ref.c,0,null,false);ref.c.box=0;ref.c.due=today();saveSub(ref.s)}
function answer(i){
 const g=G,q=g.cur;if(g.picked!=null||g.over)return;
 g.picked=i==null?-1:i;const ok=i!=null&&q.opts[i]===q.ans;
 const br=i!=null?rectOf('[data-a=ans][data-i="'+i+'"]'):null;let dmg=0;
 if(ok){g.combo=(g.combo||0)+1;beep(620+Math.min(g.combo,8)*60,.09);setTimeout(()=>beep(990+Math.min(g.combo,8)*60,.09),80);say('Correct');
  if(g.mode==='boss'){dmg=g.combo>=3?2:1;if(g.ultOn){dmg+=2;g.ultOn=false;g.ultHit=true}else g.ult=Math.min(4,(g.ult||0)+1);g.hp=Math.max(0,g.hp-dmg);g.hitAnim=true;if(!g.rage&&g.hp>0&&g.hp<=g.max/2){g.rage=true;toast('The boss is enraged!')}}
  else{g.score++;g.limit=Math.max(5,g.limit-1);if(g.score%5===0&&g.score<20)g.sdropPend=true}}
 else{g.combo=0;g.ultOn=false;bad();say((i==null?'Time is up. ':'Wrong. ')+'Answer: '+q.ans);miss(q.ref);if(g.shield){g.shield=false;toast('Shield blocked it')}else g.lives--;if(g.mode==='boss')g.miss.push(q.ref)}
 rerender();g.hitAnim=false;
 if(ok){burstAt(br,['#57d68d','#ffd23f','#eef3f6'],14);if(g.mode==='boss'){floatAt(rectOf('.boss svg'),g.ultHit?'ULTIMATE −'+dmg:dmg>1?'CRIT −2':'−1','#ffd23f');g.ultHit=false;arenaFx('flashG')}else floatAt(br,g.combo>=3?'+1 ×'+g.combo:'+1','#57d68d');
  const cq=g.cur;setTimeout(()=>{if(G===g&&g.cur===cq&&g.picked!=null&&!g.over)nextQ()},S.settings.relax?1500:800)}
 else{arenaFx('shake');floatAt(rectOf('.lives'),'−1','#ff4f3a')}
}
function nextQ(){
 const g=G;g.picked=null;g.hint='';
 if(g.lives<=0){g.over='lost';finish();return}
 if(g.mode==='boss'){
  if(g.hp<=0){g.over='win';finish();return}
  g.i++;if(g.i>=g.qs.length)g.qs=g.qs.concat(g.miss.splice(0));
  const nx=g.qs[g.i];
  if(!nx){g.over='win';finish();return}
  g.cur=mcq(nx,g.pool);g.lim=g.rage?10:15;g.left=g.lim;
 }else{if(g.mode==='storm'&&g.score>=(g.goal||20)){g.over='win';finish();return}if(g.mode==='storm'&&g.sdropPend){g.sdropPend=false;g.sdrop=true;rerender();return}g.i++;if(g.i>=g.qs.length){g.qs=g.qs.concat(shuffle(g.pool))}g.cur=mcq(g.qs[g.i],g.pool);g.left=g.limit}
 rerender();
}
function finish(){
 const g=G;clearInterval(g.timer);g.timer=null;let xp=0;
 if(g.mode==='boss'){xp=g.over==='win'?50+g.lives*10:0;if(g.over==='win'){earn('boss');g.msg='Boss down: '+g.name+'.'}else g.msg='The boss survived. Review the missed cards and try again.'}
 if(g.mode==='storm'){xp=g.score*8+(g.over==='win'?30:0);g.msg=(g.over==='win'?'Storm cleared: '+(g.goal||20)+' right! ':'')+'You answered '+g.score+' in the storm.'+(g.score>(S.best.storm||0)?' New record!':'');S.best.storm=Math.max(S.best.storm||0,g.score)}
 if(g.mode==='defuse'){xp=g.over==='win'?(g.pick.q.won===today()?5:30+(S.settings.relax?0:Math.round(g.t))+(g.strikes?0:10)):0;if(g.over==='win'){earn('defuse');g.pick.q.won=today();saveSub(g.pick.s);g.msg=S.settings.relax?'Defused.':'Defused with '+Math.round(g.t)+' seconds left.'}else g.msg='Look at the order again: '+g.pick.q.steps.join(' → ')}
 if(g.mode==='run'){xp=g.score*8+Math.floor(g.coins/10);g.msg='You answered '+g.score+' right and ran '+Math.floor(g.dist/40)+' m.'+(g.score>(S.best.run||0)?' New record!':'');S.best.run=Math.max(S.best.run||0,g.score)}
 if(g.mode==='snake'){xp=g.score*8;g.msg='You ate '+g.score+' right answers.'+(g.score>(S.best.snake||0)?' New record!':'');S.best.snake=Math.max(S.best.snake||0,g.score)}
 if(g.mode==='match'){xp=Math.max(10,60-g.sec);g.msg='All pairs in '+g.sec+' seconds.'+(S.best.match==null||g.sec<S.best.match?' New record!':'');S.best.match=S.best.match==null?g.sec:Math.min(S.best.match,g.sec)}
 g.rec=/New record/.test(g.msg||'');g.stars=g.mode==='boss'?(g.over==='win'?g.lives:0):g.mode==='storm'?(g.score>=(g.goal||20)?3:g.score>=Math.round((g.goal||20)*.6)?2:g.score>=5?1:0):g.mode==='match'?(g.sec<=g.ps.length*4?3:g.sec<=g.ps.length*7?2:1):g.mode==='defuse'?(g.over==='win'?(g.strikes?(g.strikes>1?1:2):3):0):(g.score>=10?3:g.score>=5?2:g.score>=1?1:0);
 g.drop=0;if(S.drop!==today()){S.drop=today();g.drop=30;award(30,'game','drop:'+today())}
 g.xp=0;say(g.over==='win'?'Victory':'Game over');if(g.over==='win'||g.mode==='storm'||g.mode==='match'||g.mode==='snake'||g.mode==='run')beep(1040,.3,'triangle');
 g.xp=award(xp,'game')||0;save('meta');rerender();
}
function ability(){
 const g=G;if(g.ch<=0)return;g.ch--;beep(520,.15,'triangle');
 if(S.operator==='shield'){g.shield=true}
 else if(g.mode==='defuse'){if(S.operator==='scout'){g.hint=g.next}else{g.t+=8;toast('+8 seconds')}}
else if(S.operator==='scout'){const c=g.cur.ref.c;g.hint=c.hook||('Starts with "'+c.a.trim().charAt(0)+'…"')}
 else{g.cur.hide=shuffle(g.cur.opts.filter(o=>o!==g.cur.ans)).slice(0,2)}
 rerender();
}

