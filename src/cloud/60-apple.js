/* ---------- cloud: Apple-Oberfläche ---------- */
// Eigene Schicht über der importierten App: Leisten, Verlauf (Zurück-Wischen), Blätter, Listen, Einstellungen.
const svg=(p,c='')=>'<svg viewBox="0 0 24 24" aria-hidden="true"'+(c?' class="'+c+'"':'')+'>'+p+'</svg>';
const IC={
 today:'<path d="M12 2.8 2.8 10.4a1 1 0 0 0-.3.8V19.500A1.500 1.500 0 0 0 4 21h5.200v-6.200h5.600V21H20a1.500 1.500 0 0 0 1.500-1.500v-8.300a1 1 0 0 0-.3-.8z"/>',
 study:'<path d="M12 3.800 1.400 8.900 12 14l8.200-3.900v5.700h1.700V8.900z"/><path d="M5.200 12.700v3.500c0 1.700 3 3.100 6.800 3.100s6.800-1.400 6.800-3.100v-3.500L12 15.900z"/>',
 review:'<rect x="3.500" y="9.500" width="17" height="11.500" rx="2.800"/><rect x="5.500" y="6" width="13" height="1.900" rx=".95"/><rect x="7.500" y="2.700" width="9" height="1.900" rx=".95"/>',
 plan:'<path d="M7 2.300a1 1 0 0 0-1 1v1.200H5a2.500 2.500 0 0 0-2.500 2.500v1.800h19V7A2.500 2.500 0 0 0 19 4.500h-1V3.300a1 1 0 0 0-2 0v1.200H8V3.300a1 1 0 0 0-1-1zM2.500 10.500v8A2.500 2.500 0 0 0 5 21h14a2.500 2.500 0 0 0 2.500-2.500v-8z"/>',
 games:'<path fill-rule="evenodd" d="M7.300 6h9.400a5.300 5.300 0 0 1 5.200 6.400l-.8 4a2.700 2.700 0 0 1-4.800 1.100L14.500 15h-5l-1.800 2.500a2.700 2.700 0 0 1-4.800-1.100l-.8-4A5.300 5.300 0 0 1 7.300 6zm-.4 2.700v1.500H5.400v1.700h1.500v1.500h1.700v-1.500h1.500v-1.700H8.600V8.700zM15.200 10.300a1.100 1.100 0 1 0 0 2.200 1.100 1.100 0 0 0 0-2.200zm2.700-1.700a1.100 1.100 0 1 0 0 2.200 1.100 1.100 0 0 0 0-2.200z"/>',
 subjects:'<rect x="3" y="4" width="4.600" height="16.500" rx="1.300"/><rect x="8.800" y="4" width="4.600" height="16.500" rx="1.300"/><rect x="15.200" y="4.300" width="4.600" height="16.500" rx="1.300" transform="rotate(-12 17.500 12.500)"/>',
 family:'<circle cx="8.300" cy="7.800" r="3.800"/><path d="M1 19.200c0-3.900 3.200-6.200 7.300-6.200s7.300 2.300 7.300 6.200c0 .7-.5 1.100-1.200 1.100H2.200c-.7 0-1.200-.4-1.200-1.100z"/><circle cx="17" cy="9" r="3"/><path d="M17.200 20.300h4.700c.6 0 1.100-.4 1.100-1 0-3.300-2.500-5.300-6-5.300-.6 0-1.100.1-1.600.2 1.400 1.300 2.100 3 2.100 5.100z"/>',
 learn:'<path d="M12 2a7 7 0 0 0-4.200 12.600c.7.600 1.200 1.300 1.200 2.200v.2h6v-.2c0-.9.5-1.600 1.200-2.200A7 7 0 0 0 12 2zM9.200 18.500h5.600V20a2 2 0 0 1-2 2h-1.600a2 2 0 0 1-2-2z"/>',
 profile:'<circle cx="12" cy="7.700" r="4.500"/><path d="M3.500 20c0-4 3.800-6.300 8.500-6.300s8.500 2.300 8.500 6.300c0 .6-.5 1-1.100 1H4.600c-.6 0-1.100-.4-1.100-1z"/>',
 unlock:'<path d="M12 2a5 5 0 0 0-5 5v2.500h-.5A2.500 2.500 0 0 0 4 12v7.500A2.500 2.500 0 0 0 6.500 22h11a2.500 2.500 0 0 0 2.500-2.500V12a2.500 2.500 0 0 0-2.500-2.500H9.100V7a2.900 2.900 0 0 1 5.700-.8l2-.6A5 5 0 0 0 12 2z"/>',
 apply:'<path d="M13.500 2 4.500 13.500H11L9.500 22l9.500-12h-6.700z"/>',
 drop:'<path d="M4 9.500h7V7.800a3.500 3.500 0 1 1 1-2 3.500 3.500 0 1 1 1 2v1.700h7v3h-7V9.500h-2v3H4zM5 14h6v7.500H7A2 2 0 0 1 5 19.500zm8 0h6v5.500a2 2 0 0 1-2 2h-4z"/>',
 flame:'<path d="M12.700 1.800c.5 3.700-1.300 5.300-3 7.200-.4-.9-.6-1.700-.6-2.600C6.300 8.700 4.500 11.500 4.500 14.700A7.400 7.400 0 0 0 12 22a7.400 7.400 0 0 0 7.500-7.300c0-5-3.800-8.200-6.800-12.900zM12 19.700a3 3 0 0 1-3-3c0-2 1.600-3 2.800-4.900 1.600 1.500 3.200 3 3.200 4.900a3 3 0 0 1-3 3z"/>'};
