/* =====================================================================
   TechImpérium – UPDATE 6  (verzia 0.6) – „Pokojná hra“
   Časť A: denník udalostí, tiché upozornenia, rýchle doručenie
   ===================================================================== */
(function(){
'use strict';
const H=window.U4;
const H6=window.U6={V:'0.6',userAct:0};
const MPS=0.4,SPD=3600;

// ---------- CSS ----------
const css=document.createElement('style');
css.textContent=`
#toasts{width:300px}
.toast{padding:8px 11px;font-size:13px}
@media (max-width:900px){#toasts{top:calc(60px + var(--st))!important;bottom:auto!important;left:auto!important;right:10px!important;width:min(300px,calc(100vw - 20px))!important}}
.logrow{display:flex;gap:10px;padding:8px 0;border-bottom:1px solid var(--line);font-size:13px;align-items:flex-start}
.logrow .lt{color:var(--mut2);font-size:11px;white-space:nowrap;min-width:62px;padding-top:2px}
.seg{display:inline-flex;background:var(--bg2);border:1px solid var(--line2);border-radius:11px;overflow:hidden}
.seg button{padding:8px 11px;font-weight:800;font-size:12.5px;color:var(--mut)}
.seg button.on{background:var(--grad);color:#fff}
.shopitem{text-align:center;cursor:default}
.shopitem .big{font-size:40px;line-height:1.1}
.owned2{outline:2px solid rgba(34,197,94,.55)}
.autobar{height:10px;border-radius:8px;background:var(--line);overflow:hidden}.autobar>i{display:block;height:100%;background:linear-gradient(90deg,#22c55e,#22d3ee)}
`;
document.head.appendChild(css);

// ---------- používateľ práve klikol? (vtedy sa upozornenie ukáže) ----------
document.addEventListener('click',()=>{H6.userAct=Date.now()},true);

// ---------- denník udalostí + tiché upozornenia ----------
const IMPORTANT=new Set(['⭐','🏆','📬','⚠️','🚨','💀','🎉','🔔','📐','🏗️','🤝','🥊','🆕','🏦','💼','🌴','🏝️','🏠','🚗','⌚','🛥️','✈️','🏢','🚀','❤️']);
const strip=s=>String(s).replace(/<br\s*\/?>/gi,' · ').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
function hhmm(m){m=((Math.floor(m)%1440)+1440)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
function logIt(msg,ico,kind){
  if(!S)return;S.log6=S.log6||[];
  S.log6.unshift({d:S.day,t:hhmm(S.min||0),i:ico||'•',m:strip(msg),k:kind||''});
  if(S.log6.length>250)S.log6.length=250;
}
H6.log=logIt;
function showToast(msg,kind,ico){
  const box=$('#toasts');if(!box)return;
  const el=document.createElement('div');el.className='toast '+(kind||'');
  el.innerHTML=(ico?`<span class="ti">${ico}</span>`:'')+`<span>${msg}</span>`;
  box.appendChild(el);
  while(box.children.length>2)box.firstChild.remove();
  setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),300)},2600);
}
toast=function(msg,kind,ico){
  logIt(msg,ico,kind);
  const user=Date.now()-H6.userAct<600;
  const imp=kind==='bad'||IMPORTANT.has(ico);
  if(user||imp||(S&&S.set&&S.set.allToasts))showToast(msg,kind,ico);
  if(U.view==='log')dirty();
};
function viewLog(){
  const L=(S.log6||[]);
  return `<h1>📜 Denník udalostí</h1><p class="sub">Všetko, čo sa vo firme stalo – zásielky, práca zamestnancov, automatické nákupy, ceny, udalosti. Bežné veci už nevyskakujú, nájdeš ich tu.</p>
  <div class="card">${L.slice(0,150).map(x=>`<div class="logrow"><span class="lt">D${x.d} ${x.t}</span><span>${x.i}</span><span class="grow ${x.k==='bad'?'bad':x.k==='warn'?'warn':''}">${esc(x.m)}</span></div>`).join('')||'<div class="small mut">Zatiaľ prázdne.</div>'}</div>`;
}
VIEWS.log=viewLog;

// ---------- rýchle doručenie: 30 s bežné, 5 s expres ----------
const _tick=tick;
tick=function(dt){
  if(S)for(const sh of S.shipments)if(!sh.fx6){sh.fx6=1;const d=(sh.express?5:30)*(staffOf('logistik').length?.8:1);sh.eta=Math.min(sh.eta,sh.start+d*1000)}
  _tick(dt);
};
shipmentsHTML=function(){
  if(!S.shipments.length)return '';
  const now=Date.now(),n=S.shipments.length,next=Math.min(...S.shipments.map(s=>s.eta)),pcs=S.shipments.reduce((a,s)=>a+s.items.reduce((b,i)=>b+i.qty,0),0);
  const first=S.shipments.slice().sort((a,b)=>a.eta-b.eta)[0];
  return `<h2>🚚 Na ceste</h2><div class="item" data-eta="${first.eta}" data-st="${first.start}"><div class="ico sm">🚚</div><div class="grow"><div class="row"><div class="nm grow">${n} ${n===1?'zásielka':n<5?'zásielky':'zásielok'} · ${pcs} ks</div><span class="small mut">najbližšia o <b class="t">–</b></span></div><div class="bar" style="margin-top:6px"><i style="width:0"></i></div></div></div>`;
};
const _ck=checkoutHTML;
checkoutHTML=function(ex){return _ck(ex).replace(/⏱️ Doručenie: [^·]*·/,`⏱️ Doručenie: ~${ex?5:30} sekúnd ·`)};
const _vBuy=VIEWS.buy;
VIEWS.buy=function(){return _vBuy().replace(/doručenie \d+–\d+ min/g,'doručenie ~30 s')};

