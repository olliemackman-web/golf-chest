'use strict';
/* ================= DATA ================= */
const RAR = ['Common','Uncommon','Rare','Epic','Legendary','Tour','Major','Champion','Hall of Fame','GOAT'];
const RCOL = ['#c9ccd3','#8fe39b','#7fd0f5','#b493f5','#f5b25a','#57dcbc','#f37a90','#f4d962','#f47be0',
  'linear-gradient(120deg,#c9b8ff,#9be8ff,#f6f7b0,#ffc2e2)'];
const RMULT = [1,1.6,2.5,4,6.5,10,16,25,40,65];
const SLOTS = ['bag','driver','irons','putter','glove','hat','outfit','ball'];
const SLOTNAME = {bag:'Bag',driver:'Driver',irons:'Irons',putter:'Putter',glove:'Glove',hat:'Hat',outfit:'Outfit',ball:'Ball'};
const BONUS = {pure:'Pure strike chance',coins:'Coins',keys:'Bonus key chance'};
const K = '#2b2416';
const ICON = {
  bag:`<svg viewBox="0 0 48 48"><path d="M17 6l-3 10M24 4v12M31 6l3 10" stroke="${K}" stroke-width="3" stroke-linecap="round"/><circle cx="17" cy="6" r="3.5" fill="#999" stroke="${K}" stroke-width="2"/><circle cx="24" cy="4.5" r="3.5" fill="#999" stroke="${K}" stroke-width="2"/><circle cx="31" cy="6" r="3.5" fill="#999" stroke="${K}" stroke-width="2"/><rect x="12" y="14" width="24" height="30" rx="6" fill="#c0552f" stroke="${K}" stroke-width="3"/><rect x="17" y="24" width="14" height="10" rx="2" fill="#e8a05a" stroke="${K}" stroke-width="2"/></svg>`,
  driver:`<svg viewBox="0 0 48 48"><path d="M40 4L18 34" stroke="${K}" stroke-width="4" stroke-linecap="round"/><path d="M6 36c0-6 6-9 13-6 4 2 5 6 3 9-2 4-16 5-16-3z" fill="#35415c" stroke="${K}" stroke-width="3"/></svg>`,
  irons:`<svg viewBox="0 0 48 48"><path d="M38 4L20 36" stroke="${K}" stroke-width="4" stroke-linecap="round"/><path d="M21 32l3 10-16 2c-2-3-1-6 2-7z" fill="#b9c0c9" stroke="${K}" stroke-width="3" stroke-linejoin="round"/></svg>`,
  putter:`<svg viewBox="0 0 48 48"><path d="M30 4v32" stroke="${K}" stroke-width="4" stroke-linecap="round"/><rect x="10" y="35" width="24" height="8" rx="2" fill="#d9a441" stroke="${K}" stroke-width="3"/></svg>`,
  glove:`<svg viewBox="0 0 48 48"><path d="M14 44V24l-5-7c-1-3 3-5 5-2l4 5V8c0-4 5-4 5 0v9-11c0-4 5-4 5 0v11-8c0-4 5-4 5 0v10-5c0-4 5-4 5 0v17c0 6-3 9-5 14z" fill="#fff" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><circle cx="26" cy="36" r="3" fill="#d33" stroke="${K}" stroke-width="2"/></svg>`,
  hat:`<svg viewBox="0 0 48 48"><path d="M8 30c0-12 7-19 16-19s15 7 15 19z" fill="#2e7fd6" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><path d="M8 30h36c1 4-2 6-6 6H8z" fill="#1c5aa0" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><circle cx="24" cy="10" r="2.5" fill="${K}"/></svg>`,
  outfit:`<svg viewBox="0 0 48 48"><path d="M16 6l-12 8 5 9 5-3v22h20V20l5 3 5-9-12-8-8 6z" fill="#e8483f" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><path d="M24 12v10" stroke="${K}" stroke-width="2.5"/></svg>`,
  ball:`<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="17" fill="#fff" stroke="${K}" stroke-width="3"/><g fill="#c8ccd4"><circle cx="18" cy="18" r="2"/><circle cx="27" cy="16" r="2"/><circle cx="32" cy="24" r="2"/><circle cx="22" cy="26" r="2"/><circle cx="29" cy="32" r="2"/><circle cx="17" cy="31" r="2"/></g></svg>`
};

