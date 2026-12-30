/* ---------- Rooftop Run (jump'n'run) ---------- */
const RN={W:480,H:300,GY:250,G:1600,JV:-600};
function runStart(pool){
 const g={mode:'run',pool,qs:shuffle(pool),i:0,lives:3,ch:charges(),shield:false,score:0,dist:0,coins:0,combo:0,
  speed:S.settings.relax?170:200,p:{x:96,y:RN.GY,vy:0,jumps:0,sq:0},inv:0,segs:[{x:-40,w:640,gap:false}],obs:[],cns:[],parts:[],
  t:0,nextGate:5,gate:null,started:false,last:0,hint:''};
 runGen(g);return g}
function runGen(g){
 let end=g.segs.reduce((m,s)=>Math.max(m,s.x+s.w),0);
 while(end<RN.W+400){
  const hard=Math.min(1,g.t/90);
  if(!S.settings.relax&&g.t>8&&Math.random()<.3+hard*.2){const w=50+Math.random()*(30+hard*30);g.segs.push({x:end,w,gap:true});end+=w}
  const w=180+Math.random()*220;g.segs.push({x:end,w,gap:false});
  if(Math.random()<(g.t<8?.3:.5)+hard*.25&&w>220){const ox=end+90+Math.random()*(w-160);g.obs.push({x:ox,w:22,h:20+Math.random()*10})}
  if(Math.random()<.6){const cx=end+40+Math.random()*(w-80),arc=Math.random()<.5;for(let k=0;k<4;k++)g.cns.push({x:cx+k*26,y:RN.GY-26-(arc?Math.sin(k/3*Math.PI)*60:0),got:false})}
  end+=w}
}
const onGround=(g,x)=>g.segs.some(s=>!s.gap&&x+6>s.x&&x-6<s.x+s.w);
function runJump(){const g=G;if(!g||g.mode!=='run'||g.over||g.gate)return;
 if(!g.started){g.started=true;g.last=performance.now();const o=$('#rTap');if(o)o.hidden=true;return}
 if(g.p.jumps>=2){g.buf=.15;return}
 if(g.p.jumps===0&&g.p.y<RN.GY-1&&(g.p.air||0)>.12)g.p.jumps=1;
 if(g.p.jumps<2){g.p.air=0;g.p.vy=RN.JV*(g.p.jumps?.85:1);g.p.jumps++;beep(g.p.jumps>1?780:520,.06,'triangle');runParts(g,g.p.x,g.p.y,'#9be7ff',6)}}
function runParts(g,x,y,c,n){if(calm())return;for(let k=0;k<n;k++){const a=Math.random()*Math.PI*2,v=40+Math.random()*120;g.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,l:1,c})}}
function runLoop(g){const step=now=>{if(G!==g)return;requestAnimationFrame(step);
  let dt=Math.min(.05,(now-(g.last||now))/1000);g.last=now;
  if(g.started&&!g.gate&&!g.over&&!g.paused&&$('#modal').hidden)runUpdate(g,dt);
  runDraw(g,now)};requestAnimationFrame(step)}
