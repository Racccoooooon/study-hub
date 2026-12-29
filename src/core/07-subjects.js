/* ---------- Subjects ---------- */
function vSubjects(){
 const s=subj(cur.subject);
 if(s)return vSubject(s);
 return '<div class="sh"><div><h1>Subjects</h1><p class="mute">Each subject holds main topics and subtopics, just like your school files.</p></div><div class="row"><button class="go" data-a="addsub">Add subject</button>'+(S.subjects.some(x=>x.ex||/^(Example|Beispiel) · /.test(x.name))?'':'<button class="ghost" data-a="example">Load an example subject</button>')+''+(S.subjects.length?'':'<button class="ghost" data-a="example">Load example</button>')+'</div></div>'+
 (S.subjects.length?'<div class="grid g3">'+S.subjects.map(s=>{const n=refs(s.id).length,d=due(s.id).length,m=s.topics.filter(t=>!t.parent).length;
  return '<button class="subj" style="--c:'+s.color+'" data-a="opensub" data-id="'+s.id+'"><b>'+esc(s.name)+'</b><span>'+m+' topic'+(m===1?'':'s')+' · '+n+' cards'+(d?' · <em>'+d+' due</em>':'')+'</span></button>'}).join('')+'</div>':'<div class="empty">No subjects yet. Add the subjects from your timetable.</div>');
}
function vSubject(s){
 const t=s.topics.find(t=>t.id===cur.topic);
 const mains=s.topics.filter(t=>!t.parent);
 const tree=mains.map(m=>'<button class="'+(m.id===cur.topic?'on ':'')+(m.done?'done':'')+'" data-a="opentop" data-id="'+m.id+'">'+esc(m.title)+'</button>'+
  s.topics.filter(x=>x.parent===m.id).map(x=>'<button class="sub '+(x.id===cur.topic?'on ':'')+(x.done?'done':'')+'" data-a="opentop" data-id="'+x.id+'">'+esc(x.title)+'</button>').join('')).join('');
 return '<button class="sm ghost" data-a="back">All subjects</button>'+
 '<div class="sh" style="margin-top:12px"><h1 style="color:'+s.color+'">'+esc(s.name)+'</h1><div class="row"><button class="ghost" data-a="upload">Upload material</button><button data-a="addtop">Add main topic</button><button class="'+(due(s.id).length?'y':'ghost')+'" data-a="rev" data-id="'+s.id+'">Review ('+due(s.id).length+')</button><button class="ghost sm" data-a="submenu" aria-label="More options for this subject">⋯</button></div></div>'+
 '<div class="layout"><div class="panel tree"><div class="small mute" style="margin-bottom:6px">'+tr('Topics')+'</div>'+(tree||'<p class="small mute">No topics yet. Upload a file or add a main topic.</p>')+'</div><div>'+(t?vTopic(s,t):'<div class="panel"><h2>Pick a topic</h2><p class="mute">Choose a topic, or upload a school file. Everything in it gets sorted into a main topic and subtopics with key points and flashcards.</p></div>')+'</div></div>';
}
function vTopic(s,t){
 const isMain=!t.parent;
 const notes=cur.edit?'<textarea id="notesEd" style="min-height:260px">'+esc(t.notes)+'</textarea><div class="row" style="margin-top:8px"><button class="go sm" data-a="savenotes">Save notes</button><button class="sm ghost" data-a="editnotes">Cancel</button></div>'
  :'<div class="notes" id="notes">'+(t.notes?marked(t.notes,t.keys):'<span class="mute">No notes yet. Tap Edit to paste or write some.</span>')+'</div>';
 const ex=[['simple','Explain simply'],['picture','What can I picture?'],['example','Real-life example'],['help','Explain in '+S.settings.help]];
 return '<div class="panel"><input class="ttl" value="'+esc(t.title)+'" data-f="ttitle" aria-label="Topic title (tap to rename)" maxlength="120"><div class="row" style="margin-top:10px"><div class="row">'+
 '<button class="sm '+(t.done?'ghost':'')+'" data-a="learned">'+(t.done?'Learned ✓':'Mark as learned +20')+'</button>'+
 (isMain?'<button class="sm" data-a="addsubtop">Add subtopic</button>':'')+'<button class="sm ghost" data-a="topmenu" aria-label="More options for this topic">⋯</button></div></div>'+
 '<div class="row" style="margin-top:6px">'+(t.notes.trim()||t.lesson?'<button class="sm" style="background:var(--sky);color:#06222c" data-a="lstart" data-id="'+t.id+'">Learn it</button>':'')+''+(t.cards.length>=4?'<button class="sm ghost" data-a="playtopic" data-m="boss">Boss Battle this topic</button><button class="sm ghost" data-a="playtopic" data-m="defuse">Defuse</button>':'<span class="small mute">Games start at 4 cards</span>')+'</div></div>'+
 '<section><div class="sh"><h3>Notes</h3><div class="row"><span class="small mute">Select text to mark a key point</span>'+(cur.edit?'':'<button class="sm ghost" data-a="editnotes">Edit</button>')+'</div></div>'+notes+'</section>'+
 '<section><div class="sh"><h3>Key points</h3><button class="sm ghost" data-a="addkey">Add key point</button></div>'+(t.keys.length?t.keys.map((k,i)=>'<div class="key"><span>'+esc(k)+'</span><button class="sm" data-a="key2card" data-i="'+i+'">Make card</button><button class="sm ghost" data-a="delkey" data-i="'+i+'" aria-label="Remove">✕</button></div>').join(''):'<p class="small mute">Nothing marked yet.</p>')+'</section>'+
 '<section'+(ai?'':' hidden')+'><div class="sh"><h3>Understand it</h3></div>'+(ai?'<div class="row">'+ex.map(([k,l])=>'<button class="sm" data-a="explain" data-k="'+k+'">'+l+'</button>').join('')+'</div>':'<p class="small mute">Explanations by Claude are not available in this version. Try a lesson under Learn.</p>')+
 '<div id="exOut"></div>'+t.extra.map((e,i)=>'<div class="extra"><div class="row sp"><span class="lbl">'+esc(e.label)+'</span><button class="sm ghost" data-a="delextra" data-i="'+i+'" aria-label="Remove">✕</button></div><div>'+md(e.text)+'</div></div>').join('')+'</section>'+
 '<section><div class="sh"><h3>Flashcards ('+t.cards.length+')</h3><div class="row">'+(ai?'<button class="sm y" data-a="aicards">Make cards with Claude</button>':'')+'<button class="sm" data-a="addcard">Add card</button></div></div>'+
 (t.cards.map(c=>'<div class="card"><div class="row sp"><span class="q">'+esc(c.q)+'</span><span class="row"><span class="tag">'+(c.box>=4?'mastered':c.box>=1?'learning':'new')+'</span><button class="sm ghost" data-a="editcard" data-id="'+c.id+'">Edit</button><button class="sm ghost" data-a="delcard" data-id="'+c.id+'" aria-label="Delete">✕</button></span></div><div>'+esc(c.a)+'</div>'+(c.hook?'<div style="margin-top:6px"><span class="lbl">Memory bridge</span> '+esc(c.hook)+'</div>':'')+(c.pic?'<div><span class="lbl" style="color:var(--sky)">Picture it</span> '+esc(c.pic)+'</div>':'')+'</div>').join('')||'<p class="small mute">No cards yet.</p>')+'</section>'+
 '<section><div class="sh"><h3>Defuse sequences ('+t.seqs.length+')</h3><div class="row">'+(ai?'<button class="sm y" data-a="aiseq">Make with Claude</button>':'')+'<button class="sm" data-a="addseq">Add sequence</button></div></div><p class="small mute">Steps of a process or events in order. Used in the Defuse game.</p>'+
 t.seqs.map((q,i)=>'<div class="card"><div class="row sp"><b>'+esc(q.title)+'</b><button class="sm ghost" data-a="delseq" data-i="'+i+'" aria-label="Delete">✕</button></div><ol style="margin:6px 0 0;padding-left:20px">'+q.steps.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol></div>').join('')+'</section>';
}
function marked(n,keys){const ks=keys.filter(k=>k.length>2);if(!ks.length)return esc(n).replace(/\n/g,'<br>');const re=new RegExp('('+ks.map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','g');return n.split(re).map((x,i)=>i%2?'<mark>'+esc(x)+'</mark>':esc(x)).join('').replace(/\n/g,'<br>')}
const newTopic=(title,parent=null)=>({id:uid(),title,parent,notes:'',keys:[],extra:[],cards:[],seqs:[],done:false});
const newCard=(q,a,hook='',pic='')=>({id:uid(),q,a,hook,pic,box:0,due:today()});