const CHEV=svg('<path d="m9 5.500 6.500 6.500L9 18.500"/>','chev'),BACK=svg('<path d="M15 4.500 7.500 12l7.500 7.500"/>','ln'),XI=svg('<path d="M6 6l12 12M18 6 6 18"/>','ln'),PLUS=svg('<path d="M12 5v14M5 12h14"/>','ln');
Object.assign(DE,{'Auto':'Auto','Save backup':'Sicherung speichern','Backup saved':'Sicherung gespeichert','Backup file':'Sicherungsdatei','Or paste the text':'Oder den Text einfügen','Your login':'Dein Zugang','How much do you want to do each day?':'Wie viel möchtest du jeden Tag schaffen?','today':'heute','Notes saved':'Notizen gespeichert','Quit game?':'Spiel beenden?','Stop this round?':'Runde beenden?','Your progress in this round is lost. Cards you already answered still count.':'Der Stand dieser Runde geht verloren. Beantwortete Karten zählen weiter.','Keep playing':'Weiterspielen','Sign out?':'Abmelden?','Your progress is saved in your account.':'Dein Fortschritt ist in deinem Konto gespeichert.','Remove this reward?':'Belohnung entfernen?','Requested':'Angefragt','Please fill this in.':'Bitte ausfüllen.','Please use at least 8 characters.':'Bitte mindestens 8 Zeichen.','Please use at least 3 characters.':'Bitte mindestens 3 Zeichen.','The smallest value is 10.':'Der kleinste Wert ist 10.','Please check this field.':'Bitte prüf dieses Feld.','Upload a school file or paste your notes.':'Lade eine Schuldatei hoch oder füg deine Notizen ein.','No topics yet. Upload a file or add a main topic.':'Noch keine Themen. Lade eine Datei hoch oder leg ein Hauptthema an.','No notes yet. Tap Edit to paste or write some.':'Noch keine Notizen. Tippe auf „Bearbeiten“, um welche zu schreiben oder einzufügen.','Saved':'Gespeichert','Key point':'Kernpunkt','Key point marked':'Kernpunkt markiert','Key point removed':'Kernpunkt entfernt','Mark as key point':'Als Kernpunkt markieren','Select text to mark a key point':'Text auswählen, um einen Kernpunkt zu markieren','Game Zone':'Spiele','Study plan':'Plan'});
DEP.unshift([/^(\d+) topics? · (\d+) cards?$/,(m,a,b)=>a+(a==='1'?' Thema':' Themen')+' · '+b+(b==='1'?' Karte':' Karten')],[/^(\d+) sessions? · (\d+) homework · (\d+) tests?$/,(m,a,b,c)=>a+(a==='1'?' Einheit':' Einheiten')+' · '+b+(b==='1'?' Hausaufgabe':' Hausaufgaben')+' · '+c+(c==='1'?' Test':' Tests')]);
Object.assign(DE,{'Next up':'Als Nächstes','All done for today':'Für heute alles geschafft','Nothing left on your list. Play a round or take a break.':'Deine Liste ist leer. Spiel eine Runde oder mach Pause.','Show all':'Alle anzeigen','Show less':'Weniger anzeigen','Missions':'Missionen','Games':'Spiele','Appearance':'Darstellung','General':'Allgemein','Redeemed:':'Eingelöst:','Automatic':'Automatisch','Light':'Hell','Dark':'Dunkel','Sidebar':'Seitenleiste','Skip to content':'Zum Inhalt springen','Discard changes?':'Änderungen verwerfen?','Your changes are not saved yet.':'Deine Änderungen sind noch nicht gespeichert.','Discard':'Verwerfen','Keep editing':'Weiter bearbeiten','Relaxed games':'Entspannte Spiele','Games run without timers.':'Spiele laufen ohne Zeitdruck.','Calm animations':'Ruhige Animationen','Less movement, no flashing effects.':'Weniger Bewegung, keine blinkenden Effekte.','Language for new cards':'Sprache für neue Karten','Privacy':'Datenschutz','Copy backup':'Sicherung kopieren','day streak':'Tage in Folge','Main':'Hauptnavigation','Add homework':'Hausaufgabe eintragen','Rename':'Umbenennen','Topic name':'Name des Themas','Subject name':'Name des Fachs','More':'Mehr','Mission':'Mission','Actions':'Aktionen','Sound effects':'Töne','Study tips':'Lerntipps','Family':'Familie','Apply challenge':'Anwenden-Challenge','Name':'Name','Edit homework':'Hausaufgabe bearbeiten','Finish any game':'Beende irgendein Spiel','Start':'Start','Daily goal':'Tagesziel','Intro':'Einführung','Results':'Ergebnis'});
DEP.unshift([/^Redeemed: (.+)$/,'Eingelöst: $1'],[/^(\d+) tasks?: use what you know$/,'$1 Aufgaben: Wissen anwenden'],[/^(\d+) cards? to review$/,(m,n)=>n+(n==='1'?' Karte':' Karten')+' zu wiederholen'],[/^Back to (.+)$/,(m,a)=>'Zurück zu '+tr(a)],[/^Profile of (.+)$/,'Profil von $1'],[/^(\d+) days? in a row$/,(m,n)=>n+(n==='1'?' Tag':' Tage')+' in Folge'],[/^in (\d+) days?$/,(m,n)=>'in '+n+(n==='1'?' Tag':' Tagen')]);
const NAMES={today:'Today',study:'Learn',subjects:'Subjects',review:'Review',games:'Games',plan:'Plan',profile:'Profile',learn:'Study tips',unlock:'Unlock round',family:'Family'};
const grown=()=>!!C.role&&!isStudent();
const TABS=()=>grown()?['family','today','subjects','plan']:['today','study','review','plan','games'];
const UP=()=>grown()?{profile:'family',learn:'profile',study:'subjects',review:'subjects',games:'subjects',unlock:'today'}:{subjects:'study',learn:'profile',family:'profile',profile:'today',unlock:'today'};
const tabOf=r=>{const t=TABS(),u=UP();for(let i=0;i<4&&!t.includes(r);i++)r=u[r]||t[0];return r};
const phone=()=>matchMedia('(max-width:820px)').matches;