// ---------- nastavenia ----------
H.ensure.push(s=>{s.log6=s.log6||[];if(s.set.allToasts===undefined)s.set.allToasts=false});
})();
/* TechImpérium – UPDATE 6 – Časť B: automatické ceny, inteligentná zásoba, tím, rovnováha */
(function(){
'use strict';
const H=window.U4,H6=window.U6;

// =================== AUTOMATICKÉ CENY ===================
const STRAT={cheap:[.95,'💸 Lacná','−5 % · viac predajov'],market:[1,'⚖️ Trhová','trhová cena'],premium:[1.08,'💎 Prémiová','+8 % · vyššia marža']};
function nicePrice(x){if(x>=20)return Math.round(x)-0.1;return r2(Math.max(.5,Math.round(x*10)/10-0.01))}
function autoPriceOf(id){
  const p=getP(id),iv=S.inv[id];if(!p||!iv)return null;
  const m=(S.mkt&&S.mkt[id])||{t:1,s:1};
  const adj=clamp(1+((m.t||1)*(m.s||1)-1)*.25,.92,1.1);
  let pr=p.price*STRAT[S.set.strat||'market'][0]*adj;
  if(iv.cost>0)pr=Math.max(pr,iv.cost*1.05);
  return nicePrice(pr);
}
function applyPrices(force){
  if(!S.set.autoPrice&&!force)return 0;
  let n=0;
  for(const [id,iv] of Object.entries(S.inv)){
    if(iv.manual||!(iv.shop||iv.eshop||iv.qty+iv.shelf>0))continue;
    const np=autoPriceOf(id);if(np&&Math.abs(np-iv.price)>=.01){iv.price=np;n++}
  }
  return n;
}
H.hourly.push(()=>{const n=applyPrices();S.pc6=(S.pc6||0)+n;if(S.pc6&&S.lp6!==S.day&&S.min>=720){H6.log(`Automatické ceny dnes upravené (${S.pc6}× podľa dopytu).`,'🏷️');S.lp6=S.day;S.pc6=0}});
// ručná zmena ceny = produkt prestane byť automatický
document.addEventListener('change',e=>{const el=e.target;if(el.dataset&&el.dataset.ch==='price'&&S&&S.inv[el.dataset.id])S.inv[el.dataset.id].manual=true},true);
const _qp=A.qp;A.qp=d=>{if(S.inv[d.id])S.inv[d.id].manual=true;_qp(d)};

// =================== INTELIGENTNÁ ZÁSOBA ===================
const _doSale=doSale;
doSale=function(pid,qty,price,cost,ch){_doSale(pid,qty,price,cost,ch);S.sh6=S.sh6||{};S.sh6[pid]=(S.sh6[pid]||0)+qty;S.seen6=S.seen6||{};S.seen6[pid]=1;S.pack6=(S.pack6||0)+(ch==='eshop'?.6*qty:0)};
function testQty(p){return p.price<50?8:p.price<200?5:p.price<800?3:2}
function vel(id){return (S.sv6&&S.sv6[id])||0}
function target(id){
  const p=getP(id),v=vel(id);
  if(!(S.seen6&&S.seen6[id])&&v<.05)return testQty(p);   // nový tovar – najprv test
  return Math.max(2,Math.ceil(v*4+(p.price<100?3:1)));     // ~4 herné hodiny predaja
}
H6.target=target;
function velTick(){
  S.sv6=S.sv6||{};const sh=S.sh6||{};
  const ids=new Set(Object.keys(S.sv6).concat(Object.keys(sh)));
  for(const id of ids){S.sv6[id]=r2((S.sv6[id]||0)*.75+(sh[id]||0)*.25);if(S.sv6[id]<.01)delete S.sv6[id]}
  S.sh6={};
}
function smartStock(){
  if(S.set.autoStock===false)return;
  const need=[];
  for(const [id,iv] of Object.entries(S.inv)){
    if(!P[id]||iv.noAuto||!(iv.shop||iv.eshop))continue;
    const sup=H.supOf(id);if(!sup||S.level<sup.lvl)continue;
    const t=Math.max(target(id),iv.min||0),have=H.totOf(id)+H.incoming(id);
    if(have<Math.ceil(t*.5))need.push({id,sup,q:Math.max(1,Math.ceil(t*1.5)-have),pri:H.totOf(id)===0?0:1});
  }
  if(!need.length)return;
  need.sort((a,b)=>a.pri-b.pri);
  let budget=Math.max(0,(S.cash-(S.set.reserve||1000))*.6);
  const by={};
  for(const n of need){const c=buyPrice(P[n.id],n.sup,n.q);if(c*n.q>budget)continue;budget-=c*n.q;(by[n.sup.id]=by[n.sup.id]||{sup:n.sup,items:[]}).items.push({id:n.id,qty:n.q,cost:c})}
  let spent=0,cnt=0;
  for(const g of Object.values(by)){spent+=H.order(g.sup,g.items,'Auto zásoba');cnt+=g.items.length}
  if(cnt){H6.log(`Auto zásoba objednala ${cnt} ${cnt===1?'produkt':cnt<5?'produkty':'produktov'} za ${eur(spent)} (podľa toho, ako sa predávajú).`,'🤖');dirty()}
  else if(need.length&&(S.T-(S.lw6||-1e9))>600){S.lw6=S.T;H6.log('Auto zásoba čaká – na účte nie je dosť peňazí nad rezervou.','💸','warn')}
}
H.hourly.unshift(velTick);
H.hourly.push(smartStock);
// riaditeľ už nenakupuje „po 99 ks“ – nákup rieši auto zásoba
const _simStaff=simStaff;
simStaff=function(dt){_simStaff(dt);if(S.set.autoStock!==false&&S.tok)S.tok.rr=0};

// =================== SKLAD: stratégia cien + auto zásoba ===================
const _vInv=VIEWS.inv;
VIEWS.inv=function(){
  let h=_vInv();
  const st=S.set.strat||'market';
  const card=`<div class="card" style="margin-bottom:12px;padding:12px">
   <div class="row wrap" style="gap:8px"><b class="grow">🏷️ Cenová stratégia</b><div class="seg">${Object.entries(STRAT).map(([k,v])=>`<button class="${st===k?'on':''}" data-a="strat" data-v="${k}">${v[1]}</button>`).join('')}</div></div>
   <div class="row" style="margin-top:10px"><span class="grow small">🤖 <b>Automatické ceny</b> – hra sama zľaví, keď sa tovar nepredáva, a pridá, keď ide na dračku</span><button data-a="tgAuto" data-k="autoPrice"><span class="toggle ${S.set.autoPrice?'on':''}"></span></button></div>
   <div class="row" style="margin-top:8px"><span class="grow small">📦 <b>Auto zásoba</b> – objednáva podľa toho, koľko sa reálne predáva (nový tovar najprv v malom)</span><button data-a="tgAuto" data-k="autoStock"><span class="toggle ${S.set.autoStock!==false?'on':''}"></span></button></div>
   <div class="row wrap" style="margin-top:10px;gap:6px"><button class="btn xs p" data-a="priceAll">Nastaviť ceny všetkým teraz</button>${Object.values(S.inv).some(i=>i.manual)?'<button class="btn xs" data-a="unmanAll">Zrušiť ručné ceny</button>':''}</div></div>`;
  const i=h.indexOf('<div class="chips">');if(i>=0)h=h.slice(0,i)+card+h.slice(i);
  h=h.replace(/(<input class="inp sm"[^>]*data-ch="price" data-id="([^"]+)">)/g,(m,a,id)=>{
    const iv=S.inv[id];if(!iv||!P[id])return a;
    const tag=iv.manual?`<button class="btn xs" data-a="unman" data-id="${id}" title="Vrátiť na automatickú cenu">✋ ručná ↺</button>`:(S.set.autoPrice?'<span class="tiny mut">🤖 auto cena</span>':'');
    const stock=S.set.autoStock!==false&&(iv.shop||iv.eshop)?`<span class="tiny mut">📦 cieľ ~${Math.max(target(id),iv.min||0)} ks · ${vel(id).toFixed(1)}/h</span>`:'';
    return a+tag+stock;
  });
  return h;
};

