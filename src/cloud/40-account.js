/* ---------- cloud: Anmeldung ---------- */
const KID='@kids.study-hub.invalid'; // Kinder brauchen keine E-Mail-Adresse, nur einen Benutzernamen
const loginOf=v=>{v=v.trim().toLowerCase();return v.includes('@')?v:v+KID};
const POLICY='2026-12-29';
const T=s=>esc(tr(s));
const fld=(id,l,o='')=>'<label for="'+id+'">'+T(l)+'</label><input id="'+id+'" '+o+'>';
let gateCb=null;
function gate(h){let g=$('#gate');if(!g){g=document.createElement('div');g.id='gate';g.setAttribute('role','main');document.body.appendChild(g)}
 g.innerHTML='<div class="gbox"><div class="row sp" style="margin-bottom:18px"><div class="logo"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 2 29 9v14L16 30 3 23V9z" fill="#0f1a22"/><path d="M16 8l6 3.5v7L16 22l-6-3.5v-7z" fill="#ffd23f"/></svg>Study Hub</div><div class="row" role="group" aria-label="'+T('Language')+'">'+['en','de'].map(l=>'<button class="sm '+(S.settings.ui===l?'y':'ghost')+'" data-c="lang" data-v="'+l+'" aria-pressed="'+(S.settings.ui===l)+'">'+l.toUpperCase()+'</button>').join('')+'</div></div>'+h+'<p id="gErr" class="why" role="alert"></p></div>';
 g.hidden=false;document.body.classList.add('gated');for(const s of ['header','#tabs','main']){const e=$(s);if(e)e.inert=true}
 trNode(g);const f=g.querySelector('input');if(f&&matchMedia('(pointer:fine)').matches)f.focus()}
function ungate(){const g=$('#gate');if(g){g.hidden=true;g.innerHTML=''}document.body.classList.remove('gated');for(const s of ['header','#tabs','main']){const e=$(s);if(e)e.inert=false}}
const gErr=m=>{const e=$('#gErr')||$('#famErr');if(e)e.textContent=tr(m);else toast(m)};
let gLast=null;
// Jeder Schritt der Anmeldung ist ein Schritt im Verlauf, Eingaben bleiben beim Zurückgehen stehen
let gCode='',gUser_='';
const gStep=(g,o)=>g==='forgot'?gateForgot():g==='signup'?gateSignup(gCode):g==='signup2'?gateSignup(gCode,o.kind):gateLogin();
function gateGo(g,o={}){gUser_=$('#gUser')?.value||gUser_;history.pushState({g,...o},'');gStep(g,o);const h=$('#gate h1');if(h&&document.activeElement===document.body){h.tabIndex=-1;h.focus()}}
function gatePop(s){if(!s.g)return;gUser_=$('#gUser')?.value||gUser_;gStep(s.g,s);const u=$('#gUser');if(u&&!u.value&&s.g!=='signup2')u.value=gUser_}
function gateLogin(){gLast=gateLogin;if(!history.state?.g)history.replaceState({g:'login'},'');gate('<h1>Sign in</h1><form data-f="login">'+fld('gUser','Email or username','autocomplete="username" autocapitalize="none" spellcheck="false" required')+fld('gPw','Password','type="password" autocomplete="current-password" required')+'<button class="go wide">Sign in</button></form><button class="ghost wide" data-c="forgot">Forgot password?</button><p class="mute" style="margin-top:18px">First time here? You need a code from your family.</p><button class="ghost wide" data-c="signup">I have a code</button>')}
function gateForgot(){gLast=gateForgot;gate('<h1>Forgot password?</h1><p class="mute">Students: ask a parent. They can set a new password for you under Family.</p><p class="mute">Adults: use your recovery code. You created it under Family, in the section "Your login".</p><form data-f="recover">'+fld('gUser','Email','type="email" autocomplete="username" required')+fld('gCode','Recovery code','autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="40" required')+fld('gPw','New password (at least 8 characters)','type="password" autocomplete="new-password" minlength="8" maxlength="72" required')+'<button class="go wide">Set password</button></form><p class="small mute" style="margin-top:14px">No recovery code? Then only the person who runs the app can help you.</p><button class="ghost wide" data-c="login">Back to sign in</button>')}
function gateSignup(code='',kind=''){gLast=()=>gateSignup(code,kind);
 if(!kind)return gate('<h1>Enter your code</h1><p class="mute">Parents get a start code. Everyone else gets a code from a parent in the family.</p><form data-f="code">'+fld('gCode','Code','autocomplete="one-time-code" autocapitalize="characters" spellcheck="false" required value="'+esc(code)+'"')+'<button class="go wide">Continue</button></form><button class="ghost wide" data-c="login">Back to sign in</button>');
 const kid=kind==='student';
 gate('<h1>Create your login</h1><form data-f="signup" data-code="'+esc(code)+'" data-kind="'+kind+'">'+fld('gName','Your first name','maxlength="40" autocomplete="given-name" required')+
  (kid?fld('gUser','Pick a username','autocomplete="username" autocapitalize="none" spellcheck="false" minlength="3" maxlength="30" pattern="[A-Za-z0-9._\\-]+" required')+'<p class="small mute">Letters and numbers, no spaces. You do not need an email address.</p>':fld('gUser','Email','type="email" autocomplete="email" required'))+
  fld('gPw','Password (at least 8 characters)','type="password" autocomplete="new-password" minlength="8" maxlength="72" required')+'<button class="go wide">Create login</button></form><button class="ghost wide" data-c="login">Back to sign in</button>')}
