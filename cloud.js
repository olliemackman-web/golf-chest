'use strict';
/* Accounts + cloud saves over Supabase's REST API. Does nothing when config.js is blank. */
const Cloud = (() => {
  const SKEY = 'golfchest.session';
  const on = typeof CLOUD !== 'undefined' && !!(CLOUD.url && CLOUD.key), base = on ? CLOUD.url.replace(/\/+$/,'') : '';
  let ses = null; try { ses = JSON.parse(localStorage.getItem(SKEY)); } catch(e){}
  function setSes(j){
    ses = j ? {at:j.access_token, rt:j.refresh_token, exp:Date.now()+(j.expires_in||3600)*1000, uid:j.user.id,
               name:((j.user.user_metadata||{}).name)||'Golfer', email:j.user.email} : null;
    try { ses ? localStorage.setItem(SKEY, JSON.stringify(ses)) : localStorage.removeItem(SKEY); } catch(e){}
  }
  async function call(path, body, token, extra, keepalive){
    let r;
    try { r = await fetch(base+path, {method: body===undefined?'GET':'POST', keepalive:!!keepalive,
      headers:Object.assign({apikey:CLOUD.key,'Content-Type':'application/json'}, token?{Authorization:'Bearer '+token}:{}, extra),
      body: body===undefined?undefined:JSON.stringify(body)}); }
    catch(e){ throw Object.assign(new Error('Could not reach the server. Check your connection.'), {offline:true}); }
    const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch(e){}
    if (!r.ok) throw Object.assign(new Error((j && (j.msg||j.error_description||j.message||j.error)) || 'Something went wrong ('+r.status+')'), {status:r.status});
    return j;
  }
  async function token(){
    if (!ses) throw new Error('Not signed in');
    if (ses.exp - Date.now() < 60000){
      try { setSes(await call('/auth/v1/token?grant_type=refresh_token', {refresh_token:ses.rt})); }
      catch(e){ if (!e.offline){ setSes(null); e.expired = true; } throw e; }
    }
    return ses.at;
  }
  return {
    on, get user(){ return ses; },
    async signUp(email, pw, name){
      const j = await call('/auth/v1/signup', {email, password:pw, data:{name}});
      if (!j || !j.access_token) throw new Error('Account created, but it needs confirming by email first. Check your inbox, then log in.');
      setSes(j);
    },
    async signIn(email, pw){ setSes(await call('/auth/v1/token?grant_type=password', {email, password:pw})); },
    signOut(){ setSes(null); },
    async load(){ const rows = await call('/rest/v1/saves?select=data&user_id=eq.'+ses.uid, undefined, await token()); return rows && rows[0] ? rows[0].data : null; },
    async save(data, keepalive){ const t = await token();
      await call('/rest/v1/saves?on_conflict=user_id', {user_id:ses.uid, name:ses.name, data, updated_at:new Date().toISOString()}, t,
        {Prefer:'resolution=merge-duplicates,return=minimal'}, keepalive); }
  };
})();