// =================== DOOBJEDNANIE: prispôsobiť peniazom / podľa predaja ===================
function rsCost(){let t=0;const by={};for(const [id,q] of Object.entries(U.rs||{})){if(q<=0)continue;const s=H.supOf(id);if(!s)continue;const c=buyPrice(P[id],s,q);(by[s.id]=by[s.id]||{sup:s,items:[]}).items.push({id,qty:q,cost:c})}for(const g of Object.values(by))t+=H.orderTotal(g.sup,g.items);return t}
function rsRefresh(){const k=Object.keys(U.rs||{})[0];if(k)A.rsQ({id:k,d:'0'})}
const _open=openModal;
openModal=function(html,nc){
  if(typeof html==='string'&&html.includes('id="rsBox"'))html=html.replace('<span class="small mut">Všetkým:</span>','<button class="btn xs p" data-a="rsSmart">🤖 Podľa predaja</button><button class="btn xs p" data-a="rsFit">💰 Prispôsobiť peniazom</button><span class="small mut">Všetkým:</span>');
  return _open(html,nc);
};

// =================== TÍM: väčšia kapacita, viac náborov, poradca ===================
const SHOP_CAP=[3,5,7,12,16,20,28,40,60],E_CAP={basic:3,standard:8,pro:20,business:50};
function fixCaps(){const e=S&&S.eshop?E_CAP[S.eshop.pkg]||0:0;SHOPS.forEach((s,i)=>{const v=(SHOP_CAP[i]||s.staff)+e;if(s.staff!==v)s.staff=v})}
H6.fixCaps=fixCaps;
const _tick=tick;tick=function(dt){fixCaps();_tick(dt)};
A.hire2=function(d){
  const rc=S.recruit[d.r];if(!rc||!rc.cands)return;const c=rc.cands.find(x=>x.id===+d.id);if(!c)return;
  const r=ROLES[d.r];fixCaps();
  if((r.lvl&&S.level<r.lvl)||(r.req==='eshop'&&!S.eshop)||(r.max&&staffOf(d.r).length>=r.max)||S.staff.length>=shopDef().staff)return toast('Na túto pozíciu už nemáš miesto.','warn','👥');
  S.staff.push({id:c.id,role:c.role,name:c.name,stars:c.stars,age:c.age,edu:c.edu,gross:c.gross,wage:r2(c.gross*1.352/30),since:S.day});
  rc.cands=rc.cands.filter(x=>x!==c);if(!rc.cands.length)delete S.recruit[d.r];
  toast(`<b>${esc(c.name)}</b> nastúpil(a) ako ${r.n.toLowerCase()}.`,'ok','🤝');save();render();
};
function advice(){
  const sh=shopDef();
  const arrPeak=sh.traffic*chanMult('shop')*1.3/30;           // zákazníci za sekundu v špičke
  const needSell=Math.max(1,Math.ceil(arrPeak/.1));
  const d=S.days.slice(-3),n=Math.max(1,d.length),ord=d.reduce((a,x)=>a+x.orders,0)/n||S.cur.orders;
  const needPack=S.eshop?Math.max(1,Math.ceil(ord/(.11*1800))):0;
  const listed=Object.values(S.inv).filter(i=>i.shop).length,needFill=Math.max(1,Math.ceil(listed/25));
  return [['predavac','Predavači',needSell],['skladnik','Skladníci',needPack],['dokladac','Dokladači',needFill]].filter(x=>x[2]>0);
}
const _vStaff=VIEWS.staff;
VIEWS.staff=function(){
  fixCaps();let h=_vStaff();
  const adv=advice().map(([r,n,k])=>{const has=staffOf(r).length;return `<div class="row small" style="padding:4px 0"><span class="grow">${ROLES[r].ico} ${n}</span><b class="${has>=k?'ok':'warn'}">${has} / odporúčané ~${k}</b></div>`}).join('');
  const card=`<div class="card" style="margin-bottom:12px"><b>📊 Koľko ľudí potrebuješ</b><div class="small mut" style="margin:4px 0 6px">Podľa tvojich zákazníkov a objednávok. Z jedného náboru môžeš zamestnať aj viacerých uchádzačov.</div>${adv}</div>`;
  const i=h.indexOf('</p>');return i<0?h:h.slice(0,i+4)+card+h.slice(i+4);
};