function gateFamily(code=''){gLast=()=>gateFamily(code);gate('<h1>Set up your family</h1><p class="mute">You are the parent account. Next you create a profile for your child.</p><form data-f="family">'+(code?'<input type="hidden" id="fCode" value="'+esc(code)+'">':fld('fCode','Start code','autocapitalize="characters" spellcheck="false" required'))+fld('fMe','Your first name','maxlength="40" required value="'+esc(C.myName||'')+'"')+fld('fKid','Child\'s first name','maxlength="40" required')+
 '<label for="fGr">Grade</label><select id="fGr">'+Array.from({length:12},(_,i)=>'<option'+(i===7?' selected':'')+'>'+(i+1)+'</option>').join('')+'</select><button class="go wide">Create profile</button></form><button class="ghost wide" data-c="joincode">I have a code from another parent</button><button class="ghost wide" data-c="logout">Sign out</button>')}
function gateJoin(){gLast=gateJoin;gate('<h1>Join a family</h1><form data-f="join">'+fld('jCode','Code','autocapitalize="characters" spellcheck="false" required')+fld('jName','Your first name','maxlength="40" required value="'+esc(C.myName||'')+'"')+'<button class="go wide">Join</button></form><button class="ghost wide" data-c="newfam">I have a start code</button><button class="ghost wide" data-c="logout">Sign out</button><button class="ghost wide" data-c="closeacc">Delete my account</button>')}
const gradeSel=()=>'<label for="fGr">Grade</label><select id="fGr">'+Array.from({length:12},(_,i)=>'<option'+(i===7?' selected':'')+'>'+(i+1)+'</option>').join('')+'</select>';
function gateKid(fam,back){gLast=()=>gateKid(fam,back);gate('<h1>Add a child</h1><form data-f="kid" data-fam="'+esc(fam)+'">'+fld('fKid','Child\'s first name','maxlength="40" required')+gradeSel()+'<button class="go wide">Create profile</button></form>'+(back?'<button class="ghost wide" data-c="reload">Cancel</button>':'<button class="ghost wide" data-c="logout">Sign out</button><button class="ghost wide" data-c="closeacc">Delete my account</button>'))}
function gateClose(){gLast=gateClose;gate('<h1>Delete my account</h1><p>This deletes your login. If you are the only parent, it also deletes your family, every child profile with all data and the children\'s logins. It cannot be undone.</p><form data-f="close">'+fld('gPw','Enter your password to confirm','type="password" autocomplete="current-password" required')+'<button class="danger wide">Delete everything</button></form><button class="ghost wide" data-c="reload">Cancel</button>')}
function gateWait(){gLast=gateWait;C.waiting=true;gate('<h1>Almost there</h1><p>A parent has to allow saving first. Ask them to open Study Hub, go to <b>Family</b> and tap <b>Allow saving</b>.</p><button class="go wide" data-c="recheck">Check again</button><button class="ghost wide" data-c="logout">Sign out</button>')}
function gateOffline(){gate('<h1>No connection</h1><p>You need the internet the first time you open Study Hub on this device.</p><button class="go wide" data-c="reload">Try again</button>')}

async function accountFn(body){
 const {data}=await sb.auth.getSession();let r;
 try{r=await fetch(SB_URL+'/functions/v1/account',{method:'POST',headers:{'content-type':'application/json',apikey:SB_KEY,authorization:'Bearer '+(data?.session?.access_token||SB_KEY)},body:JSON.stringify(body)})}catch(e){throw new Offline()}
 const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'server');return j}
const ERR={'wrong recovery':'This email and recovery code do not match.','invalid code':'This code is not valid or was already used.',taken:'This name or email already has a login. Try another one or sign in.','weak password':'Please choose a stronger password with at least 8 characters.','bad username':'Use 3 to 30 letters or numbers without spaces.','bad email':'Please check the email address.','already a member':'You already belong to this family.','learner already linked':'This child already has a login.','last parent cannot leave':'The last parent cannot leave the family.','not enough xp':'Not enough XP yet.','already decided':'This request was already answered.','already imported':'A backup was already imported for this child.','not a backup':'That does not look like a backup','too many learners':'A family can have up to 6 children.',server:'Something went wrong. Please try again.'};
const nice=e=>e instanceof Offline?'No internet connection. Please try again.':ERR[Object.keys(ERR).find(k=>(e.message||'').toLowerCase().includes(k))]||(e.message==='Invalid login credentials'?'Wrong name or password.':ERR.server);

