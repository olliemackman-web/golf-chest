'use strict';
/* Pixel-art sprites, drawn in code on a small grid and exported as crisp images. */
const K = '#1d1a16';
class Grid {
  constructor(w, h){ this.w = w; this.h = h; this.d = new Array(w*h).fill(0); }
  get(x, y){ return x>=0 && y>=0 && x<this.w && y<this.h ? this.d[y*this.w+x] : 0; }
  p(x, y, c){ x = Math.floor(x); y = Math.floor(y); if (x>=0 && y>=0 && x<this.w && y<this.h) this.d[y*this.w+x] = c; return this; }
  r(x, y, w, h, c){ for (let j=0;j<h;j++) for (let i=0;i<w;i++) this.p(x+i, y+j, c); return this; }
  e(cx, cy, rx, ry, c, y0=-1e9, y1=1e9){
    for (let y=Math.floor(cy-ry); y<=cy+ry; y++){ if (y<y0 || y>y1) continue;
      for (let x=Math.floor(cx-rx); x<=cx+rx; x++){ const a=(x+.5-cx)/rx, b=(y+.5-cy)/ry; if (a*a+b*b<=1) this.p(x,y,c); } }
    return this; }
  l(x0, y0, x1, y1, c, t=1){
    const n = Math.max(Math.abs(x1-x0), Math.abs(y1-y0), 1), o = Math.floor((t-1)/2);
    for (let i=0;i<=n;i++) this.r(Math.round(x0+(x1-x0)*i/n)-o, Math.round(y0+(y1-y0)*i/n)-o, t, t, c);
    return this; }
  poly(pts, c){
    let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9; for (const [x,y] of pts){ x0=Math.min(x0,x); x1=Math.max(x1,x); y0=Math.min(y0,y); y1=Math.max(y1,y); }
    for (let y=Math.floor(y0); y<=y1; y++) for (let x=Math.floor(x0); x<=x1; x++){
      const px=x+.5, py=y+.5; let ins=false;
      for (let i=0,j=pts.length-1;i<pts.length;j=i++){ const [xi,yi]=pts[i],[xj,yj]=pts[j];
        if ((yi>py)!==(yj>py) && px < (xj-xi)*(py-yi)/(yj-yi)+xi) ins=!ins; }
      if (ins) this.p(x,y,c); }
    return this; }
  g(x, y, rows, pal){ rows.forEach((row,j)=>[...row].forEach((ch,i)=>{ if (pal[ch]) this.p(x+i,y+j,pal[ch]); })); return this; }
  o(c=K){ const add=[]; for (let y=0;y<this.h;y++) for (let x=0;x<this.w;x++)
      if (!this.get(x,y) && (this.get(x-1,y)||this.get(x+1,y)||this.get(x,y-1)||this.get(x,y+1))) add.push(y*this.w+x);
    add.forEach(i=>this.d[i]=c); return this; }
  canvas(){ const c = document.createElement('canvas'); c.width=this.w; c.height=this.h; const x = c.getContext('2d');
    this.d.forEach((v,i)=>{ if (v){ x.fillStyle=v; x.fillRect(i%this.w, Math.floor(i/this.w), 1, 1); } }); return c; }
}
const SP = {};
function sprite(name, w, h, fn){ const g = new Grid(w,h); fn(g); const c = g.canvas(); SP[name] = {c, u:c.toDataURL(), w, h}; }
const ic = (n, cls='') => `<img class="px ${cls}" src="${SP[n].u}" alt="">`;

/* ---------- currency + UI ---------- */
sprite('coin',14,14,g=>g.e(7,7,5.5,5.5,'#d6920e').e(6.6,6.6,5,5,'#f7c531').e(6.7,6.7,3,3,'#ffdf5e').r(6,5,1,4,'#e3a516').r(7,5,1,4,'#f7c531').p(4,4,'#fff6c2').p(5,3,'#fff6c2').p(3,5,'#fff6c2').o());
sprite('key',14,14,g=>{ const a='#f7c531', d='#d6920e';
  g.e(7,4.5,3.5,3.5,a).e(7,4.5,1.4,1.4,0).r(6,8,2,5,a).r(7,8,1,5,d).r(8,9,2,1,a).r(8,11,2,1,a).p(5,2,'#fff6c2').p(4,3,'#fff6c2').p(9,6,d).p(10,5,d).o(); });