const PERSONAS = {
  hitter:{name:'Big Hitter',art:'💪',col:'#c0563f',desc:'Raw distance off the tee.',
    bonus:l=>`+${l*3}% Distance`,
    passives:[[5,'Pure strikes fly 1.75× instead of 1.5×'],[10,'+10% Distance'],[20,'Every 5th shot is a guaranteed pure strike'],[30,'+25% Distance']]},
  sharp:{name:'Sharpshooter',art:'🎯',col:'#5b8f4a',desc:'Finds the sweet spot.',
    bonus:l=>`+${l}% Pure strike chance, +${l}% Distance`,
    passives:[[5,'Swing sweet spot is 40% wider'],[10,'Pure strikes award +1 key'],[20,'Pure strikes fly 2× instead of 1.5×'],[30,'+15% Pure strike chance']]},
  hustler:{name:'Hustler',art:'💰',col:'#b98a1f',desc:'Turns yards into cash.',
    bonus:l=>`+${l*4}% Coins`,
    passives:[[5,'Items sell for 25% more'],[10,'Chest upgrades cost 10% less'],[20,'10% chance for double coins on a shot'],[30,'+50% Coins']]},
  lucky:{name:'Lucky Charm',art:'🍀',col:'#6a58a8',desc:'Keys and rare finds.',
    bonus:l=>`+${l*2}% Bonus key chance`,
    passives:[[5,'5% chance a chest item is one rarity higher'],[10,'+1 key every time you beat the flag'],[20,'10% chance a chest costs no key'],[30,'12% chance a chest item is one rarity higher']]}
};
const CADDY = {
  power:{name:'Driving Power',ic:'🏌️',per:2,max:100,txt:v=>`+${v}% distance`},
  coins:{name:'Course Earnings',ic:'🪙',per:3,max:100,txt:v=>`+${v}% coins`},
  keys:{name:'Key Finder',ic:'🔑',per:1.5,max:40,txt:v=>`+${v}% bonus key chance`},
  pure:{name:'Swing Coach',ic:'🎯',per:0.5,max:40,txt:v=>`+${v}% pure strike chance`},
  sell:{name:'Pro Shop Contacts',ic:'🏷️',per:5,max:40,txt:v=>`+${v}% item sell value`},
  pace:{name:'Pace of Play',ic:'⏱️',per:3,max:15,txt:v=>`${v}% faster shots`}
};
const TICKETS = 5;

/* ================= STATE ================= */
const SAVE = 'golfchest.v1';
let S = {
  coins:0, keys:10, sp:0, rangeLvl:1, pips:0, best:0, shots:0,
  chestLvl:1, chestSeg:0, openN:1, auto:false, autoChest:false,
  items:{}, queue:[],
  persona:{sel:'hitter', lv:{hitter:1,sharp:1,hustler:1,lucky:1}},
  caddy:{power:0,coins:0,keys:0,pure:0,sell:0,pace:0},
  tickets:TICKETS, day:''
};
try { const j = JSON.parse(localStorage.getItem(SAVE)); if (j) S = Object.assign(S, j, {
  persona:{sel:j.persona?.sel||'hitter', lv:Object.assign(S.persona.lv, j.persona?.lv)},
  caddy:Object.assign(S.caddy, j.caddy)}); } catch(e){}
