/* =====================================================================
   TechImpérium – UPDATE 2  (verzia 0.3)
   - pri nákupe vidno, koľko kusov z tovaru máš (a koľko je na ceste)
   - dynamický dopyt: každý produkt má vlastný trend, nasýtenie trhu, hity
   - žiadne vyskakovanie pri každej objednávke, plynulé posúvanie na mobile
   - nastavenia notifikácií
   - okno „Čo je nové“ pri každom otvorení hry + história verzií
   ===================================================================== */
(function(){
'use strict';
const V='0.3';

// ---------- história verzií ----------
const CHANGELOG=[
 {v:'0.3',d:'1. 12. 2026 · 17:00',t:'Update 2 – Živý trh a plynulejšia hra',items:[
  ['📦','Pri nákupe u dodávateľa vidíš pri každom produkte, koľko kusov máš na sklade a koľko ich je na ceste.'],
  ['📈','Dynamický dopyt – každý produkt má vlastný dopyt, ktorý sa mení počas dňa. Niečo je hit 🔥, niečo rastie 📈, niečo klesá 📉.'],
  ['🧺','Nasýtenie trhu – keď predáš veľa kusov rovnakého tovaru, záujem oň na chvíľu klesne. Oplatí sa mať pestrú ponuku.'],
  ['🔥','Na Prehľade nová karta „Čo sa práve predáva“ s najžiadanejším tovarom.'],
  ['🔕','Objednávky už nevyskakujú po jednej – príde jedno súhrnné upozornenie a počet na ikonke E-shopu.'],
  ['📱','Opravené sekanie a vracanie pri posúvaní kategórií na mobile. Obrazovka sa neprekreslí, kým posúvaš.'],
  ['⚙️','V Nastaveniach si zapneš/vypneš upozornenia na objednávky, zákazníkov a zamestnancov.'],
 ]},
 {v:'0.2',d:'1. 12. 2026 · 15:40',t:'Update 1 – Čas, banka a nábor',items:[
  ['🕗','Deň a noc – otvorená predajňa trvá cca 30 minút, noc beží rýchlejšie alebo ju prespíš.'],
  ['🔓','Otváranie a zatváranie predajne, otváracie hodiny, rýchlosť času 1×/2×/3× a pauza.'],
  ['🤝','Nábor s pohovormi a 3 nové pozície (manažér, upratovač, logistik).'],
  ['📐','Postupné rozširovanie predajne a 8 vylepšení.'],
  ['🏦','Banka – úvery, sporiaci účet, kontokorent, úverové hodnotenie.'],
  ['💸','Realistické náklady – nájom za m², energie, poistenie, odvody, poplatky.'],
 ]},
 {v:'0.1',d:'1. 12. 2026 · 14:50',t:'Prvé vydanie',items:[
  ['🏪','Predajňa, sklad, dodávatelia, e-shop so zmluvou, zamestnanci, PC dielňa, účtovníctvo, marketing.'],
 ]},
];
function logHTML(all){
  const list=all?CHANGELOG:[CHANGELOG[0]];
  return `<div style="text-align:center;margin-bottom:6px"><div style="font-size:50px">🚀</div>
   <div class="tag vi" style="font-size:12px;padding:4px 10px">Verzia ${CHANGELOG[0].v}</div>
   <h1 style="margin:10px 0 2px">${CHANGELOG[0].t}</h1><div class="small mut">Vydané ${CHANGELOG[0].d}</div></div>
   ${list.map((c,i)=>`${i?`<div class="sep"></div><h3 style="margin-top:4px">v${c.v} · ${c.t} <span class="small mut">(${c.d})</span></h3>`:''}
   <div class="list small" style="margin:12px 0">${c.items.map(([ic,t])=>`<div class="row" style="align-items:flex-start"><span class="ico sm">${ic}</span><span class="grow" style="padding-top:7px">${t}</span></div>`).join('')}</div>`).join('')}
   <p class="small mut" style="text-align:center">Tvoj postup ostáva uložený.</p>
   <div class="row">${all?'':'<button class="btn s" data-a="showLogAll">Staršie verzie</button>'}<button class="btn p grow" data-a="closeModal">OK</button></div>`;
}
try{localStorage.setItem('ti_u1_seen','1')}catch(e){}

// ---------- úvodná obrazovka ----------
let logShown=false;
const _renderStart=renderStart;
renderStart=function(){
  _renderStart();
  const box=document.querySelector('#start .st-box');
  if(box&&U.startMode==='home'){
    box.insertAdjacentHTML('beforeend',`<p class="small" style="margin-top:10px"><span class="tag vi">v${V}</span> <button class="small" style="color:var(--acc);font-weight:700" data-a="showLog">Čo je nové?</button></p>`);
    if(!logShown){logShown=true;setTimeout(()=>openModal(logHTML(false)),350)}
  }
};
const _updateNav=updateNav;
updateNav=function(f){_updateNav(f);const t=document.querySelector('#side .tiny');if(t&&!t.dataset.v){t.dataset.v=1;t.textContent='v'+V+' · ukladá sa automaticky'}};

// ---------- nastavenia a nové polia ----------
function ensure2(s){
  if(!s.mkt)s.mkt={};
  if(s.mktAcc===undefined)s.mktAcc=0;
  if(s.set.nOrders===undefined)s.set.nOrders=true;
  if(s.set.nCust===undefined)s.set.nCust=true;
  if(s.set.nStaff===undefined)s.set.nStaff=false;
}
const _enterGame=enterGame;
enterGame=function(f){ensure2(S);_enterGame(f)};

// ---------- dynamický trh ----------
const gauss=()=>Math.sqrt(-2*Math.log(Math.random()||1e-9))*Math.cos(2*Math.PI*Math.random());
function mk(id){
  if(!S.mkt)S.mkt={};
  let m=S.mkt[id];
  if(!m){const p=getP(id);m=S.mkt[id]={t:r2(clamp(rnd(.7,1.3)*(p&&p.r?.92:1),.45,1.8)),s:1,d:0}}
  return m;
}
function hourly(){
  const ids=Object.keys(P).concat(Object.keys(S.custom||{}));
  for(const id of ids){
    const m=mk(id),old=m.t;
    let t=old*Math.exp(gauss()*.07);
    t+=(1-t)*.025;
    if(Math.random()<.0025)t*=1.5;          // náhly hit (virálne video, recenzia…)
    if(Math.random()<.002)t*=.65;           // prepad (zlé recenzie, nový model)
    m.t=r2(clamp(t,.45,1.8));
    m.d=m.d*.6+(m.t-old)*.4;
    m.s=Math.min(1,m.s+(1-m.s)*.1);
  }
}
const _simEshop=simEshop;
simEshop=function(dt){
  _simEshop(dt);
  S.mktAcc=(S.mktAcc||0)+dt;
  while(S.mktAcc>=150){S.mktAcc-=150;hourly()}   // 150 s = 1 herná hodina
};
const _doSale=doSale;
doSale=function(pid,qty,price,cost,ch){
  _doSale(pid,qty,price,cost,ch);
  const p=getP(pid),m=mk(pid);
  const dec=p.price>800?.07:p.price>300?.045:p.price>80?.03:.015;
  m.s=Math.max(.4,m.s-dec*qty);
};
const _prodMult=prodMult;
prodMult=function(p){const m=mk(p.id);return _prodMult(p)*m.t*m.s};
function evMult(p){let x=1;for(const e of activeEvents()){if(e.cat&&e.cat[p.cat])x*=e.cat[p.cat];if(e.brand&&e.brand[p.brand])x*=e.brand[p.brand]}return x}
function trendIco(m){return m.t>=1.4?'🔥':m.d>.012?'📈':m.d<-.012?'📉':''}
demandInfo=function(iv,p){
  const m=mk(p.id);
  const f=priceF(iv.price/p.price)*(.55+p.pop*.15)*m.t*m.s*evMult(p);
  const ti=trendIco(m),a=ti?' '+ti:'';
  if(f>=1.5)return {f,t:'Veľmi vysoký'+a,c:'g',w:100};
  if(f>=1.05)return {f,t:'Vysoký'+a,c:'g',w:78};
  if(f>=.75)return {f,t:'Stredný'+a,c:'w',w:55};
  if(f>=.45)return {f,t:'Nízky'+a,c:'w',w:32};
  return {f,t:'Takmer žiadny'+a,c:'b',w:12};
};
const dCls=d=>d.c==='g'?'ok':d.c==='w'?'warn':'bad';

// ---------- notifikácie: súhrn namiesto jednotlivých ----------
let pendOrd=0,lastFlush=0;
newOrder=function(id,iv,p){
  const q=(iv.price<80&&iv.qty>=2&&Math.random()<.2)?2:1;
  iv.qty-=q;
  const m=Math.random()<.5,sn=pick(SURN);
  S.orders.push({id:S.seq++,pid:id,qty:q,price:iv.price,cost:iv.cost,name:(m?pick(NAMES_M)+' '+sn[0]:pick(NAMES_F)+' '+sn[1]),city:pick(CITIES),T:S.T,dl:S.T+ORDER_DL});
  S.cur.orders++;pendOrd++;dirty();
};
let pendCancel=0,lastCancel=0;
const _toast=toast;
toast=function(msg,kind,ico){
  if(typeof msg==='string'&&/^Objednávka #\d+ bola zrušená/.test(msg)){pendCancel++;return}
  return _toast(msg,kind,ico);
};
setInterval(()=>{
  if(!S||!pendCancel||Date.now()-lastCancel<10000)return;
  _toast(pendCancel===1?'Jedna objednávka bola zrušená – nestihol si ju odoslať.':`${pendCancel} ${plural(pendCancel,'objednávka bola zrušená','objednávky boli zrušené','objednávok bolo zrušených')} – nestihol si ich odoslať.`,'bad','❌');
  pendCancel=0;lastCancel=Date.now();
},1000);
setInterval(()=>{
  if(!S||!pendOrd||Date.now()-lastFlush<15000)return;
  if(S.set.nOrders){toast(pendOrd===1?'Nová objednávka na e-shope':`${pendOrd} ${plural(pendOrd,'nová objednávka','nové objednávky','nových objednávok')} na e-shope`,'vi','🛒');sfx('order')}
  pendOrd=0;lastFlush=Date.now();
},1000);
const _toastT=toastT;
toastT=function(key,msg,kind,ico,gap){
  if(S&&key==='cust'&&!S.set.nCust)return;
  if(S&&key==='auto'&&!S.set.nStaff)return;
  return _toastT(key,msg,kind,ico,gap);
};
function plural(n,a,b,c){return n===1?a:n>=2&&n<=4?b:c}

// ---------- plynulosť: neprekresľovať počas dotyku/posúvania ----------
let touching=false,lastInteract=0,lastRender=0,lastView=null;
const mark=()=>{lastInteract=Date.now()};
['touchstart','pointerdown'].forEach(ev=>document.addEventListener(ev,()=>{touching=true;mark()},{passive:true,capture:true}));
['touchend','touchcancel','pointerup','pointercancel'].forEach(ev=>document.addEventListener(ev,()=>{touching=false;mark()},{passive:true,capture:true}));
['scroll','wheel','touchmove'].forEach(ev=>document.addEventListener(ev,mark,{passive:true,capture:true}));
tryRender=function(){
  if(touching||Date.now()-lastInteract<1300||Date.now()-lastRender<1500)return;
  const a=document.activeElement;
  if(a&&['INPUT','SELECT','TEXTAREA'].includes(a.tagName)&&$('#view').contains(a))return;
  render();
};
const _render=render;
render=function(){
  const same=lastView===U.view;
  const ch=same?$$('#view .chips').map(e=>e.scrollLeft):[];
  const y=window.scrollY;
  _render();
  lastRender=Date.now();lastView=U.view;
  if(same){$$('#view .chips').forEach((e,i)=>{if(ch[i])e.scrollLeft=ch[i]});if(Math.abs(window.scrollY-y)>2)window.scrollTo(0,y)}
};

// ---------- VIEW: nákup (koľko mám + dopyt) ----------
function incoming(id){let n=0;for(const s of S.shipments)for(const i of s.items)if(i.id===id)n+=i.qty;return n}
const _viewBuy=VIEWS.buy;
VIEWS.buy=function(){
  if(!U.sup)return _viewBuy();
  const sup=SUPPLIERS.find(s=>s.id===U.sup);
  let items=supItems(sup);
  const cats=[...new Set(items.map(p=>p.cat))];
  if(U.cat==='own')items=items.filter(p=>S.inv[p.id]&&S.inv[p.id].qty+S.inv[p.id].shelf>0);
  else if(U.cat==='hot')items=items.slice().sort((a,b)=>demandInfo({price:b.price},b).f-demandInfo({price:a.price},a).f).slice(0,15);
  else if(U.cat!=='all')items=items.filter(p=>p.cat===U.cat);
  if(U.q){const q=U.q.toLowerCase();items=items.filter(p=>(p.brand+' '+p.name).toLowerCase().includes(q))}
  const cart=Object.entries(U.cart).filter(([,q])=>q>0);
  const cnt=cart.reduce((a,[,q])=>a+q,0),sum=cart.reduce((a,[id,q])=>a+buyPrice(P[id],sup,q)*q,0);
  return `<div class="row" style="margin-bottom:6px"><button class="btn s" data-a="backSup">← Dodávatelia</button></div>
  <div class="row" style="margin:6px 0 12px"><div class="ico lg">${sup.ico}</div><div><h1 style="margin:0">${sup.n}</h1><div class="small mut">${sup.d}</div></div></div>
  <div class="chips"><button class="chip ${U.cat==='all'?'on':''}" data-a="cat" data-c="all">Všetko</button><button class="chip ${U.cat==='hot'?'on':''}" data-a="cat" data-c="hot">🔥 Najžiadanejšie</button><button class="chip ${U.cat==='own'?'on':''}" data-a="cat" data-c="own">📦 Mám na sklade</button>${cats.map(c=>`<button class="chip ${U.cat===c?'on':''}" data-a="cat" data-c="${c}">${CATS[c].i} ${CATS[c].n}</button>`).join('')}</div>
  <input class="inp search" id="supSearch" placeholder="🔍 Hľadať produkt alebo značku…" value="${esc(U.q)}" data-in="q">
  <div class="list">${items.map(p=>{const q=U.cart[p.id]||0,bp=buyPrice(p,sup,Math.max(1,q)),iv=S.inv[p.id],have=iv?iv.qty+iv.shelf:0,inc=incoming(p.id),d=demandInfo({price:p.price},p);
    return `<div class="item" style="align-items:flex-start"><div class="ico">${pIco(p)}</div><div class="grow"><div class="nm" style="white-space:normal">${esc(p.brand)} ${esc(p.name)}</div>
    <div class="sp">${p.r?'<span class="tag ref">Repasované</span> ':''}${specOf(p)} · MOC ${eur(p.price)}</div>
    <div class="row wrap" style="gap:6px;margin-top:5px"><span class="tag ${have?'ok':''}">📦 Máš: ${have} ks</span>${inc?`<span class="tag acc">🚚 +${inc} na ceste</span>`:''}${iv&&have?`<span class="tiny mut">predávaš za ${eur(iv.price)}</span>`:''}</div>
    <div class="row wrap" style="margin-top:5px;gap:8px"><span class="price">${eur(bp)}</span><span class="tiny ok">marža ${Math.round((1-bp/p.price)*100)} %</span><span class="meter"><span class="mut">Dopyt</span><span class="bar ${d.c}"><i style="width:${d.w}%"></i></span><span class="${dCls(d)}">${d.t}</span></span></div></div>
    <div style="display:flex;flex-direction:column;align-items:flex-end;gap:5px"><div class="step"><button data-a="cq" data-id="${p.id}" data-d="-1">−</button><span>${q}</span><button data-a="cq" data-id="${p.id}" data-d="1">+</button></div>
    <button class="btn xs" data-a="cq" data-id="${p.id}" data-d="5">+5</button></div></div>`}).join('')||`<div class="empty"><div class="e">🔍</div>${U.cat==='own'?'Od tohto dodávateľa zatiaľ nič nemáš.':'Nič sa nenašlo.'}</div>`}</div>
  ${cnt?`<div style="position:sticky;bottom:calc(84px + var(--sb));z-index:5;margin-top:14px"><div class="card glow row" style="padding:12px 14px;background:#141d31"><div class="grow"><b>${cnt} ks v košíku</b><div class="small mut">spolu ${eur(sum)}</div></div><button class="btn s" data-a="clearCart">Vyprázdniť</button><button class="btn p" data-a="checkout">Objednať</button></div></div>`:''}`;
};

// ---------- VIEW: prehľad – čo sa práve predáva ----------
const _viewDash=VIEWS.dash;
VIEWS.dash=function(){
  const all=Object.values(P).map(p=>({p,d:demandInfo({price:p.price},p),m:mk(p.id)}));
  const hot=all.filter(x=>x.m.t>=1.15).sort((a,b)=>b.m.t*b.m.s-a.m.t*a.m.s).slice(0,6);
  const own=Object.keys(S.inv).filter(id=>S.inv[id].qty+S.inv[id].shelf>0&&P[id]).map(id=>({p:P[id],m:mk(id)}));
  const cold=own.filter(x=>x.m.t*x.m.s<.8).sort((a,b)=>a.m.t*a.m.s-b.m.t*b.m.s).slice(0,4);
  const card=`<h2>🔥 Čo sa práve predáva</h2><div class="card"><div class="list">${hot.map(x=>{const iv=S.inv[x.p.id],have=iv?iv.qty+iv.shelf:0;
    return `<div class="row" style="gap:10px"><span class="ico sm">${pIco(x.p)}</span><span class="grow small"><b>${esc(x.p.brand)} ${esc(x.p.name)}</b><br><span class="mut">${CATS[x.p.cat].n} · ${eur(x.p.price)}</span></span><span class="tag ${have?'ok':''}">${have?'máš '+have:'nemáš'}</span><span>${trendIco(x.m)||'📈'}</span></div>`}).join('')||'<div class="small mut">Trh je momentálne pokojný.</div>'}</div>
    ${cold.length?`<div class="sep"></div><div class="small mut" style="margin-bottom:6px">📉 Tvoj tovar s nízkym záujmom (zváž zľavu):</div>${cold.map(x=>`<div class="small">• ${esc(x.p.name)} <span class="warn">${x.m.s<.7?'(trh je nasýtený)':'(klesajúci záujem)'}</span></div>`).join('')}`:''}
    <div class="small mut" style="margin-top:10px">Dopyt sa mení každú hernú hodinu. Keď predáš veľa kusov rovnakého tovaru, záujem oň na chvíľu klesne.</div></div>`;
  const h=_viewDash(),i=h.indexOf('<h2>🚚 Zásielky');
  return i>=0?h.slice(0,i)+card+h.slice(i):h+card;
};

// ---------- VIEW: nastavenia ----------
const _viewSet=VIEWS.set;
VIEWS.set=function(){
  let h=_viewSet();
  const tg=(k,t)=>`<button class="row" data-a="setT" data-k="${k}" style="width:100%;text-align:left"><span class="grow">${t}</span><span class="toggle ${S.set[k]?'on':''}"></span></button>`;
  h=h.replace('<h2>💾 Uloženie hry</h2>',`<h2>🔔 Upozornenia</h2><div class="card"><div class="list">
    ${tg('nOrders','🛒 Súhrn nových objednávok (max. raz za 15 s)')}${tg('nCust','🛎️ Zákazník čaká pri pokladni')}${tg('nStaff','📦 Skladník odoslal objednávku')}</div></div><h2>💾 Uloženie hry</h2>`);
  h=h.replace('<h2>⚠️ Nebezpečná zóna</h2>',`<h2>🚀 Verzie hry</h2><div class="card"><div class="row"><span class="grow">Aktuálna verzia <b>v${V}</b><br><span class="small mut">${CHANGELOG[0].d}</span></span><button class="btn s" data-a="showLogAll">História zmien</button></div></div><h2>⚠️ Nebezpečná zóna</h2>`);
  return h.replace(/TechImpérium v[\d.]+[^<]*/,'TechImpérium v'+V+' (Update 2)');
};

Object.assign(A,{
  showLog:()=>openModal(logHTML(false)),
  showLogAll:()=>openModal(logHTML(true)),
});

if(S){ensure2(S);render()}else renderStart();
})();