function runUpdate(g,dt){
 g.t+=dt;if(!S.settings.relax)g.speed=Math.min(340,g.speed+dt*2.2);const dx=g.speed*dt;g.dist+=dx;
 for(const a of [g.segs,g.obs,g.cns])for(const o of a)o.x-=dx;
 g.segs=g.segs.filter(s=>s.x+s.w>-60);g.obs=g.obs.filter(o=>o.x>-60);g.cns=g.cns.filter(c=>c.x>-30&&!c.got);runGen(g);
 const p=g.p;p.vy+=RN.G*dt;p.y+=p.vy*dt;if(g.inv>0)g.inv-=dt;if(p.sq>0)p.sq-=dt*4;
 const ground=onGround(g,p.x)||g.inv>0&&g.ghost;
 if(p.y>=RN.GY&&ground&&p.vy>=0&&p.y-p.vy*dt<=RN.GY+4){if(p.jumps)p.sq=1;p.y=RN.GY;p.vy=0;p.jumps=0;p.air=0;if(g.buf>0){g.buf=0;runJump()}}else p.air=(p.air||0)+dt;if(g.buf>0)g.buf-=dt;
 if(g.inv<=0)g.ghost=false;
 if(p.y>RN.H+40){runHurt(g,'fall');p.y=RN.GY-140;p.vy=0;g.ghost=true;g.inv=2}
 if(g.inv<=0)for(const o of g.obs){if(Math.abs(p.x-(o.x+o.w/2))<o.w/2+4&&p.y>RN.GY-o.h+6){runHurt(g,'spike');g.inv=1.6;break}}
 for(const c of g.cns){if(!c.got&&Math.abs(c.x-p.x)<16&&Math.abs(c.y-(p.y-14))<22){c.got=true;g.coins++;beep(1300,.04,'sine');runParts(g,c.x,c.y,'#ffd23f',5)}}
 if(g.t>=g.nextGate&&p.y===RN.GY&&!g.over)runGate(g);
 if(!calm()&&Math.random()<.5)g.parts.push({x:p.x-10,y:p.y-6,vx:-60,vy:-10,l:.5,c:(OPERATORS.find(o=>o.id===S.operator)||{c:'#4cc9f0'}).c});
 runHud(g)}
function runHurt(g,why){if(g.over)return;g.combo=0;(g.why=g.why||[]).push(why);
 if(g.shield){g.shield=false;toast('Shield blocked it');beep(520,.15,'triangle');return}
 g.lives--;bad();arenaFx('shake');runParts(g,g.p.x,g.p.y-10,'#ff4f3a',14);runHud(g);
 if(g.lives<=0){g.over='lost';finish()}}
function runGate(g){const ref=g.qs[g.i%g.qs.length];g.i++;g.gate={q:mcq(ref,g.pool),pick:null};g.cur=g.gate.q;g.hint='';beep(880,.08,'triangle');rerender()}
function runAnswer(i){const g=G;if(!g||!g.gate||g.gate.pick!=null)return;const q=g.gate.q;g.gate.pick=i;const ok=q.opts[i]===q.ans;
 const r=rectOf('[data-a=rans][data-i="'+i+'"]');
 if(ok){g.score++;g.combo++;g.coins+=5;g.inv=Math.max(g.inv,2.2);g.ghost=true;good();say('Correct');rerender();burstAt(r,['#57d68d','#ffd23f','#eef3f6'],16);floatAt(r,g.combo>=3?'+5 coins ×'+g.combo:'+5 coins','#ffd23f')}
 else{miss(q.ref);say('Wrong. Answer: '+q.ans);rerender();runHurt(g,'wrong')}
 if(g.over)return;
 setTimeout(()=>{if(G!==g||g.over)return;g.gate=null;g.nextGate=g.t+(S.settings.relax?8:6+Math.random()*3);g.last=performance.now();rerender()},ok?700:1800)}
function runHud(g){const h=g.lives+'|'+g.score+'|'+g.coins+'|'+Math.floor(g.dist/40);if(h===g.hudS)return;g.hudS=h;
 upd('#rScore',g.score);upd('#rCoins',g.coins);upd('#rDist',Math.floor(g.dist/40)+' m');const lv=$('#rLives');if(lv){lv.innerHTML=[0,1,2].map(i=>'<i class="'+(i<g.lives?'':'off')+'"></i>').join('');lv.setAttribute('aria-label',g.lives+' of 3 lives')}}