/* Leisten */
let barSig='';
function hud(){
 const r=route(),act=tabOf(r),st=streakNow(),sub=r==='subjects'?cur.subject:null;
 const sig=JSON.stringify([C.role,S.settings.ui,S.settings.name,C.myName,S.subjects.map(s=>[s.id,s.name,s.color])]);
 if(sig!==barSig){barSig=sig;
  $('#tabs').innerHTML=TABS().map(k=>'<a href="#'+k+'">'+svg(IC[k])+'<span>'+T(NAMES[k])+'</span></a>').join('');
  $('#nav').innerHTML='<div class="logo"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 2 29 9v14L16 30 3 23V9z" fill="#ffd23f"/><path d="M16 9l6 3.500v7L16 23l-6-3.500v-7z" fill="#0f1a22"/></svg>Study Hub</div>'+
   TABS().filter(k=>k!=='subjects').map(sideA).join('')+'<div class="sgrp">'+sideA('subjects')+S.subjects.map(s=>'<button type="button" class="ssub uc" data-c="sidesub" data-id="'+s.id+'"><span class="dot" style="background:'+s.color+'"></span><span>'+esc(s.name)+'</span></button>').join('')+'</div>'+
   ['learn','family','profile'].filter(k=>!TABS().includes(k)).map(sideA).join('');
  const n=((grown()?C.myName||C.snap?.members?.find(m=>m.user_id===C.user?.id)?.name:S.settings.name)||'').trim();$('#avatar').href=grown()?'#family':'#profile';$('#avatar').innerHTML=n?'<span aria-hidden="true">'+esc([...n][0].toUpperCase())+'</span>':svg(IC.profile);$('#avatar').setAttribute('aria-label',grown()?tr('Your login'):tr('Profile of '+(n||'?')))}
 $('#hud').innerHTML='<span class="stk" role="img" aria-label="'+T(st+' day'+(st===1?'':'s')+' in a row')+'">'+svg(IC.flame)+st+'</span><span class="xp">'+points()+' XP</span>';
 const mk=(a,on)=>{a.classList.toggle('on',on);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')};
 document.querySelectorAll('#tabs a').forEach(a=>mk(a,a.getAttribute('href')==='#'+act));
 document.querySelectorAll('#nav a').forEach(a=>mk(a,a.getAttribute('href')==='#'+r&&!sub));
 document.querySelectorAll('#nav .ssub').forEach(b=>mk(b,b.dataset.id===sub));
 mk($('#avatar'),r==='profile'&&!grown());
 const b=backTo(),nb=$('#navback');nb.hidden=!b;if(b){nb.innerHTML=BACK+'<span class="uc">'+esc(b.label)+'</span>';nb.setAttribute('aria-label',(isDE()?'Zurück zu ':'Back to ')+b.label)}
 const h1=bigTitle();$('#ntitle').textContent=h1?h1.textContent:'';
 const gr=$('#view .goalr');if(gr&&r==='today'){gr.outerHTML=goalRing();trNode($('#view .goalr'))}
}
const sideA=k=>'<a href="#'+k+'">'+svg(IC[k])+'<span>'+T(NAMES[k])+'</span></a>';
function backTo(){
 const r=route();
 if(lastK.startsWith('study|'))return {label:tr('Learn'),k:'study',go(){L=A=SI=null;render()}};
 if(lastK==='review|r')return {label:tr('Review'),k:'review',go(){R=null;render()}};
 if(r==='subjects'&&cur.subject&&subj(cur.subject)){const s=subj(cur.subject);if(cur.topic&&phone()&&s.topics.some(t=>t.id===cur.topic))return {label:s.name,k:'subjects|'+s.id+'|',go(){cur.topic=null;cur.edit=false;render()}};
  return {label:tr('Subjects'),k:'subjects||',go(){cur.subject=cur.topic=null;cur.edit=false;render()}}}
 if(TABS().includes(r))return null;const u=UP()[r]||TABS()[0];return {label:tr(NAMES[u]),k:u,go(){location.hash=u}}}

/* Verlauf: Fach und Thema sind eigene Schritte, damit Zurück-Wischen genau eine Ebene zurückgeht */
let lastK='';const scr={};
history.scrollRestoration='manual';
const inLesson=()=>L||A||SI;
const navKey=()=>{const r=route();
 if(r==='subjects')return 'subjects|'+(cur.subject||'')+'|'+(cur.topic||'');
 if(r==='study'&&inLesson())return 'study|'+(L?'l':A?'a':'s');
 if(r==='review'&&R&&R.q.length)return 'review|r';
 if(r==='games'&&G)return 'games|g';
 return r};
let hn=0; // laufende Nummer im Verlauf: zeigt, ob es zurück oder vor geht
const mark=(k,o={})=>({k,s:cur.subject,t:cur.topic,n:hn,...o});
function render(){
 const k0=lastK;
 if(cur.subject&&!subj(cur.subject))cur.subject=cur.topic=null;
 const k=navKey(),st=history.state,moved=k!==k0;
 if(k0&&moved){scr[k0]=scrollY;keepNotes(k0)}
 if(!st||st.k===undefined){hn++;history.replaceState(mark(k,{from:k0}),'')}
 else if(st.k!==k){if(render.pop||st.from===k)history.replaceState(mark(k),'');else{hn++;st.m?history.replaceState(mark(k,{from:k0}),'',location.href):history.pushState(mark(k,{from:k0}),'',location.href)}}
 lastK=k;
 document.body.classList.toggle('has-topic',route()==='subjects'&&!!cur.topic);document.body.classList.toggle('has-sub',route()==='subjects'&&!!cur.subject);document.body.classList.toggle('has-lesson',k.startsWith('study|'));
 render0();document.documentElement.classList.toggle('dark-game',document.body.classList.contains('ingame'));
 for(const g of document.querySelectorAll('#view [role=tablist]')){g.setAttribute('role','group');for(const b of g.querySelectorAll('[role=tab]')){b.removeAttribute('role');b.setAttribute('aria-pressed',b.getAttribute('aria-selected'));b.removeAttribute('aria-selected')}}
 const tt=$('#view .ttl');if(tt&&phone()){tt.setAttribute('role','heading');tt.setAttribute('aria-level','1')}
 if(!$('#view h1')&&!$('#view [aria-level="1"]'))$('#view').insertAdjacentHTML('afterbegin','<h1 class="sr">'+esc(document.title.split(' · ')[0])+'</h1>');
 if(document.body.classList.contains('has-topic'))for(const h of document.querySelectorAll('#view .sh>h3'))h.setAttribute('aria-level','2');
 if(moved&&k0&&$('#modal').hidden){scrollTo(0,render.pop||st?.from===k?scr[k]||0:0);focusTitle()}
 render.pop=false;stuck()}
const focusTitle=()=>{const h=bigTitle();if(h){h.tabIndex=-1;h.focus({preventScroll:true})}};
// Angefangene Notizen gehen beim Weggehen nicht verloren
function keepNotes(k0){const ed=$('#notesEd');if(!ed||!k0.startsWith('subjects|'))return;const [,a,b]=k0.split('|'),s=subj(a),t=s?.topics.find(x=>x.id===b);cur.edit=false;if(t&&ed.value.slice(0,20000)!==t.notes){t.notes=ed.value.slice(0,20000);saveSub(s);setTimeout(()=>toast('Notes saved'),50)}}
addEventListener('pagehide',()=>{if(C.ready&&lastK){const e=cur.edit;keepNotes(lastK);cur.edit=e}});
function onHash(){$('#toast').querySelectorAll('div:not(.u)').forEach(x=>x.remove());if(C.ready&&!document.body.classList.contains('gated')&&navKey()!==lastK)render();else if(!history.state&&lastK){hn++;history.replaceState(mark(lastK),'')}}
const running=()=>G&&!G.over&&lastK==='games|g'||U&&!U.fin&&lastK==='unlock'&&U.i>0;
let skipPop=false;try{cur.ptab=sessionStorage.getItem('sh-ptab')||undefined;sessionStorage.removeItem('sh-ptab')}catch(e){}
addEventListener('popstate',e=>{let s=e.state;if(!s){if($('#modal').hidden||'#'+lastK.split('|')[0]!==location.hash)return;s=mark(lastK,{n:hn-1});history.replaceState(s,'')}
 if(skipPop){skipPop=false;hn=s.n||0;return}
 const gated=document.body.classList.contains('gated');
 if(gated)return gatePop(s);
 if(s.k===undefined){if(s.g)history.back();return}
 const back=(s.n||0)<=hn,open=!$('#modal').hidden;
 // Offenes Blatt: Zurück schließt nur das Blatt. Laufendes Spiel: erst fragen.
 if(open&&!s.m||back&&running()){
  const here=location.hash;if(!open||changed()||$('#discard')){history.pushState(mark(lastK,{m:open?1:0}),'','#'+lastK.split('|')[0]);if($('#discard'))keep();else if(open)askDiscard();else askQuit()}
  else{hn=s.n||0;closeM.pop=true;closeM()}
  return}
 hn=s.n||0;
 const gone=s.k==='games|g'&&!G||s.k==='review|r'&&!R?.q.length||s.k.startsWith('study|')&&!inLesson();
 if(s.k===lastK||gone&&back){if(back)history.back();return}
 if(s.k.startsWith('subjects')){cur.subject=s.s;cur.topic=s.t;cur.edit=false}
 if(s.k==='study')L=A=SI=null;if(s.k==='review'&&R)R=null;if(s.k==='games'&&G){clearInterval(G.timer);G=null}
 if(C.ready&&s.k.split('|')[0]===route()){render.pop=true;render()}});
const bigTitle=()=>$(document.body.classList.contains('has-topic')&&phone()?'#view .ttl':'#view h1');
function stuck(){const h=bigTitle(),b=$('header');if(b)b.classList.toggle('stuck',scrollY>4),b.classList.toggle('titled',!!h&&!h.classList.contains('sr')&&h.getBoundingClientRect().bottom<b.offsetHeight+4)}
addEventListener('scroll',stuck,{passive:true});addEventListener('resize',()=>{if(C.ready)hud()});

const GOALS=[[0,'Off'],[50,'50 XP · easy'],[100,'100 XP · normal'],[150,'150 XP · strong'],[200,'200 XP · beast']],TICK=svg('<path d="M5 12.500l4.500 4.500L19 7.500"/>','ln tick');

/* Wohin der Fokus nach dem Neuzeichnen gehört */
let lastHit=null,hitAt=0,lastSel=null;
const keyOf=e=>{if(!e||!e.matches||e===document.body||$('#modal').contains(e))return null;const f=e.closest('form[data-f]');if(e.id)return '#'+CSS.escape(e.id);const d=[...e.attributes].filter(a=>/^data-(a|c|id|i|k|v|d|n|r|m|role|p)$/.test(a.name));if(!d.length)return f?'form[data-f="'+f.dataset.f+'"] .go':null;
 const one=n=>'['+n.name+'="'+CSS.escape(n.value)+'"]',h=d.filter(n=>/^data-(a|c)$/.test(n.name)).map(one).join(''),l=e.getAttribute('aria-label');return [d.map(one).join(''),l&&h?h+'[aria-label="'+CSS.escape(l)+'"]':'',h].filter(Boolean)};
const refocus=k=>{for(const s of [k].flat())if(s){const e=[...document.querySelectorAll('main '+s+',header '+s)].find(x=>!x.disabled&&x.checkVisibility());if(e){e.focus({preventScroll:true});return true}}return false};
document.addEventListener('click',e=>{const b=e.target.closest?.('button,a,summary');if(b&&!$('#modal').contains(b)){lastHit=b;hitAt=Date.now()}},true);
function rerender(){const y=scrollY,ae=document.activeElement,k0=lastK,on=ae&&ae!==document.body?ae:Date.now()-hitAt<4000?lastHit:null,k=keyOf(on);
 render();if(lastK===k0||k0==='')scrollTo(0,y);if(!$('#modal').hidden||lastK!==k0||document.activeElement!==document.body)return;if(!k)return;
 if(!refocus(k)){const z=$('#view [data-a=nextq],#view [data-a=show],#view [data-a=rate]');z?z.focus({preventScroll:true}):focusTitle()}}
// Nächster Schritt in Lektion und Übung: zur neuen Überschrift
document.addEventListener('click',e=>{if(e.target.closest?.('[data-a=lnext],[data-a=lprev],[data-a=snext]')){const n=L?.i,f=L?.fin;setTimeout(()=>{if(L?.i!==n||L?.fin!==f||SI)focusTitle()},0)}},true);
function lessonHint(){if($('#lhint'))return;const b=$('#view [data-a=lnext]');b?.closest('.row').insertAdjacentHTML('beforebegin','<p id="lhint" class="lhint" role="status">'+T('Try the quick check first, or tap again to skip')+'</p>')}

/* Spiel anhalten und beenden */
function gameTick(f,ms){return ()=>{if(!$('#modal').hidden){if(G?.t0)G.t0+=ms;return}f()}}
function askQuit(){modal(mHead(U&&route()==='unlock'?'Stop this round?':'Quit game?')+'<p>'+T('Your progress in this round is lost. Cards you already answered still count.')+'</p><div class="row"><button type="button" class="danger" data-c="quitok">'+T('Quit')+'</button><button type="button" class="ghost" data-a="close">'+T('Keep playing')+'</button></div>')}

/* Sicherung: Teilen-Menü auf iPhone und iPad, sonst Datei */
async function shareBackup(){const t=backupText(),n='study-hub-'+today()+'.json',f=new File([t],n,{type:'application/json'});
 try{if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]})){await navigator.share({files:[f]});return}}catch(e){if(e.name==='AbortError')return}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);toast('Backup saved')}