function save(){ try{ localStorage.setItem(SAVE, JSON.stringify(S)); }catch(e){} }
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
function toast(t){ const d = document.createElement('div'); d.className='toast'; d.textContent=t; $('toasts').append(d); setTimeout(()=>d.remove(),2300); }
const rarBg = r => `background:${RCOL[r]}`;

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
  if (n < 1){ toast('No keys — hit some balls!'); return; }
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
  if (S.autoChest) toast(`Opened ${n}: ${eq} equipped, +${fmt(gold)} coins`);
  save(); render();
  if (S.queue.length) showQueue();
}
function itemCard(it, tag){
  if (!it) return `<div class="item"><div class="ico" style="background:#e3d8bb"></div><div class="inf"><span class="tag">${tag}</span><br>Empty slot</div></div>`;
  return `<div class="item"><div class="ico" style="${rarBg(it.r)}">${ICON[it.slot]}</div><div class="inf">
    <span class="tag">${tag}</span><br><b>${RAR[it.r]} ${SLOTNAME[it.slot]}</b> · Lv. ${it.lv}<br>
    ⛳ Power ${fmt(it.pw)}${it.bt?`<br>+${it.bv}% ${BONUS[it.bt]}`:''}</div></div>`;
}
function showQueue(){
  const it = S.queue[0]; if (!it){ closeModal(); return; }
  const cur = S.items[it.slot], d = it.pw - (cur?cur.pw:0);
  modal(`<h3>New ${SLOTNAME[it.slot]}! ${S.queue.length>1?`<small>(${S.queue.length} left)</small>`:''}</h3>
    ${itemCard(it,'New')}
    <p class="center ${d>=0?'upg':'dng'}">${d>=0?'▲ +':'▼ −'}${fmt(Math.abs(d))} Power</p>
    ${itemCard(cur,'Equipped')}
    <div class="row"><button class="btn red" id="qSell">Sell<br>+${fmt(sellVal(it))} 🪙</button>
    <button class="btn go" id="qEquip">Equip${cur?`<br><small>old sells +${fmt(sellVal(cur))}</small>`:''}</button></div>`, true);
  $('qSell').onclick = () => { S.coins += sellVal(it); S.queue.shift(); save(); render(); showQueue(); };
  $('qEquip').onclick = () => { equip(it); S.queue.shift(); save(); render(); showQueue(); };
}
function showChestUpgrade(){
  const L = S.chestLvl, a = rates(L), max = L >= MAXCHEST, b = max ? a : rates(L+1), cost = segCost();
  const unlock = {3:'Open ×3',6:'Open ×5',10:'Open ×10'}[L+1];
  modal(`<h3>Chest Drop Rates</h3>
    <table class="rates"><tr><th></th><th>Level ${L}</th><th>${max?'MAX':'Level '+(L+1)}</th></tr>
    ${RAR.map((n,r)=>`<tr><td style="font-size:13px">${n}</td><td class="r" style="${rarBg(r)}">${a[r]}%</td><td class="n" style="${rarBg(r)}">${b[r]}%</td></tr>`).join('')}</table>
    ${unlock?`<p class="center upg">Level ${L+1} unlocks ${unlock}</p>`:''}
    ${max?'<p class="center">Chest is max level</p>':`<div class="row"><button class="btn gold" id="upChest" ${S.coins<cost?'disabled':''}>Upgrade · 🪙 ${fmt(cost)}</button></div>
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
  $('modalBox').innerHTML = html + (noClose ? '' : '<button class="btn red x" id="mx">✕</button>');
  $('modal').classList.remove('hidden');
  if (!noClose) $('mx').onclick = closeModal;
}
function closeModal(){ $('modal').classList.add('hidden'); $('modalBox').innerHTML=''; putt = null; }

/* ================= RENDER (DOM) ================= */
function render(){
  checkDay();
  $('coins').textContent = fmt(S.coins); $('sp').textContent = fmt(S.sp); $('keys').textContent = fmt(S.keys);
  $('bagPower').textContent = fmt(baseDist()); $('best').textContent = fmt(S.best);
  $('avatar').textContent = PERSONAS[S.persona.sel].art; $('pname').textContent = PERSONAS[S.persona.sel].name;
  $('rangeLvl').textContent = S.rangeLvl; $('target').textContent = fmt(target(S.rangeLvl));
  $('pips').innerHTML = [0,1,2].map(i=>`<i class="${i<S.pips?'on':''}"></i>`).join('');
  $('chestLvl').textContent = S.chestLvl;
  if (!openOpts().includes(S.openN)) S.openN = 1;
  $('openN').textContent = $('openN2').textContent = S.openN;
  $('openBtn').classList.toggle('nokeys', S.keys < 1 && !S.queue.length);
  $('autoBtn').innerHTML = `Auto<br><b>${S.auto?'On':'Off'}</b>`; $('autoBtn').classList.toggle('on', S.auto);
  $('autoChestBtn').innerHTML = `⟳ Auto <b>${S.autoChest?'On':'Off'}</b>`; $('autoChestBtn').classList.toggle('on', S.autoChest);
  $('gear').innerHTML = SLOTS.map(s=>{ const it = S.items[s];
    return `<div class="slot ${it?'':'empty'}" data-slot="${s}" style="${it?rarBg(it.r):''}"><span class="nm">${SLOTNAME[s]}</span>${ICON[s]}${it?`<span class="lv">Lv. ${it.lv}</span>`:''}</div>`; }).join('');
  renderPractice(); renderPersona(); renderCaddy();
}
function renderPractice(){
  $('practiceCards').innerHTML = `
    <div class="card"><div class="hd" style="background:#3f9a56">Putting Green</div><div class="art">⛳</div>
      <p>3 putts. Hole out for the most ★ skill points.</p><span class="tix" style="background:#3f9a56">🎟️ ${S.tickets}/${TICKETS}</span>
      <button class="btn gold" id="playPutt" ${S.tickets<1?'disabled':''}>Play</button></div>
    <div class="card locked"><div class="hd" style="background:#b98a1f">Chipping</div><div class="art">🏖️</div><p>Coming soon</p></div>`;
  $('playPutt').onclick = startPutt;
}
function renderPersona(){
  $('personaCards').innerHTML = Object.entries(PERSONAS).map(([k,p])=>`
    <div class="card ${S.persona.sel===k?'sel':''}"><div class="hd" style="background:${p.col}">${p.name}<small>Lv.${S.persona.lv[k]}${S.persona.sel===k?' ✔':''}</small></div>
    <div class="art">${p.art}</div><p>${p.desc}</p><button class="btn gold" data-persona="${k}">Inspect</button></div>`).join('');
}
const personaCost = l => 10 + l*5;
function showPersona(k){
  const p = PERSONAS[k], l = S.persona.lv[k], cost = personaCost(l), sel = S.persona.sel===k;
  modal(`<div class="center" style="margin-bottom:6px"><span class="sp" style="color:#1c7fb0">★</span> ${fmt(S.sp)} skill points</div>
    <div class="pHead" style="${sel?'':'border-color:#2b2416'}"><div class="art">${p.art}</div><div><b style="font-size:19px">${p.name}</b> · Lv.${l}
    <div>Persona bonus:</div><div class="bn">${p.bonus(l)}</div><small>Next: ${p.bonus(l+1)}</small></div></div>
    <div class="row"><button class="btn gold" id="pUp" ${S.sp<cost?'disabled':''}>Level Up · ★ ${cost}</button>
    <button class="btn ${sel?'':'go'}" id="pSel" ${sel?'disabled style="color:#fff"':''}>${sel?'Selected':'Select'}</button></div>
    <h3 style="margin-top:12px">Passive Skills</h3>
    ${p.passives.map(([lv,t])=>`<div class="passive ${l>=lv?'':'off'}"><span>${l>=lv?'✔':'🔒 Lv.'+lv}</span>${t}</div>`).join('')}
    <p class="note dim" style="font-size:12px">Only your selected persona's bonuses are active.</p>`);
  $('pUp').onclick = () => { if (S.sp<cost) return; S.sp -= cost; S.persona.lv[k]++; save(); render(); showPersona(k); };
  $('pSel').onclick = () => { S.persona.sel = k; save(); render(); showPersona(k); };
}
const caddyCost = l => 10 + l*6;
function renderCaddy(){
  const tot = Object.values(S.caddy).reduce((a,b)=>a+b,0);
  $('caddyBody').innerHTML = `<div class="caddyHead"><div class="art">🧑‍🦳</div><div><div style="font-size:18px">Your Caddy · Lv.${tot+1}</div>
    <small>Spend ★ skill points from Practice to boost every shot.</small><br><span class="sp" style="color:#1c7fb0">★</span> ${fmt(S.sp)}</div></div>` +
    Object.entries(CADDY).map(([k,c])=>{ const l = S.caddy[k], max = l>=c.max, cost = caddyCost(l);
      return `<div class="up"><div class="ic">${c.ic}</div><div class="tx"><b>${c.name} <small>Lv.${l}</small></b>
        <em>${c.txt(+(l*c.per).toFixed(1))}</em>${max?'':` → ${c.txt(+((l+1)*c.per).toFixed(1))}`}</div>
        <button class="btn gold" data-caddy="${k}" ${max||S.sp<cost?'disabled':''}>${max?'MAX':'★ '+cost}</button></div>`; }).join('');
}

/* ================= RANGE (canvas) ================= */
const cv = $('range'), cx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1;
function resize(){ const r = cv.getBoundingClientRect(); if (!r.width) return; DPR = Math.min(2, window.devicePixelRatio||1);
  W = r.width; H = r.height; cv.width = W*DPR; cv.height = H*DPR; }
window.addEventListener('resize', resize);
const PXY = 3;                       // pixels per yard
const hash = n => { const x = Math.sin(n*127.1+311.7)*43758.5453; return x - Math.floor(x); };
// shot: {st:'idle'|'meter'|'swing'|'fly'|'done', t, dist, pure, q, T}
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
    if (S.pips >= 3){ S.pips = 0; S.rangeLvl++; keys += 5; extra = `<br>⬆ Range ${S.rangeLvl}! +5 🔑`; }
  }
  S.coins += coins; S.keys += keys; if (d > S.best) S.best = d;
  $('shotResult').innerHTML = `${shot.pure?'💥 PURE STRIKE! ':shot.perfect?'Perfect tempo! ':''}${d>=tg?'🚩 Beat the flag!':''}<br>+${fmt(coins)} 🪙${dbl?' ×2':''} &nbsp; +${keys} 🔑${extra}`;
  save(); render();
}
function ballPos(){ // returns [x px, height px, yards so far]
  const d = shot.dist*PXY, u = Math.min(1, shot.t/shot.T), ap = Math.min(H*.5, 30+d*.12);
  if (u < .7){ const k = u/.7; return [d*.85*k, 4*ap*k*(1-k)]; }
  if (u < .85){ const k = (u-.7)/.15; return [d*(.85+.08*k), 4*ap*.14*k*(1-k)]; }
  const k = (u-.85)/.15; return [d*(.93+.07*(1-(1-k)*(1-k))), 0];
}
function niceStep(v){ const p = Math.pow(10, Math.floor(Math.log10(v))), f = v/p; return (f<1.5?1:f<3.5?2.5:f<7.5?5:10)*p; }
function drawRange(now){
  if (!W) { resize(); if (!W) return; }
  cx.setTransform(DPR,0,0,DPR,0,0);
  const gy = H*.74, tee = W*.22;
  let bx = 0, bh = 0;
  if (shot.st==='fly' || shot.st==='done'){ [bx,bh] = ballPos(); }
  const cam = Math.max(0, bx - W*.3);
  // sky
  const g = cx.createLinearGradient(0,0,0,gy); g.addColorStop(0,'#7cc6f2'); g.addColorStop(1,'#d8f1fb');
  cx.fillStyle = g; cx.fillRect(0,0,W,gy);
  cx.fillStyle = '#fff6c2'; cx.beginPath(); cx.arc(W*.82,H*.16,20,0,7); cx.fill();
  // clouds
  cx.fillStyle = '#ffffffcc';
  for (let i=-1;i<4;i++){ const cw = 260, n = Math.floor(cam*.15/cw)+i, x = n*cw - cam*.15 + hash(n)*120, y = 16+hash(n+9)*H*.22;
    cx.beginPath(); cx.ellipse(x,y,34,11,0,0,7); cx.ellipse(x+22,y-8,22,11,0,0,7); cx.ellipse(x-20,y-5,18,9,0,0,7); cx.fill(); }
  // hills
  for (const [par,col,amp,base] of [[.3,'#9fd3a0',26,.60],[.55,'#74bf7c',18,.68]]){
    cx.fillStyle = col; cx.beginPath(); cx.moveTo(0,gy);
    for (let x=0;x<=W;x+=8){ const wx = x+cam*par; cx.lineTo(x, H*base - Math.sin(wx*.008)*amp - Math.sin(wx*.021+2)*amp*.4); }
    cx.lineTo(W,gy); cx.fill(); }
  // ground + mow stripes
  cx.fillStyle = '#4fb35a'; cx.fillRect(0,gy,W,H-gy);
  cx.fillStyle = '#5cc267';
  const sw = 70; for (let n=Math.floor(cam/sw)-1; n*sw-cam < W; n++){ if (n&1) continue; const x = n*sw-cam;
    cx.beginPath(); cx.moveTo(x+tee,gy); cx.lineTo(x+tee+sw,gy); cx.lineTo(x+tee+sw-30,H); cx.lineTo(x+tee-30,H); cx.fill(); }
  // features per cell
  const cw = 420;
  for (let n=Math.max(1,Math.floor(cam/cw)-1); n*cw-cam < W+200; n++){
    const x = n*cw - cam + tee + hash(n)*180, k = hash(n*3+1);
    if (k < .28){ cx.fillStyle = '#efdc9a'; cx.strokeStyle='#cdb96f'; cx.lineWidth=2; cx.beginPath(); cx.ellipse(x,gy+(H-gy)*.5,60+hash(n+5)*40,(H-gy)*.22,0,0,7); cx.fill(); cx.stroke(); }
    else if (k < .5){ cx.fillStyle = '#5bb4e8'; cx.strokeStyle='#3d8fc0'; cx.lineWidth=2; cx.beginPath(); cx.ellipse(x,gy+(H-gy)*.55,80+hash(n+5)*50,(H-gy)*.25,0,0,7); cx.fill(); cx.stroke(); }
    else if (k < .85){ for (let j=0;j<1+Math.floor(hash(n+2)*3);j++){ const tx = x+j*34, th = 34+hash(n+j)*26;
      cx.fillStyle = '#7a5230'; cx.fillRect(tx-3,gy-th*.4,6,th*.4+2);
      cx.fillStyle = j&1?'#2f8f48':'#2a7d40'; cx.beginPath(); cx.arc(tx,gy-th*.4-th*.3,th*.4,0,7); cx.fill(); } }
  }
  // distance markers
  const tg = target(S.rangeLvl), step = niceStep(tg/4);
  cx.font = '800 11px system-ui'; cx.textAlign = 'center';
  for (let n=Math.max(1,Math.floor(cam/PXY/step)); n*step*PXY-cam < W; n++){ const x = n*step*PXY - cam + tee;
    cx.fillStyle = '#fff'; cx.strokeStyle = K; cx.lineWidth = 2; cx.fillRect(x-16,gy-22,32,15); cx.strokeRect(x-16,gy-22,32,15);
    cx.fillRect(x-1.5,gy-7,3,9); cx.fillStyle = K; cx.fillText(fmt(n*step), x, gy-11); }
  // target flag
  { const x = tg*PXY - cam + tee; if (x > -30 && x < W+30){ cx.strokeStyle = K; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(x,gy+6); cx.lineTo(x,gy-58); cx.stroke();
    cx.fillStyle = '#e8483f'; cx.beginPath(); cx.moveTo(x,gy-58); cx.lineTo(x+26,gy-49); cx.lineTo(x,gy-40); cx.fill(); cx.stroke(); } }
  // tee mat + golfer
  const gx = tee - cam;
  if (gx > -80){
    cx.fillStyle = '#2f7a3b'; cx.strokeStyle = K; cx.lineWidth = 2; cx.fillRect(gx-46,gy,70,7); cx.strokeRect(gx-46,gy,70,7);
    let a; // club angle: 0 = pointing down at ball
    if (shot.st==='meter') a = -0.4 - meterPos()*2.2;
    else if (shot.st==='swing') a = -2.6 + (shot.t/.22)*4.6;
    else if (shot.st==='fly' || shot.st==='done') a = 2.0;
    else a = Math.sin(now/500)*.06;
    const hx = gx-22, hy = gy-34, hat = S.items.hat ? RCOL[Math.min(8,S.items.hat.r)] : '#fff', fit = S.items.outfit ? RCOL[Math.min(8,S.items.outfit.r)] : '#e8483f';
    cx.lineCap = 'round'; cx.strokeStyle = K;
    cx.lineWidth = 7; cx.beginPath(); cx.moveTo(hx-5,gy); cx.lineTo(hx,hy+16); cx.lineTo(hx+7,gy); cx.stroke();      // legs
    cx.fillStyle = fit; cx.lineWidth = 2.5; cx.beginPath(); cx.roundRect(hx-9,hy-8,18,26,6); cx.fill(); cx.stroke();    // body
    cx.fillStyle = '#f2c9a0'; cx.beginPath(); cx.arc(hx+1,hy-17,9,0,7); cx.fill(); cx.stroke();                         // head
    cx.fillStyle = hat; cx.beginPath(); cx.arc(hx+1,hy-19,9.5,Math.PI,0); cx.lineTo(hx+17,hy-18); cx.lineTo(hx-8.5,hy-18); cx.fill(); cx.stroke();
    const px = hx+2, py = hy+2, L = 34, ex = px+Math.sin(a)*L+ (a>1?0:8*Math.cos(a)), ey = py+Math.cos(a)*L;
    cx.lineWidth = 3; cx.beginPath(); cx.moveTo(px,py); cx.lineTo(ex,ey); cx.stroke();                                  // club
    cx.fillStyle = '#35415c'; cx.beginPath(); cx.arc(ex,ey,4.5,0,7); cx.fill(); cx.stroke();
  }
  // ball
  const flying = shot.st==='fly'||shot.st==='done';
  const sx = tee + bx - cam, sy = gy - 3 - bh;
  cx.fillStyle = '#0003'; cx.beginPath(); cx.ellipse(sx,gy+2,5,2,0,0,7); cx.fill();
  if (shot.pure && flying && bh>2){ cx.strokeStyle = '#ffd24a'; cx.lineWidth = 4; cx.beginPath(); cx.moveTo(sx-26,sy+ (bh>0?4:0)); cx.lineTo(sx,sy); cx.stroke(); }
  cx.fillStyle = '#fff'; cx.strokeStyle = K; cx.lineWidth = 2; cx.beginPath(); cx.arc(sx,sy,4.5,0,7); cx.fill(); cx.stroke();
  $('distLabel').textContent = flying ? fmt(bx/PXY) + ' yd' : '';
}
function tick(dt, now){
  if (shot.st==='idle'){ idleT += dt; if (S.auto && idleT > .35) launch(rnd(.92,1), false); }
  else if (shot.st==='meter'){ meterT += dt; $('mark').style.left = meterPos()*100+'%'; }
  else if (shot.st==='swing'){ shot.t += dt; if (shot.t >= .22){ shot.st='fly'; shot.t = 0; } }
  else if (shot.st==='fly'){ shot.t += dt; if (shot.t >= shot.T){ shot.t = shot.T; shot.st='done'; shot.hold = 0; finishShot(); } }
  else if (shot.st==='done'){ shot.hold += dt; if (shot.hold > (S.auto?.8:1.3)*mods().pace){ shot = {st:'idle',t:0}; idleT = 0; if (S.auto) $('shotResult').innerHTML=''; } }
}

