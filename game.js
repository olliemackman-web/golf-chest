'use strict';
/* ================= DATA ================= */
const RAR = ['Common','Uncommon','Rare','Epic','Legendary','Tour','Major','Champion','Hall of Fame','GOAT'];
const RCOL = ['#cfd3da','#8fe39b','#7fd4f7','#b996f7','#f7b55c','#55dcbc','#f57f94','#f6dc62','#f67fe2','#c9b8ff'];
const RMULT = [1,1.6,2.5,4,6.5,10,16,25,40,65];
const SLOTS = ['bag','driver','irons','putter','glove','hat','outfit','ball'];
const SLOTNAME = {bag:'Bag',driver:'Driver',irons:'Irons',putter:'Putter',glove:'Glove',hat:'Hat',outfit:'Outfit',ball:'Ball'};
const BONUS = {pure:'Pure strike chance',coins:'Coins',keys:'Bonus key chance'};

const PERSONAS = {
  hitter:{name:'Big Hitter',art:'p_hitter',prop:'driver',col:'#d9634a',tile:'#f08a3c',desc:'Raw distance off the tee.',
    bonus:l=>`+${l*3}% Distance`,
    passives:[[5,'Pure strikes fly 1.75× instead of 1.5×'],[10,'+10% Distance'],[20,'Every 5th shot is a guaranteed pure strike'],[30,'+25% Distance']]},
  sharp:{name:'Sharpshooter',art:'p_sharp',prop:'target',col:'#6fa85a',tile:'#a8dc8a',desc:'Finds the sweet spot.',
    bonus:l=>`+${l}% Pure strike chance, +${l}% Distance`,
    passives:[[5,'Swing sweet spot is 40% wider'],[10,'Pure strikes award +1 key'],[20,'Pure strikes fly 2× instead of 1.5×'],[30,'+15% Pure strike chance']]},
  hustler:{name:'Hustler',art:'p_hustler',prop:'coins',col:'#d9a52f',tile:'#ffe08a',desc:'Turns yards into cash.',
    bonus:l=>`+${l*4}% Coins`,
    passives:[[5,'Items sell for 25% more'],[10,'Chest upgrades cost 10% less'],[20,'10% chance for double coins on a shot'],[30,'+50% Coins']]},
  lucky:{name:'Lucky Charm',art:'p_lucky',prop:'clover',col:'#8a72d0',tile:'#c9b8ff',desc:'Keys and rare finds.',
    bonus:l=>`+${l*2}% Bonus key chance`,
    passives:[[5,'5% chance a chest item is one rarity higher'],[10,'+1 key every time you beat the flag'],[20,'10% chance a chest costs no key'],[30,'12% chance a chest item is one rarity higher']]}
};
const CADDY = {
  power:{name:'Driving Power',ic:'driver',per:2,max:100,txt:v=>`+${v}% distance`},
  coins:{name:'Course Earnings',ic:'coin',per:3,max:100,txt:v=>`+${v}% coins`},
  keys:{name:'Key Finder',ic:'key',per:1.5,max:40,txt:v=>`+${v}% bonus key chance`},
  pure:{name:'Swing Coach',ic:'target',per:0.5,max:40,txt:v=>`+${v}% pure strike chance`},
  sell:{name:'Pro Shop Contacts',ic:'tag',per:5,max:40,txt:v=>`+${v}% item sell value`},
  pace:{name:'Pace of Play',ic:'watch',per:3,max:15,txt:v=>`${v}% faster shots`}
};
const TICKETS = 5;

/* ================= STATE ================= */
const SAVE = 'golfchest.v1';
const fresh = () => ({
  coins:0, keys:10, sp:0, rangeLvl:1, pips:0, best:0, shots:0,
  chestLvl:1, chestSeg:0, openN:1, auto:false, autoChest:false,
  items:{}, queue:[],
  persona:{sel:'hitter', lv:{hitter:1,sharp:1,hustler:1,lucky:1}},
  caddy:{power:0,coins:0,keys:0,pure:0,sell:0,pace:0},
  tickets:TICKETS, day:'', ts:0
});
let S = fresh(), playing = false, dirty = false;
function adopt(j){ const f = fresh(); S = j ? Object.assign(f, j, {
  persona:{sel:(j.persona&&j.persona.sel)||'hitter', lv:Object.assign(f.persona.lv, j.persona&&j.persona.lv)},
  caddy:Object.assign(f.caddy, j.caddy)}) : f; }
const saveKey = () => Cloud.user ? SAVE+'.'+Cloud.user.uid : SAVE;
const readLocal = k => { try { return JSON.parse(localStorage.getItem(k)); } catch(e){ return null; } };
function save(){ if (!playing) return; S.ts = Date.now(); dirty = true; try{ localStorage.setItem(saveKey(), JSON.stringify(S)); }catch(e){} }
function pushCloud(keepalive){
  if (!playing || !dirty || !Cloud.user) return Promise.resolve();
  dirty = false;
  return Cloud.save(S, keepalive).catch(e => { dirty = true; if (e.expired) showAuth('Your session ended. Please log in again.'); });
}
setInterval(pushCloud, 8000);
document.addEventListener('visibilitychange', () => { if (document.hidden) pushCloud(true); });
const today = () => new Date().toDateString();
function checkDay(){ if (S.day !== today()) { S.day = today(); S.tickets = TICKETS; } }

/* ================= HELPERS ================= */
const $ = id => document.getElementById(id);
const rnd = (a,b) => a + Math.random()*(b-a);
const rint = (a,b) => Math.floor(rnd(a,b+1));
function fmt(n){
  n = Math.floor(n);
  if (n < 1000) return ''+n;
  const u = ['k','M','B','T','Q']; let i = -1;
  while (n >= 1000 && i < u.length-1) { n /= 1000; i++; }
  return (n < 10 ? n.toFixed(2) : n < 100 ? n.toFixed(1) : n.toFixed(0)) + u[i];
}
function toast(t){ const d = document.createElement('div'); d.className='toast'; d.innerHTML=t; $('toasts').append(d); setTimeout(()=>d.remove(),2300); }
const rarBg = r => `background-color:${RCOL[r]}`;