document.addEventListener('change',async e=>{if(e.target.id==='iF'&&e.target.files[0]){$('#iT').value=await e.target.files[0].text()}});

/* Fehler im Formular stehen am Feld, nicht in einer Sprechblase des Browsers */
document.addEventListener('invalid',e=>{const i=e.target,f=i.form;if(!f?.dataset.f)return;e.preventDefault();if(f.querySelector('.ferr'))return;const v=i.validity,m=v.valueMissing?'Please fill this in.':v.tooShort?(i.minLength===8?'Please use at least 8 characters.':'Please use at least 3 characters.'):v.rangeUnderflow?'The smallest value is 10.':v.typeMismatch?'Please check the email address.':v.patternMismatch?'Use 3 to 30 letters or numbers without spaces.':'Please check this field.';
 i.insertAdjacentHTML('afterend','<p class="ferr" id="'+i.id+'E" role="alert">'+T(m)+'</p>');i.setAttribute('aria-invalid','true');i.setAttribute('aria-describedby',i.id+'E');i.focus();
 i.addEventListener('input',()=>{$('#'+i.id+'E')?.remove();i.removeAttribute('aria-invalid');i.removeAttribute('aria-describedby')},{once:true})},true);

/* Zeilen */
const tile=(i,c)=>'<span class="tile" style="--tc:'+c+'">'+svg(IC[i])+'</span>';
const li=(lead,title,sub,attr,cls='')=>'<div class="mission '+cls+'">'+lead+'<button type="button" class="t" '+attr+'><span class="tt">'+title+'</span><span class="ts">'+sub+'</span></button>'+CHEV+'</div>';
const ck=(a,id,on,l)=>'<label class="ckl"><input type="checkbox" class="chk" data-a="'+a+'" data-id="'+id+'"'+(on?' checked':'')+' aria-label="'+(isDE()?'Erledigt: ':'Done: ')+esc(l)+'"></label>';
const shortP=p=>p.own?p.text:tr(p.text).replace(/\s*\([^()]*\)\s*$/,'');
const sdot=s=>'<span class="dot" style="background:'+(s?.color||'#888')+'"></span>';
function goalRing(){const g=S.settings.goal,x=S.days[today()]||0,p=g?Math.min(1,x/g):0,c=2*Math.PI*42,st=streakNow();
 return '<button type="button" class="goalr'+(p>=1?' full':'')+'" data-c="goal" aria-label="'+x+(g?' / '+g:'')+' XP, '+tr(g?'Daily goal':'today')+'"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42" fill="none" stroke="var(--panel2)" stroke-width="11"/><circle cx="50" cy="50" r="42" fill="none" stroke="'+(p>=1?'var(--ok)':'var(--sun)')+'" stroke-width="11" stroke-linecap="'+(x?'round':'butt')+'" stroke-dasharray="'+(c*p).toFixed(1)+' '+c.toFixed(1)+'" transform="rotate(-90 50 50)"/></svg><span class="gv"><b>'+x+'</b><span>'+(g?'/ '+g+' XP':'XP')+'</span></span></button>'}