async function boot(){
 let ses=null,net=!navigator.onLine;try{const r=await sb.auth.getSession();ses=r.data.session;net=net||r.error?.name==='AuthRetryableFetchError'}catch(e){net=true}
 const last=JSON.parse(lsGet('sh-last')||'null');
 if(!ses&&last&&net)return enter(last,true);
 if(!ses)return gateLogin();
 C.user={id:ses.user.id};C.myName=ses.user.user_metadata?.name||'';
 try{await whoami()}
 catch(e){if(last&&last.user===C.user.id)return enter(last,true);if(e instanceof Offline||e instanceof Later)return gateOffline();throw e}
}
async function whoami(){
 const mem=await call(sb.from('family_members').select('family_id,role,display_name').eq('user_id',C.user.id)),kids=mem.length?await call(sb.from('learners').select('id,family_id,display_name,user_id').order('created_at')):[];
 const list=kids.map(k=>({id:k.id,name:k.display_name,role:k.user_id===C.user.id?'student':mem.find(m=>m.family_id===k.family_id&&m.role!=='student')?.role,family:k.family_id})).filter(k=>k.role);
 if(!list.length){const own=mem.find(m=>m.role==='parent');if(own)return gateKid(own.family_id);const code=sessionStorage.getItem('sh-code');return code?gateFamily(code):gateJoin()}
 const want=lsGet('sh-kid'),me=list.find(x=>x.id===want)||list.find(x=>x.role==='student')||list[0];
 return enter({user:C.user.id,lid:me.id,role:me.role,learners:list},false)}
async function enter(x,offline){
 const ui=S.settings.ui;
 C.ready=false;C.user={id:x.user};C.lid=x.lid;C.role=x.role;C.learners=x.learners||[];C.shadow=null;C.outbox=[];C.snap=null;C.deniedOnce=false;
 lsSet('sh-last',JSON.stringify(x));lsSet('sh-kid',x.lid);
 if(chan){chan.postMessage('open');await new Promise(r=>setTimeout(r,120))}
 let v=null;try{v=await kv.get(slot())}catch(e){}
 S=blank();if(v){try{S=normalize(v.S);C.shadow=v.shadow;C.outbox=v.outbox||[];C.snap=v.snap||null;keepCut(v.S)}catch(e){S=blank()}}
 S.settings.ui=ui;C.ready=true;C.rec=undefined;if(!isStudent())recoveryState();
 document.body.classList.toggle('grown',!isStudent());
 if(!C.shadow){if(offline){C.ready=false;return gateOffline()}gate('<h1>Loading your Study Hub…</h1>');await sync();if(!C.shadow){if(C.ready)gateOffline();C.ready=false;return}}else queueSync(50);
 if(!isStudent()&&(!location.hash||location.hash==='#today'))history.replaceState(null,'','#family');
 show()}
function show(){
 C.waiting=false;
 if(isStudent()&&C.snap&&!consentOK())return gateWait();
 ungate();rollover();
 render();
 if(isStudent()&&(sessionStorage.getItem('tourOpen')||!lsGet('sh-tour-'+C.lid)&&!S.subjects.length)){sessionStorage.removeItem('tourOpen');lsSet('sh-tour-'+C.lid,'1');showTour()}else S.tour=true}
async function signedOut(){C.ready=false;clearTimeout(C.t);lsSet('sh-last',null);gateLogin();gErr('Please sign in again.')} // Gerätestand bleibt für dieses Konto liegen
async function lostAccess(lid){if(C.lid!==lid)return;C.ready=false;await persistQ;const ui=S.settings.ui;S=blank();S.settings.ui=ui;C.snap=null;$('#view').innerHTML='';try{await kv.del(slot())}catch(e){}lsSet('sh-last',null);lsSet('sh-kid',null);await whoami().catch(()=>gateOffline())}
async function logout(force,sure){
 if(!sure&&!force&&C.ready)return modal(mHead('Sign out?')+'<p>'+T('Your progress is saved in your account.')+'</p><div class="row"><button class="danger" data-c="logoutok">'+T('Sign out')+'</button><button class="ghost" data-a="close">'+T('Cancel')+'</button></div>');
 if($('#mbox [data-c=logoutok]'))closeM();
 if(C.ready&&C.shadow&&pending()&&!force){await sync();if(pending())return modal(mHead('Not everything is saved yet')+'<p>Some of your progress is only on this device. If you sign out now, it is lost.</p><div class="row" style="margin-top:14px"><button class="go" data-a="close">Stay signed in</button><button class="danger" data-c="logoutforce">Sign out anyway</button></div>')}
 C.ready=false;clearTimeout(C.t);await persistQ;await sb.auth.signOut({scope:'local'}).catch(()=>{});try{await kv.delPrefix(C.user.id+':')}catch(e){}
 for(const k of ['sh-last','sh-kid'])lsSet(k,null);sessionStorage.clear();location.hash='';location.reload()}