sprite('star',14,14,g=>{ const pts=[]; for (let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, r=i%2?2.9:6.3; pts.push([7+Math.cos(a)*r, 7.5+Math.sin(a)*r]); }
  g.poly(pts,'#3fb4f0').e(7,7.5,2.6,2.6,'#7fd4ff').p(6,4,'#d6f3ff').p(5,6,'#d6f3ff').p(4,6,'#d6f3ff').o(); });
sprite('ticket',16,12,g=>g.r(1,2,14,8,'#f7c531').r(4,4,8,4,'#fff0a8').r(6,5,4,2,'#f7c531').p(1,5,0).p(1,6,0).p(14,5,0).p(14,6,0).r(1,9,14,1,'#d6920e').o());
sprite('lock',12,12,g=>g.e(6,4.5,3.2,3.4,'#e9edf2').e(6,4.8,1.3,1.6,0).r(2,6,8,5,'#fff').r(2,10,8,1,'#cfd6de').r(5,7,2,2,K).r(5,9,2,1,K).o());
sprite('check',12,12,g=>g.l(2,6,4,8,'#37d44a',2).l(4,8,9,3,'#37d44a',2).p(9,3,'#8cf59a').p(8,4,'#8cf59a').o());
sprite('cross',12,12,g=>g.l(2,2,8,8,'#fff',2).l(8,2,2,8,'#fff',2).o());
const PIP = [[1,1],[11,1],[14,5],[11,9],[1,9],[4,5]];
sprite('pip0',16,10,g=>g.poly(PIP,'#d8cba6').o());
sprite('pip1',16,10,g=>g.poly(PIP,'#f7c531').r(3,2,8,1,'#ffe27a').l(6,5,7,6,'#37d44a',1).l(7,6,10,3,'#37d44a',1).l(6,6,7,7,'#1c9a3c').l(7,7,10,4,'#1c9a3c').o());
sprite('flag',12,12,g=>g.r(3,1,1,10,'#f2f2f2').poly([[4,1],[11,3.5],[4,6]],'#e8483f').r(4,1,5,1,'#ff7a70').r(1,10,5,1,'#3f9a4b').o());
sprite('up',10,10,g=>g.poly([[5,1],[9,5],[6.5,5],[6.5,9],[3.5,9],[3.5,5],[1,5]],'#37d44a').o());
sprite('tag',16,16,g=>g.poly([[2,7],[8,1],[14,1],[14,7],[8,14],[5,14],[2,10]],'#f08a3c').r(8,2,6,1,'#ffb26b').e(11.5,4.5,1.2,1.2,0).l(6,8,8,10,'#fff').l(8,7,10,9,'#fff').o());
sprite('watch',16,16,g=>g.r(7,1,2,2,'#9aa5b3').r(11,3,2,1,'#9aa5b3').e(8,9,5.5,5.5,'#cfd6de').e(8,9,4.3,4.3,'#fff').r(8,6,1,3,K).r(8,9,3,1,'#e8483f').p(8,9,K).o());
sprite('target',20,20,g=>g.e(10,10,8.5,8.5,'#e8483f').e(10,10,6.3,6.3,'#fff').e(10,10,4.2,4.2,'#e8483f').e(10,10,2,2,'#fff').p(9,9,'#e8483f').p(10,9,'#e8483f').p(9,10,'#e8483f').p(10,10,'#e8483f').r(4,3,3,1,'#ff9c94').o());
sprite('clover',20,20,g=>{ const a='#2faa4c', b='#55cf6f', d='#1f7d36';
  g.l(10,11,12,16,d,2).e(7,7,3.6,3.6,a).e(13,7,3.6,3.6,a).e(7,12.5,3.6,3.6,a).e(13,12.5,3.6,3.6,a).r(9,8,2,4,a)
   .e(6.3,6.3,1.6,1.6,b).e(12.3,6.3,1.6,1.6,b).e(6.3,11.8,1.4,1.4,b).p(10,9,d).p(9,10,d).p(10,10,d).p(11,10,d).o(); });
