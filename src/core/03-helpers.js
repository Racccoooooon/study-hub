/* ---------- helpers ---------- */
const subj=id=>S.subjects.find(s=>s.id===id);
function topicOf(tid){for(const s of S.subjects){const t=s.topics.find(t=>t.id===tid);if(t)return[s,t]}return[null,null]}
function refs(sid,tid){
 const out=[];
 for(const s of S.subjects){if(sid&&s.id!==sid)continue;
  for(const t of s.topics){if(tid&&t.id!==tid&&t.parent!==tid)continue;for(const c of t.cards)out.push({s,t,c})}}
 return out}
const due=sid=>refs(sid).filter(r=>r.c.due<=today());
const mastered=sid=>refs(sid).filter(r=>r.c.box>=4).length;
function rankOf(xp){let i=0;RANKS.forEach((r,j)=>{if(xp>=r[0])i=j});return i}
function streakNow(){const l=S.streak.last;return l===today()||l===addDays(today(),-1)?S.streak.n:0}
function seasonXP(){const m=today().slice(0,7);return Object.entries(S.days).filter(([d])=>d.startsWith(m)).reduce((a,[,v])=>a+v,0)}
const points=()=>S.xp-S.spent;
let pinCb=null,pinFails=+(localStorage.getItem(LS+'-fails')||0),pinLock=+(localStorage.getItem(LS+'-lock')||0);
function withPin(fn,note){if(!S.settings.pin){if(!note){fn();return}pinCb=fn;modal(mHead('Restore from backup')+'<p class="why">'+esc(note)+'</p><div class="row" style="margin-top:14px"><button class="danger" data-a="notok">Replace everything</button><button class="ghost" data-a="close">Cancel</button></div>');return}pinCb=fn;modal(mHead('Parent PIN')+(note?'<p class="why" style="margin-bottom:10px">'+esc(note)+'</p>':'')+'<label for="pinI">Enter the parent PIN</label><input id="pinI" type="password" inputmode="numeric" maxlength="4" autocomplete="off"><p id="pinE" class="why" role="alert"></p><div class="row" style="margin-top:14px"><button class="go" data-a="pinok">OK</button><button class="ghost" data-a="close">Cancel</button></div>')}
function say(t){const e=$('#sr');if(!e)return;e.textContent='';setTimeout(()=>{e.textContent=tr(t)},40)}
function undo(msg,fn){const d=document.createElement('div');d.className='u';const sp=document.createElement('span');sp.textContent=tr(msg);const bt=document.createElement('button');bt.className='sm';bt.textContent=tr('Undo');bt.onclick=()=>{fn();d.remove();rerender()};d.append(sp,bt);$('#toast').appendChild(d);setTimeout(()=>d.remove(),7000)}
function toast(t){$('#toast').querySelectorAll('div:not(.u)').forEach(x=>x.remove());const d=document.createElement('div');d.textContent=tr(t);$('#toast').appendChild(d);setTimeout(()=>d.remove(),2600)}
let actx=null;
function beep(f=660,dur=.12,type='square'){if(!S.settings.sound)return;try{actx=actx||new AudioContext();const o=actx.createOscillator(),g=actx.createGain();o.type=type;o.frequency.value=f;g.gain.value=.06;g.gain.exponentialRampToValueAtTime(.0001,actx.currentTime+dur);o.connect(g).connect(actx.destination);o.start();o.stop(actx.currentTime+dur)}catch(e){}}
const good=()=>{beep(660);setTimeout(()=>beep(990),90)};
const bad=()=>beep(160,.25,'sawtooth');
const CAPS={game:300,plan:150,learn:100,upload:60,review:200,focus:60,apply:150};
function award0(n,src){
 if(n<=0)return 0;const d=today();
 if(S.cap.d!==d)S.cap={d,s:{}};
 if(src&&CAPS[src]){const left=CAPS[src]-(S.cap.s[src]||0);n=Math.min(n,Math.max(0,left));if(n<=0){toast('Daily XP limit reached for this. Come back tomorrow!');save('meta');return 0}S.cap.s[src]=(S.cap.s[src]||0)+n}
 const r0=rankOf(S.xp);
 const g0=S.days[d]||0;S.xp+=n;S.days[d]=g0+n;if(S.settings.goal&&g0<S.settings.goal&&S.days[d]>=S.settings.goal)setTimeout(()=>{toast('Daily goal reached!');burstAt(rectOf('.goalr'),PAL,20)},400);
 if(S.streak.last!==d){S.streak.n=S.streak.last===addDays(d,-1)?S.streak.n+1:1;S.streak.last=d;if(S.streak.n>1)toast('Streak '+S.streak.n+' days!')}
 const r1=rankOf(S.xp);if(r1>r0){toast('Rank up: '+RANKS[r1][1]+'!');beep(880,.3,'triangle')}
 checkBadges();save('meta');hud();return n
}
function earn(id){if(!S.badges.includes(id)){S.badges.push(id);const b=BADGES.find(b=>b[0]===id);toast('Badge unlocked: '+b[1]);save('meta')}}
function checkBadges(){
 const m=mastered(),st=streakNow();
 if(m>=10)earn('m10');if(m>=100)earn('m100');
 if(st>=3)earn('s3');if(st>=7)earn('s7');if(st>=30)earn('s30');
}
function md(s){
 return esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').split('\n').map(l=>/^\s*[-*•] /.test(l)?'• '+l.replace(/^\s*[-*•] /,''):l).join('<br>')}
function rollover(){
 const t=today();let ch=false;
 for(const p of S.plan){if(!p.done&&p.date<t){const ex=S.exams.find(e=>e.id===p.exam);if(!ex||ex.date>t){p.date=t;p.late=true;ch=true}}}
 if(ch)save('meta');
}