function runDraw(g,now){const cv=$('#runc');if(!cv)return;const dpr=devicePixelRatio||1,W=cv.clientWidth;if(!W)return;
 const pw=Math.round(W*dpr),ph=Math.round(W*RN.H/RN.W*dpr);if(cv.width!==pw){cv.width=pw;cv.height=ph}
 const x=cv.getContext('2d'),k=pw/RN.W;x.setTransform(k,0,0,k,0,0);
 const sky=x.createLinearGradient(0,0,0,RN.H);sky.addColorStop(0,'#0b1424');sky.addColorStop(1,'#1a1030');x.fillStyle=sky;x.fillRect(0,0,RN.W,RN.H);
 // far skyline
 const off1=(g.dist*.15)%160;x.fillStyle='#16203a';for(let i=-1;i<5;i++){const bx=i*160-off1;x.fillRect(bx+10,120,40,140);x.fillRect(bx+60,90,30,170);x.fillRect(bx+100,135,50,130)}
 const off2=(g.dist*.35)%120;x.fillStyle='#1d2a47';for(let i=-1;i<6;i++){const bx=i*120-off2;x.fillRect(bx,165,46,100);x.fillRect(bx+60,150,34,120)}
 x.fillStyle='rgba(255,210,63,.25)';for(let i=-1;i<6;i++){const bx=i*120-off2;for(let r=0;r<3;r++)x.fillRect(bx+8+(r%2)*16,175+r*18,6,6)}
 // platforms
 for(const s of g.segs){if(s.gap)continue;x.fillStyle='#14232d';x.fillRect(s.x,RN.GY,s.w,RN.H-RN.GY);x.fillStyle='#4cc9f0';x.shadowColor='#4cc9f0';x.shadowBlur=10;x.fillRect(s.x,RN.GY-2,s.w,4);x.shadowBlur=0;
  x.fillStyle='#1c3140';for(let i=s.x+14;i<s.x+s.w-10;i+=34)x.fillRect(i,RN.GY+12,18,4)}
 if(g.ghost&&g.inv>0){x.fillStyle='rgba(180,167,255,.35)';x.fillRect(0,RN.GY-2,RN.W,4)}
 // spikes
 for(const o of g.obs){x.fillStyle='#ff4f3a';x.shadowColor='#ff4f3a';x.shadowBlur=8;x.beginPath();x.moveTo(o.x,RN.GY);x.lineTo(o.x+o.w/2,RN.GY-o.h);x.lineTo(o.x+o.w,RN.GY);x.fill();x.shadowBlur=0}
 // coins
 for(const c of g.cns){if(c.got)continue;const sx=Math.abs(Math.sin(now/200+c.x/40));x.fillStyle='#ffd23f';x.shadowColor='#ffd23f';x.shadowBlur=8;x.beginPath();x.ellipse(c.x,c.y,7*Math.max(.25,sx),7,0,0,7);x.fill();x.shadowBlur=0}
 // particles
 g.parts=g.parts.filter(p=>(p.l-=.025)>0);for(const p of g.parts){p.x+=p.vx/60;p.y+=p.vy/60;p.vy+=6;x.globalAlpha=Math.max(0,p.l);x.fillStyle=p.c;x.fillRect(p.x-2,p.y-2,4,4)}x.globalAlpha=1;
 // player
 const p=g.p,oc=(OPERATORS.find(o=>o.id===S.operator)||{c:'#4cc9f0'}).c;const blink=g.inv>0&&Math.floor(now/90)%2;
 if(!blink){const sq=Math.max(0,p.sq)*.25,w=24*(1+sq),h=28*(1-sq),run=g.started&&p.y===RN.GY?Math.sin(now/60)*3:0;
  x.save();x.translate(p.x,p.y);x.fillStyle='#0b141a';x.fillRect(-w/2+2,-4,6,4+run);x.fillRect(w/2-8,-4,6,4-run);
  x.fillStyle=oc;x.shadowColor=oc;x.shadowBlur=g.shield?18:8;x.beginPath();x.roundRect(-w/2,-h-4,w,h,6);x.fill();x.shadowBlur=0;
  x.fillStyle='#0b141a';x.fillRect(-w/2+8,-h+4,w-10,6);x.fillStyle='#eef3f6';x.fillRect(w/2-8,-h+5,3,4);x.restore()}
 if(g.shield){x.strokeStyle='rgba(87,214,141,.8)';x.lineWidth=2;x.beginPath();x.arc(p.x,p.y-18,22,0,7);x.stroke()}
 if(g.gate){x.fillStyle='rgba(180,167,255,.18)';x.fillRect(p.x+30,0,26,RN.GY);x.fillStyle='#b4a7ff';x.fillRect(p.x+30,0,3,RN.GY);x.fillRect(p.x+53,0,3,RN.GY)}
}
function vRun(g){
 const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
 const q=g.gate?.q;
 const gate=g.gate?'<div class="rgate" role="dialog" aria-modal="false" aria-labelledby="rgq"><div class="rgbox"><div class="row sp"><span class="lbl" style="color:#b4a7ff">Checkpoint</span>'+(g.ch>0&&g.gate.pick==null?'<button class="sm" style="background:'+OPERATORS.find(o=>o.id===S.operator).c+';color:#10161a" data-a="ability">'+OPERATORS.find(o=>o.id===S.operator).name+' ability ('+g.ch+')</button>':'')+'</div><h3 id="rgq" class="uc" style="margin:8px 0 12px">'+esc(q.ref.c.q)+'</h3>'+(g.hint?'<p class="extra"><span class="lbl">Recon</span> <span class="uc">'+esc(g.hint)+'</span></p>':'')+
  '<div class="opts">'+q.opts.map((o,i)=>q.hide.includes(o)?'':'<button data-a="rans" data-i="'+i+'" class="uc '+(g.gate.pick!=null?(o===q.ans?'right':i===g.gate.pick?'wrong':''):'')+'"'+(g.gate.pick!=null?' disabled':'')+'>'+(g.gate.pick!=null&&o===q.ans?'✓ ':g.gate.pick===i?'✗ ':'')+esc(o)+'</button>').join('')+'</div>'+
  (g.gate.pick!=null&&q.opts[g.gate.pick]!==q.ans&&q.ref.c.hook?'<p style="margin-top:10px"><span class="lbl">Memory bridge</span> <span class="uc">'+esc(q.ref.c.hook)+'</span></p>':'')+'</div></div>':'';
 return '<div class="arena runarena"><div class="rhud"><div><span class="small mute">Right</span> <b id="rScore">'+g.score+'</b></div><div><span class="small mute">Coins</span> <b id="rCoins" style="color:var(--sun)">'+g.coins+'</b></div><div><b id="rDist">'+Math.floor(g.dist/40)+' m</b></div><span class="lives" id="rLives" role="img" aria-label="'+g.lives+' of 3 lives">'+[0,1,2].map(i=>'<i class="'+(i<g.lives?'':'off')+'"></i>').join('')+'</span></div>'+
 '<div id="runw" class="runw"><canvas id="runc" role="img" aria-label="Rooftop Run: jump over spikes and gaps"></canvas><div id="rTap" class="stap"'+(g.started?' hidden':'')+'><span>'+(touch?'Tap anywhere to jump. Tap twice for a double jump.':'Press Space or ↑ to jump, twice for a double jump. Click to start.')+'</span></div>'+gate+'</div>'+
 (touch?'<button class="rjump" data-a="rjump" aria-label="Jump">JUMP</button>':'<p class="small mute" style="margin-top:10px;text-align:center">Space or ↑ = jump · P = pause. Every few seconds a checkpoint stops the run for a question. Take your time there.</p>')+'</div>';
}
document.addEventListener('pointerdown',e=>{if(!G||G.mode!=='run'||G.gate||G.over)return;if(e.target.closest('#runw')||e.target.closest('.rjump')){e.preventDefault();runJump()}},{passive:false});
addEventListener('keydown',e=>{if(!G||G.mode!=='run'||G.over||!$('#modal').hidden)return;
 if(G.gate){if(G.gate.pick==null&&/^[1-4]$/.test(e.key)){e.preventDefault();runAnswer(+e.key-1)}return}
 if(e.key===' '||e.key==='ArrowUp'||e.key==='w'||e.key==='W'){e.preventDefault();runJump()}
 else if(e.key==='p'||e.key==='P'){G.paused=!G.paused;toast(G.paused?'Paused':'Go')}});