/* ================= STATS ================= */
function mods(){
  const m = {dist:1,pure:0.05,pureMult:1.5,coins:1,keyCh:0,sell:1,pace:1,sweet:1,rarLuck:0,chestDisc:1,dbl:0,freeKey:0,pureKey:0,flagKey:0,every5:false};
  for (const s of SLOTS){ const it = S.items[s]; if (!it || !it.bt) continue;
    if (it.bt==='pure') m.pure += it.bv/100; if (it.bt==='coins') m.coins += it.bv/100; if (it.bt==='keys') m.keyCh += it.bv/100; }
  const c = S.caddy;
  m.dist += c.power*CADDY.power.per/100; m.coins += c.coins*CADDY.coins.per/100; m.keyCh += c.keys*CADDY.keys.per/100;
  m.pure += c.pure*CADDY.pure.per/100; m.sell += c.sell*CADDY.sell.per/100; m.pace = 1 - c.pace*CADDY.pace.per/100;
  const p = S.persona.sel, l = S.persona.lv[p];
  if (p==='hitter'){ m.dist += l*.03; if(l>=5)m.pureMult=1.75; if(l>=10)m.dist+=.1; if(l>=20)m.every5=true; if(l>=30)m.dist+=.25; }
  if (p==='sharp'){ m.pure += l*.01; m.dist += l*.01; if(l>=5)m.sweet=1.4; if(l>=10)m.pureKey=1; if(l>=20)m.pureMult=2; if(l>=30)m.pure+=.15; }
  if (p==='hustler'){ m.coins += l*.04; if(l>=5)m.sell+=.25; if(l>=10)m.chestDisc=.9; if(l>=20)m.dbl=.1; if(l>=30)m.coins+=.5; }
  if (p==='lucky'){ m.keyCh += l*.02; if(l>=5)m.rarLuck=.05; if(l>=10)m.flagKey=1; if(l>=20)m.freeKey=.1; if(l>=30)m.rarLuck=.12; }
  return m;
}
const gearPower = () => SLOTS.reduce((a,s)=>a+(S.items[s]?S.items[s].pw:0),0);
const baseDist = () => (80 + gearPower()) * mods().dist;
const target = n => Math.round(60 + 40*Math.pow(n,1.6)*Math.pow(1.045,n));

