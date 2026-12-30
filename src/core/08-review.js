/* ---------- Review ---------- */
function vReview(){
 if(R&&R.q.length)return vSession();
 if(R&&R.fin){const f=R;return '<h1>Review</h1><div class="panel done-card" style="margin-top:16px"><h2>Session complete</h2><p class="big" style="margin:14px 0;color:var(--sun)">'+f.right+' / '+f.done+'</p><p class="mute">cards known · +'+f.xp+' XP</p><div class="row" style="justify-content:center;margin-top:16px"><button class="go" data-a="revback">Done</button><button class="ghost" data-a="nav" data-v="games">Play a game</button></div></div>'}
 const all=due().length;
 return '<h1>Review</h1><p class="mute">Cards come back right before you would forget them. Wrong ones return tomorrow, easy ones in a few days or weeks.</p>'+
 '<div class="chips" style="margin:16px 0"><button class="'+(cur.rsub===''?'on':'')+'" aria-pressed="'+(cur.rsub==='')+'" data-a="rsub" data-id="">All ('+all+')</button>'+S.subjects.map(s=>'<button class="'+(cur.rsub===s.id?'on':'')+'" aria-pressed="'+(cur.rsub===s.id)+'" data-a="rsub" data-id="'+s.id+'">'+esc(s.name)+' ('+due(s.id).length+')</button>').join('')+'</div>'+
 '<div class="row" style="margin:0 0 6px;gap:10px;align-items:center"><span class="small mute">Card style</span><div class="chips" style="flex-wrap:wrap;overflow:visible">'+[['mix','Mix'],['choice','Pick'],['type','Type'],['think','Think']].map(([k,l])=>'<button class="'+((S.settings.rmode||'mix')===k?'on':'')+'" data-a="rmode" data-v="'+k+'" aria-pressed="'+((S.settings.rmode||'mix')===k)+'">'+l+'</button>').join('')+'</div></div><p class="small mute" style="margin-bottom:14px">Mix: each card comes randomly as multiple choice, typing or just thinking, and never the same way twice in a row.</p>'+
 '<div class="panel"><h2>'+due(cur.rsub||null).length+' cards due</h2><div class="row" style="margin-top:14px">'+(due(cur.rsub||null).length?'<button class="go" data-a="startrev">Start review</button>':'')+'<button class="'+(due(cur.rsub||null).length?'ghost':'go')+'" data-a="startall">Practise all cards anyway</button></div>'+
 '</div>';
}