sprite('coins',20,20,g=>{ const st=(x,y)=>g.e(x,y+2,5,2.5,'#d6920e').r(x-5,y,10,2,'#d6920e').e(x,y,5,2.5,'#f7c531').e(x,y,3,1.2,'#ffdf5e');
  st(7,15); st(7,11); st(13,16); st(13,12); st(13,8); st(7,7); g.p(4,6,'#fff6c2').p(10,7,'#fff6c2').o(); });

/* ---------- chests (tiered by level) ---------- */
[['#b5682f','#cf8440','#8f4f22','#f7c531','#ffe27a'],['#5f7fa8','#7f9fc8','#45618a','#dfe5ec','#ffffff'],
 ['#e3a516','#f7c531','#b67d00','#fff0a8','#ffffff'],['#2faa6c','#55cf8f','#1f7d4c','#f7c531','#ffe27a'],
 ['#c0405a','#e8607a','#8f2a40','#f7c531','#ffe27a'],['#8a5fd6','#b08cf5','#5f3fa8','#7fe0ff','#e0f8ff']]
.forEach(([a,b,d,m,ml],i)=>sprite('chest'+i,30,26,g=>
  g.r(5,3,20,1,b).r(4,4,22,1,b).r(3,5,24,6,b).r(6,4,18,1,ml).r(3,11,24,12,a).r(3,17,24,1,d).r(3,22,24,1,d)
   .r(3,10,24,2,m).r(3,10,24,1,ml).r(7,3,3,20,m).r(7,3,1,20,ml).r(20,3,3,20,m).r(20,3,1,20,ml)
   .r(12,9,6,6,m).r(12,9,6,1,ml).r(14,11,2,2,K).r(14,13,2,1,K).o()));

/* ---------- gear ---------- */
sprite('bag',24,24,g=>{ const s='#dfe5ec';
  g.l(10,8,8,4,s).l(12,8,12,3,s).l(15,8,17,4,s).r(6,2,3,3,'#b9c0c9').r(11,1,3,3,'#35415c').r(16,2,3,3,'#b9c0c9').p(11,1,'#6f7fa3')
   .r(7,8,10,14,'#d2452f').r(7,8,10,2,'#8a2a1c').r(7,8,2,14,'#e8604a').r(15,10,2,12,'#a8331f').r(9,13,6,6,'#f08a6a').r(9,13,6,1,'#8a2a1c')
   .r(7,21,10,1,'#3b2a20').l(18,10,20,14,'#3b2a20').l(20,14,18,19,'#3b2a20').o(); });
sprite('driver',24,24,g=>g.l(20,2,11,15,'#dfe5ec').l(20,2,18,5,'#3b3b3b',2).e(8,18,5.5,3.8,'#35415c').e(7.5,17.2,3.5,1.8,'#55668c').r(4,16,3,1,'#8fa0c8').r(11,20,2,1,'#f7c531').r(9,21,3,1,'#f7c531').o());
sprite('irons',24,24,g=>g.l(19,2,12,15,'#dfe5ec').l(19,2,17,5,'#3b3b3b',2).poly([[11,14],[14,15.5],[13,22],[5,22],[3,19.5]],'#dfe5ec').l(5,20,11,20,'#9aa5b3').l(6,18,11,18,'#9aa5b3').l(8,16,12,16,'#9aa5b3').r(5,21,8,1,'#b9c0c9').o());
sprite('putter',24,24,g=>g.r(13,2,1,16,'#dfe5ec').r(12,2,3,6,'#3b3b3b').r(12,3,3,1,'#6b6b6b').r(6,18,12,4,'#f0b93a').r(6,18,12,1,'#ffe07a').r(6,21,12,1,'#c48f1c').r(11,19,1,2,'#fff').o());
sprite('glove',24,24,g=>{ const w='#ffffff', s='#d3d9e0';
  g.r(7,10,11,9,w).r(7,5,2,6,w).r(10,3,2,8,w).r(13,3,2,8,w).r(16,5,2,6,w).l(4,10,7,14,w,2).r(16,10,2,9,s).r(7,17,11,2,s)
   .r(8,19,9,3,'#d2452f').r(8,19,9,1,'#e8604a').r(11,14,3,3,'#d2452f').p(12,15,'#fff').o(); });