function hwRow(h){const s=subj(h.subject),[cl,lb]=hwWhen(h.due);return '<div class="mission hw'+(h.done?' done':'')+'">'+ck('hwdone',h.id,h.done,h.title)+'<button type="button" class="t" data-a="hwedit" data-id="'+h.id+'"><span class="tt uc">'+esc(h.title)+'</span><span class="ts">'+sdot(s)+'<span class="uc">'+esc(s?.name||'')+'</span>'+(h.done?'':'<span class="hwd '+cl+'">'+T(lb)+'</span>')+'</span></button>'+CHEV+'</div>'}
function hwPanel(){const t=today(),open=S.hw.filter(h=>!h.done).sort((a,b)=>a.due<b.due?-1:1),dn=S.hw.filter(h=>h.done&&h.dd===t);
 return '<section><div class="sh"><h2>Homework</h2><button type="button" class="rnd" data-a="hwadd" aria-label="Add homework">'+PLUS+'</button></div><div class="panel list">'+(open.concat(dn).map(hwRow).join('')||'<p class="mute none">Nothing written down. When a teacher gives homework or a project, add it here with the due date, so nothing gets forgotten.</p>')+'</div></section>'}
function vToday(){
 const t=today();
 const date='<p class="mute date">'+esc(pd(t).toLocaleDateString(LOC(),{weekday:'long',day:'numeric',month:'long'}))+'</p><p class="sr syncmsg">'+esc(tr(syncMsg))+'</p>';
 if(!S.subjects.length)return '<h1>'+(S.settings.name&&isStudent()?T('Welcome')+', <span class="uc">'+esc(S.settings.name)+'</span>':'Welcome')+'</h1><p class="mute">Your study base. Plan, understand, remember, and level up while you do it.</p><div class="hero"><div class="panel"><h2>Start in three steps</h2><ol class="steps"><li>Add your subjects</li><li>Upload a school file or paste your notes.</li><li>Add your next test date and get a day-by-day plan.</li></ol><button class="go wide" data-a="nav" data-v="subjects">Add subjects</button><button class="wide" data-a="example">Load an example subject</button></div>'+rankPanel()+'</div>';
 const todays=S.plan.filter(p=>p.date===t).sort((a,b)=>(a.done-b.done)||((a.time||'99')<(b.time||'99')?-1:1)),open=todays.filter(p=>!p.done);
 const dueBy=S.subjects.map(s=>[s,due(s.id).length]).filter(x=>x[1]),exams=S.exams.filter(e=>e.date>=t).sort((a,b)=>a.date<b.date?-1:1),dd=S.drop===t;
 const lt=lessonTopics().filter(([,x])=>!x.ld).sort((p,q)=>((q[1].lesson?.steps?.length||1)>1)-((p[1].lesson?.steps?.length||1)>1))[0];
 const nx=open[0]?[shortP(open[0]),subj(open[0].subject)?.name||'','data-a="pgo" data-id="'+open[0].id+'"']:dueBy[0]?[tr(dueBy[0][1]+' cards to review'),dueBy[0][0].name,'data-a="rev" data-id="'+dueBy[0][0].id+'"']:lt?[lt[1].title,lt[0].name,'data-a="lstart" data-id="'+lt[1].id+'"']:null;
 const pr=p=>{const s=subj(p.subject);return '<div class="mission'+(p.done?' done':'')+'">'+ck('sess',p.id,p.done,(s?.name||'')+' – '+shortP(p))+'<button type="button" class="t" data-a="'+(p.done?'seedit':'pgo')+'" data-id="'+p.id+'"><span class="tt uc">'+esc(shortP(p))+'</span><span class="ts">'+sdot(s)+'<span class="uc">'+(p.time?p.time+' · ':'')+esc(s?.name||'')+'</span>'+(p.done?'':'<span>+25 XP</span>')+(p.late?'<span class="hwd now">'+T('catch-up')+'</span>':'')+'</span></button>'+CHEV+'</div>'};
 const max=4,all=cur.allM||todays.length<=max+1,n=unlToday();
 const extra=[
  ...dueBy.map(([s,k])=>li(tile('review',s.color),'<span class="uc">'+esc(s.name)+'</span>',T(k+' card'+(k===1?'':'s')+' to review'),'data-a="rev" data-id="'+s.id+'"')),
  tasksDue()?li(tile('apply','#57d68d'),T('Apply challenge'),T(tasksDue()+' tasks: use what you know')+' <span>+10 XP</span>','data-a="amix"'):'',
  lt?li(tile('study','#4cc9f0'),T('Lesson of the day'),'<span class="uc">'+esc(lt[1].title)+'</span> <span>+15 XP</span>','data-a="lstart" data-id="'+lt[1].id+'"'):'',
  refs().length>=5?li(tile('unlock','#ffd23f'),T('Unlock round'),T(n?'Passed '+n+'× today. Need more screen time? Do another.':'Up to 8 questions, about 5 minutes. Pass with 3 in 4 right, then show the result to a parent.'),'data-a="unlock"','unlm'):'',
  li(tile('drop','#ff7a66'),T('Daily Drop'),dd?T('Done'):T('Finish any game')+' <span>+30 XP</span>','data-a="nav" data-v="games"',dd?'done':'')].join('');
 return '<h1>Today</h1>'+date+'<div class="hero tdy"><div class="colm"><div class="panel focus">'+goalRing()+'<div class="fx"><p class="small mute">'+T(nx?'Next up':'Daily goal')+'</p><h2 class="uc">'+esc(nx?nx[0]:tr('All done for today'))+'</h2><p class="mute uc">'+esc(nx?nx[1]:tr('Nothing left on your list. Play a round or take a break.'))+'</p></div>'+(nx?'<button class="go wide" '+nx[2]+'>Start</button>':'<button class="go wide" data-a="nav" data-v="games">Play a game</button>')+'</div>'+
 '<section><h2>Your missions</h2><div class="panel list">'+(todays.slice(0,all?99:max).map(pr).join('')||'<p class="mute none">No planned sessions today. Add a test date under Plan to get missions.</p>')+(todays.length>max+1?'<button type="button" class="morerow" data-c="allm" aria-expanded="'+!!cur.allM+'">'+(cur.allM?T('Show less'):T('Show all')+' ('+todays.length+')')+'</button>':'')+'</div><div class="panel list">'+extra+'</div></section></div>'+
 '<div class="side">'+hwPanel()+'<section><div class="sh"><h2>Coming up</h2><button type="button" class="txt" data-a="nav" data-v="plan">Open plan</button></div><div class="panel list">'+(exams.slice(0,6).map(e=>{const s=subj(e.subject),k=between(t,e.date);return li('<span class="cnt" style="--tc:'+(s?.color||'#888')+'"><b>'+k+'</b><small>'+(isDE()?(k===1?'Tag':'Tage'):(k===1?'day':'days'))+'</small></span>','<span class="uc">'+esc(e.title)+'</span>','<span class="uc">'+esc(s?.name||'')+' · '+fmt(e.date)+'</span>','data-a="xedit" data-id="'+e.id+'"')}).join('')||'<p class="mute none">No tests added yet.</p>')+'</div></section>'+rankPanel()+'</div></div>'}

