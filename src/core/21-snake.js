/* ---------- Snake ---------- */
const SN={cols:15,rows:15};
const DIRS={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
function snakeNewQ(g){const ref=g.qs[g.i%g.qs.length];g.cur=mcq(ref,g.pool);g.cur.hide=[];
 const free=[];for(let x=0;x<SN.cols;x++)for(let y=0;y<SN.rows;y++){if(g.body.some(p=>p.x===x&&p.y===y))continue;const h=g.body[0];if(Math.abs(h.x-x)+Math.abs(h.y-y)<4)continue;free.push({x,y})}
 const sp=shuffle(free);g.food=g.cur.opts.map((o,k)=>({x:sp[k].x,y:sp[k].y,k}));g.hint='';g.bornQ=performance.now()}
function snakeSync(){const g=G;if(!g||g.mode!=='snake')return;const q=g.cur;upd('#sScore',g.score);
 const e=$('#sQ');if(e)e.textContent=q.ref.c.q;const o=$('#sOpts');if(o)o.innerHTML=q.opts.map((x,k)=>'<div class="sopt'+(q.hide.includes(x)?' gone':'')+'" style="--c:'+PAL[k]+'"><b>'+'ABCD'[k]+'</b><span class="uc">'+esc(x)+'</span></div>').join('');
 const lv=$('#sLives');if(lv)lv.innerHTML=[0,1,2].map(i=>'<i class="'+(i<g.lives?'':'off')+'"></i>').join('');lv&&lv.setAttribute('aria-label',g.lives+' of 3 lives');
 const hn=$('#sHint');if(hn){hn.hidden=!g.hint;hn.textContent=g.hint?tr('Recon')+': '+g.hint:''}const f=$('#sFb');if(f){f.textContent=g.fb||'';f.style.color=g.fbOk?'var(--ok)':'var(--hot)'}}
function snakeStart(pool){const qs=shuffle(pool);
 const g={mode:'snake',pool,qs,i:0,body:[{x:4,y:7},{x:3,y:7},{x:2,y:7}],dir:'right',nd:'right',grow:0,score:0,lives:3,ch:charges(),shield:false,speed:S.settings.relax?240:170,acc:0,last:0,started:false,parts:[],fb:'',fbOk:true};
 snakeNewQ(g);return g}
function snakeTurn(d){const g=G;if(!g||g.mode!=='snake'||g.over)return;const[cx,cy]=DIRS[g.dir],[nx,ny]=DIRS[d];if(cx+nx===0&&cy+ny===0&&g.body.length>1)return;g.nd=d;if(!g.started){g.started=true;g.last=performance.now();const o=$('#sTap');if(o)o.hidden=true}}
function snakeLoop(g){
 const step=now=>{if(G!==g||g.over)return;requestAnimationFrame(step);
  if(g.started&&!g.paused){g.acc+=now-(g.last||now);g.last=now;while(g.acc>=g.speed){g.acc-=g.speed;snakeStep(g);if(G!==g||g.over)return}}else g.last=now;
  snakeDraw(g,now)};requestAnimationFrame(step)}
function snakeStep(g){
 g.dir=g.nd;const[dx,dy]=DIRS[g.dir];const h=g.body[0];const n={x:(h.x+dx+SN.cols)%SN.cols,y:(h.y+dy+SN.rows)%SN.rows};
 if(g.body.slice(0,-1).some(p=>p.x===n.x&&p.y===n.y)){snakeHurt(g,'You bit yourself.');g.body=[{x:4,y:7},{x:3,y:7},{x:2,y:7}];g.dir=g.nd='right';g.started=false;const o=$('#sTap');if(o)o.hidden=false;return}
 g.body.unshift(n);const fi=g.food.findIndex(f=>f.x===n.x&&f.y===n.y&&!g.cur.hide.includes(g.cur.opts[f.k]));
 if(fi>=0){const f=g.food[fi],ok=g.cur.opts[f.k]===g.cur.ans;const cv=$('#snk');
  if(ok){g.score++;g.grow+=2;g.combo=(g.combo||0)+1;if(!S.settings.relax)g.speed=Math.max(80,g.speed-7);g.fb='✓ '+g.cur.ans;g.fbOk=true;beep(620+Math.min(g.combo,8)*70,.08);setTimeout(()=>beep(990+Math.min(g.combo,8)*70,.08),70);say('Correct');snakeParts(g,n.x,n.y,PAL[f.k],22);if(cv){const r=cv.getBoundingClientRect();floatAt({left:r.left+(n.x+.5)*r.width/SN.cols-10,top:r.top+(n.y)*r.height/SN.rows,width:20,height:20},g.combo>=3?'+1 ×'+g.combo:'+1',PAL[f.k])}}
  else{g.combo=0;miss(g.cur.ref);g.fb='✗ '+g.cur.ref.c.q+' → '+g.cur.ans;g.fbOk=false;say('Wrong. Answer: '+g.cur.ans);snakeHurt(g)}
  if(G!==g||g.over)return;g.i++;snakeNewQ(g);snakeSync()}
 if(g.grow>0)g.grow--;else g.body.pop()}
function snakeHurt(g,why){bad();if(g.shield){g.shield=false;toast('Shield blocked it');return}g.lives--;g.combo=0;arenaFx('shake');if(why){g.fb=why;g.fbOk=false}if(g.body.length>4)g.body.splice(-2);snakeSync();if(g.lives<=0){g.over='lost';finish()}}
function snakeParts(g,x,y,c,n){if(calm())return;for(let k=0;k<n;k++){const a=Math.random()*Math.PI*2,v=.04+Math.random()*.12;g.parts.push({x:x+.5,y:y+.5,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,c})}}
function snakeDraw(g,now){const cv=$('#snk');if(!cv)return;const dpr=devicePixelRatio||1,W=cv.clientWidth;if(!W)return;if(cv.width!==Math.round(W*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(W*dpr)}
 const x=cv.getContext('2d'),cs=cv.width/SN.cols;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);
 x.fillStyle='#081015';x.fillRect(0,0,cv.width,cv.height);x.strokeStyle='rgba(76,201,240,.07)';x.lineWidth=1;
 for(let i=1;i<SN.cols;i++){x.beginPath();x.moveTo(i*cs,0);x.lineTo(i*cs,cv.height);x.stroke();x.beginPath();x.moveTo(0,i*cs);x.lineTo(cv.width,i*cs);x.stroke()}
 const pulse=.5+.5*Math.sin(now/220);
 for(const f of g.food){if(g.cur.hide.includes(g.cur.opts[f.k]))continue;const c=PAL[f.k],px=f.x*cs,py=f.y*cs,pad=cs*.1;
  x.shadowColor=c;x.shadowBlur=(8+pulse*10)*dpr;x.fillStyle=c;x.beginPath();x.roundRect(px+pad,py+pad,cs-2*pad,cs-2*pad,cs*.22);x.fill();x.shadowBlur=0;
  x.fillStyle='#10161a';x.font='700 '+Math.round(cs*.55)+'px "Chakra Petch",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('ABCD'[f.k],px+cs/2,py+cs/2+1)}
 const n=g.body.length;g.body.forEach((p,i)=>{const t=1-i/Math.max(n,1);x.fillStyle=i?'rgba(87,214,141,'+(.35+.65*t)+')':'#a6f5c3';if(!i){x.shadowColor='#57d68d';x.shadowBlur=14*dpr}
  const pad=i?cs*.12:cs*.04;x.beginPath();x.roundRect(p.x*cs+pad,p.y*cs+pad,cs-2*pad,cs-2*pad,cs*.3);x.fill();x.shadowBlur=0});
 const h=g.body[0],[dx,dy]=DIRS[g.dir];x.fillStyle='#0b141a';for(const s of [-1,1]){x.beginPath();x.arc((h.x+.5+dx*.18+dy*s*.2)*cs,(h.y+.5+dy*.18+dx*s*.2)*cs,cs*.09,0,7);x.fill()}
 g.parts=g.parts.filter(p=>(p.l-=.03)>0);for(const p of g.parts){p.x+=p.vx;p.y+=p.vy;x.globalAlpha=p.l;x.fillStyle=p.c;x.fillRect(p.x*cs-3*dpr,p.y*cs-3*dpr,6*dpr,6*dpr)}x.globalAlpha=1;
 if(g.shield){x.strokeStyle='rgba(87,214,141,.8)';x.lineWidth=3*dpr;x.strokeRect(2,2,cv.width-4,cv.height-4)}
}
let swipe=null;
document.addEventListener('pointerdown',e=>{if(e.target.id==='snk'){swipe={x:e.clientX,y:e.clientY};if(G&&G.mode==='snake'&&!G.started)snakeTurn(G.nd)}});
document.addEventListener('pointerup',e=>{if(!swipe)return;const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;swipe=null;if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;snakeTurn(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'))});
addEventListener('keydown',e=>{if(route()==='study'&&L&&!L.fin&&$('#modal').hidden&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){if(e.key==='ArrowRight'){e.preventDefault();lessonNext()}else if(e.key==='ArrowLeft'&&L.i>0){e.preventDefault();L.i--;rerender()}}});
addEventListener('keydown',e=>{if(!G||G.mode!=='snake'||G.over||!$('#modal').hidden)return;const k={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right',W:'up',S:'down',A:'left',D:'right'}[e.key];if(k){e.preventDefault();snakeTurn(k)}else if(e.key===' '){e.preventDefault();G.paused=!G.paused;toast(G.paused?'Paused':'Go')}});