/* ================= CHEST ================= */
const MAXCHEST = 30;
function rates(L){
  const mu = (L-1)*0.29, w = RAR.map((_,r)=>Math.exp(-Math.pow(r-mu,2)/1.1));
  const t = w.reduce((a,b)=>a+b,0);
  let p = w.map(x=>Math.round(x/t*1000)/10);
  p = p.map(x=>x<0.1?0:x);
  const mx = p.indexOf(Math.max(...p)); p[mx] = Math.round((p[mx] + 100 - p.reduce((a,b)=>a+b,0))*10)/10;
  return p;
}
const segCost = () => Math.round(150*Math.pow(1.55,S.chestLvl-1)*mods().chestDisc);
const openOpts = () => [1].concat(S.chestLvl>=3?[3]:[], S.chestLvl>=6?[5]:[], S.chestLvl>=10?[10]:[]);
const chestSprite = () => 'chest'+Math.min(5, Math.floor((S.chestLvl-1)/5));
function genItem(m){
  const p = rates(S.chestLvl); let x = Math.random()*100, r = 0;
  for (let i=0;i<p.length;i++){ if (x < p[i]) { r=i; break; } x -= p[i]; }
  if (Math.random() < m.rarLuck) r = Math.min(9, r+1);
  const lv = Math.max(1, S.rangeLvl + rint(-2,1));
  const it = {slot:SLOTS[rint(0,7)], r, lv, pw:Math.round(6*Math.pow(lv,1.6)*RMULT[r]*rnd(.9,1.1))};
  if (r>=1){ it.bt = ['pure','coins','keys'][rint(0,2)]; it.bv = +(r*({pure:.5,coins:1.5,keys:.6}[it.bt])).toFixed(1); }
  return it;
}
const sellVal = it => Math.round(5*Math.pow(it.lv,1.3)*RMULT[it.r]*mods().sell);
function equip(it){ const old = S.items[it.slot]; if (old) S.coins += sellVal(old); S.items[it.slot] = it; }
function openChests(){
  if (S.queue.length){ showQueue(); return; }
  const n = Math.min(S.openN, S.keys);
  if (n < 1){ toast(`No keys ${ic('key')} — hit some balls!`); return; }
  $('openBtn').classList.remove('shake'); void $('openBtn').offsetWidth; $('openBtn').classList.add('shake');
  const m = mods(); let eq = 0, gold = 0;
  for (let i=0;i<n;i++){
    if (Math.random() >= m.freeKey) S.keys--;
    const it = genItem(m);
    if (S.autoChest){
      const cur = S.items[it.slot];
      if (!cur || it.pw > cur.pw){ if (cur) gold += sellVal(cur); equip(it); eq++; }
      else { const v = sellVal(it); S.coins += v; gold += v; }
    } else S.queue.push(it);
  }
  if (S.autoChest) toast(`Opened ${n}: ${eq} equipped, +${fmt(gold)} ${ic('coin')}`);
  save(); render();
  if (S.queue.length) showQueue();
}
function itemCard(it, tag, cls=''){
  if (!it) return `<div class="item"><div class="ico"></div><div class="inf"><span class="tag">${tag}</span><br>Empty slot</div></div>`;
  return `<div class="item ${cls}"><div class="ico r${it.r}" style="${rarBg(it.r)}">${ic(it.slot)}</div><div class="inf">
    <span class="tag">${tag}</span><br><b>${RAR[it.r]} ${SLOTNAME[it.slot]}</b> · Lv. ${it.lv}<br>
    ${ic('n_range')} Power ${fmt(it.pw)}${it.bt?`<br>+${it.bv}% ${BONUS[it.bt]}`:''}</div></div>`;
}
function showQueue(){
  const it = S.queue[0]; if (!it){ closeModal(); return; }
  const cur = S.items[it.slot], d = it.pw - (cur?cur.pw:0);
  modal(`<h3>New ${SLOTNAME[it.slot]}! ${S.queue.length>1?`<small>(${S.queue.length} left)</small>`:''}</h3>
    ${itemCard(it,'New','new')}
    <p class="delta ${d>=0?'upg':'dng'}">${d>=0?'▲ +':'▼ −'}${fmt(Math.abs(d))} Power</p>
    ${itemCard(cur,'Equipped')}
    <div class="row"><button class="btn red st" id="qSell">Sell<small>+${fmt(sellVal(it))} ${ic('coin')}</small></button>
    <button class="btn green st" id="qEquip">Equip${cur?`<small>old sells +${fmt(sellVal(cur))} ${ic('coin')}</small>`:''}</button></div>`, true);
  $('qSell').onclick = () => { S.coins += sellVal(it); S.queue.shift(); save(); render(); showQueue(); };
  $('qEquip').onclick = () => { equip(it); S.queue.shift(); save(); render(); showQueue(); };
}
function showChestUpgrade(){
  const L = S.chestLvl, a = rates(L), max = L >= MAXCHEST, b = max ? a : rates(L+1), cost = segCost();
  const unlock = {3:'Open ×3',6:'Open ×5',10:'Open ×10'}[L+1];
  modal(`<div class="ribbon"><h3>Chest Drop Rates</h3></div>
    <table class="rates"><tr><th></th><th>Level ${L}</th><th class="nx">${max?'MAX':'Level '+(L+1)}</th></tr>
    ${RAR.map((n,r)=>`<tr><td class="rn" style="color:${RCOL[r]}">${n}</td><td class="r r${r} st" style="${rarBg(r)}">${a[r]}%</td><td class="n r${r} st" style="${rarBg(r)}">${b[r]}%</td></tr>`).join('')}</table>
    ${unlock?`<p class="delta upg">Level ${L+1} unlocks ${unlock}</p>`:''}
    ${max?'<p class="delta">Chest is max level</p>':`<div class="sub">Upgrade Chest Level</div>
    <div class="row" style="justify-content:center"><button class="btn yellow st" id="upChest" style="flex:0 0 62%" ${S.coins<cost?'disabled':''}><span class="cost">${ic('coin')} ${fmt(cost)}</span></button></div>
    <div class="segs">${[0,1,2].map(i=>`<i class="${i<S.chestSeg?'on':''}"></i>`).join('')}</div>`}`);
  if (!max) $('upChest').onclick = () => {
    if (S.coins < cost) return;
    S.coins -= cost; S.chestSeg++;
    if (S.chestSeg >= 3){ S.chestSeg = 0; S.chestLvl++; toast(`Chest upgraded to Level ${S.chestLvl}!`); }
    save(); render(); showChestUpgrade();
  };
}

/* ================= MODAL ================= */
function modal(html, noClose){
  $('modalBox').innerHTML = html + (noClose ? '' : `<button class="btn red x" id="mx">${ic('cross')}</button>`);
  $('modal').classList.remove('hidden');
  if (!noClose) $('mx').onclick = closeModal;
}
function closeModal(){ $('modal').classList.add('hidden'); $('modalBox').innerHTML=''; putt = null; }