/* Profil und Einstellungen */
const row=(id,l,ctl,sub='')=>'<div class="li"><label for="'+id+'">'+T(l)+(sub?'<small>'+T(sub)+'</small>':'')+'</label>'+ctl+'</div>';
const sel=(id,f,os,v)=>'<select id="'+id+'" data-f="'+f+'">'+os.map(o=>'<option value="'+o[0]+'"'+(String(v)===String(o[0])?' selected':'')+'>'+T(o[1])+'</option>').join('')+'</select>';
const sw=(id,on)=>'<input type="checkbox" role="switch" class="sw" id="'+id+'" data-sw="'+id+'"'+(on?' checked':'')+'>';
const link=(k,l,href)=>'<a class="li" href="#'+href+'">'+tile(k,'#8fa3b3')+'<span>'+T(l)+'</span>'+CHEV+'</a>';
function vSettings(){const s=S.settings,th=lsGet('sh-theme')||'auto';
 return '<div class="sets"><section><h2>General</h2><div class="panel list">'+
 '<div class="li seg3"><span id="thL">'+T('Appearance')+'</span><div class="ltabs" role="group" aria-labelledby="thL">'+[['auto','Auto'],['light','Light'],['dark','Dark']].map(x=>'<button type="button" data-c="theme" data-v="'+x[0]+'" class="'+(th===x[0]?'on':'')+'" aria-pressed="'+(th===x[0])+'">'+T(x[1])+'</button>').join('')+'</div></div>'+
 row('stU','App language',sel('stU','ui',[['en','English'],['de','Deutsch']],s.ui))+'<button type="button" class="li act" data-a="tour">'+T('Show intro again')+'</button></div></section>'+
 '<section><h2>Learning</h2><div class="panel list">'+row('stG','Daily goal',sel('stG','goal',GOALS,s.goal))+
 row('stM','Flashcard style',sel('stM','rmode',[['mix','Mix'],['choice','Pick'],['type','Type'],['think','Think']],s.rmode))+row('stL','Language for new cards',sel('stL','lang',[['English','English'],['Deutsch','Deutsch']],s.lang))+'</div></section>'+
 '<section><h2>Comfort</h2><div class="panel list">'+row('sound','Sound effects',sw('sound',s.sound))+row('relax','Relaxed games',sw('relax',s.relax),'Games run without timers.')+row('motion','Calm animations',sw('motion',s.motion==='calm'),'Less movement, no flashing effects.')+'</div></section>'+
 '<section><h2>Account</h2><div class="panel list"><a class="li" href="#family"><span>'+T('Family')+'</span>'+CHEV+'</a><button type="button" class="li act" data-a="backup">'+T('Save backup')+'</button><button type="button" class="li act red" data-c="logout">'+T('Sign out')+'</button></div><p class="small mute foot syncmsg">'+T(syncMsg)+'</p><p class="small mute foot">Only your family and the person who runs the app can see your data. It is stored in Frankfurt, Germany. Nothing is sold.</p></section></div>'}