sprite('hat',24,24,g=>g.e(10.5,14,7.5,8,'#2e7fd6',-99,14).e(8.5,10,3,2,'#5aa9f0').r(3,13,15,2,'#1c5aa0').r(12,14,10,2,'#1c5aa0').r(12,14,10,1,'#2e7fd6').r(10,6,2,1,'#fff').r(8,10,3,3,'#fff').p(9,11,'#e8483f').o());
sprite('outfit',24,24,g=>{ const a='#e8483f', d='#b5342c', l='#ff7a70';
  g.poly([[8,5],[2.5,10],[5,13.5],[8,11]],a).poly([[16,5],[21.5,10],[19,13.5],[16,11]],a).r(8,4,8,17,a).r(8,4,2,17,l).r(14,6,2,15,d).r(8,20,8,1,d)
   .l(10,4,12,7,'#fff').l(13,4,12,7,'#fff').p(11,4,0).p(12,4,0).p(12,9,'#fff').p(12,12,'#fff').r(3,10,2,1,'#fff').r(19,10,2,1,'#fff').o(); });
sprite('ball',24,24,g=>{ g.e(12,12,8,8,'#cfd6de').e(11.3,11.3,7.2,7.2,'#fff');
  [[8,8],[12,7],[15,10],[10,11],[13,13],[7,13],[16,14],[10,15],[13,17],[8,17]].forEach(([x,y])=>g.p(x,y,'#b3bdc9')); g.p(7,6,'#fff').o(); });

/* ---------- faces ---------- */
function face(g, o){
  const sk = o.skin||'#f2c08f', sd = '#d99a6a';
  g.e(12,25,9.5,6,o.shirt).r(10,18,4,2,sd).e(12,12.5,6.5,6.5,sk).r(5,12,1,3,sd).r(18,12,1,3,sd);
  if (o.hair) o.hair(g);
  g.p(8,15,'#f2a08a').p(15,15,'#f2a08a');
  if (!o.shades) g.r(9,12,1,2,K).r(14,12,1,2,K);
  o.extra(g); g.o();
}
const cap = (col,dk,logo) => g => { g.e(12,9,7,6,col,-99,9).r(4,9,16,2,dk).r(5,9,14,1,col); if (logo) g.r(11,5,2,2,logo); g.r(8,5,2,1,'#ffffff55'); };
sprite('p_hitter',24,24,g=>face(g,{shirt:'#d2452f',shades:1,extra:g=>{ cap('#d2452f','#8a2a1c','#fff')(g);
  g.r(7,12,10,2,K).r(8,12,2,1,'#5aa9ff').r(13,12,2,1,'#5aa9ff').r(9,16,6,1,'#fff').r(9,17,6,1,'#8f3d2a'); }}));
sprite('p_sharp',24,24,g=>face(g,{shirt:'#3f9a4b',hair:g=>g.e(12,8.5,6.5,4.5,'#5a3a22',-99,8),extra:g=>{
  g.r(5,8,14,2,'#3f9a4b').r(4,10,16,1,'#226e37').r(8,11,3,1,'#5a3a22').r(13,11,3,1,'#5a3a22').r(10,16,4,1,'#8f3d2a').p(14,15,'#8f3d2a'); }}));
sprite('p_hustler',24,24,g=>face(g,{shirt:'#c9961c',extra:g=>{ g.e(12,8,8.5,4.5,'#e3a516',-99,8).r(4,8,16,1,'#e3a516').r(6,9,14,1,'#8a6410').r(8,5,6,1,'#ffdf5e')
  .r(8,15,8,1,'#5a3a22').r(8,16,1,1,'#5a3a22').r(15,16,1,1,'#5a3a22').r(10,17,4,1,'#fff').p(12,17,'#f7c531'); }}));
