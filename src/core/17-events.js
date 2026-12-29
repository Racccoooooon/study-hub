/* ---------- events ---------- */
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-a]');if(!b)return;
 const a=b.dataset.a,id=b.dataset.id,s=subj(cur.subject),t=s?.topics.find(x=>x.id===cur.topic);
 if(b.tagName==='INPUT'&&a!=='sess'&&a!=='hwdone')return;
 switch(a){
 case 'nav':location.hash=b.dataset.v;break;
 case 'hwadd':{if(!S.subjects.length)return toast('Add a subject first');modal(hwForm(null,b.dataset.d&&b.dataset.d>=today()?b.dataset.d:addDays(today(),1)));setTimeout(()=>$('#hwT')?.focus(),50);break}
 case 'hwedit':{e.preventDefault();const h=S.hw.find(x=>x.id===id);if(h)modal(hwForm(h,h.due));break}
 case 'hwsave':{const tt=$('#hwT').value.trim().slice(0,120),d=$('#hwD').value;if(!tt){$('#hwT').focus();return toast('Write what you have to do')}if(!isD(d))return toast('Pick a date');const h=id&&S.hw.find(x=>x.id===id);if(h){h.title=tt;h.subject=$('#hwS').value;h.due=d}else S.hw.push({id:uid(),subject:$('#hwS').value,title:tt,due:d,done:false,dd:'',xp:false});save('meta');closeM();toast('Homework saved');rerender();break}
 case 'hwdone':{const h=S.hw.find(x=>x.id===id);if(!h)return;h.done=b.checked;h.dd=h.done?today():'';if(h.done){good();if(!h.xp){h.xp=true;award(10,'plan','hw:'+h.id)}}save('meta');setTimeout(rerender,150);break}
 case 'hwdel':{e.preventDefault();closeM();const i=S.hw.findIndex(x=>x.id===id);if(i<0)return;const h=S.hw.splice(i,1)[0];S.gone=[...(S.gone||[]),h.id].slice(-200);save('meta');rerender();undo('Homework deleted',()=>{S.hw.splice(i,0,h);S.gone=S.gone.filter(x=>x!==h.id);save('meta')});break}
 case 'more':modal(mHead('More')+'<div class="moregrid">'+[['subjects','Subjects'],['plan','Plan'],['profile','Profile'],['learn','Study tips'],['family','Family']].map(([k,l])=>'<a href="#'+k+'" data-a="close">'+l+'</a>').join('')+'</div>');break;
 case 'close':closeM();break;
 case 'example':example();break;
 case 'addsub':modal(mHead('Add subjects')+'<p class="small mute">Tick everything on your timetable.</p><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:4px;margin-top:8px">'+SUBJECTS.filter(n=>!S.subjects.some(s=>s.name===n)).map((n,i)=>'<label style="display:flex;gap:10px;align-items:center;color:var(--ink);font-size:16px;margin:0;min-height:44px"><input type="checkbox" class="nsC" value="'+n+'" style="width:22px;height:22px">'+n+'</label>').join('')+'</div><label for="nsO">Another subject</label><input id="nsO" maxlength="60" placeholder="e.g. French"><div class="row" style="margin-top:14px"><button class="go" data-a="savesub">Add</button></div>');break;
 case 'savesub':{const names=[...document.querySelectorAll('.nsC:checked')].map(x=>x.value);const o=$('#nsO').value.trim().slice(0,60);if(o)names.push(o);if(!names.length)return toast('Tick at least one subject');for(const n of names){if(S.subjects.some(s=>s.name===n))continue;const ns={id:uid(),name:n,color:COLORS[S.subjects.length%COLORS.length],topics:[]};S.subjects.push(ns);saveSub(ns)}save('meta');closeM();toast(names.length+' added');rerender();break}
 case 'opensub':cur.subject=id;cur.topic=null;cur.edit=false;rerender();scrollTo(0,0);break;
 case 'back':cur.subject=null;cur.topic=null;rerender();break;
 case 'delsub':modal(mHead('Delete '+esc(s.name)+'?')+'<p>This removes all its topics and flashcards.</p><div class="row" style="margin-top:14px"><button class="go" data-a="delsubok">Delete</button><button class="ghost" data-a="close">Cancel</button></div>');break;
 case 'delsubok':S.subjects=S.subjects.filter(x=>x!==s);S.gone=[...(S.gone||[]),s.id].slice(-200);S.exams=S.exams.filter(x=>x.subject!==s.id);S.plan=S.plan.filter(x=>x.subject!==s.id);save(s.id);save('meta');cur.subject=null;closeM();rerender();break;
 case 'addtop':case 'addsubtop':modal(mHead(a==='addtop'?'New main topic':'New subtopic')+'<label for="ntT">Title</label><input id="ntT"><div class="row" style="margin-top:14px"><button class="go" data-a="savetop" data-p="'+(a==='addsubtop'?t.id:'')+'">Add</button></div>');break;
 case 'savetop':{const n=$('#ntT').value.trim().slice(0,120);if(!n)return toast('Enter a title');const nt=newTopic(n,b.dataset.p||null);s.topics.push(nt);cur.topic=nt.id;saveSub(s);closeM();rerender();break}
 case 'opentop':cur.topic=id;cur.edit=false;rerender();break;
 case 'deltop':modal(mHead('Delete '+esc(t.title)+'?')+'<p>This removes the topic'+(t.parent?'':', its subtopics')+' and all its flashcards.</p><div class="row" style="margin-top:14px"><button class="go" data-a="deltopok">Delete</button><button class="ghost" data-a="close">Cancel</button></div>');break;
 case 'deltopok':closeM();s.topics=s.topics.filter(x=>x!==t&&x.parent!==t.id);cur.topic=null;saveSub(s);rerender();break;
 case 'learned':if(!t.done){t.done=true;if(!t.xp){t.xp=1;award(20,'learn','topic:'+t.id);toast('+20 XP')}saveSub(s)}else{t.done=false;saveSub(s)}rerender();break;
 case 'editnotes':cur.edit=!cur.edit;rerender();break;
 case 'savenotes':t.notes=$('#notesEd').value.slice(0,20000);cur.edit=false;saveSub(s);rerender();break;
 case 'addkey':modal(mHead('Add key point')+'<label for="kT">Key point</label><textarea id="kT" maxlength="400" style="min-height:80px"></textarea><div class="row" style="margin-top:14px"><button class="go" data-a="savekey">Add</button></div>');break;
 case 'savekey':{const v=$('#kT').value.trim();if(v){t.keys.push(v);saveSub(s)}closeM();rerender();break}
 case 'delkey':{const k0=[...t.keys];t.keys.splice(+b.dataset.i,1);saveSub(s);rerender();undo('Key point removed',()=>{t.keys=k0;saveSub(s)});break}
 case 'key2card':{const k=t.keys[+b.dataset.i];const ws=k.match(/[A-Za-zÀ-ž0-9-]{3,}/g)||[];const SWK=/^(because|which|their|there|these|those|about|after|before|other|where|while|would|could|should|between|during|without|through|weil|dass|diese|dieser|werden|wurde|zwischen|während|nicht|sich|auch|oder)$/i;const w=ws.find(x=>/^\d{3,4}$/.test(x))||ws.slice(1).find(x=>/^[A-ZÄÖÜ]/.test(x)&&x.length>3)||[...ws].reverse().find(x=>x.length>=5&&!SWK.test(x))||ws.filter(x=>x.length>=5&&!SWK.test(x)).sort((x,y)=>y.length-x.length)[0];const q0=w?'Fill the gap: '+k.replace(w,'_____'):'';if(q0&&t.cards.some(c=>c.q===q0))return toast('You already made a card from this key point');modal(cardForm({q:q0,a:w||k}));break}
 case 'addcard':modal(cardForm({}));break;
 case 'editcard':modal(cardForm(t.cards.find(c=>c.id===id)));break;
 case 'delcard':{const c0=[...t.cards];t.cards=t.cards.filter(c=>c.id!==id);saveSub(s);rerender();undo('Card deleted',()=>{t.cards=c0;saveSub(s)});break}
 case 'savecard':{const q=$('#cQ').value.trim(),an=$('#cA').value.trim();if(!q||!an)return toast('Add a question and an answer');
  if(id){const c=t?.cards.find(c=>c.id===id);if(!c){closeM();return toast('This card no longer exists')}Object.assign(c,{q,a:an,hook:$('#cH').value.trim(),pic:$('#cP').value.trim()})}else t.cards.push(newCard(q,an,$('#cH').value.trim(),$('#cP').value.trim()));
  saveSub(s);if(b.dataset.next&&!id){rerender();modal(cardForm({}));toast('Card saved');setTimeout(()=>$('#cQ')?.focus(),50)}else{closeM();rerender()}break}
 case 'suggesthook':{b.disabled=true;b.textContent='Thinking…';try{const r=await askJSON(langLine()+'\nFlashcard. Question: '+$('#cQ').value+'\nAnswer: '+$('#cA').value+'\nReturn JSON {"hook":"a short memory bridge (mnemonic, funny sentence or link to everyday life or gaming)","pic":"a concrete picture to imagine or draw"}');$('#cH').value=r.hook||'';$('#cP').value=r.pic||''}catch(err){toast(err.message)}b.disabled=false;b.textContent='Suggest bridge + picture';break}
 case 'delextra':{const e0=[...t.extra];t.extra.splice(+b.dataset.i,1);saveSub(s);rerender();undo('Removed',()=>{t.extra=e0;saveSub(s)});break}
 case 'explain':{const k=b.dataset.k;const P={simple:['Explain simply','Explain this topic simply, step by step, as if to a smart 13 year old. Max 150 words.'],picture:['What can I picture?','Give 2-3 vivid pictures, comparisons or analogies from everyday life (sport, gaming, home) that make this topic easy to imagine, and one simple sketch the learner could draw. Max 170 words.'],example:['Real-life example','Give 2-3 real-life examples of where this topic shows up in daily life or in South Africa, and one "try it yourself" mini experiment or activity if possible. Max 170 words.'],help:['In '+S.settings.help,'Explain this topic in '+S.settings.help+' simply, and give the key English terms in brackets so the learner can still use them in an English test. Max 170 words.']}[k];
  upd('#exOut','');$('#exOut').innerHTML='<p class="small mute">Claude is thinking…</p>';
  try{const txt=await askText((k==='help'?'':langLine()+'\n')+P[1]+' Use short paragraphs and "- " bullets. No headings.\nSubject: '+s.name+'\nTopic: '+t.title+'\nNotes:\n"""'+(t.notes||'(no notes)').slice(0,8000)+'"""');t.extra.unshift({label:P[0],text:txt});saveSub(s);rerender()}
  catch(err){$('#exOut').innerHTML='<p class="small" style="color:var(--hot)">'+esc(err.message)+'</p>'}break}
 case 'aicards':{b.disabled=true;b.textContent='Making cards…';try{const r=await askJSON(langLine()+'\nMake 5-8 flashcards for this topic from the notes and key points. Test understanding, not just words. Return JSON {"cards":[{"q":"","a":"short answer","hook":"memory bridge","pic":"what to picture or draw"}]}. Do not repeat these existing questions: '+JSON.stringify(t.cards.map(c=>c.q))+'\nSubject: '+s.name+'\nTopic: '+t.title+'\nKey points: '+JSON.stringify(t.keys)+'\nNotes:\n"""'+t.notes.slice(0,12000)+'"""');
  (r.cards||[]).filter(c=>c&&c.q&&c.a).forEach(c=>t.cards.push(newCard(String(c.q),String(c.a),String(c.hook||''),String(c.pic||''))));saveSub(s);toast('Cards added');rerender()}catch(err){toast(err.message);b.disabled=false;b.textContent='Make cards with Claude'}break}
 case 'aiseq':{b.disabled=true;b.textContent='Thinking…';try{const r=await askJSON(langLine()+'\nFind 1-3 processes, cycles or timelines in this topic that have a fixed order of 3-8 steps. Each step max 12 words. Return JSON {"sequences":[{"title":"","steps":["in the correct order"]}]}. If there is none, return {"sequences":[]}.\nTopic: '+t.title+'\nNotes:\n"""'+t.notes.slice(0,12000)+'"""');
  const q=(r.sequences||[]).filter(x=>x&&Array.isArray(x.steps)&&x.steps.length>=3);q.forEach(x=>t.seqs.push({title:String(x.title||t.title),steps:x.steps.map(String)}));saveSub(s);toast(q.length?'Sequences added':'No clear sequence found in this topic');rerender()}catch(err){toast(err.message);b.disabled=false;b.textContent='Make with Claude'}break}
 case 'addseq':modal(mHead('New sequence')+'<label for="sqT">Title</label><input id="sqT" maxlength="120" placeholder="e.g. Stages of the water cycle"><label for="sqS">Steps in the right order, one per line (3 to 10)</label><textarea id="sqS"></textarea><div class="row" style="margin-top:14px"><button class="go" data-a="saveseq">Add</button></div>');break;
 case 'saveseq':{const st=$('#sqS').value.split('\n').map(x=>x.trim()).filter(Boolean);if(st.length<3)return toast('Add at least 3 steps');if(st.length>10)return toast('Use at most 10 steps');t.seqs.push({title:$('#sqT').value.trim()||t.title,steps:st});saveSub(s);closeM();rerender();break}
 case 'delseq':{const q0=[...t.seqs];t.seqs.splice(+b.dataset.i,1);saveSub(s);rerender();undo('Sequence deleted',()=>{t.seqs=q0;saveSub(s)});break}
 case 'playtopic':cur.gsub=s.id;cur.gtop=t.id;startGame(b.dataset.m);break;
 case 'upload':modal(uploadForm());break;
 case 'doupload':b.disabled=true;await doUpload(s);b.disabled=false;break;
 case 'rev':cur.rsub=id;startReview(id,false);break;
 case 'pgo':{e.preventDefault();planGo(id);break}
 case 'rsub':cur.rsub=id;rerender();break;
 case 'startrev':startReview(cur.rsub,false);break;
 case 'startall':startReview(cur.rsub,true);break;
 case 'endrev':if(R&&(R.i>0||R.xp)){R.q=[];R.fin=true}else R=null;rerender();break;
 case 'show':R.show=true;rerender();break;
 case 'rate':rate(+b.dataset.r);break;
 case 'cardhelp':{const r=R.q[R.i];b.disabled=true;b.textContent='Thinking…';try{R.de=await askText('Explain this flashcard in '+S.settings.help+' for a 13 year old, in max 80 words, with the key English terms in brackets.\nQuestion: '+r.c.q+'\nAnswer: '+r.c.a);rerender()}catch(err){toast(err.message);b.disabled=false}break}
 case 'play':startGame(b.dataset.m);break;
 case 'quit':if(G&&!G.over&&!(G.qsure&&Date.now()-G.qsure<3000)){G.qsure=Date.now();b.textContent=tr('Sure? Tap again');b.classList.add('danger');setTimeout(()=>{if(G&&b.isConnected){b.textContent=tr('Quit');b.classList.remove('danger')}},3000);break}if(G?.timer)clearInterval(G.timer);G=null;rerender();break;
 case 'ans':answer(+b.dataset.i);break;
 case 'nextq':nextQ();break;
 case 'cut':cutWire(+b.dataset.i);break;
 case 'rans':runAnswer(+b.dataset.i);break;
 case 'sdir':snakeTurn(b.dataset.d);break;
 case 'rmode':S.settings.rmode=b.dataset.v;save('meta');rerender();break;
 case 'rchoice':revChoice(+b.dataset.i);break;
 case 'rcheck':revCheck();break;
 case 'rdunno':revCheck(1);break;
 case 'unlock':U=null;if(route()==='unlock')rerender();else location.hash='unlock';scrollTo(0,0);break;
 case 'uagain':{const used=U?U.used:new Set();U=null;unlStart(used);rerender();scrollTo(0,0);break}
 case 'ustop':U=null;location.hash='today';break;
 case 'uopt':unlAnswer(+b.dataset.i);break;
 case 'ucheck':unlAnswer(null);break;
 case 'unext':unlNext();break;
 case 'ucopy':unlCopy(b);break;
 case 'lstart':lessonStart(id);break;
 case 'lmake':{const[s2,t2]=topicOf(id);if(t2)makeLesson(s2,t2,b);break}
 case 'lnext':lessonNext();break;
 case 'lprev':if(L&&L.i>0){L.i--;rerender();scrollTo(0,0)}break;
 case 'lquit':L=null;rerender();scrollTo(0,0);break;
 case 'ltab':lTab=b.dataset.v;A=null;L=null;SI=null;rerender();break;
 case 'same':A=null;sameStart();break;
 case 'spick':{const r=SI.rounds[SI.i];if(r.done)break;const k=+b.dataset.i;const j=r.picked.indexOf(k);if(j>=0)r.picked.splice(j,1);else if(r.picked.length<2)r.picked.push(k);rerender();break}
 case 'scheck':sameCheck();break;
 case 'snext':SI.i++;if(SI.i>=SI.rounds.length)sameFinish();rerender();scrollTo(0,0);break;
 case 'squit':SI=null;lTab='apply';rerender();scrollTo(0,0);break;
 case 'amix':A=null;applyMixed();break;
 case 'atopic':A=null;{const[s2,t2]=topicOf(id);if(t2)applyStart(applyPool(t2.id).slice(0,5),false)}break;
 case 'amake':{const[s2,t2]=topicOf(id);if(t2)makeTasks(s2,t2,b);break}
 case 'aquit':A=null;lTab='apply';rerender();scrollTo(0,0);break;
 case 'aid':{const it=A.items[A.i];if(it.pick!=null)break;it.pick=+b.dataset.i;const ok=it.idOpts[it.pick]===it.t;const r=b.getBoundingClientRect();ok?good():bad();say(ok?'Correct':'Wrong. Answer: '+it.t.title);rerender();if(ok)burstAt(r,['#57d68d','#ffd23f'],12);focusSel('[data-a=anext2]');break}
 case 'anext2':A.items[A.i].ph='work';rerender();focusSel('#ainp');break;
 case 'ahint':{const it=A.items[A.i];const e=$('#ainp');if(e)it.inp=e.value;if(it.hints<it.k.hints.length)it.hints++;rerender();break}
 case 'acheck':{const it=A.items[A.i];const e=$('#ainp');if(e&&it.k.lv>0&&e.value.trim().length<3){toast('Write your answer first, even a short one.');e.focus();break}it.inp=e?e.value.trim().slice(0,800):'';it.shown=true;if(it.k.lv===0)it.sug=2;rerender();if(ai&&it.inp&&it.k.lv>0)applyFeedback($('[data-a=afb]'));break}
 case 'afb':applyFeedback(b);break;
 case 'arate':applyRate(+b.dataset.r);break;
 case 'lwhy':{const e=$('#lwhy');L.why=e?e.value.trim().slice(0,800):'';if(!L.why)return toast('Write a sentence or two first');const[s2,t2]=topicOf(L.tid);
  if(ai){b.disabled=true;b.textContent='Checking…';try{L.whyFb=await askText(langLine()+'\nA learner explained the big idea of a topic in their own words. In max 60 words, in '+(S.settings.ui==='de'?'German':'English')+', say what is right, what is missing or wrong, and one question that makes them think further.\nTopic: '+t2.title+'\nKey ideas: '+L.ls.steps.map(x=>x.title+': '+x.text).join(' | ').slice(0,3000)+'\nLearner answer: <<'+L.why+'>>')}catch(err){toast(err.message);b.disabled=false;b.textContent='Check my explanation';break}}
  else L.whyFb='Compare with the key ideas: '+L.ls.steps.map(x=>'**'+x.title+'** – '+(x.hook||x.text.split('. ')[0])).join(' · ');
  award(5,'learn');rerender();break}
 case 'lchk':{if(!L||L.ans[L.i]!=null)break;const st=L.ls.steps[L.i];const i=+b.dataset.i;L.ans[L.i]=i;const ok=i===st.check.ans;const r=b.getBoundingClientRect();ok?good():bad();say(ok?'Correct':'Wrong. Answer: '+st.check.opts[st.check.ans]);rerender();if(ok)burstAt(r,['#57d68d','#ffd23f'],12);break}
 case 'lboss':{const[s2,t2]=topicOf(id);if(!t2)break;L=null;cur.gsub=s2.id;cur.gtop=t2.id;if(new Set(refs(s2.id,t2.id).map(z=>z.c.a)).size<4)cur.gtop=t2.parent||'';startGame('boss');break}
 case 'lcards':{const[s2,t2]=topicOf(id);if(!t2)break;L=null;cur.subject=s2.id;cur.topic=t2.id;location.hash='subjects';break}
 case 'ability':ability();break;
 case 'ult':if(G&&G.ult>=4&&G.picked==null){G.ult=0;G.ultOn=true;beep(880,.2,'triangle');rerender()}break;
 case 'perk':stormPerk(b.dataset.v);break;
 case 'mv':{const k=+b.dataset.k,j=k+ +b.dataset.d;if(j<0||j>=G.order.length)return;[G.order[k],G.order[j]]=[G.order[j],G.order[k]];G.lock=null;beep(440,.05);rerender();const q=document.querySelector('[data-a=mv][data-k="'+j+'"][data-d="'+b.dataset.d+'"]:not([disabled])')||document.querySelector('[data-a=mv][data-k="'+j+'"]:not([disabled])');q&&q.focus();say((tr('Moved to position')+' '+(j+1)));break}
 case 'defuse':{const ok=G.order.map((o,k)=>o.i===k);if(ok.every(Boolean)){good();G.over='win';finish();return}
  bad();G.lock=ok;say(ok.filter(Boolean).length+' / '+ok.length);if(G.shield){G.shield=false;toast('Shield blocked it')}else{G.strikes++;if(!S.settings.relax)G.time=Math.max(1,G.time-10)}if(G.strikes>=3){G.over='boom';finish();return}rerender();break}
 case 'mL':case 'mR':{if(G.got.includes(id))break;if(a==='mL')G.selL=id;else G.selR=id;if(G.selL&&G.selR){const br=b.getBoundingClientRect();if(G.selL===G.selR){G.mc=(G.mc||0)+1;good();G.got.push(G.selL);burstAt(br,['#57d68d','#ffd23f'],12);if(G.mc>=2)floatAt(br,'Chain ×'+G.mc,'#ffd23f')}else{G.mc=0;bad();G.pen+=3;floatAt(br,'+3 s','#ff4f3a');arenaFx('shake');const r=G.ps.find(p=>p.c.id===G.selL);if(r)miss(r)}G.selL=G.selR=null;if(G.got.length===G.ps.length){G.sec=Math.round((Date.now()-G.t0)/1000)+G.pen;G.over='win';finish();return}}rerender();break}
 case 'sess':{const p=S.plan.find(p=>p.id===id);if(!p)return;p.done=b.checked;say(p.done?'Done':'Not done');if(p.done&&!p.xp&&p.date<=today()){p.xp=1;award(25,'plan','plan:'+p.id);earn('plan');toast('+25 XP')}save('meta');setTimeout(()=>{rerender();focusSel('[data-a=sess][data-id="'+id+'"]')},150);break}
 case 'day':cur.calDay=b.dataset.d;cur.calMonth=b.dataset.d.slice(0,7);rerender();if(innerWidth<=820){const dp=$('.dayp');if(dp&&dp.getBoundingClientRect().top>innerHeight*.6)dp.scrollIntoView({behavior:calm()?'auto':'smooth',block:'start'})}break;
 case 'mon':{const[y,m]=cur.calMonth.split('-').map(Number);const d=new Date(y,m-1+ +b.dataset.n,1);cur.calMonth=ymd(d).slice(0,7);rerender();break}
 case 'addexam':if(!S.subjects.length)return toast('Add a subject first');modal(examForm((subj(cur.subject)||S.subjects.find(x=>x.topics.length)||S.subjects[0]).id));if(b.dataset.d&&b.dataset.d>=today())setTimeout(()=>{const x=$('#exD');if(x)x.value=b.dataset.d},0);break;
 case 'saveexam':{const sid=$('#exS').value,d=$('#exD').value,tt=$('#exT').value.trim().slice(0,80)||((subj(sid)?.name||'')+' test');if(!isD(d))return toast('Pick a date');if(d<today())return toast('Pick a date from today on');const ex={id:uid(),subject:sid,title:tt,date:d,topics:[...document.querySelectorAll('.exTop:checked')].map(x=>x.value)};S.exams.push(ex);makePlan(ex);save('meta');closeM();cur.calMonth=d.slice(0,7);rerender();if(!ex.topics.length&&subj(sid)?.topics.length)setTimeout(()=>toast('No topics ticked, so the plan covers all main topics'),900);break}
 case 'seadd':if(!S.subjects.length)return toast('Add a subject first');modal(sessForm(null,b.dataset.d||today()));setTimeout(()=>$('#seT')?.focus(),50);break;
 case 'seedit':{e.preventDefault();const p=S.plan.find(x=>x.id===id);if(p)modal(sessForm(p,p.date));break}
 case 'sepre':{const x=$('#seT');if(x){const s2=subj($('#seS').value);x.value=tr(b.dataset.v)+(b.dataset.v==='Learn'?': ':'');x.focus()}break}
 case 'sesave':{const tt=$('#seT').value.trim().replace(/:\s*$/,'').slice(0,300),d=$('#seD').value,tm=$('#seH').value;if(!tt){$('#seT').focus();return toast('Write what you will do')}if(!isD(d))return toast('Pick a date');const p=id&&S.plan.find(x=>x.id===id);
  if(p){p.text=tt;p.subject=$('#seS').value;p.date=d;p.time=/^\d\d:\d\d$/.test(tm)?tm:'';p.own=true;p.late=false}else S.plan.push({id:uid(),exam:'own',subject:$('#seS').value,date:d,text:tt,done:false,xp:false,late:false,own:true,time:/^\d\d:\d\d$/.test(tm)?tm:''});
  save('meta');closeM();cur.calDay=d;cur.calMonth=d.slice(0,7);toast('Session saved');rerender();break}
 case 'sedel':{closeM();const i=S.plan.findIndex(x=>x.id===id);if(i<0)break;const p=S.plan.splice(i,1)[0];save('meta');rerender();undo('Session deleted',()=>{S.plan.splice(i,0,p);save('meta')});break}
 case 'xedit':{const x=S.exams.find(z=>z.id===id);if(x)modal(examEditForm(x));break}
 case 'xesave':{const x=S.exams.find(z=>z.id===id);if(!x)break;const d=$('#xeD').value;if(!isD(d))return toast('Pick a date');x.title=$('#xeT').value.trim().slice(0,80)||x.title;x.date=d;x.topics=[...document.querySelectorAll('.xeTop:checked')].map(z=>z.value);if(d>today())makePlan(x);save('meta');closeM();cur.calDay=d;cur.calMonth=d.slice(0,7);toast('Test saved');rerender();break}
 case 'mkplan':makePlan(S.exams.find(x=>x.id===id));rerender();break;
 case 'delexam':modal(mHead('Delete this test?')+'<p>Its planned sessions are removed too.</p><div class="row" style="margin-top:14px"><button class="go" data-a="delexamok" data-id="'+id+'">Delete</button><button class="ghost" data-a="close">Cancel</button></div>');break;
 case 'delexamok':closeM();S.exams=S.exams.filter(x=>x.id!==id);S.plan=S.plan.filter(p=>p.exam!==id);save('meta');rerender();break;
 case 'op':S.operator=id;save('meta');rerender();break;
 case 'redeem':{const r=S.rewards.find(x=>x.id===id);if(points()<r.cost)return;modal(mHead('Redeem '+esc(rwT(r.title))+'?')+'<p>This spends '+r.cost+' of your '+points()+' XP.</p><div class="row" style="margin-top:14px"><button class="go" data-a="redeemok" data-id="'+r.id+'">Redeem</button><button class="ghost" data-a="close">Cancel</button></div>');break}
 case 'redeemok':{const r=S.rewards.find(x=>x.id===id);closeM();if(!r||points()<r.cost)return;if(!S.settings.pin)return toast('A parent sets a PIN first (Settings tab)');withPin(()=>{if(points()<r.cost)return;S.spent+=r.cost;S.redeemed.push({title:r.title,date:today()});save('meta');toast('Redeemed: '+r.title+'. Show this to your parents!');beep(880,.3,'triangle');rerender()});break}
 case 'delrew':if(!S.settings.pin){toast('A parent sets a PIN first (Settings tab)');cur.ptab='settings';rerender();const pn=$('#pinN');if(pn){pn.scrollIntoView({block:'center'});pn.focus({preventScroll:true})}return}withPin(()=>{S.rewards=S.rewards.filter(x=>x.id!==id);save('meta');closeM();rerender()});break;
 case 'addrew':{const tt=$('#rwT').value.trim().slice(0,80),c=parseInt($('#rwC').value);if(!S.settings.pin){toast('A parent sets a PIN first (Settings tab)');cur.ptab='settings';rerender();const pn=$('#pinN');if(pn){pn.scrollIntoView({block:'center'});pn.focus({preventScroll:true})}return}if(!tt||!(c>=10))return toast('Add a name and at least 10 XP');withPin(()=>{S.rewards.push({id:uid(),title:tt,cost:c});save('meta');closeM();rerender()});break}
 case 'notok':{const f=pinCb;pinCb=null;closeM();if(f)f();break}
 case 'pinok':{const v=$('#pinI').value;if(Date.now()<pinLock){const mn=Math.ceil((pinLock-Date.now())/60000);$('#pinE').textContent=isDE()?'Zu viele Versuche. Warte noch '+mn+' Min.':'Too many tries. Wait '+mn+' min.';return}if(v!==S.settings.pin){pinFails++;try{localStorage.setItem(LS+'-fails',pinFails)}catch(x){}if(pinFails%5===0){pinLock=Date.now()+60000*Math.min(30,pinFails/5);try{localStorage.setItem(LS+'-lock',pinLock)}catch(x){}{const mn=Math.ceil((pinLock-Date.now())/60000);$('#pinE').textContent=isDE()?'Zu viele Versuche. Warte '+mn+' Min.':'Too many tries. Wait '+mn+' min.'}}else $('#pinE').textContent=tr('Wrong PIN');$('#pinI').value='';return}pinFails=0;try{localStorage.removeItem(LS+'-fails')}catch(x){}const f=pinCb;pinCb=null;closeM();f&&f();break}
 case 'setpin':{const v=$('#pinN').value.trim();if(!v&&!S.settings.pin)return toast('Enter 4 digits first');if(v&&!/^\d{4}$/.test(v))return toast('The PIN needs 4 digits');withPin(()=>{S.settings.pin=v;save('meta');closeM();toast(v?'Parent PIN set':'Parent PIN removed');rerender()});break}
 case 'revback':R=null;rerender();break;
 case 'prevst':withPin(()=>{let n;try{n=normalize(JSON.parse(localStorage.getItem(LS+'-prev')))}catch(x){return toast('No previous data found')}const cur0=backupText(),old=S.subjects.map(x=>x.id),own=S.owner,pin=S.settings.pin;S=n;S.owner=own;S.settings.pin=pin;S.gone=[...(S.gone||[]),...old.filter(i=>!subj(i))].filter(i=>!subj(i)).slice(-200);try{localStorage.setItem(LS+'-prev',cur0)}catch(x){}old.forEach(i=>{if(!subj(i))save(i)});S.subjects.forEach(saveSub);save('meta');toast('Previous data is back');rerender()});break;
 case 'goalset':cur.ptab='settings';location.hash='profile';setTimeout(()=>$('#stG')?.focus(),80);break;
 case 'submenu':modal(mHead('Subject options')+'<p class="small mute">Deleting removes all topics, cards and plans of this subject.</p><div class="row" style="margin-top:12px"><button class="go danger" data-a="delsub">Delete subject</button><button class="ghost" data-a="close">Cancel</button></div>');break;
 case 'topmenu':modal(mHead('Topic options')+'<p class="small mute">'+(t?.parent?'Deleting removes this topic with its cards.':'Deleting removes this topic with its cards and subtopics.')+'</p><div class="row" style="margin-top:12px"><button class="go danger" data-a="deltop">Delete topic</button><button class="ghost" data-a="close">Cancel</button></div>');break;
 case 'mtog':cur.showMonth=!cur.showMonth;rerender();break;
 case 'ptab':cur.ptab=b.dataset.v;rerender();break;
 case 'wipe':withPin(()=>modal(mHead('Delete all data?')+'<p>This deletes every subject, card, plan, homework, XP and badge. It cannot be undone.</p><p class="small mute">Tip: copy a backup first.</p><div class="row" style="margin-top:14px"><button class="sm" data-a="backup">Copy backup</button><button class="go danger" data-a="wipego">Delete everything</button><button class="ghost" data-a="close">Cancel</button></div>'));break;
 case 'wipego':{try{localStorage.setItem(LS+'-prev',backupText())}catch(x){}const old=S.subjects.map(x=>x.id),own=S.owner,ui=S.settings.ui,pin=S.settings.pin,gone=S.gone||[];S=blank();S.owner=own;S.settings.ui=ui;S.settings.pin=pin;S.tour=true;S.gone=[...gone,...old].slice(-200);old.forEach(i=>save(i));save('meta');closeM();toast('All data deleted');location.hash='#today';rerender();break}
 case 'backup':try{await navigator.clipboard.writeText(backupText());toast('Backup copied. Paste it somewhere safe.')}catch(err){modal(mHead('Backup')+'<p class="small mute">Copy this text:</p><textarea readonly style="min-height:200px">'+esc(backupText())+'</textarea>')}break;
 case 'import':modal(mHead('Restore from backup')+'<p class="small mute">Paste a backup. It replaces everything in the app.</p><label for="imT">Backup text</label><textarea id="imT"></textarea><div class="row" style="margin-top:14px"><button class="go" data-a="doimport">Replace everything</button><button class="ghost" data-a="close">Cancel</button></div>');break;
 case 'doimport':{let n;try{n=normalize(JSON.parse($('#imT').value))}catch(err){return toast('That does not look like a backup')}withPin(()=>{try{localStorage.setItem(LS+'-prev',backupText())}catch(x){}const old=S.subjects.map(x=>x.id);const own=S.owner,pin=S.settings.pin;S=n;S.owner=own;S.settings.pin=pin;S.gone=[...(S.gone||[]),...old.filter(i=>!subj(i))].filter(i=>!subj(i)).slice(-200);old.forEach(i=>{if(!subj(i))save(i)});S.subjects.forEach(saveSub);save('meta');closeM();toast('Restored');rerender()},(isDE()?'Diese Sicherung enthält '+n.xp+' XP, '+n.subjects.length+(n.subjects.length===1?' Fach und ':' Fächer und ')+n.subjects.reduce((a,x)=>a+x.topics.reduce((b,t)=>b+t.cards.length,0),0)+' Karten. Die jetzigen Daten werden ersetzt.':'This backup has '+n.xp+' XP, '+n.subjects.length+(n.subjects.length===1?' subject and ':' subjects and ')+n.subjects.reduce((a,x)=>a+x.topics.reduce((b,t)=>b+t.cards.length,0),0)+' cards. Current data will be replaced.'));break}
 case 'pomo':pomo.run=!pomo.run;clearInterval(pomo.t);if(pomo.run)pomo.t=setInterval(pomoTick,1000);rerender();break;
 case 'pomoreset':clearInterval(pomo.t);pomo={left:1500,run:false,mode:'Focus',t:null};rerender();break;
 }
});
function examForm(sid){
 const s=subj(sid);
 return mHead('Add test or exam')+'<label for="exS">Subject</label><select id="exS" data-f="exsub">'+S.subjects.map(x=>'<option value="'+x.id+'"'+(x.id===sid?' selected':'')+'>'+esc(x.name)+'</option>').join('')+'</select>'+
 '<label for="exT">Name</label><input id="exT" placeholder="e.g. Term 1 test"><label for="exD">Date</label><input id="exD" type="date" min="'+today()+'">'+
 '<label>Topics in this test</label>'+(s.topics.length?s.topics.map(t=>'<label style="display:flex;gap:8px;align-items:center;color:var(--ink);margin:6px 0;'+(t.parent?'padding-left:24px':'')+'"><input type="checkbox" class="exTop" value="'+t.id+'" style="width:22px;height:22px" checked>'+esc(t.title)+'</label>').join(''):'<p class="small mute">No topics yet. The plan will use general study sessions.</p>')+
 '<div class="row" style="margin-top:14px"><button class="go" data-a="saveexam">Add and make plan</button></div>';
}
document.addEventListener('change',e=>{
 const f=e.target.dataset.f;if(!f)return;const v=e.target.value;
 const s=subj(cur.subject),t=s?.topics.find(x=>x.id===cur.topic);
 if(f==='ttitle'&&t&&v.trim()){t.title=v.trim();saveSub(s);rerender()}
 if(f==='gsub'){cur.gsub=v;cur.gtop='';rerender()}
 if(f==='gtop'){cur.gtop=v}
 if(f==='exsub'){const d=$('#exD').value,n=$('#exT').value;$('#mbox').innerHTML=examForm(v);$('#exD').value=d;$('#exT').value=n}
 if(['name','lang','help'].includes(f)){S.settings[f]=(f==='name'?v.replace(/<[^>]*>/g,'').replace(/[<>]/g,'').trim().slice(0,40):v.trim())||S.settings[f];if(f==='name')e.target.value=S.settings.name;save('meta');hud()}
 if(f==='sound'){S.settings.sound=v==='1';save('meta')}
 if(f==='goal'){S.settings.goal=Number(v)||0;save('meta')}
 if(f==='rmode'&&['mix','choice','type','think'].includes(v)){S.settings.rmode=v;save('meta')}
 if(f==='motion'){S.settings.motion=v==='calm'?'calm':'auto';save('meta');document.body.classList.toggle('calm',S.settings.motion==='calm')}
 if(f==='relax'){S.settings.relax=v==='1';save('meta')}
 if(f==='ui'){S.settings.ui=v;save('meta');setTimeout(()=>location.reload(),900)}
 if(f==='tname'){S.settings.name=v.trim().slice(0,40)||S.settings.name;save('meta')}
});
/* mark key points by selecting text */
const mb=$('#markbtn');
document.addEventListener('selectionchange',()=>{clearTimeout(mb.t);mb.t=setTimeout(()=>{
 const sel=getSelection(),n=$('#notes');
 if(!n||!sel||sel.isCollapsed||!n.contains(sel.anchorNode)){mb.hidden=true;return}
 const txt=sel.toString().trim();if(txt.length<3||txt.length>400){mb.hidden=true;return}
 const r=sel.getRangeAt(0).getBoundingClientRect();mb.hidden=false;
 mb.style.top=Math.max(70,r.top-54)+'px';mb.style.left=Math.min(innerWidth-190,Math.max(8,r.left))+'px';mb.dataset.txt=txt},200)});
mb.addEventListener('mousedown',e=>e.preventDefault());
mb.addEventListener('click',()=>{const s=subj(cur.subject),t=s?.topics.find(x=>x.id===cur.topic);const txt=mb.dataset.txt;if(t&&txt&&!t.keys.includes(txt)){t.keys.push(txt);saveSub(s);toast('Key point marked')}mb.hidden=true;getSelection().removeAllRanges();rerender()});

