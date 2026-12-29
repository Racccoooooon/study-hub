/* ---------- Defuse: cut the wires ---------- */
function defuseStart(pick){const n=pick.q.steps.length;
 return {mode:'defuse',pick,wires:shuffle(pick.q.steps.map((x,i)=>({x,i}))),next:0,t:S.settings.relax?0:6+n*4,speed:1,strikes:0,ch:charges(),shield:false,hint:-1,lastBeep:0}}
function defuseTick(){const g=G;if(!g||g.mode!=='defuse'||g.over||S.settings.relax)return;
 g.t-=.1*g.speed;const e=$('#tleft');
 if(g.t<=0){g.t=0;g.over='boom';if(e)e.textContent='0.0';boom();return}
 if(e){e.textContent=g.t.toFixed(1);e.classList.toggle('urgent',g.t<8)}
 const step=g.t<8?.5:1;const k=Math.ceil(g.t/step);if(k!==g.lastBeep){g.lastBeep=k;beep(g.t<8?1500:1100,.03,'square')}}
function boom(){const g=G;clearInterval(g.timer);g.timer=null;setTimeout(()=>{const fx=$('#fxl');if(fx)fx.innerHTML=''},700);beep(90,.6,'sawtooth');setTimeout(()=>beep(60,.5,'sawtooth'),120);
 if(!calm()){const f=document.createElement('div');f.className='boomfx';f.setAttribute('aria-hidden','true');document.body.appendChild(f);setTimeout(()=>f.remove(),900)}
 finish();arenaFx('shake')}
function cutWire(i){const g=G;if(!g||g.over)return;const w=g.wires.find(w=>w.i===i);if(!w||w.cut)return;
 const el=document.querySelector('[data-a=cut][data-i="'+i+'"]'),r=el?el.getBoundingClientRect():null;
 if(i===g.next){w.cut=g.next+1;g.next++;g.hint=-1;good();if(!S.settings.relax){g.t+=2;floatAt(r,'+2s','#57d68d')}burstAt(r,['#ffd23f','#ff8a5c','#eef3f6'],12);say('Correct');
  if(g.next>=g.wires.length){g.over='win';clearInterval(g.timer);g.timer=null;rerender();finish();burstAt(rectOf('.arena h1'),PAL,30);return}rerender();return}
 say('Wrong wire');if(g.shield){g.shield=false;toast('Shield blocked it');bad();rerender();return}
 g.strikes++;bad();if(!S.settings.relax){g.t=Math.max(.1,g.t-5);g.speed*=1.3;floatAt(r,'-5s','#ff4f3a')}
 if(g.strikes>=3){g.over='boom';rerender();boom();return}rerender();arenaFx('shake')}
function vDefuse(g){
 const wc=['#ff4f3a','#ffd23f','#4cc9f0','#57d68d','#ff8fab','#b4a7ff','#ffa94d','#5ce1e6'];
 return '<div class="arena bombarena"><div class="row sp"><div><div class="small mute uc">'+esc(g.pick.s.name)+' · '+esc(g.pick.t.title)+'</div><h3 class="uc">'+esc(g.pick.q.title)+'</h3></div><div class="small mute"><span>Strikes: '+g.strikes+' of 3'+(g.shield?' · shield up':'')+'</span></div></div>'+
 '<div class="bomb"><div class="row sp" style="align-items:center"><span class="bled'+(g.speed>1?' fast':'')+'" aria-hidden="true"></span>'+(S.settings.relax?'<div class="led" style="color:var(--sun)">∞</div>':'<div class="led'+(g.t<8?' urgent':'')+'" id="tleft" role="timer" aria-label="Seconds left">'+g.t.toFixed(1)+'</div>')+'<span class="bled'+(g.speed>1?' fast':'')+'" aria-hidden="true"></span></div>'+
 '<p class="small" style="text-align:center;margin-top:10px"><b>Next: step '+Math.min(g.next+1,g.wires.length)+' of '+g.wires.length+'</b></p><p class="small mute" style="text-align:center">Cut from the first step to the last. Wrong wire = minus 5 seconds and the clock runs faster.'+(g.speed>1?' <b style="color:var(--hot)">Clock ×'+g.speed.toFixed(1)+'</b>':'')+'</p>'+
 '<div class="wires">'+g.wires.map(w=>'<button class="wire'+(w.cut?' cut':'')+(g.hint===w.i?' hint':'')+'" style="--c:'+wc[w.i%wc.length]+'" data-a="cut" data-i="'+w.i+'"'+(w.cut?' disabled aria-label="Cut, step '+w.cut+'"':'')+'><span class="lab uc">'+(w.cut?'<b>'+w.cut+'.</b> ':'')+esc(w.x)+'</span></button>').join('')+'</div></div></div>';
}

function revChoice(i){if(!R||R.pk!=null||!R.mc)return;R.pk=i;const ok=R.mc.opts[i]===R.mc.ans;const r=rectOf('[data-a=rchoice][data-i="'+i+'"]');ok?good():bad();say(ok?'Correct':'Wrong. Answer: '+R.mc.ans);rerender();if(ok)burstAt(r,['#57d68d','#ffd23f'],12);focusSel('#rnext')}
function revCheck(skip){const el=$('#rtype');if(!R||!el)return;if(!skip&&!el.value.trim()){toast('Write your answer first, even a short one.');el.focus();return}const c=R.q[R.i].c;$('#toast').querySelectorAll('div:not(.u)').forEach(x=>x.remove());R.inp=skip?'':el.value.trim().slice(0,300);R.verdict=skip?'wrong':judge(R.inp,c.a,c.q);R.show=true;
 if(R.verdict==='right')good();else if(R.verdict==='wrong')bad();else beep(520,.1,'triangle');say(({right:'Correct',close:'Almost',wrong:'Not quite'})[R.verdict]+'. '+c.a);rerender();focusSel('[data-sug]')}