sprite('p_lucky',24,24,g=>face(g,{shirt:'#7a5fc0',hair:g=>g.r(5,10,2,5,'#d9682b').r(17,10,2,5,'#d9682b'),extra:g=>{
  g.e(12,8,5.5,5.5,'#7a5fc0',-99,8).r(3,9,18,2,'#7a5fc0').r(3,10,18,1,'#523b94').r(11,4,2,1,'#55cf6f').r(10,5,4,1,'#55cf6f').r(11,6,2,1,'#55cf6f')
  .p(9,14,'#d99a6a').p(14,14,'#d99a6a').r(9,16,6,1,'#8f3d2a').r(10,17,4,1,'#8f3d2a').r(10,16,4,1,'#fff'); }}));
sprite('caddy',24,24,g=>face(g,{shirt:'#2f8f48',hair:g=>g.r(5,10,2,5,'#b9c0c9').r(17,10,2,5,'#b9c0c9'),extra:g=>{ cap('#ffffff','#cfd6de','#2f8f48')(g);
  g.r(8,15,8,1,'#b9c0c9').r(8,16,2,1,'#b9c0c9').r(14,16,2,1,'#b9c0c9').r(10,17,4,1,'#8f3d2a').r(9,21,6,3,'#fff').r(11,22,2,1,'#2f8f48'); }}));

/* ---------- nav + practice art ---------- */
sprite('n_practice',20,20,g=>g.e(10,16,8.5,3,'#3f9a4b').e(10,15.6,7.5,2.4,'#63c56a').e(12,15.5,2,1,K).r(12,3,1,13,'#f2f2f2').poly([[13,3],[19,5.5],[13,8]],'#e8483f').e(5.5,15.5,1.5,1.5,'#fff').o());
sprite('n_range',20,20,g=>g.e(10,7,5,5,'#cfd6de').e(9.5,6.5,4.4,4.4,'#fff').p(8,5,'#b3bdc9').p(11,6,'#b3bdc9').p(9,8,'#b3bdc9').p(12,9,'#b3bdc9').r(7,12,6,1,'#e8483f').r(9,13,2,5,'#e8483f').r(9,13,1,5,'#ff7a70').o());
sprite('a_green',44,30,g=>{ g.e(22,19,20,10,'#3f9a4b').e(22,18.5,18.5,8.8,'#63c56a');
  for (let y=10;y<28;y+=4) for (let x=3;x<41;x++) if (g.get(x,y)==='#63c56a' && g.get(x,y+1)==='#63c56a'){ g.p(x,y,'#58b85f'); g.p(x,y+1,'#58b85f'); }
  g.e(29,17,2.5,1.3,K).r(29,3,1,14,'#f2f2f2').poly([[30,3],[38,6],[30,9]],'#e8483f').r(30,3,4,1,'#ff7a70').e(12,21,2,2,'#fff').p(13,22,'#cfd6de').o(); });
sprite('a_bunker',44,30,g=>{ g.e(22,19,20,10,'#3f9a4b').e(22,18.5,18.5,8.8,'#63c56a').e(19,20,12,5.5,'#d4bb6e').e(19,20.6,11,4.6,'#f0dc9a');
  [[12,20],[16,22],[21,19],[25,22],[19,23]].forEach(([x,y])=>g.p(x,y,'#d4bb6e')); g.e(34,15,2,1,K).r(34,4,1,11,'#f2f2f2').poly([[35,4],[41,6.5],[35,9]],'#e8483f').e(18,19,1.8,1.8,'#fff').o(); });

/* ---------- scenery ---------- */
sprite('tree1',22,30,g=>g.r(10,19,3,10,'#7a5230').r(12,19,1,10,'#5c3d22').e(11,11.5,9,9,'#237038').e(10.5,10.5,8,8,'#2f8f48').e(8.5,8,4,3.3,'#48b060').p(13,6,'#48b060').p(15,9,'#48b060').p(14,13,'#48b060').p(6,13,'#237038').p(9,15,'#237038').o());
sprite('tree2',18,32,g=>{ const a='#1f7a4a', b='#35a066';
  g.r(8,25,2,6,'#7a5230').poly([[9,1],[14,10],[4,10]],a).poly([[9,6],[15.5,18],[2.5,18]],a).poly([[9,13],[17,26],[1,26]],a)
   .l(8,3,5,9,b).l(7,9,4,16,b).l(6,16,2,24,b).o(); });