function vProfile(){
 const h=vProfileAll(),parts=h.split(/(?=<section)/),head=parts.shift(),tab=cur.ptab||'progress',i=head.indexOf('<div class="hero">'),hero=i<0?'':head.slice(i);
 const pick=x=>{const t=(/<h2>([^<]*)/.exec(x)||[])[1]||'';return tab==='rewards'?t==='Rewards shop'||t==='Operator':!['Settings','Rewards shop','Operator'].includes(t)};
 return '<h1 class="uc">'+esc(S.settings.name||'')+'</h1><div class="ltabs" role="group" aria-label="'+T('Profile')+'">'+[['progress','Progress'],['rewards','Rewards'],['settings','Settings']].map(([k,l])=>'<button type="button" class="'+(tab===k?'on':'')+'" aria-pressed="'+(tab===k)+'" data-a="ptab" data-v="'+k+'">'+T(l)+'</button>').join('')+'</div>'+
 (tab==='settings'?vSettings():(tab==='progress'?hero+'<div class="panel list links">'+(isStudent()?link('family','Family','family'):'')+link('learn','Study tips','learn')+'</div>':'')+parts.filter(pick).join(''))}
document.addEventListener('change',e=>{const k=e.target.dataset?.sw;if(!k)return;const on=e.target.checked;if(k==='motion')S.settings.motion=on?'calm':'auto';else S.settings[k]=on;save('meta');document.body.classList.toggle('calm',S.settings.motion==='calm')});

/* Blätter, Hinweise, Aktionslisten */
let mSnap=null;
const fields=()=>[...$('#mbox').querySelectorAll('input,select,textarea')].map(x=>x.type==='checkbox'?x.checked:x.value).join('\u0001');
const bg=()=>['header','#nav','#tabs','main'].map(x=>$(x)).filter(Boolean);
// Lernstoff ist meist englisch, die Oberfläche deutsch: VoiceOver soll beides richtig aussprechen.
const LT='.uc:not(h1),.notes,.tree,.opts,.drag .tx,.pairs,.card .q,.key span,.extra div:not(.row)';
const langs=n=>{const l=S.settings.lang==='Deutsch'?'de':'en';if(n.nodeType!==1||l===(isDE()?'de':'en'))return;for(const e of [n,...n.querySelectorAll(LT)])if(e.matches(LT))e.lang=l};
new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)langs(n)}).observe($('#app')||document.body,{childList:true,subtree:true});
let under=null;
function modal(h){
 const was=!$('#modal').hidden,b=$('#mbox'),old=was&&!b.classList.contains('alert')&&!b.classList.contains('tour')?{n:[...b.childNodes],c:b.className,f:document.activeElement,s:mSnap}:null;
 if(old){const keepN=document.createDocumentFragment();keepN.append(...old.n)}
 modal0(h);if(!was&&document.activeElement&&(!lastFocus||lastFocus===document.body))lastFocus=lastHit;if(!was)lastSel=keyOf(lastFocus);
 dress();under=old&&b.classList.contains('alert')?old:null;
 if(!was&&!history.state?.m&&!document.body.classList.contains('gated')){hn++;history.pushState(mark(lastK,{m:1}),'')}
 bg().forEach(e=>e.inert=true);$('#mbox').scrollTop=0;mSnap=null;clearTimeout(modal.t);modal.t=setTimeout(()=>{if(!$('#modal').hidden)mSnap=fields()},120)}
function closeM(){if(!document.body.classList.contains('gated'))bg().forEach(e=>e.inert=false);clearTimeout(modal.t);mSnap=null;$('#discard')?.remove();$('#mbox').inert=false;$('#mbox').style.transform='';closeM0();under=null;
 if(document.activeElement===document.body||document.activeElement?.tagName==='H1')refocus(lastSel);
 if(!closeM.pop&&history.state?.m)setTimeout(()=>{if($('#modal').hidden&&history.state?.m&&history.state.k===lastK){skipPop=true;history.back()}},0);closeM.pop=false}
// Hinweis über einem Blatt abgebrochen: Das Blatt darunter ist wieder da
function backUnder(){const o=under,b=$('#mbox');under=null;b.replaceChildren(...o.n);b.className=o.c;b.setAttribute('role','dialog');mSnap=o.s;const f=o.f?.isConnected?o.f:b.querySelector('button');f?.focus({preventScroll:true})}
function dress(){
 const b=$('#mbox'),had=document.activeElement,q=s=>b.querySelector(s);b.className='box';b.setAttribute('role','dialog');
 for(const x of b.querySelectorAll('[data-a=delsubok],[data-a=deltopok],[data-a=delexamok]')){x.classList.remove('go');x.classList.add('danger')}
 const fld_=q('input,select,textarea'),tour=q('[data-a=tourend],[data-a=tourdone]'),head=q(':scope>.row.sp:first-child'),menu=q('[data-a=delsub],[data-a=deltop]');
 if(tour)b.classList.add('tour');
 else if(q('.danger')&&!fld_&&!menu){b.classList.add('alert');b.setAttribute('role','alertdialog');head?.querySelector('[data-a=close]')?.remove()}
 else if(head){head.classList.add('mh');const x=head.querySelector('[data-a=close]');if(x){x.innerHTML=XI;x.className='rnd';head.prepend(x)}
  const go=[...b.querySelectorAll('.go')].pop();
  if(fld_&&go&&!menu&&!go.closest('form')&&tr(go.textContent.trim()).length<12){go.classList.add('hgo');head.append(go);for(const c of b.querySelectorAll('.row>.ghost[data-a=close]'))c.remove()}
  for(const r of b.querySelectorAll(':scope>.row'))if(!r.children.length)r.remove()}
 if(!tour)b.insertAdjacentHTML('afterbegin','<div class="grab" aria-hidden="true"></div>');
 const f=b.classList.contains('alert')?q('.row [data-a=close],[data-a=close]')||q('button'):had&&b.contains(had)?had:q('input,.rnd,button');if(f&&document.activeElement!==f)f.focus({preventScroll:true})}