/* ================= PUTTING ================= */
let putt = null;
function startPutt(){
  if (S.tickets < 1) return;
  modal(`<h3>Putting Green</h3><p class="center" id="puttMsg">Tap to set your aim</p><canvas id="putt"></canvas>
    <p class="center" id="puttScore" style="margin-top:6px">Putt 1 of 3 · ★ 0</p>`);
  const c = $('putt'), w = c.getBoundingClientRect().width, h = Math.min(420, window.innerHeight*.5);
  c.style.height = h+'px'; c.width = w*DPR; c.height = h*DPR;
  putt = {c, g:c.getContext('2d'), w, h, n:0, sp:0};
  newPutt();
  c.onpointerdown = puttTap;
}
function newPutt(){
  const p = putt; p.st = 'aim'; p.t = 0; p.bx = p.w/2; p.by = p.h-46;
  p.hx = p.w/2 + rnd(-.3,.3)*p.w; p.hy = rnd(.14,.5)*p.h; p.speed = 1 + p.n*.25;
  $('puttMsg').textContent = 'Tap to set your aim';
}
function puttTap(){
  const p = putt; if (!p) return;
  if (p.st==='aim'){ p.ang = puttAim(); p.st='power'; p.t = 0; $('puttMsg').textContent = 'Tap to set your power'; }
  else if (p.st==='power'){
    p.pow = puttPow(); p.st='roll'; p.t = 0;
    const len = p.pow*p.h*.95, dx = Math.sin(p.ang), dy = -Math.cos(p.ang);
    const hd = Math.hypot(p.hx-p.bx, p.hy-p.by), proj = (p.hx-p.bx)*dx + (p.hy-p.by)*dy;
    const perp = Math.abs((p.hx-p.bx)*dy - (p.hy-p.by)*dx);
    p.holed = perp < 9 && len >= proj && len <= hd*1.35;
    p.len = p.holed ? proj : len; p.dx = dx; p.dy = dy;
    $('puttMsg').textContent = '…';
  }
}
const tri = t => { const p = t%2; return p<1?p:2-p; };
const puttAim = () => (tri(putt.t*putt.speed*.9)-.5)*1.0;
const puttPow = () => tri(putt.t*putt.speed*1.1);
function tickPutt(dt){
  const p = putt; if (!p || !document.body.contains(p.c)) { putt = null; return; }
  p.t += dt; const g = p.g; g.setTransform(DPR,0,0,DPR,0,0);
  g.fillStyle = '#4fb35a'; g.fillRect(0,0,p.w,p.h);
  g.fillStyle = '#6fd07a'; g.beginPath(); g.ellipse(p.w/2,p.h*.5,p.w*.47,p.h*.47,0,0,7); g.fill();
  g.fillStyle = '#62c56d'; for (let i=0;i<6;i+=2) { g.beginPath(); g.ellipse(p.w/2,p.h*.5,p.w*.47*(1-i/7),p.h*.47*(1-i/7),0,0,7); g.fill(); g.fillStyle = i%4?'#62c56d':'#6fd07a'; }
  g.fillStyle = '#1a2a1e'; g.beginPath(); g.arc(p.hx,p.hy,9,0,7); g.fill();
  g.strokeStyle = K; g.lineWidth = 2.5; g.beginPath(); g.moveTo(p.hx,p.hy); g.lineTo(p.hx,p.hy-44); g.stroke();
  g.fillStyle = '#e8483f'; g.beginPath(); g.moveTo(p.hx,p.hy-44); g.lineTo(p.hx+20,p.hy-37); g.lineTo(p.hx,p.hy-30); g.fill(); g.stroke();
  let x = p.bx, y = p.by, show = true;
  if (p.st==='aim' || p.st==='power'){
    const a = p.st==='aim' ? puttAim() : p.ang;
    g.strokeStyle = '#fff'; g.setLineDash([7,6]); g.lineWidth = 3; g.beginPath(); g.moveTo(x,y); g.lineTo(x+Math.sin(a)*p.h*.5, y-Math.cos(a)*p.h*.5); g.stroke(); g.setLineDash([]);
  }
  if (p.st==='power'){
    const v = puttPow(), bw = 16, bh = p.h*.6, bx = p.w-28, by = p.h*.2;
    g.fillStyle = K; g.fillRect(bx-3,by-3,bw+6,bh+6);
    const gr = g.createLinearGradient(0,by+bh,0,by); gr.addColorStop(0,'#5fdc6b'); gr.addColorStop(.6,'#f7c531'); gr.addColorStop(1,'#e8483f');
    g.fillStyle = gr; g.fillRect(bx,by+bh*(1-v),bw,bh*v);
  }
  if (p.st==='roll' || p.st==='rest'){
    const u = p.st==='rest' ? 1 : Math.min(1, p.t/1.3), e = 1-(1-u)*(1-u);
    x = p.bx + p.dx*p.len*e; y = p.by + p.dy*p.len*e;
    if (p.st==='roll' && u >= 1){
      p.st = 'rest'; p.t = 0;
      const ft = Math.hypot(p.hx-x, p.hy-y)/8, got = p.holed ? 10 : ft < 3 ? 5 : ft < 8 ? 2 : 1;
      p.sp += got; p.n++;
      $('puttMsg').textContent = p.holed ? `⛳ Holed it! +${got} ★` : `${ft.toFixed(1)} ft away · +${got} ★`;
      $('puttScore').textContent = `Putt ${Math.min(3,p.n+1)} of 3 · ★ ${p.sp}`;
    }
    if (p.holed && u >= 1) show = false;
    if (p.st==='rest' && p.t > 1.3){
      if (p.n >= 3){ S.sp += p.sp; S.tickets--; save(); const sp = p.sp; putt = null; render();
        modal(`<h3>Session complete</h3><p class="center" style="font-size:40px">⛳</p><p class="center">You earned <span style="color:#1c7fb0">★ ${sp}</span> skill points</p>
          <p class="center" style="font-size:13px;margin-top:6px">Spend them on your Persona or your Caddy.</p>`); return; }
      newPutt();
    }
  }
  if (show){ g.fillStyle = '#fff'; g.strokeStyle = K; g.lineWidth = 2; g.beginPath(); g.arc(x,y,6,0,7); g.fill(); g.stroke(); }
}

/* ================= EVENTS / LOOP ================= */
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

let last = performance.now();
function loop(now){
  const dt = Math.min(.1, (now-last)/1000); last = now;
  tick(dt, now);
  if ($('tab-range').classList.contains('on')) drawRange(now);
  if (putt) tickPutt(dt);
  requestAnimationFrame(loop);
}
render(); resize(); requestAnimationFrame(loop);
if (S.queue.length) showQueue();