async function busyForm(f,fn){const b=f.querySelector('button.go')||f.querySelector('button');if(b.disabled)return;b.disabled=true;const e=$('#gErr')||$('#famErr');if(e)e.textContent='';try{await fn()}catch(x){console.warn(x);gErr(nice(x))}finally{b.disabled=false}}
document.addEventListener('submit',e=>{const f=e.target.closest('form[data-f]');if(!f)return;e.preventDefault();const v=id=>f.querySelector('#'+id)?.value.trim()||'';
 busyForm(f,async()=>{
  switch(f.dataset.f){
  case 'login':{const {error}=await sb.auth.signInWithPassword({email:loginOf(v('gUser')),password:f.querySelector('#gPw').value});if(error)throw error.status?error:new Offline();await boot();break}
  case 'recover':{const email=v('gUser').toLowerCase(),password=f.querySelector('#gPw').value;await accountFn({action:'recover',email,code:v('gCode'),password});
   const {error}=await sb.auth.signInWithPassword({email,password});if(error)throw error;
   await sb.auth.signOut({scope:'others'}).catch(()=>{});await boot();toast('Password changed. Please create a new recovery code.');break}
  case 'code':{const code=v('gCode');const {kind}=await accountFn({action:'check',code});if(kind==='invalid')throw new Error('invalid code');gCode=code;gateGo('signup2',{kind});break}
  case 'signup':{const code=f.dataset.code,kind=f.dataset.kind,name=v('gName'),email=loginOf(v('gUser')),password=f.querySelector('#gPw').value;
   await accountFn({action:'signup',code,email,password,name});
   const {error}=await sb.auth.signInWithPassword({email,password});if(error)throw error;
   if(kind==='start')sessionStorage.setItem('sh-code',code);else await call(sb.rpc('accept_invitation',{code,my_name:name}));
   await boot();break}
  case 'family':{await call(sb.rpc('create_family',{code:v('fCode'),family_name:v('fKid').slice(0,60),my_name:v('fMe'),learner_name:v('fKid'),grade:+v('fGr')}));sessionStorage.removeItem('sh-code');location.hash='#family';await whoami();break}
  case 'join':{await call(sb.rpc('accept_invitation',{code:v('jCode'),my_name:v('jName')}));await whoami();break}
  case 'kid':{const id=await call(sb.rpc('add_learner',{family:f.dataset.fam,learner_name:v('fKid'),grade:+v('fGr')}));if(C.ready)await persist();lsSet('sh-kid',id);location.hash='#family';await whoami();break}
  case 'close':{const u=(await sb.auth.getSession()).data.session?.user;const {error}=await sb.auth.signInWithPassword({email:u?.email||'',password:f.querySelector('#gPw').value});if(error)throw error.status?error:new Offline();await accountFn({action:'close_account'});await logout(true);break}
  default:await familyForm(f,v)}})});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-c]');if(!b)return;
 switch(b.dataset.c){
 case 'lang':S.settings.ui=b.dataset.v;lsSet('sh-ui',b.dataset.v);document.documentElement.lang=b.dataset.v;if(gLast)gLast();break;
 case 'login':if(history.state?.g&&history.state.g!=='login')history.back();else gateLogin();break;case 'forgot':gateGo('forgot');break;case 'signup':gateGo('signup');break;case 'newfam':gateFamily();break;case 'joincode':gateJoin();break;
 case 'addkid':gateKid(C.snap.learner.family_id,true);break;case 'closeacc':gateClose();break;
 case 'reload':location.reload();break;case 'logout':logout();break;case 'logoutok':logout(false,true);break;case 'logoutforce':logout(true);break;
 case 'recheck':b.disabled=true;await sync(true);b.disabled=false;if(consentOK()){if(C.waiting)show()}else gErr('Not yet. A parent has to allow it first.');break;
 default:await familyClick(b)}});
function start(){
 S.settings.ui=lsGet('sh-ui')||(/^de/i.test(navigator.language||'')?'de':'en');document.documentElement.lang=S.settings.ui;
 trNode($('#nav'));trNode($('.skip'));boot().catch(e=>{console.error(e);gateOffline()});
 if('serviceWorker'in navigator&&isSecureContext)navigator.serviceWorker.register('sw.js').catch(()=>{})}