/* ================= RENDER (DOM) ================= */
function render(){
  checkDay();
  const P = PERSONAS[S.persona.sel];
  $('coins').textContent = fmt(S.coins); $('sp').textContent = fmt(S.sp); $('keys').textContent = fmt(S.keys);
  $('bagPower').textContent = fmt(baseDist()); $('best').textContent = fmt(S.best);
  $('avatar').innerHTML = ic(P.art); $('avatar').style.background = P.tile; $('pname').textContent = Cloud.user ? Cloud.user.name : P.name;
  $('rangeLvl').textContent = S.rangeLvl; $('target').textContent = fmt(target(S.rangeLvl));
  $('pips').innerHTML = [0,1,2].map(i=>ic(i<S.pips?'pip1':'pip0')).join('');
  $('chestLvl').textContent = S.chestLvl; $('chestArt').innerHTML = ic(chestSprite());
  if (!openOpts().includes(S.openN)) S.openN = 1;
  $('openN').textContent = S.openN;
  $('openBtn').classList.toggle('nokeys', S.keys < 1 && !S.queue.length);
  $('autoBtn').innerHTML = `<span class="st">Auto</span><b class="st">${S.auto?'On':'Off'}</b>`; $('autoBtn').classList.toggle('on', S.auto);
  $('autoChestBtn').innerHTML = `Auto ${S.autoChest?'On':'Off'}`; $('autoChestBtn').classList.toggle('on', S.autoChest);
  $('gear').innerHTML = SLOTS.map(s=>{ const it = S.items[s];
    return it ? `<div class="slot r${it.r}" data-slot="${s}" style="${rarBg(it.r)}">${ic(s)}<span class="lv st">Lv. ${it.lv}</span></div>`
              : `<div class="slot empty" data-slot="${s}">${ic(s)}<span class="nm">${SLOTNAME[s]}</span></div>`; }).join('');
  renderPractice(); renderPersona(); renderCaddy();
}
function renderPractice(){
  $('practiceCards').innerHTML = `
    <div class="card"><div class="hd st" style="background:#4fae62">Putting Green</div><div class="art wide">${ic('a_green')}</div>
      <p>3 putts. Hole out for the most skill points.</p><span class="tix st" style="background:#4fae62">${ic('ticket')} ${S.tickets}/${TICKETS}</span>
      <button class="btn yellow st" id="playPutt" ${S.tickets<1?'disabled':''}>Play</button></div>
    <div class="card locked"><div class="hd st" style="background:#d9a52f">Bunker Shots</div><div class="art wide">${ic('a_bunker')}</div><p>Coming soon</p>
      <span class="tix st">${ic('lock')} Locked</span></div>`;
  $('playPutt').onclick = startPutt;
}
function renderPersona(){
  $('personaCards').innerHTML = Object.entries(PERSONAS).map(([k,p])=>{ const l = S.persona.lv[k], sel = S.persona.sel===k;
    return `<div class="card ${sel?'sel':''}">${sel?`<span class="selmark">${ic('check')}</span>`:''}
    <div class="hd st" style="background:${p.col}">${p.name}<small>Lv.${l}</small></div>
    <div class="art"><span class="duo">${ic(p.art)}${ic(p.prop,'prop')}</span></div>
    <div class="skills">${p.passives.map(([lv])=>`<span class="${l>=lv?'on':''}">${l>=lv?ic('check'):ic('lock')+`<small class="st">Lv.${lv}</small>`}</span>`).join('')}</div>
    <button class="btn yellow st" data-persona="${k}" style="margin-top:4px">Inspect</button></div>`; }).join('');
}
const personaCost = l => 10 + l*5;
function showPersona(k){
  const p = PERSONAS[k], l = S.persona.lv[k], cost = personaCost(l), sel = S.persona.sel===k;
  modal(`<div class="spline" style="margin-bottom:8px">${ic('star')} ${fmt(S.sp)} skill points</div>
    <div class="pHead ${sel?'':'unsel'}"><div class="face" style="background:${p.tile}">${ic(p.art)}</div><div><b>${p.name}</b> · Lv.${l}
    <div>Persona bonus:</div><div class="bn">${p.bonus(l)}</div><small>Next: ${p.bonus(l+1)}</small></div></div>
    <div class="row"><button class="btn yellow st" id="pUp" ${S.sp<cost?'disabled':''}>Level Up<small><span class="cost">${ic('star')} ${cost}</span></small></button>
    <button class="btn ${sel?'':'green'} st" id="pSel" ${sel?'disabled style="color:#fff"':''}>${sel?'Selected':'Select'}</button></div>
    <div class="sub">Passive Skills</div>
    ${p.passives.map(([lv,t])=>`<div class="passive ${l>=lv?'':'off'}"><span>${l>=lv?ic('check'):ic('lock')+'Lv.'+lv}</span>${t}</div>`).join('')}
    <p class="note dim" style="font-size:13px;margin-top:8px">Only your selected persona's bonuses are active.</p>`);
  $('pUp').onclick = () => { if (S.sp<cost) return; S.sp -= cost; S.persona.lv[k]++; save(); render(); showPersona(k); };
  $('pSel').onclick = () => { S.persona.sel = k; save(); render(); showPersona(k); };
}
const caddyCost = l => 10 + l*6;
function renderCaddy(){
  const tot = Object.values(S.caddy).reduce((a,b)=>a+b,0);
  $('caddyBody').innerHTML = `<div class="caddyHead"><div class="face">${ic('caddy')}</div><div><b>Your Caddy · Lv.${tot+1}</b>
    <small>Spend skill points from Practice to boost every shot.</small><span class="spline">${ic('star')} ${fmt(S.sp)}</span></div></div>` +
    Object.entries(CADDY).map(([k,c])=>{ const l = S.caddy[k], max = l>=c.max, cost = caddyCost(l);
      return `<div class="up"><div class="ic">${ic(c.ic)}</div><div class="tx"><b>${c.name} <small>Lv.${l}</small></b>
        <em>${c.txt(+(l*c.per).toFixed(1))}</em>${max?'':` → ${c.txt(+((l+1)*c.per).toFixed(1))}`}</div>
        <button class="btn yellow st" data-caddy="${k}" ${max||S.sp<cost?'disabled':''}>${max?'MAX':ic('star')+' '+cost}</button></div>`; }).join('');
}

/* ================= PIXEL DRAWING HELPERS ================= */
let G = null;   // current 2d context (low-res; CSS scales it up with crisp pixels)
const R = (x,y,w,h,c) => { G.fillStyle = c; G.fillRect(Math.round(x), Math.round(y), w, h); };
const D = (n,x,y) => G.drawImage(SP[n].c, Math.round(x), Math.round(y));
function ell(x0,y0,rx,ry,c){ x0=Math.round(x0); y0=Math.round(y0);
  for (let dy=-ry; dy<=ry; dy++){ const hw = Math.round(rx*Math.sqrt(Math.max(0,1-(dy*dy)/((ry+.5)*(ry+.5))))); R(x0-hw, y0+dy, hw*2, 1, typeof c==='function'?c(y0+dy):c); } }
function ptxt(s,x,y,c){ for (const ch of s){ const b = DIG[ch]; if (b) for (let i=0;i<15;i++) if (b[i]==='1') R(x+i%3, y+Math.floor(i/3), 1, 1, c); x += 4; } }
function drawBall(x,y){ x=Math.round(x); y=Math.round(y); R(x-2,y-1,5,3,K); R(x-1,y-2,3,5,K); R(x-1,y-1,3,3,'#fff'); R(x+1,y+1,1,1,'#cfd6de'); }
const signFmt = n => n < 1000 ? ''+n : n < 1e6 ? (+(n/1000).toFixed(1))+'k' : (+(n/1e6).toFixed(1))+'M';