// =================== ROVNOVÁHA ===================
// e-shop: viac produktov ≠ úmerne viac objednávok
const _chan=chanMult;
chanMult=function(ch){let m=_chan(ch);if(ch==='eshop'){const N=Object.values(S.inv).filter(i=>i.eshop&&i.qty>0).length;if(N>5)m*=Math.pow(N/5,-.5)}if(ch==='shop'&&S.me)m*=1+Math.min(.12,(S.me.prest||0)/2000);return m};
// sklad a balenie
EXP_CATS.add('Skladovanie');EXP_CATS.add('Balenie');
H.dayPre.push(()=>{
  const v=Object.values(S.inv).reduce((a,i)=>a+(i.qty+i.shelf)*i.cost,0);
  if(v>0)book('Skladovanie',-r2(v*.0004),'Skladovanie tovaru (0,04 % z hodnoty skladu denne)');
  if(S.pack6>0){book('Balenie',-r2(S.pack6),'Obaly a balenie e-shop zásielok');S.pack6=0}
});
// denná výzva rozumnejšia
H.dayPost.push(()=>{if(S.dch&&!S.dch.adj){S.dch.adj=1;S.dch.t=S.dch.k==='rev'?Math.round(S.dch.t*.65/100)*100:Math.max(3,Math.round(S.dch.t*.65))}});
// mapa – popisky pri okraji sa už neorezávajú
const _vBr=VIEWS.branches;
if(_vBr)VIEWS.branches=function(){return _vBr().replace(/<text x="([\d.]+)" y="([\d.]+)"([^>]*)>([^<]*)<\/text>/g,(m,x,y,r,t)=>+x>250?`<text x="${+x-16}" y="${y}" text-anchor="end"${r}>${t}</text>`:m)};