sprite('bush',16,10,g=>g.e(5,6,4.5,3.5,'#2a7d40').e(10.5,5.5,5,4.2,'#2f8f48').e(9,4,2.5,1.6,'#48b060').p(4,5,'#48b060').r(1,8,14,1,'#237038').o());
function cloud(name,w,h,blobs){ sprite(name,w,h,g=>{ blobs.forEach(([x,y,rx,ry])=>g.e(x,y,rx,ry,'#ffffff'));
  for (let x=0;x<w;x++) for (let y=h-1;y>=0;y--) if (g.get(x,y)){ g.p(x,y,'#cfe6f5'); break; } }); }
cloud('cloud1',32,13,[[9,9,7,3.5],[17,6.5,8,5.5],[25,9,6,3.5]]);
cloud('cloud2',22,9,[[6,6,5,2.5],[12,4.5,5.5,3.8],[17,6,4,2.5]]);
sprite('sun',16,16,g=>g.e(8,8,7,7,'#fff3b0').e(8,8,5,5,'#fffbe0'));
sprite('bucket',12,11,g=>g.e(4,3,1.6,1.6,'#fff').e(7,2.5,1.6,1.6,'#fff').e(9,3.5,1.4,1.4,'#fff').poly([[1,4],[11,4],[9.5,10],[2.5,10]],'#d2452f').r(1,4,10,1,'#8a2a1c').r(3,6,1,3,'#e8604a').o());
sprite('flagA',12,7,g=>g.g(1,1,['RRRR','RRRRRRR','RRRRRRRRRR','RRRRRRR','RRRR'],{R:'#e8483f'}).r(1,1,4,1,'#ff7a70').o());
sprite('flagB',12,7,g=>g.g(1,1,['RRR','RRRRRR','RRRRRRRRR','RRRRRRRR','RRRRR'],{R:'#e8483f'}).r(1,1,3,1,'#ff7a70').o());

/* ---------- golfer (posed by swing angle) ---------- */
const golferCache = {};
function golfer(a, hat, fit){
  const key = Math.round(a*10)+hat+fit; if (golferCache[key]) return golferCache[key];
  a = Math.round(a*10)/10;
  const g = new Grid(60,50), GY = 46, sx = 28, sy = GY-24, sk = '#f2c08f', tr = '#2d3b55';
  g.l(sx-2,GY-13,sx-5,GY-3,tr,3).l(sx+1,GY-13,sx+3,GY-3,tr,3).r(sx-7,GY-2,5,2,'#fff').r(sx+1,GY-2,5,2,'#fff');
  g.l(sx-1,GY-14,sx,sy+2,fit,6).r(sx-3,GY-14,6,1,K);
  const aa = .3+a*.72, hx = sx+1+Math.sin(aa)*6, hy = sy+3+Math.cos(aa)*6;
  const ca = .35+a*1.5, ex = hx+Math.sin(ca)*16, ey = hy+Math.cos(ca)*16;
  g.l(hx,hy,ex,ey,'#dfe5ec').r(Math.round(ex)-1,Math.round(ey)-1,3,3,'#35415c');
  g.l(sx+1,sy+3,hx,hy,sk,2).l(sx+1,sy+3,(sx+1+hx)/2,(sy+3+hy)/2,fit,2);
  g.e(sx+2,sy-4,4.5,4.5,sk).e(sx+2,sy-5,5,4.5,hat,-99,sy-6).r(sx+4,sy-6,6,1,hat).p(sx+5,sy-3,K).p(sx+5,sy-4,K);
  g.o();
  return golferCache[key] = g.canvas();
}
const TEE_DX = 10;   // ball sits this many art pixels in front of the golfer's shoulder

/* 3x5 pixel digits for range signs */
const DIG = {'0':'111101101101111','1':'010110010010111','2':'111001111100111','3':'111001111001111','4':'101101111001001','5':'111100111001111',
  '6':'111100111101111','7':'111001010010010','8':'111101111101111','9':'111101111001111','k':'100101110101101','M':'101111111101101','.':'000000000000010'};