/* ================= RANGE (canvas) ================= */
const cv = $('range'), cx = cv.getContext('2d');
let W = 0, H = 0, SC = 3;      // W,H are in art pixels
function resize(){ const r = $('rangeWrap').getBoundingClientRect(); if (!r.width) return;
  SC = r.width >= 440 ? 4 : 3; W = Math.ceil(r.width/SC); H = Math.ceil(r.height/SC); cv.width = W; cv.height = H; }
window.addEventListener('resize', resize);
const hash = n => { const x = Math.sin(n*127.1+311.7)*43758.5453; return x - Math.floor(x); };
// shot: {st:'idle'|'meter'|'swing'|'fly'|'done', t, dist, pure, T}
let shot = {st:'idle', t:0}, idleT = 0, meterT = 0;
function meterPos(){ const p = (meterT/1.1)%2; return p<1?p:2-p; }
function zone(){ const w = 0.07*mods().sweet; return [0.78-w, 0.78+w]; }
function swingTap(){
  if (shot.st==='idle'){
    shot = {st:'meter', t:0}; meterT = 0;
    const [a,b] = zone(); $('zone').style.left = a*100+'%'; $('zone').style.width = (b-a)*100+'%';
    $('meter').classList.add('on'); $('swingBtn').textContent = 'HIT!'; $('shotResult').innerHTML='';
  } else if (shot.st==='meter'){
    const p = meterPos(), [a,b] = zone(), perfect = p>=a && p<=b;
    launch(perfect ? 1.1 : 1 - Math.min(.2, Math.abs(p-.78)*.45), perfect);
  }
}
function launch(q, perfect){
  const m = mods(); S.shots++;
  const pure = Math.random() < m.pure + (perfect?.15:0) || (m.every5 && S.shots%5===0);
  const dist = (80+gearPower())*m.dist*q*(pure?m.pureMult:1);
  shot = {st:'swing', t:0, dist, pure, perfect, T:(2.2+Math.min(2,Math.log10(dist/100+1)))*m.pace};
  $('meter').classList.remove('on'); $('swingBtn').textContent = 'SWING'; $('shotResult').innerHTML='';
}
function finishShot(){
  const m = mods(), d = shot.dist, tg = target(S.rangeLvl);
  let coins = Math.round(d*.4*m.coins); const dbl = Math.random() < m.dbl; if (dbl) coins *= 2;
  let keys = 1 + Math.min(4, Math.floor(d/(tg/2)));
  if (Math.random() < m.keyCh) keys++;
  if (shot.pure) keys += m.pureKey;
  let extra = '';
  if (d >= tg){
    keys += m.flagKey; S.pips++;
    while (d >= target(S.rangeLvl+2)) { S.rangeLvl++; }
    if (S.pips >= 3){ S.pips = 0; S.rangeLvl++; keys += 5; extra = `<br>${ic('up')} Range ${S.rangeLvl}! +5 ${ic('key')}`; }
  }
  S.coins += coins; S.keys += keys; if (d > S.best) S.best = d;
  const head = [shot.pure?'PURE STRIKE!':shot.perfect?'Perfect tempo!':'', d>=tg?`${ic('flag')} Beat the flag!`:''].filter(Boolean).join(' ');
  $('shotResult').innerHTML = `${head?`<span class="hl">${head}</span><br>`:''}+${fmt(coins)}${ic('coin')}${dbl?' ×2':''} &nbsp;+${keys}${ic('key')}${extra}`;
  save(); render();
}
function ballAt(t){ // [x, height] in art pixels (1 px = 1 yard)
  const d = shot.dist, u = Math.max(0, Math.min(1, t/shot.T)), ap = Math.min(H*.5, 12+d*.12);
  if (u < .7){ const k = u/.7; return [d*.85*k, 4*ap*k*(1-k)]; }
  if (u < .85){ const k = (u-.7)/.15; return [d*(.85+.08*k), 4*ap*.14*k*(1-k)]; }
  const k = (u-.85)/.15; return [d*(.93+.07*(1-(1-k)*(1-k))), 0];
}
function niceStep(v){ const p = Math.pow(10, Math.floor(Math.log10(v))), f = v/p; return (f<1.5?1:f<3.5?2.5:f<7.5?5:10)*p; }
const SKY = ['#62b8ee','#78c4f2','#90d0f5','#aadcf8','#c6e9fb','#e0f4fd'];
function drawRange(now){
  if (!W) { resize(); if (!W) return; }
  G = cx; G.imageSmoothingEnabled = false;
  const gy = Math.round(H*.68), tee = Math.round(W*.34), flying = shot.st==='fly' || shot.st==='done';
  let bx = 0, bh = 0; if (flying) [bx,bh] = ballAt(shot.t);
  const cam = Math.max(0, Math.round(bx - W*.22));
  // sky
  const bandH = Math.ceil(gy/SKY.length); SKY.forEach((c,i)=>R(0,i*bandH,W,bandH,c));
  D('sun', W-22, 5);
  for (let i=-1;i<4;i++){ const cw = 78, n = Math.floor(cam*.08/cw)+i; D(n&1?'cloud2':'cloud1', n*cw - cam*.08 + hash(n)*30, 3+hash(n+9)*gy*.34); }
  // hills
  for (let x=0;x<W;x++){ let wx = x+cam*.2, y = gy-17-Math.round(Math.sin(wx*.035)*7+Math.sin(wx*.083+2)*4); R(x,y,1,gy-y,'#8fd0a2'); R(x,y,1,1,'#aee0ba');
    wx = x+cam*.45; y = gy-7-Math.round(Math.sin(wx*.05+1)*4+Math.sin(wx*.117)*2); R(x,y,1,gy-y,'#6cbf7a'); R(x,y,1,1,'#88d293'); }
  // fairway with mowing stripes
  R(0,gy,W,H-gy,'#56b65d');
  for (let n=Math.floor((cam-tee)/22)-1; n*22+tee-cam < W; n++) if (!(n&1)) R(n*22+tee-cam, gy, 22, H-gy, '#62c469');
  R(0,gy,W,1,'#8ee092');
  // bunkers, ponds, trees
  const cw = 150, fy = gy + Math.round((H-gy)*.48), fr = Math.max(3, Math.round((H-gy)*.19));
  for (let n=Math.max(1,Math.floor(cam/cw)-1); n*cw-cam < W+80; n++){
    const x = Math.round(n*cw - cam + tee + hash(n)*70), k = hash(n*3+1), rx = Math.round(16+hash(n+5)*14);
    if (k < .26){ ell(x,fy,rx,fr,'#c9ae62'); ell(x,fy+1,rx-1,fr-1,'#f0dc9a'); for (let j=0;j<5;j++) R(x-rx*.6+hash(n+j*7)*rx*1.2, fy-fr*.4+hash(n*j+3)*fr, 1, 1, '#d4bb6e'); }
    else if (k < .46){ ell(x,fy,rx+4,fr,'#3382b8'); ell(x,fy+1,rx+3,fr-1,'#56b0e6'); R(x-rx*.5,fy-1,5,1,'#c6e9fb'); R(x+2,fy+2,4,1,'#c6e9fb'); R(x-rx*.2,fy+fr*.5,3,1,'#8fd0f5'); }
    else if (k < .86){ const cnt = 1+Math.floor(hash(n+2)*3); for (let j=0;j<cnt;j++){ const t = hash(n*5+j)>.5?'tree2':'tree1'; D(t, x+j*15-10, gy+2-SP[t].h); } }
    else D('bush', x-8, gy-8);
  }
  // distance signs
  const tg = target(S.rangeLvl), step = niceStep(tg/3);
  for (let n=Math.max(1,Math.floor(cam/step)); n*step-cam < W; n++){ const x = n*step - cam + tee, s = signFmt(n*step), bw = s.length*4+3;
    R(x-1,gy-5,3,7,K); R(x,gy-5,1,6,'#b89b68'); R(x-(bw>>1)-1,gy-14,bw+2,9,K); R(x-(bw>>1),gy-13,bw,7,'#fff'); ptxt(s, x-(bw>>1)+2, gy-12, K); }
  // target flag
  { const x = Math.round(tg - cam + tee); if (x > -20 && x < W+20){ R(x-1,gy-27,3,30,K); R(x,gy-26,1,28,'#f2f2f2'); D((Math.floor(now/260)&1)?'flagB':'flagA', x, gy-28); R(x-3,gy+2,7,2,K); } }
  // tee box + golfer
  const gx = tee - cam;
  if (gx > -70){
    R(gx-25,gy,36,4,K); R(gx-24,gy,34,3,'#2f7a3b'); R(gx-24,gy,34,1,'#48b060'); D('bucket', gx-38, gy-9);
    let a;
    if (shot.st==='meter') a = -0.4 - meterPos()*2.2;
    else if (shot.st==='swing') a = -2.6 + (shot.t/.22)*4.6;
    else if (flying) a = 2.0;
    else a = Math.sin(now/450)*.07;
    const hat = S.items.hat ? RCOL[S.items.hat.r] : '#ffffff', fit = S.items.outfit ? RCOL[S.items.outfit.r] : '#e8483f';
    G.drawImage(golfer(a,hat,fit), gx-TEE_DX-28, gy-46);
    if (!flying) R(gx,gy-1,1,2,'#e8483f');
  }
  // ball + trail
  if (flying){
    if (shot.st==='fly') for (let k=7;k>=1;k--){ const [tx,th] = ballAt(shot.t-k*.03); if (th <= 0 && bh <= 0) continue;
      R(tee+tx-cam, gy-2-th, shot.pure&&k<4?2:1, shot.pure&&k<4?2:1, shot.pure ? (k<3?'#fff3b0':k<5?'#ffc93a':'#ff8a3a') : (k<4?'#ffffff':'#ffffffaa')); }
    R(tee+bx-cam-2, gy+1, 5, 1, '#00000033');
    const u = shot.t/shot.T; if (shot.st==='fly' && u>.7 && u<.8){ const lx = tee+shot.dist*.85-cam, s = Math.round((u-.7)*60);
      R(lx-2-s,gy-1-(s>>1),2,1,'#e8f6d8'); R(lx+1+s,gy-1-(s>>1),2,1,'#e8f6d8'); R(lx,gy-2-s,1,1,'#e8f6d8'); }
    drawBall(tee+bx-cam, gy-2-bh);
  } else drawBall(gx, gy-4);
  // rough in the foreground
  for (let x=0;x<W;x++){ const wx = x+cam, th = 3+Math.floor(hash(Math.floor(wx/2))*3); R(x,H-th,1,th,'#3c9648');
    if (hash(wx*7.31) > .975) R(x,H-th-1,1,1, hash(wx)>.5?'#ffe14a':'#ffffff'); }
  $('distLabel').textContent = flying ? fmt(bx) + ' yd' : '';
}
function tick(dt){
  if (shot.st==='idle'){ idleT += dt; if (S.auto && idleT > .35) launch(rnd(.92,1), false); }
  else if (shot.st==='meter'){ meterT += dt; $('mark').style.left = meterPos()*100+'%'; }
  else if (shot.st==='swing'){ shot.t += dt; if (shot.t >= .22){ shot.st='fly'; shot.t = 0; } }
  else if (shot.st==='fly'){ shot.t += dt; if (shot.t >= shot.T){ shot.t = shot.T; shot.st='done'; shot.hold = 0; finishShot(); } }
  else if (shot.st==='done'){ shot.hold += dt; if (shot.hold > (S.auto?.8:1.3)*mods().pace){ shot = {st:'idle',t:0}; idleT = 0; if (S.auto) $('shotResult').innerHTML=''; } }
}