// =================== akcie a stav ===================
Object.assign(A,{
  strat:d=>{S.set.strat=d.v;S.set.autoPrice=true;const n=applyPrices(true);toast(`Stratégia ${STRAT[d.v][1]} – ceny upravené pri ${n} produktoch.`,'ok','🏷️');render()},
  tgAuto:d=>{if(d.k==='autoStock')S.set.autoStock=S.set.autoStock===false;else{S.set[d.k]=!S.set[d.k];if(S.set.autoPrice)applyPrices()}render()},
  priceAll:()=>{const n=applyPrices(true);toast(`Ceny nastavené pri ${n} produktoch.`,'ok','🏷️');render()},
  unman:d=>{const iv=S.inv[d.id];if(iv){iv.manual=false;const np=autoPriceOf(d.id);if(np)iv.price=np}render()},
  unmanAll:()=>{Object.values(S.inv).forEach(i=>i.manual=false);applyPrices(true);render()},
  rsSmart:()=>{for(const id in U.rs)U.rs[id]=Math.max(0,Math.ceil(Math.max(target(id),(S.inv[id]&&S.inv[id].min)||0)*1.5)-H.totOf(id)-H.incoming(id));rsRefresh()},
  rsFit:()=>{const avail=S.cash-(S.set.reserve||1000);let t=rsCost();if(t<=avail)return toast('Objednávka sa už zmestí do rozpočtu.','ok','💰');
    if(avail<=0){for(const id in U.rs)U.rs[id]=0;rsRefresh();return toast('Nad rezervou nemáš voľné peniaze.','warn','💸')}
    let f=avail/t;for(let k=0;k<6&&t>avail;k++){for(const id in U.rs)U.rs[id]=Math.floor(U.rs[id]*f);t=rsCost();f=.95}
    rsRefresh()},
});
H.ensure.push(s=>{
  if(s.set.autoPrice===undefined)s.set.autoPrice=false;
  if(s.set.autoStock===undefined)s.set.autoStock=true;
  if(!s.set.strat)s.set.strat='market';
  s.sv6=s.sv6||{};s.sh6=s.sh6||{};
  if(!s.seen6){s.seen6={};Object.keys(s.ps||{}).forEach(id=>{s.seen6[id]=1;s.sv6[id]=r2((s.ps[id]||0)/2.5/12)})}
  // úprava rekordných denných výziev
  if(s.dch&&!s.dch.adj){s.dch.adj=1;s.dch.t=s.dch.k==='rev'?Math.round(s.dch.t*.65/100)*100:Math.max(3,Math.round(s.dch.t*.65))}
  fixCaps();
});
})();
/* TechImpérium – UPDATE 6 – Časť C: osobný majetok, kancelária, dovolenka, režim majiteľa, verzia */
(function(){
'use strict';
const H=window.U4,H6=window.U6;
const SPD=3600;

// =================== OSOBNÝ MAJETOK ===================
const SHOP_ITEMS=[
 ['🏠 Bývanie',[
  ['flat','🏢','2-izbový byt v meste',95000,40],['house','🏡','Rodinný dom so záhradou',290000,120],['villa','🏰','Vila s bazénom',1200000,400],['sea','🏝️','Vila pri mori v Chorvátsku',2600000,700],['pent','🌆','Penthouse v Bratislave',4500000,1000]]],
 ['🚗 Autá',[
  ['octavia','🚗','Škoda Octavia RS',42000,15],['golf','🚙','VW Golf R',55000,20],['m3','🏎️','BMW M3 Competition',115000,45],['g63','🚙','Mercedes-AMG G 63',240000,90],['911','🏎️','Porsche 911 Turbo S',270000,110],['sf90','🏎️','Ferrari SF90 Stradale',480000,180],['revuelto','🏎️','Lamborghini Revuelto',560000,210],['chiron','🏎️','Bugatti Chiron',3200000,800]]],
 ['⌚ Hodinky a štýl',[
  ['gshock','⌚','Casio G-Shock',150,1],['prx','⌚','Tissot PRX',450,2],['omega','⌚','Omega Speedmaster',7500,8],['rolex','⌚','Rolex Submariner',13000,15],['patek','⌚','Patek Philippe Nautilus',140000,60]]],
 ['🛥️ Luxus',[
  ['boat','🚤','Motorový čln',85000,30],['yacht','🛥️','Jachta 30 m',4500000,900],['cessna','✈️','Súkromné lietadlo Cessna',2400000,600],['g700','✈️','Gulfstream G700',75000000,5000]]],
 ['❤️ Komunita',[
  ['club','⚽','Sponzorstvo miestneho futbalového klubu',25000,60],['school','🏫','Počítačová učebňa pre školu',40000,90],['shelter','🐾','Dar útulku pre zvieratá',8000,25]]],
];
const ITEMS={};SHOP_ITEMS.forEach(([g,l])=>l.forEach(x=>ITEMS[x[0]]={id:x[0],ico:x[1],n:x[2],price:x[3],pr:x[4],g}));
const OFFICE=[['Stôl v sklade','🪑',0],['Malá kancelária','🗄️',8000],['Moderná kancelária','💼',35000],['Celé poschodie','🏢',150000],['Vlastná budova s logom','🏙️',800000],['Mrakodrap TechImpérium','🌆',5000000]];
const TRIPS=[['tatry','🏔️','Víkend v Tatrách',1500,2],['cro','🏖️','Týždeň v Chorvátsku',4500,4],['dubai','🌆','Dubaj',15000,5],['maldives','🏝️','Maldivy',40000,7]];
function prestige(){let p=0;for(const id of Object.keys(S.me.items||{}))if(ITEMS[id])p+=ITEMS[id].pr;p+=(S.me.office||0)*80+(S.me.trips||0)*15;return p}
function itemsValue(){return Object.keys(S.me.items||{}).reduce((a,id)=>a+(ITEMS[id]?ITEMS[id].price*.7:0),0)}
// bohatstvo do rebríčka a kariéry
const _nw=H.netWorth;H.netWorth=function(){return _nw()+(S.me?S.me.cash+itemsValue():0)};
function autoLevel(){
  const parts=[['Automatické ceny',!!S.set.autoPrice],['Auto zásoba',S.set.autoStock!==false],['Predavač',staffOf('predavac').length>0],['Dokladač',staffOf('dokladac').length>0],['Skladník (e-shop)',!S.eshop||staffOf('skladnik').length>0],['Účtovník',staffOf('uctovnik').length>0],['Manažér alebo riaditeľ',staffOf('manazer').length+staffOf('riaditel').length>0]];
  return {parts,pct:Math.round(parts.filter(x=>x[1]).length/parts.length*100)};
}
H6.autoLevel=autoLevel;
function viewLife(){
  const me=S.me,pr=prestige(),of=OFFICE[me.office||0],nx=OFFICE[(me.office||0)+1],al=autoLevel();
  const vac=staffOf('riaditel').length?.8:staffOf('manazer').length?.6:.3;
  return `<h1>🏝️ Majetok a život</h1><p class="sub">Firma je tvoja – teraz si to užívaj. Vyplať si zisk, kúp si niečo pekné, choď na dovolenku. Každá vec ti dá prestíž a prestíž priťahuje zákazníkov.</p>
  <div class="grid g2 m1">
   <div class="card"><div class="small mut">💳 Súkromný účet</div><div class="price" style="font-size:28px">${eur(me.cash)}</div>
    <div class="small mut" style="margin:4px 0 10px">Na firemnom účte: ${eur(S.cash)} · daň z dividend 7 %</div>
    <div class="row wrap">${[.1,.25,.5].map(f=>`<button class="btn s ${f===.25?'p':''}" data-a="divi" data-v="${f}" ${S.cash<=1000?'disabled':''}>Vyplatiť ${f*100} % (${eur(Math.max(0,S.cash)*f*.93,0)})</button>`).join('')}</div></div>
   <div class="card"><div class="small mut">✨ Prestíž</div><div class="price" style="font-size:28px">${num(pr)}</div>
    <div class="small mut" style="margin-top:4px">Bonus k zákazníkom v predajni: <b class="ok">+${Math.round(Math.min(.12,pr/2000)*100)} %</b> (max. +12 %)</div>
    <div class="small mut">Majetok v hodnote ${eur(itemsValue(),0)} sa počíta do hodnoty v rebríčku.</div></div>
  </div>
  <h2>🤖 Režim majiteľa</h2>
  <div class="card"><div class="row"><b class="grow">Firma beží sama na ${al.pct} %</b></div><div class="autobar" style="margin:8px 0"><i style="width:${al.pct}%"></i></div>
   <div class="grid g2" style="gap:4px 12px">${al.parts.map(([n,ok])=>`<div class="small">${ok?'✅':'⬜'} ${n}</div>`).join('')}</div></div>
  <h2>🏢 Kancelária CEO</h2>
  <div class="card row"><div style="font-size:44px">${of[1]}</div><div class="grow"><b>${of[0]}</b><div class="small mut">úroveň ${(me.office||0)+1}/${OFFICE.length}</div></div>${nx?`<button class="btn s p" data-a="office" ${S.cash<nx[2]?'disabled':''}>${nx[1]} ${nx[0]} – ${eur(nx[2],0)}</button>`:'<span class="tag ok">maximum</span>'}</div>
  <div class="small mut" style="margin-top:4px">Kancelária sa platí z firmy. Každá úroveň = +80 prestíže a rýchlejší rast levelu.</div>
  <h2>🌴 Dovolenka</h2>
  <p class="small mut" style="margin-top:-4px">Hra preskočí niekoľko dní a firma ide sama. ${staffOf('riaditel').length?'S riaditeľom ide naplno (80 %).':staffOf('manazer').length?'S manažérom ide na 60 %.':'Bez manažéra alebo riaditeľa ide len na 30 % – predajňa bude zavretá.'} Platí sa zo súkromného účtu.</p>
  <div class="grid gauto">${TRIPS.map(t=>`<div class="card"><div class="row"><div style="font-size:30px">${t[1]}</div><div class="grow"><b>${t[2]}</b><div class="small mut">${t[4]} ${t[4]<5?'dni':'dní'} · ${eur(t[3],0)}</div></div></div><button class="btn s p w" style="margin-top:10px" data-a="trip" data-id="${t[0]}" ${me.cash<t[3]?'disabled':''}>${me.cash<t[3]?'Málo na súkromnom účte':'Odletieť'}</button></div>`).join('')}</div>
  ${SHOP_ITEMS.map(([g,list])=>`<h2>${g}</h2><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px">${list.map(([id,ico,n,price,p])=>{const own=me.items&&me.items[id];return `<div class="card shopitem ${own?'owned2':''}"><div class="big">${ico}</div><div class="small" style="font-weight:800;margin:6px 0 2px">${n}</div><div class="tiny mut">+${p} prestíže</div><div class="price" style="margin:6px 0">${eur(price,0)}</div>${own?`<span class="tag ok">máš</span> <button class="btn xs" data-a="sellItem" data-id="${id}">Predať</button>`:`<button class="btn xs p" data-a="buyItem" data-id="${id}" ${me.cash<price?'disabled':''}>Kúpiť</button>`}</div>`}).join('')}</div>`).join('')}`;
}
VIEWS.life=viewLife;
const _addXP=addXP;addXP=function(n){_addXP(Math.round(n*(1+(S&&S.me?(S.me.office||0)*.04:0))))};

// dovolenka – preskočenie dní
function goTrip(t){
  const me=S.me;if(me.cash<t[3])return;
  me.cash=r2(me.cash-t[3]);me.trips=(me.trips||0)+1;
  const eff=staffOf('riaditel').length?.8:staffOf('manazer').length?.6:.3;
  const d=S.days.slice(-3),n=Math.max(1,d.length);
  const gross=Math.max(0,d.reduce((a,x)=>a+x.rev-x.cogs-(x.revBr||0)*.22,0)/n);
  const startCash=S.cash,startDay=S.day;
  S.orders.slice().forEach(o=>shipOrder(o.id,true));
  S.queue.forEach(c=>{inv(c.pid).shelf+=1});S.queue=[];S.open=false;
  for(let i=0;i<t[4]&&S;i++){
    const g=r2(gross*eff*rnd(.85,1.1));
    if(g>0){book('Zisk počas dovolenky',g,`Firma bežala bez teba (deň ${S.day})`);S.cur.rev+=g/.25;S.cur.cogs+=g/.25-g}
    S.min=0;endDay();
  }
  if(!S)return;
  S.min=450;S.open=false;
  confetti();sfx('lvl');
  openModal(`<div style="text-align:center"><div style="font-size:60px">${t[1]}</div><h1>Vitaj späť z dovolenky!</h1><p class="mut">${t[2]} · ${t[4]} ${t[4]<5?'dni':'dní'} (deň ${startDay} → ${S.day})</p></div>
   <div class="card" style="padding:12px;margin:12px 0"><div class="row small"><span class="grow mut">Firemný účet pred odchodom</span><b>${eur(startCash)}</b></div><div class="row small"><span class="grow mut">Firemný účet teraz</span><b>${eur(S.cash)}</b></div>
   <div class="row"><span class="grow">Zmena</span><b class="${S.cash-startCash>=0?'ok':'bad'}">${S.cash-startCash>=0?'+':''}${eur(S.cash-startCash)}</b></div>
   <div class="tiny mut" style="margin-top:6px">Firma išla na ${Math.round(eff*100)} %. Podrobnosti nájdeš v Denníku udalostí a v Účtovníctve.</div></div>
   <button class="btn p w" data-a="closeModal">Späť do práce 😎</button>`);
  save();render();
}

// =================== PREHĽAD: režim majiteľa + posledné udalosti ===================
const _vDash=VIEWS.dash;
VIEWS.dash=function(){
  let h=_vDash();const al=autoLevel(),L=(S.log6||[]).slice(0,5);
  const card=`<div class="grid g2 m1" style="margin-top:12px">
   <div class="card hov" data-a="nav" data-v="life" style="cursor:pointer"><div class="row"><b class="grow">🤖 Firma beží sama na ${al.pct} %</b><span class="tag">${num(prestige())} prestíže</span></div><div class="autobar" style="margin:8px 0"><i style="width:${al.pct}%"></i></div><div class="tiny mut">💳 Súkromný účet ${eur(S.me.cash,0)} · ťukni pre majetok a dovolenku</div></div>
   <div class="card hov" data-a="nav" data-v="log" style="cursor:pointer"><b>📜 Posledné udalosti</b>${L.map(x=>`<div class="tiny" style="margin-top:5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><span class="mut">${x.t}</span> ${x.i} ${esc(x.m)}</div>`).join('')||'<div class="tiny mut" style="margin-top:6px">Zatiaľ nič.</div>'}</div></div>`;
  const i=h.indexOf('<div class="card" style="margin-top:12px"><div class="row"><h3 class="grow" style="margin:0">Tržby');
  return i<0?h+card:h.slice(0,i)+card+h.slice(i);
};

// =================== navigácia, verzia ===================
if(!NAV.some(n=>n.id==='life'))NAV.splice(NAV.findIndex(n=>n.id==='career')+1,0,{id:'life',n:'Majetok',i:'🏝️'});
if(!NAV.some(n=>n.id==='log'))NAV.splice(NAV.findIndex(n=>n.id==='inbox')+1,0,{id:'log',n:'Denník',i:'📜'});
VIEWS.more=function(){
  const b=badges();
  return `<h1>Viac</h1><div class="grid g2">${['inbox','log','life','career','branches','comp','pc','brand','staff','bank','invest','mkt','acc','set'].map(id=>{const n=NAV.find(x=>x.id===id);if(!n)return '';
    return `<button class="card hov" data-a="nav" data-v="${id}" style="text-align:left"><div style="font-size:30px">${n.i}</div><h3 style="margin:8px 0 0">${n.n}</h3>${b[id]?`<span class="badge" style="position:absolute;top:12px;right:12px">${b[id]}</span>`:''}</button>`}).join('')}</div>`;
};
const _vSet=VIEWS.set;
VIEWS.set=function(){
  let h=_vSet().replace(/v0\.5/g,'v'+H6.V).replace(/\(Update 4\)/,'(Update 6)');
  if(window.TI_LOG)h=h.replace(/(Aktuálna verzia <b>v[\d.]+<\/b><br><span class="small mut">)[^<]*/,'$1'+window.TI_LOG[0].d);
  return h.replace('<h2>🔔 Upozornenia</h2><div class="card"><div class="list">',`<h2>🔔 Upozornenia</h2><div class="card"><div class="list"><button class="row" data-a="setT2" data-k="allToasts" style="width:100%;text-align:left"><span class="grow">📣 Zobrazovať aj bežné upozornenia (zásielky, práca zamestnancov…) – inak sú len v Denníku</span><span class="toggle ${S.set.allToasts?'on':''}"></span></button>`);
};
if(window.TI_LOG&&!window.TI_LOG.some(x=>x.v===H6.V))window.TI_LOG.unshift({v:H6.V,d:'1. 12. 2026 · 21:30',t:'Update 6 – Pokojná hra',items:[
 ['🔕','Žiadne otravné okná – zásielky, práca zamestnancov a automatika sa zapisujú do nového 📜 Denníka udalostí. Vyskočí len to dôležité (max. 2 malé hore).'],
 ['🚚','Tovar prichádza za ~30 sekúnd, expres za ~5 sekúnd – aj keď objednáš všetko naraz.'],
 ['🏷️','Cenová stratégia jedným ťuknutím (Lacná / Trhová / Prémiová) a 🤖 automatické ceny podľa dopytu. Ručne zmenená cena ostáva ručná.'],
 ['📦','Auto zásoba – objednáva podľa toho, koľko sa reálne predáva. Nový tovar najprv v malom, pomalý tovar po pár kusoch.'],
 ['💰','Pri doobjednaní tlačidlá „Podľa predaja“ a „Prispôsobiť peniazom“.'],
 ['👥','Väčší tím – e-shop má vlastné miesto pre ľudí, z jedného náboru zamestnáš viacerých a hra ti poradí, koľko ľudí potrebuješ.'],
 ['🏝️','Majetok a život – vyplať si zisk, kúp dom, auto, hodinky, jachtu či lietadlo. Prestíž = viac zákazníkov.'],
 ['🏢','Kancelária CEO – od stola v sklade po mrakodrap.'],
 ['🌴','Dovolenka – hra preskočí pár dní a firma ide sama. Po návrate súhrn.'],
 ['🤖','Režim majiteľa – vidíš, na koľko percent firma beží sama.'],
 ['⚖️','Rovnováha – e-shop má rozumnejší počet objednávok, pribudli náklady na sklad a balenie, denné výzvy sú reálnejšie.'],
]});
const _rs=renderStart;renderStart=function(){_rs();const t=document.querySelector('#start .tag.vi');if(t)t.textContent='v'+H6.V};
const _un=updateNav;updateNav=function(f){_un(f);const t=document.querySelector('#side .tiny');if(t)t.textContent='v'+H6.V+' · ukladá sa automaticky'};

// =================== akcie a stav ===================
Object.assign(A,{
  divi:d=>{const f=+d.v,amt=r2(Math.max(0,S.cash)*f);if(amt<=0)return;const net=r2(amt*.93);
    book('Dividenda',-amt,`Výplata zisku majiteľovi (${f*100} %)`);S.me.cash=r2(S.me.cash+net);toast(`Vyplatil si si ${eur(net)} (po dani 7 %).`,'ok','💼');save();render()},
  buyItem:d=>{const it=ITEMS[d.id];if(!it||S.me.cash<it.price||(S.me.items||{})[d.id])return;S.me.cash=r2(S.me.cash-it.price);S.me.items[d.id]=S.day;confetti();sfx('lvl');toast(`Kúpil si: <b>${it.n}</b> ${it.ico} (+${it.pr} prestíže)`,'vi',it.g.split(' ')[0]);save();render()},
  sellItem:d=>{const it=ITEMS[d.id];if(!it||!S.me.items[d.id])return;if(!confirm(`Predať ${it.n} za ${eur(it.price*.7,0)}?`))return;delete S.me.items[d.id];S.me.cash=r2(S.me.cash+it.price*.7);save();render()},
  office:()=>{const nx=OFFICE[(S.me.office||0)+1];if(!nx||S.cash<nx[2])return;book('Investície',-nx[2],`Kancelária CEO: ${nx[0]}`);S.me.office=(S.me.office||0)+1;confetti();toast(`Nová kancelária: <b>${nx[0]}</b> ${nx[1]}`,'vi','🏢');save();render()},
  trip:d=>{const t=TRIPS.find(x=>x[0]===d.id);if(!t)return;
    const ok=staffOf('riaditel').length||staffOf('manazer').length;
    if(!confirm(`${t[2]} na ${t[4]} dní za ${eur(t[3],0)}?${ok?'':'\n\nNemáš manažéra ani riaditeľa – predajňa bude zavretá a firma pôjde len na 30 %.'}`))return;
    goTrip(t)},
});
H.ensure.push(s=>{s.me=s.me||{cash:0,items:{},office:0,trips:0};s.me.items=s.me.items||{};s.me.prest=prestige()});
const _rr=render;render=function(){if(S&&S.me)S.me.prest=prestige();_rr()};
if(S){H.ensure.forEach(fn=>fn(S));render()}else renderStart();
})();
