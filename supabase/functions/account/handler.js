// Zugänge anlegen (nur mit gültigem Code) und Kinder-Passwörter durch Eltern neu setzen.
const KID='@kids.study-hub.invalid';
const J={'content-type':'application/json','access-control-allow-origin':'*','access-control-allow-headers':'authorization, apikey, content-type, x-client-info','access-control-allow-methods':'POST, OPTIONS'};
const out=(b,status=200)=>new Response(JSON.stringify(b),{status,headers:J});
const fail=(error,status=400)=>out({error},status);
const s=(x,n)=>typeof x==='string'&&x.length<=n?x:'';
export async function handle(req,admin){
  if(req.method==='OPTIONS')return new Response('ok',{headers:J});
  if(req.method!=='POST')return fail('method',405);
  let b;try{const t=await req.text();if(t.length>4000)return fail('too large',413);b=JSON.parse(t)}catch{return fail('bad request')}
  if(!b||typeof b!=='object')return fail('bad request');
  const kindOf=async()=>{const {data,error}=await admin.rpc('check_code',{code:s(b.code,40)});if(error)throw error;return data};
  try{
    if(b.action==='check')return out({kind:await kindOf()});
    if(b.action==='signup'){
      const email=s(b.email,254).trim().toLowerCase(),password=s(b.password,72),name=s(b.name,40).trim(),kid=email.endsWith(KID);
      if(password.length<8)return fail('weak password');
      if(!name)return fail('bad name');
      if(kid?!/^[a-z0-9._-]{3,30}$/.test(email.slice(0,-KID.length)):!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))return fail(kid?'bad username':'bad email');
      const kind=await kindOf();
      if(kind==='invalid')return fail('invalid code',403);
      if(kid&&kind!=='student')return fail('bad email');
      const {error}=await admin.auth.admin.createUser({email,password,email_confirm:true,user_metadata:{name}});
      if(error)return error.code==='weak_password'?fail('weak password'):/registered|exists/i.test(error.code+' '+error.message)?fail('taken',409):(console.error(error.code,error.status),fail('server',500));
      return out({ok:true});
    }
    // Passwort vergessen: Adresse + Ersatzcode. Ob es die Adresse gibt, verrät die Antwort nicht.
    if(b.action==='recover'){
      const email=s(b.email,254).trim().toLowerCase(),code=s(b.code,40),password=s(b.password,72);
      if(password.length<8)return fail('weak password');
      if(!email||!code||email.endsWith(KID))return fail('wrong recovery',403);
      const c=await admin.rpc('check_recovery',{email,code});if(c.error)throw c.error;
      if(!c.data)return fail('wrong recovery',403);
      const u=await admin.auth.admin.updateUserById(c.data,{password});
      if(u.error)return u.error.code==='weak_password'?fail('weak password'):fail('server',500);
      const d=await admin.rpc('use_recovery',{person:c.data,code});if(d.error)throw d.error;
      return out({ok:true});
    }
    // Ab hier nur mit Anmeldung
    if(!['child_password','delete_child','close_account'].includes(b.action))return fail('unknown action');
    const {data,error}=await admin.auth.getUser((req.headers.get('authorization')||'').replace(/^Bearer /i,''));
    if(error||!data?.user)return fail('not signed in',401);
    const me=data.user.id,learner=s(b.learner,36);
    const rpc=async(f,a)=>{const r=await admin.rpc(f,a);if(r.error)throw r.error;return r.data};
    const drop=async id=>{const r=await admin.auth.admin.deleteUser(id);if(r.error&&r.error.status!==404)throw r.error};
    if(b.action==='child_password'){
      const password=s(b.password,72);if(password.length<8)return fail('weak password');
      const kid=await rpc('child_login',{parent:me,learner});if(!kid)return fail('not allowed',403);
      const u=await admin.auth.admin.updateUserById(kid,{password});
      if(u.error)return fail(u.error.code==='weak_password'?'weak password':'server');
      return out({ok:true});
    }
    // Zuerst die Zugänge, dann die Daten: Bricht es dazwischen ab, lässt es sich einfach wiederholen.
    if(b.action==='delete_child'){
      const kid=await rpc('child_login',{parent:me,learner});if(kid)await drop(kid);
      return await rpc('server_delete_learner',{parent:me,learner})?out({ok:true}):fail('not allowed',403);
    }
    const kids=await rpc('server_close_list',{person:me});if(!kids)return fail('not allowed',403);
    for(const k of kids)await drop(k);
    await rpc('server_close_families',{person:me});await drop(me);
    return out({ok:true});
  }catch(e){console.error(e?.code||e?.message||'error');return fail('server',500)}
}