/* ================= PUTTING ================= */
let putt = null;
const pmsg = h => { $('puttMsg').innerHTML = h; };
function startPutt(){
  if (S.tickets < 1) return;
  modal(`<h3>Putting Green</h3><p class="msg" id="puttMsg"></p><canvas id="putt"></canvas>
    <p class="msg" id="puttScore">Putt 1 of 3 · ${ic('star')} 0</p>`);
  const c = $('putt'), cw = c.getBoundingClientRect().width, ch = Math.min(400, window.innerHeight*.48);
  c.style.height = ch+'px'; const w = Math.ceil(cw/3), h = Math.ceil(ch/3); c.width = w; c.height = h;
  putt = {c, g:c.getContext('2d'), w, h, n:0, sp:0};
  newPutt();
  c.onpointerdown = puttTap;
}
function newPutt(){
  const p = putt; p.st = 'aim'; p.t = 0; p.bx = Math.round(p.w/2); p.by = p.h-14;
  p.hx = Math.round(p.w/2 + rnd(-.28,.28)*p.w); p.hy = Math.round(rnd(.2,.5)*p.h); p.speed = 1 + p.n*.25;
  pmsg('Tap to set your aim');
}
function puttTap(){
  const p = putt; if (!p) return;
  if (p.st==='aim'){ p.ang = puttAim(); p.st='power'; p.t = 0; pmsg('Tap to set your power'); }
  else if (p.st==='power'){
    p.pow = puttPow(); p.st='roll'; p.t = 0;
    const len = p.pow*p.h*.95, dx = Math.sin(p.ang), dy = -Math.cos(p.ang);
    const hd = Math.hypot(p.hx-p.bx, p.hy-p.by), proj = (p.hx-p.bx)*dx + (p.hy-p.by)*dy;
    const perp = Math.abs((p.hx-p.bx)*dy - (p.hy-p.by)*dx);
    p.holed = perp < 3.2 && len >= proj && len <= hd*1.35;
    p.len = p.holed ? proj : len; p.dx = dx; p.dy = dy;
    pmsg('…');
  }
}
const tri = t => { const p = t%2; return p<1?p:2-p; };
const puttAim = () => (tri(putt.t*putt.speed*.9)-.5)*1.0;
const puttPow = () => tri(putt.t*putt.speed*1.1);
function tickPutt(dt){
  const p = putt; if (!p || !document.body.contains(p.c)) { putt = null; return; }
  p.t += dt; G = p.g; const w = p.w, h = p.h;
  R(0,0,w,h,'#3c9648');
  for (let i=0;i<60;i++) R(hash(i)*w, hash(i+50)*h, 1, 2, '#33853f');
  ell(w/2,h/2,Math.round(w*.47),Math.round(h*.47),'#4aa855');
  ell(w/2,h/2,Math.round(w*.47)-2,Math.round(h*.47)-2, y => (Math.floor(y/7)&1) ? '#5fc267' : '#69cc70');
  R(p.hx-2,p.hy-2,5,1,K); R(p.hx-3,p.hy-1,7,2,K); R(p.hx-2,p.hy+1,5,1,K);
  R(p.hx-1,p.hy-22,3,22,K); R(p.hx,p.hy-21,1,21,'#f2f2f2'); D((Math.floor(p.t*4)&1)?'flagB':'flagA', p.hx, p.hy-23);
  let x = p.bx, y = p.by, show = true;
  if (p.st==='aim' || p.st==='power'){
    const a = p.st==='aim' ? puttAim() : p.ang;
    for (let s=6; s<h*.5; s+=5){ const dx = x+Math.sin(a)*s, dy = y-Math.cos(a)*s; R(dx-1,dy-1,3,3,K); R(dx,dy,1,1,'#fff'); }
  }
  if (p.st==='power'){
    const v = puttPow(), bh = Math.round(h*.6), bx = w-11, by = Math.round(h*.2), f = Math.round(bh*v);
    R(bx-1,by-1,8,bh+2,K); R(bx,by,6,bh,'#3a3329');
    for (let i=0;i<f;i++){ const q = i/bh; R(bx, by+bh-1-i, 6, 1, q<.55?'#58d868':q<.8?'#fcc419':'#f0625f'); }
    R(bx,by+bh-f,6,1,'#fff');
  }
  if (p.st==='roll' || p.st==='rest'){
    const u = p.st==='rest' ? 1 : Math.min(1, p.t/1.3), e = 1-(1-u)*(1-u);
    x = p.bx + p.dx*p.len*e; y = p.by + p.dy*p.len*e;
    if (p.st==='roll' && u >= 1){
      p.st = 'rest'; p.t = 0;
      const ft = Math.hypot(p.hx-x, p.hy-y)/2.7, got = p.holed ? 10 : ft < 3 ? 5 : ft < 8 ? 2 : 1;
      p.sp += got; p.n++;
      pmsg(p.holed ? `Holed it! +${got} ${ic('star')}` : `${ft.toFixed(1)} ft away · +${got} ${ic('star')}`);
      $('puttScore').innerHTML = `Putt ${Math.min(3,p.n+1)} of 3 · ${ic('star')} ${p.sp}`;
    }
    if (p.holed && u >= 1) show = false;
    if (p.st==='rest' && p.t > 1.3){
      if (p.n >= 3){ S.sp += p.sp; S.tickets--; save(); const sp = p.sp; putt = null; render();
        modal(`<h3>Session complete</h3><div class="bigart">${ic('a_green')}</div><p class="msg">You earned ${ic('star')} ${sp} skill points</p>
          <p class="center" style="font-size:14px;margin-top:6px">Spend them on your Persona or your Caddy.</p>`); return; }
      newPutt();
    }
  }
  if (show) drawBall(x, y);
}