function askDiscard(){
 if($('#discard'))return;$('#mbox').inert=true;$('#mbox').style.transform='';
 $('#modal').insertAdjacentHTML('beforeend','<div id="discard" class="box alert" role="alertdialog" aria-modal="true" aria-label="'+T('Discard changes?')+'"><h2>'+T('Discard changes?')+'</h2><p>'+T('Your changes are not saved yet.')+'</p><div class="row"><button type="button" class="danger" data-c="discard">'+T('Discard')+'</button><button type="button" class="ghost" data-c="keep">'+T('Keep editing')+'</button></div></div>');$('#discard .ghost').focus()}
const keep=()=>{$('#discard')?.remove();$('#mbox').inert=false;($('#mbox input,#mbox textarea,#mbox select'))?.focus()};
const changed=()=>mSnap!=null&&fields()!==mSnap;
addEventListener('click',e=>{if($('#modal').hidden)return;if(under&&e.target.closest?.('#mbox.alert [data-a=close]')){e.stopPropagation();e.preventDefault();backUnder();return}const x=e.target.closest?.('#mbox .mh [data-a=close]');if((x||e.target.id==='modal')&&($('#discard')||changed())){e.stopPropagation();e.preventDefault();askDiscard()}else if(e.target.id==='modal'&&$('#mbox').classList.contains('alert'))e.stopPropagation()},true);
addEventListener('keydown',e=>{if($('#modal').hidden)return;if($('#discard')){if(e.key==='Escape'){e.stopPropagation();keep()}else if(e.key==='Tab'){e.preventDefault();e.stopPropagation();const [a,z]=$('#discard').querySelectorAll('button');(document.activeElement===a?z:a).focus()}else if(e.key==='Enter')e.stopPropagation();return}
 if(e.key==='Escape'&&under){e.stopPropagation();backUnder();return}
 if(e.key==='Escape'&&changed()){e.stopPropagation();askDiscard()}},true);
/* Blatt nach unten ziehen schließt es, der Knopf oben links tut dasselbe */
{let y0=null,dy=0;const b=$('#mbox');
 b.addEventListener('pointerdown',e=>{if(!matchMedia('(max-width:700px)').matches||b.classList.contains('alert')||!e.target.closest('.grab,.mh')||e.target.closest('button'))return;y0=e.clientY;dy=0;b.setPointerCapture(e.pointerId);b.style.transition='none'});
 b.addEventListener('pointermove',e=>{if(y0==null)return;dy=Math.max(0,e.clientY-y0);b.style.transform='translateY('+dy+'px)'});
 const up=()=>{if(y0==null)return;y0=null;b.style.transition='';if(dy>110){if(changed())askDiscard();else closeM()}else b.style.transform=''};b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up)}
if(window.visualViewport){const f=()=>{const v=visualViewport;if(v.scale>1.05)return;document.documentElement.style.setProperty('--kb',Math.max(0,Math.round(innerHeight-v.height-v.offsetTop))+'px')};visualViewport.addEventListener('resize',f);visualViewport.addEventListener('scroll',f)}
document.addEventListener('change',e=>{if(e.target.dataset?.f==='exsub')dress()});

document.addEventListener('click',e=>{
 const a=e.target.closest('#tabs a,#nav a,[data-a=nav][data-v=subjects],#view a[href="#subjects"]');if(!a||e.metaKey||e.ctrlKey)return;
 const k=(a.getAttribute('href')||'#subjects').slice(1);
 if(k==='subjects'){cur.subject=cur.topic=null;cur.edit=false;if(route()===k){e.preventDefault();e.stopPropagation();render()}}
 else if(k===route()){e.preventDefault();if(navKey()!==k&&k!=='games'){L=A=SI=null;if(k==='review')R=null;render()}else if(!G)scrollTo({top:0,behavior:calm()?'auto':'smooth'})}
},true);
document.addEventListener('click',e=>{if(grown()&&e.target.closest('#avatar')){const go=()=>{const h=$('#yourlogin');if(h){h.tabIndex=-1;h.focus({preventScroll:true});h.scrollIntoView({block:'start'})}};if(route()==='family')e.preventDefault();setTimeout(go,60)}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;
 switch(b.dataset.c){
 case 'navback':{const t=backTo();if(!t)break;if(history.state?.from===t.k&&history.length>1)history.back();else t.go();break}
 case 'sidesub':cur.subject=b.dataset.id;cur.topic=null;cur.edit=false;if(route()==='subjects')render();else location.hash='subjects';break;
 case 'allm':cur.allM=!cur.allM;rerender();$('[data-c=allm]')?.focus({preventScroll:true});break;
 case 'theme':lsSet('sh-theme',b.dataset.v==='auto'?null:b.dataset.v);window.hubTheme?.();rerender();document.querySelector('[data-c=theme][data-v='+b.dataset.v+']')?.focus({preventScroll:true});break;
 case 'discard':closeM();break;
 case 'goal':modal(mHead('Daily goal')+'<p class="small mute">'+T('How much do you want to do each day?')+'</p><div class="panel list pick" role="group" aria-label="'+T('Daily goal')+'">'+GOALS.map(g=>'<button type="button" class="li" data-c="goalok" data-v="'+g[0]+'" aria-pressed="'+(S.settings.goal===g[0])+'"><span>'+T(g[1])+'</span>'+(S.settings.goal===g[0]?TICK:'')+'</button>').join('')+'</div>');break;
 case 'goalok':S.settings.goal=+b.dataset.v;save('meta');closeM();rerender();break;
 case 'quitok':if(G?.timer)clearInterval(G.timer);G=null;U=null;closeM();if(route()==='unlock')location.hash='today';else rerender();break;case 'keep':keep();break;
 case 'skip':e.preventDefault();$('#view').focus();break;
 case 'retitle':{const s=subj(cur.subject),t=s?.topics.find(x=>x.id===cur.topic),o=b.dataset.v==='sub'?s:t,v=$('#rnT').value.trim().slice(0,b.dataset.v==='sub'?60:120);if(!o||!v)return $('#rnT').focus();if(b.dataset.v==='sub')o.name=v;else o.title=v;saveSub(s);save('meta');closeM();rerender();break}
 }});

/* Große Textgröße erkennen (Einstellungen des Geräts) */
const bigText=()=>document.documentElement.classList.toggle('bigtext',parseFloat(getComputedStyle(document.documentElement).fontSize)>=23);bigText();addEventListener('resize',bigText);document.addEventListener('visibilitychange',bigText);new MutationObserver(bigText).observe(document.documentElement,{attributes:true,attributeFilter:['style']});
