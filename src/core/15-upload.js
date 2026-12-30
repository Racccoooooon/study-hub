/* ---------- upload ---------- */
const CDN='vendor/';
const loadScript=src=>new Promise((res,rej)=>{if(document.querySelector('script[src="'+src+'"]'))return res();const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('Could not load a file reader. Check the connection.'));document.head.appendChild(s)});
async function pdfText(buf){
 await loadScript(CDN+'pdf.min.js');await loadScript(CDN+'pdf.worker.min.js');
 pdfjsLib.GlobalWorkerOptions.workerSrc=CDN+'pdf.worker.min.js';
 const doc=await pdfjsLib.getDocument({data:buf,isEvalSupported:false}).promise;let out='';
 for(let p=1;p<=doc.numPages;p++){const pg=await doc.getPage(p);const tc=await pg.getTextContent();out+=tc.items.map(i=>i.str+(i.hasEOL?'\n':' ')).join('')+'\n\n'}
 return out}
async function docxText(buf){await loadScript(CDN+'mammoth.browser.min.js');return (await mammoth.extractRawText({arrayBuffer:buf})).value}
async function pptxText(buf){
 await loadScript(CDN+'jszip.min.js');const z=await JSZip.loadAsync(buf);
 const names=Object.keys(z.files).filter(n=>/^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a,b)=>parseInt(a.match(/\d+/))-parseInt(b.match(/\d+/)));
 let out='';for(const n of names){const x=new DOMParser().parseFromString(await z.file(n).async('string'),'application/xml');out+='\n# Slide '+n.match(/\d+/)[0]+'\n'+[...x.getElementsByTagName('a:p')].map(p=>[...p.getElementsByTagName('a:t')].map(t=>t.textContent).join('')).filter(Boolean).join('\n')+'\n'}
 return out}