/* ================= EVENTS / LOOP ================= */
document.querySelectorAll('[data-ic]').forEach(e => { e.innerHTML = ic(e.dataset.ic); });
$('swingBtn').onclick = swingTap;
$('rangeWrap').onclick = swingTap;
$('autoBtn').onclick = () => { S.auto = !S.auto; if (S.auto && shot.st==='meter'){ $('meter').classList.remove('on'); $('swingBtn').textContent='SWING'; shot={st:'idle',t:0}; } save(); render(); };
$('autoChestBtn').onclick = () => { S.autoChest = !S.autoChest; save(); render(); toast(S.autoChest?'Auto: equips stronger items, sells the rest':'Auto chest off'); };
$('openBtn').onclick = openChests;
$('openNBtn').onclick = () => { const o = openOpts(); if (o.length<2){ toast('Chest Level 3 unlocks Open ×3'); return; } S.openN = o[(o.indexOf(S.openN)+1)%o.length]; save(); render(); };
$('chestLvlBtn').onclick = showChestUpgrade;
$('gear').onclick = e => { const s = e.target.closest('.slot'); if (!s) return; const it = S.items[s.dataset.slot];
  modal(`<h3>${SLOTNAME[s.dataset.slot]}</h3>${itemCard(it,'Equipped')}${it?'':'<p class="center">Open chests to find one.</p>'}`); };
