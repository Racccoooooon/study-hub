/* ---------- modal ---------- */
let lastFocus=null;
function modal0(h){document.body.classList.add('mopen');if($('#modal').hidden)lastFocus=document.activeElement;$('#mbox').innerHTML=h;$('#modal').hidden=false;const t=$('#mbox h2');$('#mbox').setAttribute('aria-label',t?tr(t.textContent):'Dialog');const f=$('#mbox input:not([type=checkbox]),#mbox textarea,#mbox select')||($('#mbox .danger')&&$('#mbox [data-a=close]'))||$('#mbox .go,#mbox button:not([data-a=close])');f&&f.focus()}
function backupText(){const c=JSON.parse(JSON.stringify(S));if(c.settings)delete c.settings.pin;return JSON.stringify(c)}
function closeM0(){document.body.classList.remove('mopen');if(!$('#modal').hidden&&$('#mbox [data-a=tourend],#mbox [data-a=tourdone]')&&!S.tour){S.tour=true;save('meta')}$('#modal').hidden=true;$('#mbox').innerHTML='';if(lastFocus&&document.contains(lastFocus))lastFocus.focus();else{const h1=$('#view h1');if(h1){h1.tabIndex=-1;h1.focus()}}lastFocus=null}
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')closeM()});
addEventListener('keydown',e=>{
 if(!$('#modal').hidden){
  if(e.key==='Escape'){closeM();return}
  if(e.key==='Tab'){const f=[...$('#mbox').querySelectorAll('button:not([disabled]),input,select,textarea,a[href]')];if(!f.length)return;const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}
  if(e.key==='Enter'&&e.target.tagName==='INPUT'&&e.target.type!=='checkbox'){const g=$('#mbox .go');if(g){e.preventDefault();g.click()}}
  return}
 if(e.target.id==='rtype'&&e.key==='Enter'){e.preventDefault();revCheck();return}
 if(e.target.id==='uinp'&&e.key==='Enter'){e.preventDefault();unlAnswer(null);return}
 if(route()==='unlock'&&U&&!U.fin&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){const it=U.items[U.i];if(!it.done&&/^[1-4]$/.test(e.key)&&(it.kind==='id'||it.ty==='choice')){const k=+e.key-1;if(k<(it.kind==='id'?it.opts:it.mc.opts).length){e.preventDefault();unlAnswer(k)}return}if(it.done&&e.key==='Enter'&&e.target.dataset?.a!=='unext'){e.preventDefault();unlNext();return}}
 const tg=e.target.tagName;if(tg==='INPUT'||tg==='TEXTAREA'||tg==='SELECT')return;
 if(route()==='review'&&R&&R.q.length){
  if(R.ty==='choice'){if(R.pk==null&&/^[1-4]$/.test(e.key)){e.preventDefault();revChoice(+e.key-1)}else if(R.pk!=null&&(e.key==='Enter'||e.key===' ')&&e.target.id!=='rnext'){e.preventDefault();$('#rnext')?.click()}return}
  if(R.ty==='type'&&!R.show){if(e.key==='Enter'||e.key===' '){e.preventDefault();focusSel('#rtype')}return}
  if(!R.show&&(e.key===' '||e.key==='Enter')){e.preventDefault();R.show=true;rerender();focusSel('[data-a=rate][data-r="2"]');say(R.q[R.i].c.a)}
  else if(R.show&&/^[1-4]$/.test(e.key)){e.preventDefault();rate(+e.key-1)}
 }
});
function focusSel(s){const el=document.querySelector(s);if(el)el.focus()}
const mHead=t=>'<div class="row sp" style="margin-bottom:8px"><h2>'+t+'</h2><button class="sm ghost" data-a="close" aria-label="Close">✕</button></div>';

function cardForm(c){
 return mHead(c.id?'Edit card':'New card')+'<label for="cQ">Question / term</label><textarea id="cQ" maxlength="500" style="min-height:70px">'+esc(c.q||'')+'</textarea><label for="cA">Answer</label><textarea id="cA" maxlength="800" style="min-height:70px">'+esc(c.a||'')+'</textarea>'+
 '<label for="cH">Memory bridge (mnemonic, funny sentence, link to something you know)</label><input id="cH" maxlength="300" value="'+esc(c.hook||'')+'"><label for="cP">Picture it (what could you draw or imagine?)</label><input id="cP" maxlength="300" value="'+esc(c.pic||'')+'">'+
 '<div class="row" style="margin-top:14px"><button class="go" data-a="savecard" data-id="'+(c.id||'')+'">Save card</button>'+(c.id?'':'<button class="ghost" data-a="savecard" data-next="1">Save + next card</button>')+(ai?'<button class="ghost" data-a="suggesthook">Suggest bridge + picture</button>':'')+'</div>';
}