function shrink(file){return new Promise(res=>{const img=new Image();const u=URL.createObjectURL(file);img.onload=()=>{const k=Math.min(1,1600/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>res(b||file),'image/jpeg',.85)};img.onerror=()=>{URL.revokeObjectURL(u);res(file)};img.src=u})}
function uploadForm(){
 return mHead('Add study material')+'<p class="small mute">PDF, Word, PowerPoint or text files. You can pick several at once.</p>'+
 '<label for="upF">Files or photos</label><input id="upF" type="file" multiple accept=".pdf,.docx,.pptx,.txt,.md,image/*">'+
 '<label for="upT">…or paste text</label><textarea id="upT" style="min-height:90px"></textarea>'+
 '<label for="upN">Main topic name (optional)</label><input id="upN" placeholder="e.g. Cells and tissues">'+
 '<label for="upM">How to sort it</label><select id="upM">'+(ai?'<option value="ai">Claude: main topic, subtopics, key points, cards, sequences</option>':'')+'<option value="split">Split by headings (no Claude)</option></select>'+
 (ai?'':noAI)+'<div class="row" style="margin-top:14px"><button class="go" data-a="doupload">Add to subject</button><span id="upS" class="small mute" aria-live="polite"></span></div>';
}
function splitHeadings(text,name){
 const lines=text.split(/\r?\n/);const parts=[];let curP=null;
 const isHead=(l,next)=>{const s=l.trim();if(!s)return false;if(/^#{1,4}\s/.test(s))return true;if(/^(\d+(\.\d+)*|[A-Z])[.)]?\s+\S/.test(s)&&s.length<70&&!/[.:;,]$/.test(s))return true;return s.length<60&&!/[.:;,?!]$/.test(s)&&/^[A-Z0-9]/.test(s)&&(next||'').trim().length>60};
 lines.forEach((l,i)=>{if(isHead(l,lines[i+1])){curP={title:l.replace(/^#+\s*/,'').trim(),body:[]};parts.push(curP)}else{if(!curP){curP={title:'Introduction',body:[]};parts.push(curP)}curP.body.push(l)}});
 let out=parts.map(p=>({title:p.title,notes:p.body.join('\n').replace(/\n{3,}/g,'\n\n').trim()})).filter(p=>p.notes.length>20);
 if(out.length<2){const chunks=text.match(/[\s\S]{1,1800}(\s|$)/g)||[text];out=chunks.map((c,i)=>({title:name+' part '+(i+1),notes:c.trim()}))}
 return out.slice(0,40);
}
async function doUpload(s){
 const st=m=>upd('#upS',m);const files=[...($('#upF').files||[])];let text=$('#upT').value||'';const imgs=[];
 const mode=$('#upM').value;let name=$('#upN').value.trim();
 try{
  for(const f of files){
   st('Reading '+f.name+'…');const ext=f.name.split('.').pop().toLowerCase();
   if(f.type.startsWith('image/')){imgs.push(await shrink(f));continue}
   const buf=await f.arrayBuffer();
   if(ext==='pdf')text+='\n\n'+await pdfText(buf);
   else if(ext==='docx')text+='\n\n'+await docxText(buf);
   else if(ext==='pptx')text+='\n\n'+await pptxText(buf);
   else text+='\n\n'+await f.text();
   if(!name)name=f.name.replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ');
  }
  text=text.trim();
  if(!text&&!imgs.length){st('Pick a file or paste some text first.');return}
  if(imgs.length&&mode!=='ai'){st(ai?'Photos need Claude to read them. Choose the Claude option.':'Photos cannot be read yet. Paste the text instead.');return}
  if(imgs.length&&!aiImages){st('Photos cannot be read here. Try a PDF or paste the text.');return}
  name=name||(text.split('\n').map(x=>x.trim()).find(Boolean)||'New topic').slice(0,50);
  if(mode==='ai'){
   st('Claude is sorting your material… this can take a minute.');
   const r=await askJSON(langLine()+'\nSubject: '+s.name+'.\nTurn the study material below'+(imgs.length?' and in the attached photos':'')+' into a study structure. Keep every fact that matters for a test, fix obvious OCR errors, and do not invent facts that are not in the material (you may add a short simple explanation).\n'+
    'Return JSON only, in this shape: {"main":"main topic title","summary":"2-3 sentence overview","subtopics":[{"title":"","notes":"the material for this subtopic as short paragraphs and \'- \' bullet lines","keyPoints":["the most important facts, max 6, each copied word for word from notes"],"cards":[{"q":"question","a":"short answer","hook":"a memory bridge: mnemonic, funny sentence or link to everyday life","pic":"a concrete idea of what to picture or draw"}],"sequence":{"title":"","steps":["in correct order"]}}]}\n'+
    'Use 3-12 subtopics in the order of the material, 2-6 cards each. Add "sequence" only where the subtopic has a real process, cycle or timeline with 3-8 steps; otherwise null.'+(name!=='New topic'?' Main topic name: '+name+'.':'')+'\n\nMATERIAL:\n"""\n'+text.slice(0,60000)+'\n"""',imgs.length?{images:imgs,modelTier:'default'}:{});
   const m=newTopic(String(r.main||name));m.notes=String(r.summary||'');s.topics.push(m);
   for(const x of (r.subtopics||[])){const t=newTopic(String(x.title||'Subtopic'),m.id);t.notes=String(x.notes||'');t.keys=(x.keyPoints||[]).map(String).slice(0,8);
    t.cards=(x.cards||[]).filter(c=>c&&c.q&&c.a).map(c=>newCard(String(c.q),String(c.a),String(c.hook||''),String(c.pic||'')));
    if(x.sequence&&Array.isArray(x.sequence.steps)&&x.sequence.steps.length>=3)t.seqs.push({title:String(x.sequence.title||t.title),steps:x.sequence.steps.map(String)});
    s.topics.push(t)}
   cur.topic=m.id;
  }else{
   const m=newTopic(name);s.topics.push(m);
   for(const p of splitHeadings(text,name)){const t=newTopic(p.title,m.id);t.notes=p.notes.slice(0,20000);s.topics.push(t)}
   cur.topic=m.id;
  }
  saveSub(s);earn('upload');if(text.length>300||imgs.length)award(20,'upload');closeM();toast('Material added');rerender();
 }catch(e){st(e.message||'Something went wrong.')}
}