$('personaCards').onclick = e => { const b = e.target.closest('[data-persona]'); if (b) showPersona(b.dataset.persona); };
$('caddyBody').onclick = e => { const b = e.target.closest('[data-caddy]'); if (!b || b.disabled) return; const k = b.dataset.caddy, c = caddyCost(S.caddy[k]);
  if (S.sp < c) return; S.sp -= c; S.caddy[k]++; save(); render(); };
$('nav').onclick = e => { const b = e.target.closest('button'); if (!b) return;
  document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('on', t.id==='tab-'+b.dataset.tab));
  document.querySelectorAll('#nav button').forEach(n=>n.classList.toggle('on', n===b)); resize(); };

/* ================= ACCOUNTS ================= */
let authMode = 'in';
function setAuthMode(m){ authMode = m;
  $('tabIn').classList.toggle('on', m==='in'); $('tabUp').classList.toggle('on', m==='up');
  $('aName').hidden = m==='in'; $('authGo').textContent = m==='in' ? 'Log in' : 'Create account';
  $('aPass').autocomplete = m==='in' ? 'current-password' : 'new-password'; $('authErr').textContent = ''; }
function showAuth(msg){ playing = false; closeModal(); $('auth').classList.remove('hidden'); setAuthMode(authMode); $('authErr').textContent = msg||''; }
async function enterGame(isNew){
  let cloud = null, offline = false;
  try { cloud = await Cloud.load(); } catch(e){ if (e.expired) return showAuth('Please log in again.'); offline = true; }
  const local = readLocal(saveKey()), guest = isNew ? readLocal(SAVE) : null;
  const best = [cloud, local].filter(Boolean).sort((a,b)=>(b.ts||0)-(a.ts||0))[0] || guest;
  adopt(best);
  if (guest && best === guest) { try { localStorage.removeItem(SAVE); } catch(e){} }
  $('auth').classList.add('hidden'); playing = true; shot = {st:'idle',t:0};
  if (best !== cloud) { save(); pushCloud(); }
  start();
  toast(offline ? 'Offline — playing from this device\'s save' : `Welcome, ${Cloud.user.name}!`);
}
$('tabIn').onclick = () => setAuthMode('in');
$('tabUp').onclick = () => setAuthMode('up');
$('authForm').onsubmit = async e => {
  e.preventDefault();
  const email = $('aEmail').value.trim(), pw = $('aPass').value, name = $('aName').value.trim();
  if (authMode==='up' && name.length < 2) return void ($('authErr').textContent = 'Pick a player name (2+ characters).');
  if (!email || pw.length < 6) return void ($('authErr').textContent = 'Enter your email and a password of 6+ characters.');
  $('authGo').disabled = true; $('authErr').textContent = '';
  try { if (authMode==='up') await Cloud.signUp(email, pw, name); else await Cloud.signIn(email, pw);
    $('aPass').value = ''; await enterGame(authMode==='up'); }
  catch(err){ $('authErr').textContent = err.message; }
  $('authGo').disabled = false;
};
$('top').onclick = e => { if (!e.target.closest('#avatar,.plate') || !Cloud.user) return;
  modal(`<h3>Account</h3><div class="pHead unsel"><div class="face" style="background:${PERSONAS[S.persona.sel].tile}">${ic(PERSONAS[S.persona.sel].art)}</div>
    <div><b>${Cloud.user.name.replace(/[<>&]/g,'')}</b><div>${(Cloud.user.email||'').replace(/[<>&]/g,'')}</div><small>Progress saves to your account.</small></div></div>
    <div class="row"><button class="btn red st" id="logout">Log out</button></div>`);
  $('logout').onclick = async () => { save(); await pushCloud(); Cloud.signOut(); adopt(null); authMode = 'in'; showAuth(''); };
};
$('authArt').innerHTML = ['p_hitter','p_sharp','chest0','p_hustler','p_lucky'].map(n=>ic(n)).join('');

let last = performance.now(), looping = false;
function loop(now){
  const dt = Math.min(.1, (now-last)/1000); last = now;
  if (playing){
    tick(dt);
    if ($('tab-range').classList.contains('on')) drawRange(now);
    if (putt) tickPutt(dt);
  }
  requestAnimationFrame(loop);
}
function start(){ render(); resize(); if (!looping){ looping = true; requestAnimationFrame(loop); } if (S.queue.length) showQueue(); }
if (!Cloud.on){ adopt(readLocal(SAVE)); playing = true; start(); }
else if (Cloud.user) enterGame(false);
else showAuth('');
