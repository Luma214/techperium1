/* =====================================================================
   TechImpérium – UPDATE 1  (v0.2.0)
   Načítava sa za hlavnou hrou a rozširuje ju. Staré uloženia sa prevedú.
   Novinky: denný a nočný čas, otváranie/zatváranie predajne, rýchlosť
   času, spánok do rána, nábor zamestnancov s pohovormi, postupné
   rozširovanie predajne a vylepšenia, sklad iba s tovarom, ktorý máš,
   banka (účet, sporenie, úvery, kontokorent), realistické výdavky.
   ===================================================================== */
(function(){
'use strict';

// ---------- konštanty času ----------
const MPS=0.4;               // herné minúty za 1 s (12 h otvorené = 30 min reálne)
const SPD=1440/MPS;          // simulačné sekundy na 1 herný deň
const NIGHT_X=8;             // v noci pri zatvorenej predajni beží čas 8× rýchlejšie
const RENT_M2=12;            // € za m² mesačne
const ODVODY=.352;           // odvody zamestnávateľa
const U1V='0.2.0';

// ---------- CSS ----------
const css=document.createElement('style');
css.textContent=`
body.night:before{background:radial-gradient(900px 500px at 10% -10%,rgba(59,130,246,.10),transparent 60%),radial-gradient(800px 500px at 110% 10%,rgba(99,102,241,.12),transparent 60%),rgba(1,3,10,.35)}
.tbar{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.spd{display:inline-flex;background:var(--bg2);border:1px solid var(--line2);border-radius:11px;overflow:hidden}
.spd button{padding:8px 11px;font-weight:800;font-size:13px;color:var(--mut);transition:.2s}
.spd button.on{background:var(--grad);color:#fff}
button.clock{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:4px 10px;cursor:pointer}
.pill{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:20px;font-size:11px;font-weight:900;letter-spacing:.4px}
.pill.on{background:rgba(34,197,94,.16);color:#4ade80}.pill.off{background:rgba(239,68,68,.16);color:#f87171}
.scene.night{background:linear-gradient(180deg,#04070f 0%,#08101e 70%,#10182b 70%,#0c1324 100%)}
.scene .moon{position:absolute;right:16px;top:10px;font-size:22px}
.scene .closedsign{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%) rotate(-4deg);background:#dc2626;color:#fff;font-weight:900;padding:6px 16px;border-radius:8px;letter-spacing:2px;box-shadow:0 6px 20px rgba(220,38,38,.4);animation:pop .4s}
.bigclock{font-size:52px;font-weight:900;font-variant-numeric:tabular-nums;text-align:center;letter-spacing:-1px;line-height:1}
.range{width:100%;accent-color:#22d3ee;height:28px}
.owned{position:absolute;top:12px;right:12px}
.cand{background:var(--bg2);border:1px solid var(--line);border-radius:12px;padding:11px;animation:itemIn .35s ease both}
.bankcard{background:linear-gradient(135deg,#0e7490 0%,#6d28d9 100%);border:0;color:#fff;min-height:170px;display:flex;flex-direction:column;justify-content:space-between}
.bankcard .mut{color:rgba(255,255,255,.75)}
.grade{width:54px;height:54px;border-radius:16px;display:grid;place-items:center;font-size:26px;font-weight:900}
`;
document.head.appendChild(css);

// ---------- dáta: predajňa po krokoch ----------
// [m², cena rozšírenia, návštevnosť, druhy tovaru, ks na regál, max zamestnancov]
const SZ=[[25,0,1,12,6,2],[40,4500,1.25,18,8,3],[60,9500,1.55,26,10,4],[90,17000,1.9,36,12,6],[130,29000,2.35,50,14,8],[180,46000,2.85,70,16,10],[260,78000,3.5,100,20,14],[400,135000,4.5,160,26,20],[600,230000,5.8,260,32,30]];
const SZ_LVL=[1,2,3,5,7,9,12,15,18];
const szName=m=>m<60?'Malá predajňa':m<130?'Predajňa elektroniky':m<260?'Veľká predajňa':'Elektro megastore';
const szIco=m=>m<60?'🏪':m<130?'🏬':m<260?'🏢':'🏙️';
function applyShops(){
  const sh=S&&S.upg&&S.upg.shelves?1.4:1;
  SHOPS.splice(0,SHOPS.length,...SZ.map((z,i)=>({n:szName(z[0]),m2:z[0],cost:z[1],rent:z[0]*RENT_M2/30,traffic:z[2],types:z[3],shelf:Math.round(z[4]*sh),staff:z[5],ico:szIco(z[0]),lvl:SZ_LVL[i]})));
}
applyShops();

const UPG=[
 {id:'terminal',n:'Platobný terminál',ico:'💳',cost:390,d:'Zákazníci môžu platiť kartou: predáš o 12 % viac. Banka si berie 1,1 % z platieb kartou a 15 €/mes za prenájom.'},
 {id:'light',n:'LED osvetlenie a vitríny',ico:'💡',cost:1400,d:'Tovar lepšie vynikne: +10 % zákazníkov a −15 % spotreba elektriny.'},
 {id:'cashdesk2',n:'Druhá pokladňa',ico:'🧾',cost:1900,d:'Pri pokladni sa zmestí o 4 ľudí viac a predavači obsluhujú o 30 % rýchlejšie.'},
 {id:'security',n:'Kamerový a zabezpečovací systém',ico:'📹',cost:2200,d:'Zastaví krádeže a poistenie je o 30 % lacnejšie. Pult centrálnej ochrany stojí 29 €/mes.'},
 {id:'shelves',n:'Nové vyššie regály',ico:'🗄️',cost:2400,d:'Na každý regál sa zmestí o 40 % viac kusov.'},
 {id:'ac',n:'Klimatizácia',ico:'❄️',cost:2600,d:'Zákazníci vydržia čakať o 40 % dlhšie. Vyššia spotreba elektriny (+30 %).'},
 {id:'sign',n:'Svetelná reklama nad vchodom',ico:'🪧',cost:2900,d:'Predajňu vidno z diaľky: +15 % zákazníkov.',lvl:2},
 {id:'demo',n:'Herný demo kútik',ico:'🎮',cost:4800,d:'Zákazníci si vyskúšajú konzoly a PC: dopyt po konzolách, hrách, ovládačoch, volantoch a PC zostavách +40 %.',lvl:4},
];

// ---------- dáta: zamestnanci (hrubá mesačná mzda) ----------
Object.assign(ROLES.predavac,{gross:1000});
Object.assign(ROLES.dokladac,{gross:930});
Object.assign(ROLES.skladnik,{gross:1050});
Object.assign(ROLES.uctovnik,{gross:1650});
Object.assign(ROLES.marketer,{gross:1500});
Object.assign(ROLES.technik,{gross:1350});
ROLES.manazer={n:'Manažér predajne',ico:'👔',gross:1900,max:1,lvl:4,d:'Riadi tím (+15 % výkon všetkých zamestnancov) a sám otvára a zatvára predajňu podľa otváracích hodín.'};
ROLES.upratovac={n:'Upratovač/ka',ico:'🧹',gross:930,max:2,d:'Čistá predajňa: zákazníci vydržia čakať o 25 % dlhšie a rating rastie rýchlejšie.'};
ROLES.logistik={n:'Logistik',ico:'🚛',gross:1350,max:1,req:'eshop',d:'Vyjedná lepšie podmienky: doprava e-shop zásielok o 40 % lacnejšia a tovar od dodávateľov o 20 % rýchlejšie.'};
const EDU=['Vyučený/á','SŠ s maturitou','SŠ s maturitou','VŠ – Bc.','VŠ – Ing.'];
const NOTES={predavac:['Skúsenosti z Alza/Datart','Výborná komunikácia','Ovláda angličtinu','Vie robiť s pokladňou'],dokladac:['Vodičský preukaz na VZV','Spoľahlivý/á, presný/á','Fyzicky zdatný/á'],skladnik:['Preukaz na VZV','Skúsenosti z e-commerce skladu','Pozná WMS systémy'],uctovnik:['Certifikát SKAU','10 rokov praxe v s.r.o.','Ovláda Pohodu a Omegu'],marketer:['Google Ads certifikát','Spravoval/a TikTok s 50k sledovateľmi','Skúsenosti s influencermi'],technik:['CompTIA A+','Skladá PC od 15 rokov','Servis notebookov'],manazer:['Viedol/a pobočku retailu','MBA','Riadil/a tím 20 ľudí'],upratovac:['Spoľahlivý/á','Pracuje aj cez víkendy'],logistik:['Skúsenosti s DPD a Packetou','Riadil/a sklad 2 000 m²']};
const RECRUIT_FEE=79,RECRUIT_MS=60000;

// ---------- dáta: e-shop (mesačné poplatky) ----------
const PKG_M={basic:[29,99],standard:[69,249],pro:[149,590],business:[349,1490]};
PKGS.forEach(p=>{p.mfee=PKG_M[p.id][0];p.fee=r2(p.mfee/30);p.setup=PKG_M[p.id][1]});

// ---------- dáta: banka ----------
const LOANS=[
 {id:'micro',n:'Mikroúver pre podnikateľov',ico:'💶',min:1000,max:10000,days:30,apr:.099,fee:.01,lvl:1},
 {id:'biz',n:'Podnikateľský úver',ico:'🏦',min:5000,max:50000,days:60,apr:.079,fee:.01,lvl:4},
 {id:'inv',n:'Investičný úver',ico:'🏗️',min:20000,max:250000,days:120,apr:.065,fee:.015,lvl:8},
];
const SAV_APR=.03,OD_APR=.149,OD_PEN_APR=.25,ACC_FEE=8;

['Energie','Internet','Poistenie','Odpad','Odvody','Bankové poplatky','Poplatky','Služby','Krádež'].forEach(c=>EXP_CATS.add(c));
const ms2=MISSIONS.find(m=>m.id==='shop2');if(ms2)ms2.n='Rozšír svoju predajňu';
if(!NAV.some(n=>n.id==='bank'))NAV.splice(NAV.findIndex(n=>n.id==='acc'),0,{id:'bank',n:'Banka',i:'🏦'});

// ---------- pomocné ----------
const hh=m=>{m=((Math.floor(m)%1440)+1440)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const afterHours=()=>S.min<S.openH*60||S.min>=S.closeH*60;
const isNight=()=>S.min<360||S.min>=1260;
const timeAt=T=>hh(S.min+(T-S.T)*MPS);
const has=k=>!!(S.upg&&S.upg[k]);
const eff=()=>staffOf('manazer').length?1.15:1;
const dailyWage=g=>r2(g*(1+ODVODY)/30);
const debt=()=>S.bank.loans.reduce((a,l)=>a+l.left,0);
const odLimit=()=>1000+S.level*1000+(credit().g==='A'?3000:0);
function hourF(h){if(h<8||h>=21)return .15;return [0,0,0,0,0,0,0,0,.55,.75,1,1,1.25,1.25,.95,.95,1.3,1.3,1.3,.8,.6][h]}
function eHourF(h){return h<7?.35:h<17?1:h<22?1.3:.7}
function plural(n,a,b,c){return n===1?a:n>=2&&n<=4?b:c}

// ---------- stav: nové polia + migrácia ----------
function ensure(s){
  if(s.min===undefined)s.min=480;
  if(s.open===undefined)s.open=s.min>=480&&s.min<1200;
  if(!s.speed)s.speed=1;
  if(s.autoHours===undefined)s.autoHours=true;
  if(!s.openH)s.openH=8;if(!s.closeH)s.closeH=20;
  if(!s.upg)s.upg={};
  if(!s.bank)s.bank={sav:0,loans:[],paid:0,over:0};
  if(!s.bank.iban)s.bank.iban='SK'+rint(10,99)+' 1100 0000 00'+rint(10,99)+' '+rint(1000,9999)+' '+rint(1000,9999);
  if(!s.recruit)s.recruit={};
  if(s.feeAcc===undefined)s.feeAcc=0;
  s.paused=false;
  s.u1=true;
}
function migrateOld(s){
  s.min=Math.min(1439,480+(s.dayT||0)/180*720);
  s.open=s.min<1200;
  s.shopLvl=({0:0,1:2,2:5,3:7})[s.shopLvl]||0;
  (s.staff||[]).forEach(st=>{const r=ROLES[st.role];st.gross=Math.round(r.gross*(.85+st.stars*.06)/10)*10;st.wage=dailyWage(st.gross);st.edu=st.edu||pick(EDU)});
  (s.camps||[]).forEach(c=>{c.until=s.T+Math.max(0,c.until-s.T)/180*SPD});
  (s.builds||[]).forEach(b=>{});
}
const _loadSave=loadSave;
loadSave=function(){
  let old=false;try{const r=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');old=!!(r&&!r.u1)}catch(e){}
  const s=_loadSave();if(!s)return null;
  if(old)migrateOld(s);ensure(s);return s;
};
const _newState=newState;
newState=function(c,city){const s=_newState(c,city);ensure(s);s.min=470;s.open=false;return s};
const _enterGame=enterGame;
enterGame=function(fresh){ensure(S);applyShops();_enterGame(fresh);
  if(!fresh&&!localStorage.getItem('ti_u1_seen'))setTimeout(showWhatsNew,500);
  if(fresh)localStorage.setItem('ti_u1_seen','1');
};
function showWhatsNew(){
  localStorage.setItem('ti_u1_seen','1');
  openModal(`<div style="text-align:center"><div style="font-size:52px">🎁</div><h1>Update 1 je tu!</h1><p class="mut small">Tvoj postup ostal zachovaný.</p></div>
  <div class="list small" style="margin:12px 0">
   <div class="row"><span class="ico sm">🕗</span><span class="grow"><b>Deň a noc</b> – otvorená predajňa trvá cca 30 minút, noc beží rýchlejšie alebo ju prespíš.</span></div>
   <div class="row"><span class="ico sm">🔓</span><span class="grow"><b>Otváranie a zatváranie</b> predajne, vlastné otváracie hodiny, rýchlosť času 1×/2×/3× a pauza.</span></div>
   <div class="row"><span class="ico sm">🤝</span><span class="grow"><b>Nábor</b> – vyberieš pozíciu, prebehnú pohovory a vyberieš si z uchádzačov. 3 nové pozície.</span></div>
   <div class="row"><span class="ico sm">📐</span><span class="grow"><b>Rozširovanie predajne</b> po krokoch + 8 vylepšení (terminál, kamery, klimatizácia…).</span></div>
   <div class="row"><span class="ico sm">🏦</span><span class="grow"><b>Banka</b> – úvery, sporiaci účet, kontokorent, úverové hodnotenie.</span></div>
   <div class="row"><span class="ico sm">💸</span><span class="grow"><b>Reálne náklady</b> – nájom za m², energie, poistenie, odvody, poplatky…</span></div>
  </div><button class="btn p w" data-a="closeModal">Super!</button>`);
}

// ---------- čas: nový tick ----------
let lastShape='';
tick=function(dt){
  if(S.paused){updateTop();updateLive();if(dirtyFlag)tryRender();return}
  const mult=S.speed*((!S.open&&afterHours())?NIGHT_X:1);
  let rem=dt*mult;
  while(rem>0&&S){const s=Math.min(rem,2);rem-=s;step(s)}
  if(!S)return;
  postTick();
};
function postTick(){
  const now=Date.now();
  for(let i=S.shipments.length-1;i>=0;i--)if(now>=S.shipments[i].eta){const sh=S.shipments.splice(i,1)[0];arrive(sh)}
  for(const [role,r] of Object.entries(S.recruit)){
    if(!r.cands&&now>=r.end){r.cands=makeCands(role);toast(`Pohovory na pozíciu <b>${ROLES[role].n}</b> skončili – ${r.cands.length} uchádzači čakajú.`,'vi','🤝');sfx('order');dirty()}
  }
  const shape=[S.open,afterHours(),isNight(),S.min>=1200].join();
  if(shape!==lastShape){lastShape=shape;dirty()}
  document.body.classList.toggle('night',isNight());
  checkMissions();updateTop();updateLive();updateNav();
  if(dirtyFlag)tryRender();
  if(Date.now()-lastSave>5000)save();
}
function step(s){
  S.T+=s;const prev=S.min;S.min+=s*MPS;
  const oM=S.openH*60,cM=S.closeH*60;
  if(S.autoHours||staffOf('manazer').length){
    if(prev<oM&&S.min>=oM&&!S.open)openShop(true);
    if(prev<cM&&S.min>=cM&&S.open)closeShop(true);
  }
  if(S.open)S.cur.openMin=(S.cur.openMin||0)+s*MPS;
  for(let i=S.builds.length-1;i>=0;i--)if(S.T>=S.builds[i].end){const b=S.builds.splice(i,1)[0];finishBuild(b)}
  simShop(s);simEshop(s);simStaff(s);
  const n=S.camps.length;S.camps=S.camps.filter(c=>c.until>S.T);if(S.camps.length!==n){toast('Reklamná kampaň skončila.','','📣');dirty()}
  if(S.min>=1440){S.min-=1440;endDay()}
}
function openShop(auto){
  if(S.open)return;S.open=true;
  toast(auto?`Je ${hh(S.min)} – predajňa sa otvorila.`:'Predajňa je otvorená. Zákazníci môžu prísť!','ok','🔓');dirty();
}
function closeShop(auto){
  if(!S.open)return;S.open=false;
  S.queue.forEach(c=>{inv(c.pid).shelf+=1});S.queue=[];
  toast(`Predajňa zatvorená${auto?' ('+hh(S.min)+')':''}. Dnes v predajni: <b>${eur(S.cur.revShop)}</b>`,'','🔒');dirty();
}
clockStr=function(){return hh(S.min)};

// ---------- simulácia predajne ----------
simShop=function(dt){
  if(S.open){
    const sh=shopDef(),h=Math.floor(S.min/60);
    const mean=30/(sh.traffic*chanMult('shop')*hourF(h));
    if(Math.random()<dt/mean)spawnCustomer();
  }
  for(let i=S.queue.length-1;i>=0;i--){
    const c=S.queue[i];
    if(S.T>c.until){S.queue.splice(i,1);inv(c.pid).shelf+=1;S.rating=clamp(S.rating-.03,1,5);S.stats.lost++;
      toastT('lost','Zákazník odišiel naštvaný – nikto ho neobslúžil.','warn','😠');dirty()}
  }
};
const patience=()=>PATIENCE*(has('ac')?1.4:1)*(staffOf('upratovac').length?1.25:1);
spawnCustomer=function(){
  const list=Object.entries(S.inv).filter(([,i])=>i.shop&&i.shelf>0);
  if(!list.length){if(Object.values(S.inv).some(i=>i.shop)){S.stats.lost++;toastT('empty','Do predajne prišiel zákazník, ale regály sú prázdne!','warn','🫙')}return}
  let tot=0;const w=list.map(([id])=>{const v=prodMult(getP(id));tot+=v;return v});
  let x=Math.random()*tot,k=0;for(;k<w.length-1;k++){x-=w[k];if(x<=0)break}
  const [pid,iv]=list[k],p=getP(pid),r=iv.price/p.price;
  const ch=Math.min(.97,(priceF(r)*.88+sellerBonus())*(has('terminal')?1:.88));
  if(Math.random()>ch){if(r>1.08)toastT('pricey',`Zákazníkovi sa zdal <b>${esc(p.name)}</b> drahý (${eur(iv.price)}).`,'warn','💸');return}
  if(S.queue.length>=QUEUE_MAX+(has('cashdesk2')?4:0)){S.stats.lost++;toastT('qfull','Pri pokladni je plno, zákazník odišiel.','warn','🚶');return}
  iv.shelf--;const pt=patience();
  S.queue.push({id:S.seq++,pid,price:iv.price,cost:iv.cost,ico:pick(CUSTOMERS),until:S.T+pt,pt});
  if(!staffOf('predavac').length){sfx('bell');toastT('cust','Pri pokladni čaká zákazník!','','🛎️',12)}
  dirty();
};
const _prodMult=prodMult;
prodMult=function(p){return _prodMult(p)*(has('demo')&&['console','game','controller','joystick','pcbuild'].includes(p.cat)?1.4:1)};
const _chanMult=chanMult;
chanMult=function(ch){let m=_chanMult(ch);if(ch==='shop'){if(has('light'))m*=1.1;if(has('sign'))m*=1.15}if(staffOf('upratovac').length)m*=1.03;return m};

// ---------- e-shop ----------
function untilOpenSim(){let d=S.openH*60-S.min;if(d<0)d+=1440;return d/MPS}
simEshop=function(dt){
  if(!S.eshop)return;
  const pk=pkgDef(),cm=chanMult('eshop')*pk.mult*eHourF(Math.floor(S.min/60));
  for(const [id,iv] of Object.entries(S.inv)){
    if(!iv.eshop||iv.qty<=0)continue;
    const p=getP(id);
    const rate=prodMult(p)*priceF(iv.price/p.price)*cm/210;
    if(Math.random()<dt*rate){newOrder(id,iv,p);const o=S.orders[S.orders.length-1];if(afterHours())o.dl=S.T+untilOpenSim()+ORDER_DL}
  }
  for(let i=S.orders.length-1;i>=0;i--){
    const o=S.orders[i];
    if(S.T>o.dl){S.orders.splice(i,1);inv(o.pid).qty+=o.qty;S.rating=clamp(S.rating-.06,1,5);S.stats.ordersLost++;
      toast(`Objednávka #${o.id} bola zrušená – nestihol si ju odoslať.`,'bad','❌');sfx('bad');dirty()}
  }
};
shipOrder=function(id,auto){
  const i=S.orders.findIndex(o=>o.id===id);if(i<0)return;
  const o=S.orders.splice(i,1)[0];
  const ship=staffOf('logistik').length?2.34:3.9;
  book('Doprava',-ship,`Kuriér – objednávka #${o.id}`);
  doSale(o.pid,o.qty,o.price,o.cost,'eshop');
  S.stats.ordersDone++;S.rating=clamp(S.rating+.01,1,5);addXP(5);
  if(auto)toastT('auto',`Skladník odoslal objednávku #${o.id}`,'ok','📦',6);
  dirty();
};
const _doSale=doSale;
doSale=function(pid,qty,price,cost,ch){
  _doSale(pid,qty,price,cost,ch);
  const v=price*qty;
  if(ch==='eshop')S.feeAcc+=v*.015;
  else if(has('terminal')&&Math.random()<.7)S.feeAcc+=v*.011;
};

// ---------- zamestnanci v práci ----------
simStaff=function(dt){
  const e=eff();
  const pr=staffOf('predavac');
  if(pr.length&&S.open){
    S.tok.sell=Math.min(pr.length,S.tok.sell+dt*e*(has('cashdesk2')?1.3:1)*pr.reduce((a,s)=>a+.08+.01*s.stars,0));
    while(S.tok.sell>=1&&S.queue.length){S.tok.sell--;serveCustomer(S.queue[0].id,true)}
  }
  const working=!afterHours()||S.open;
  const dk=staffOf('dokladac');
  if(dk.length&&working){
    S.tok.fill=Math.min(12,S.tok.fill+dt*e*dk.reduce((a,s)=>a+.35+.07*s.stars,0));
    const max=shopDef().shelf;let moved=0;
    while(S.tok.fill>=1){
      let best=null,bv=2;
      for(const iv of Object.values(S.inv))if(iv.shop&&iv.qty>0&&iv.shelf<max){const v=iv.shelf/max;if(v<bv){bv=v;best=iv}}
      if(!best)break;best.qty--;best.shelf++;S.tok.fill--;moved++;
    }
    if(moved)dirty();
  }
  const sk=staffOf('skladnik');
  if(sk.length&&S.eshop&&working){
    S.tok.pack=Math.min(sk.length*2,S.tok.pack+dt*e*sk.reduce((a,s)=>a+.04+.008*s.stars,0));
    while(S.tok.pack>=1&&S.orders.length){S.tok.pack--;shipOrder(S.orders[0].id,true)}
  }
  if(staffOf('upratovac').length&&S.open)S.rating=clamp(S.rating+dt*.00003,1,5);
};

// ---------- náklady ----------
function dailyCosts(){
  const sh=shopDef(),m2=sh.m2,openH=(S.cur.openMin||0)/60;
  const g=S.staff.reduce((a,s)=>a+s.gross,0);
  const L=[
    {cat:'Nájom',d:`Nájom ${m2} m² (${RENT_M2} €/m²/mes)`,amt:m2*RENT_M2/30},
    {cat:'Energie',d:'Elektrina, kúrenie a voda',amt:(35+m2*1.1)/30+openH*m2*.011*(has('light')?.85:1)*(has('ac')?1.3:1)},
    {cat:'Internet',d:'Internet, telefón a pokladničný systém',amt:(39+(S.eshop?15:0))/30},
    {cat:'Poistenie',d:'Poistenie prevádzky a tovaru',amt:(20+m2*.35)*(has('security')?.7:1)/30},
    {cat:'Odpad',d:'Odvoz odpadu a recyklácia obalov',amt:(12+m2*.12)/30},
    {cat:'Bankové poplatky',d:'Vedenie podnikateľského účtu'+(has('terminal')?' + prenájom terminálu':''),amt:(ACC_FEE+(has('terminal')?15:0))/30},
  ];
  if(has('security'))L.push({cat:'Služby',d:'Pult centrálnej ochrany',amt:29/30});
  if(g)L.push({cat:'Mzdy',d:`Hrubé mzdy (${S.staff.length} zam.)`,amt:g/30},{cat:'Odvody',d:'Odvody zamestnávateľa 35,2 %',amt:g*ODVODY/30});
  if(S.eshop){const pk=pkgDef();L.push({cat:'E-shop',d:`Platforma e-shopu ${pk.n} (${pk.mfee} €/mes)`,amt:pk.mfee/30})}
  L.forEach(x=>x.amt=r2(x.amt));
  return L;
}
endDay=function(){
  const costs=dailyCosts();
  costs.forEach(c=>{if(c.amt>=.01)book(c.cat,-c.amt,c.d)});
  if(S.feeAcc>=.01){book('Poplatky',-S.feeAcc,'Poplatky za platby kartou a platobnú bránu');S.feeAcc=0}
  // úvery
  for(const l of S.bank.loans){
    const int=r2(l.left*l.apr/365),pr=r2(Math.min(l.left,l.amt/l.days));
    if(int>0)book('Úroky',-int,`Úrok – ${l.n}`);
    book('Splátka úveru',-pr,`Splátka istiny – ${l.n}`);
    l.left=r2(l.left-pr);l.daysLeft--;
  }
  const paid=S.bank.loans.filter(l=>l.left<=.01);
  if(paid.length){S.bank.paid+=paid.length;S.bank.loans=S.bank.loans.filter(l=>l.left>.01);toast('Úver je kompletne splatený! Úverové hodnotenie sa zlepšilo.','ok','🏦')}
  if(S.bank.sav>0){const i=r2(S.bank.sav*SAV_APR/365);if(i>0){S.bank.sav=r2(S.bank.sav+i);S.bank.savInt=(S.bank.savInt||0)+i}}
  if(S.cash<0){const over=-S.cash>odLimit();book('Úroky',S.cash*(over?OD_PEN_APR:OD_APR)/365,`Úrok z kontokorentu (${over?'25 % – nad limit':'14,9 % p.a.'})`)}
  // krádež
  if(!has('security')&&Math.random()<.12){
    const l=Object.entries(S.inv).filter(([,i])=>i.shelf>0);
    if(l.length){const [id,iv]=pick(l);iv.shelf--;S.cur.exp+=iv.cost;S.stats.exp+=iv.cost;
      S.ledger.unshift({T:S.T,day:S.day,cat:'Krádež',amt:0,desc:`Ukradnutý tovar: ${getP(id).name} (strata ${eur(iv.cost)})`});
      toast(`V noci niekto ukradol z regálu <b>${esc(getP(id).name)}</b>. Kamerový systém by tomu zabránil.`,'bad','🦹')}
  }
  const profit=S.cur.rev-S.cur.cogs-S.cur.exp;
  S.days.push(Object.assign({day:S.day},S.cur));if(S.days.length>60)S.days.shift();
  toast(`Deň ${S.day} uzavretý · tržby ${eur(S.cur.rev)} · zisk <b class="${profit>=0?'ok':'bad'}">${eur(profit)}</b>`,profit>=0?'ok':'bad','📅');
  S.cur=dayStats();S.day++;
  // udalosti
  S.events=S.events.filter(e=>e.until>S.day);
  if(!S.events.length&&S.day>2&&Math.random()<.3){const e=pick(EVENTS);S.events.push({id:e.id,until:S.day+e.dur});toast(`<b>${e.n}</b><br><span class="small">${e.d}</span>`,'vi',e.ico)}
  // dane
  if(S.tax&&S.day>S.tax.due){
    const pen=150+Math.round(S.tax.amt*.05);
    book('Dane',-S.tax.amt,`Daň z príjmu (týždeň ${S.tax.week}) – vymáhaná`);S.stats.tax+=S.tax.amt;
    book('Pokuty',-pen,'Pokuta od daňového úradu za nepodanie priznania');
    S.rating=clamp(S.rating-.15,1,5);S.tax=null;toast(`Daňový úrad ti strhol daň aj pokutu ${eur(pen)}!`,'bad','🏛️');sfx('bad');
  }
  if((S.day-1)%7===0){
    const wk=S.days.slice(-7),pr=wk.reduce((a,d)=>a+d.rev-d.cogs-d.exp,0),rate=S.stats.revenue<=100000?.10:.21,week=(S.day-1)/7;
    let tax=Math.round(Math.max(0,pr)*rate);
    if(tax>0){
      if(staffOf('uctovnik').length){tax=Math.round(tax*.88);book('Dane',-tax,`Daň z príjmu (týždeň ${week}) – podal účtovník`);S.stats.tax+=tax;toast(`Účtovník podal priznanie a zaplatil daň ${eur(tax)}.`,'','🧮')}
      else{S.tax={amt:tax,due:S.day+2,week,profit:pr,rate};toast(`Podaj daňové priznanie do konca dňa ${S.day+2} (daň ${eur(tax)}).`,'warn','🏛️')}
    }
  }
  // kontokorent / bankrot
  if(S.cash<-odLimit()){
    S.bank.over++;
    if(S.bank.over>=3){save();bankrupt();return}
    toast(`Prekročil si limit kontokorentu (${eur(-odLimit(),0)})! Ak to do ${3-S.bank.over} ${plural(3-S.bank.over,'dňa','dní','dní')} nevyrovnáš, banka vyhlási bankrot.`,'bad','🚨');sfx('bad');
  }else{S.bank.over=0;if(S.cash<0)toast(`Si v mínuse na kontokorente (limit ${eur(-odLimit(),0)}).`,'warn','⚠️')}
  save();dirty();
};

// ---------- horná lišta a živé prvky ----------
updateTop=function(){
  if(!S)return;
  const pctXP=Math.min(100,S.xp/need(S.level)*100);
  $('#top').innerHTML=`<div class="co">${esc(S.company)}<small>${starsHTML(S.rating)} ${S.rating.toFixed(2)}</small></div>
  <div class="tb-sp"></div>
  <button class="clock" data-a="timeModal"><b>${S.open?'🟢':'🔴'} Deň ${S.day}</b>${isNight()?'🌙':'☀️'} ${clockStr()}${S.paused?' ⏸':S.speed>1?' · '+S.speed+'×':''}</button>
  <div class="lvl" title="Level"><div class="lb">${S.level}</div><div class="lx"><div>Level ${S.level}</div><div class="bar"><i style="width:${pctXP}%"></i></div></div></div>
  <div class="cash ${S.cash<0?'neg':''}" id="cashEl">${eur(S.cash,Math.abs(S.cash)>=100000?0:2)}</div>`;
};
updateLive=function(){
  for(const el of $$('[data-cd]')){const u=+el.dataset.cd,tot=+el.dataset.tot,left=u-S.T;
    const t=el.querySelector('.t');if(t)t.textContent=left>900?'do '+timeAt(u):mmss(left);
    const b=el.querySelector('.bar>i');if(b){const f=clamp(left/tot,0,1);b.style.width=f*100+'%';el.querySelector('.bar').className='bar '+(f>.5?'g':f>.25?'w':'b')}}
  const now=Date.now();
  for(const el of $$('[data-eta]')){const eta=+el.dataset.eta,st=+el.dataset.st;
    const t=el.querySelector('.t');if(t)t.textContent=mmss((eta-now)/1000);
    const b=el.querySelector('.bar>i');if(b)b.style.width=clamp((now-st)/(eta-st)*100,0,100)+'%'}
  for(const el of $$('[data-bt]')){const end=+el.dataset.bt,st=+el.dataset.st;
    const t=el.querySelector('.t');if(t)t.textContent=mmss(end-S.T);
    const b=el.querySelector('.bar>i');if(b)b.style.width=clamp((S.T-st)/(end-st)*100,0,100)+'%'}
  for(const el of $$('.tclk,#dayClock'))el.textContent=clockStr();
};
const _badges=badges;
badges=function(){const b=_badges();b.staff=Object.values(S.recruit).filter(r=>r.cands&&r.cands.length).length;b.bank=S.cash<0?1:0;b.more=(b.acc||0)+b.staff+b.bank;return b};

// ---------- ovládanie času ----------
function speedCtl(){
  return `<div class="spd"><button data-a="pauseT" class="${S.paused?'on':''}">⏸</button>${[1,2,3].map(x=>`<button data-a="setSpeed" data-v="${x}" class="${!S.paused&&S.speed===x?'on':''}">${x}×</button>`).join('')}</div>`;
}
function timeBar(){
  const ah=afterHours();
  return `<div class="card tbar" style="margin-bottom:14px;padding:12px 14px">
  <div class="row grow" style="gap:12px;min-width:190px"><div style="font-size:30px">${isNight()?'🌙':'☀️'}</div>
   <div><div class="row" style="gap:8px"><span style="font-weight:900;font-size:24px;font-variant-numeric:tabular-nums" class="tclk">${clockStr()}</span><span class="pill ${S.open?'on':'off'}">● ${S.open?'OTVORENÉ':'ZATVORENÉ'}</span></div>
   <div class="small mut">Deň ${S.day} · otváracie hodiny ${S.openH}:00–${S.closeH}:00${!S.open&&ah?' · noc beží 8× rýchlejšie':''}</div></div></div>
  <button class="btn s ${S.open?'r':'g'}" data-a="setOpen" data-v="${S.open?0:1}">${S.open?'🔒 Zatvoriť':'🔓 Otvoriť'}</button>
  ${speedCtl()}
  ${!S.open&&ah?'<button class="btn s p" data-a="sleep">😴 Spať do rána</button>':''}
  <button class="btn s" data-a="timeModal">⚙️</button></div>`;
}
function timeModalHTML(){
  const P5=[[7,19],[8,18],[8,20],[9,21],[10,22]];
  return `<div id="tmBox"><div style="text-align:center;margin-bottom:12px"><div style="font-size:36px">${isNight()?'🌙':'☀️'}</div><div class="bigclock tclk">${clockStr()}</div>
  <div class="mut small" style="margin-top:6px">Deň ${S.day} · <span class="pill ${S.open?'on':'off'}">● ${S.open?'OTVORENÉ':'ZATVORENÉ'}</span></div></div>
  <button class="btn ${S.open?'r':'g'} w" data-a="setOpen" data-v="${S.open?0:1}" style="padding:14px">${S.open?'🔒 Zatvoriť predajňu':'🔓 Otvoriť predajňu'}</button>
  <h3 style="margin-top:18px">⏱️ Rýchlosť času</h3><div class="row wrap">${speedCtl()}<span class="small mut grow">1× = otvorený deň trvá cca 30 minút</span></div>
  ${!S.open&&afterHours()?'<button class="btn p w" style="margin-top:12px" data-a="sleep">😴 Spať do rána (preskočí noc)</button>':''}
  <h3 style="margin-top:18px">🕗 Otváracie hodiny</h3><div class="chips" style="flex-wrap:wrap">${P5.map(([a,b])=>`<button class="chip ${S.openH===a&&S.closeH===b?'on':''}" data-a="setHours" data-o="${a}" data-c="${b}">${a}:00–${b}:00</button>`).join('')}</div>
  <p class="small mut" style="margin-top:0">Dlhšie otvorené = viac zákazníkov, ale vyššia spotreba energie a menej času na noc.</p>
  <button class="row" data-a="toggleAuto" style="width:100%;text-align:left;margin-top:6px"><span class="grow">🤖 Automaticky otvárať a zatvárať podľa hodín</span><span class="toggle ${S.autoHours?'on':''}"></span></button>
  ${staffOf('manazer').length?'<div class="small ok" style="margin-top:6px">👔 Manažér otvára a zatvára predajňu za teba.</div>':''}</div>`;
}
function refreshTM(){if($('#tmBox'))openModal(timeModalHTML())}
function sleepNight(){
  if(S.open)closeShop(false);
  let d=(S.openH*60-15)-S.min;if(d<=0)d+=1440;
  let sims=d/MPS;
  while(sims>0&&S){const s=Math.min(4,sims);sims-=s;step(s)}
  if(!S)return;
  toast(`Dobré ráno! Je ${clockStr()}. ${S.orders.length?`Na e-shope čaká ${S.orders.length} objednávok.`:''}`,'vi','☀️');
}

// ---------- nábor ----------
function makeCands(role){
  const r=ROLES[role],n=rint(3,4),out=[];
  for(let i=0;i<n;i++){
    const m=Math.random()<.55,sn=pick(SURN),stars=clamp(Math.round(rnd(.6,5.3)),1,5),age=rint(19,58);
    const gross=Math.max(930,Math.round(r.gross*(.85+stars*.06)*rnd(.95,1.06)/10)*10);
    out.push({id:S.seq++,role,name:(m?pick(NAMES_M)+' '+sn[0]:pick(NAMES_F)+' '+sn[1]),stars,age,exp:Math.max(0,Math.min(age-19,rint(0,stars*4))),edu:pick(EDU),note:pick(NOTES[role]||['Spoľahlivý/á']),gross});
  }
  return out.sort((a,b)=>b.stars-a.stars);
}
function roleBlock(role){
  const r=ROLES[role],cnt=staffOf(role).length,sh=shopDef();
  if(r.lvl&&S.level<r.lvl)return `od levelu ${r.lvl}`;
  if(r.req==='eshop'&&!S.eshop)return 'potrebuješ e-shop';
  if(r.max&&cnt>=r.max)return 'obsadené';
  if(S.staff.length>=sh.staff)return 'plná kapacita predajne';
  return '';
}

// ---------- VIEW: prehľad (pridaná časová lišta) ----------
const _viewDash=VIEWS.dash;
VIEWS.dash=function(){
  let h=_viewDash();h=h.replace('</p>','</p>'+timeBar());
  if(S.cash<0)h=h.replace('Účet je v mínuse – banka účtuje 1 % denne.',`Účet je v mínuse – kontokorent ${eur(S.cash)} z limitu ${eur(-odLimit(),0)}.`);
  return h;
};

// ---------- VIEW: sklad (iba to, čo máš) ----------
VIEWS.inv=function(){
  const all=Object.keys(S.inv);
  const inStock=all.filter(id=>S.inv[id].qty+S.inv[id].shelf>0);
  const sold=all.filter(id=>{const i=S.inv[id];return i.qty+i.shelf===0&&(i.shop||i.eshop||S.orders.some(o=>o.pid===id))});
  let ids=U.icat==='sold'?sold:inStock;
  const cats=[...new Set(inStock.map(id=>getP(id).cat))];
  if(U.icat!=='all'&&U.icat!=='sold')ids=ids.filter(id=>getP(id).cat===U.icat);
  if(U.iq){const q=U.iq.toLowerCase();ids=ids.filter(id=>{const p=getP(id);return (p.brand+' '+p.name).toLowerCase().includes(q)})}
  const srt={name:(a,b)=>getP(a).name.localeCompare(getP(b).name),qty:(a,b)=>(S.inv[b].qty+S.inv[b].shelf)-(S.inv[a].qty+S.inv[a].shelf),val:(a,b)=>S.inv[b].price-S.inv[a].price}[U.isort];
  ids.sort(srt);
  const es=!!S.eshop,units=inStock.reduce((a,id)=>a+S.inv[id].qty+S.inv[id].shelf,0),val=inStock.reduce((a,id)=>a+(S.inv[id].qty+S.inv[id].shelf)*S.inv[id].cost,0);
  return `<h1>Sklad a ceny</h1><p class="sub">Na sklade máš <b>${inStock.length}</b> ${plural(inStock.length,'druh','druhy','druhov')} tovaru · ${units} ks · hodnota ${eur(val)}</p>
  <div class="row small mut wrap" style="margin-bottom:10px;gap:14px"><span>🏪 Predajňa: <b>${shopCount()}/${shopDef().types}</b> druhov</span><span>🌐 E-shop: <b>${es?eshopCount()+'/'+(pkgDef().limit>999?'∞':pkgDef().limit):'nemáš'}</b></span></div>
  <div class="chips"><button class="chip ${U.icat==='all'?'on':''}" data-a="icat" data-c="all">📦 Na sklade (${inStock.length})</button>${cats.map(c=>`<button class="chip ${U.icat===c?'on':''}" data-a="icat" data-c="${c}">${CATS[c].i} ${CATS[c].n}</button>`).join('')}${sold.length?`<button class="chip ${U.icat==='sold'?'on':''}" data-a="icat" data-c="sold">🔴 Vypredané (${sold.length})</button>`:''}</div>
  <div class="row" style="margin-bottom:10px"><input class="inp grow" id="invSearch" placeholder="🔍 Hľadať v sklade…" value="${esc(U.iq)}" data-in="iq">
  <select class="inp" style="width:auto" data-ch="isort"><option value="name" ${U.isort==='name'?'selected':''}>Názov</option><option value="qty" ${U.isort==='qty'?'selected':''}>Počet</option><option value="val" ${U.isort==='val'?'selected':''}>Cena</option></select></div>
  ${U.icat==='sold'?'<p class="small mut">Tieto produkty máš vystavené, ale minuli sa. Doobjednaj ich v Nákupe alebo ich stiahni z predaja.</p>':''}
  <div class="list">${ids.map(id=>{const p=getP(id),iv=S.inv[id],d=demandInfo(iv,p),mg=iv.cost?(iv.price-iv.cost)/iv.price:0;
    const res=S.orders.filter(o=>o.pid===id).reduce((a,o)=>a+o.qty,0);
    return `<div class="item" style="flex-wrap:wrap;align-items:flex-start"><div class="ico">${pIco(p)}</div>
    <div class="grow" style="min-width:150px"><div class="nm" style="white-space:normal">${p.cat==='pcbuild'?'':esc(p.brand)+' '}${esc(p.name)} ${p.r?'<span class="tag ref">Repas</span>':''}</div>
    <div class="sp">Sklad <b>${iv.qty}</b> · Regál <b>${iv.shelf}</b>${res?` · rezervované ${res}`:''} · nákup ⌀ ${eur(iv.cost)}</div>
    <div class="row wrap" style="gap:10px;margin-top:5px"><span class="small mut">Trh: ${eur(p.price)}</span><span class="small ${mg>=0?'ok':'bad'}">marža ${Math.round(mg*100)} % (${eur(iv.price-iv.cost)}/ks)</span>
    <span class="meter"><span class="mut">Dopyt</span><span class="bar ${d.c}"><i style="width:${d.w}%"></i></span><span>${d.t}</span></span></div></div>
    <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px">
      <input class="inp sm" type="number" inputmode="decimal" step="0.01" min="0" value="${iv.price}" data-ch="price" data-id="${id}">
      <div class="row" style="gap:4px"><button class="btn xs" data-a="qp" data-id="${id}" data-m="0.95">−5%</button><button class="btn xs" data-a="qp" data-id="${id}" data-m="mkt">Trh</button><button class="btn xs" data-a="qp" data-id="${id}" data-m="1.05">+5%</button></div>
    </div>
    <div class="row" style="width:100%;gap:16px;padding-top:6px;border-top:1px solid var(--line);margin-top:4px">
      <button class="row small" style="gap:7px" data-a="tgl" data-id="${id}" data-k="shop"><span class="toggle ${iv.shop?'on':''}"></span>Predajňa</button>
      <button class="row small ${es?'':'mut'}" style="gap:7px" data-a="tgl" data-id="${id}" data-k="eshop"><span class="toggle ${iv.eshop?'on':''}"></span>E-shop</button>
      ${U.icat==='sold'?`<button class="btn xs" style="margin-left:auto" data-a="nav" data-v="buy">Doobjednať</button>`:''}
    </div></div>`}).join('')||(U.icat==='sold'?'<div class="empty">Nič nie je vypredané. 👍</div>':`<div class="empty"><div class="e">📦</div>Na sklade nemáš žiadny tovar.<br><br><button class="btn p" data-a="nav" data-v="buy">Nakúpiť tovar</button></div>`)}</div>`;
};

// ---------- VIEW: predajňa ----------
VIEWS.shop=function(){
  const sh=shopDef(),nx=SHOPS[S.shopLvl+1];
  const listed=Object.entries(S.inv).filter(([,i])=>i.shop);
  const missing=listed.reduce((a,[,i])=>a+Math.min(i.qty,sh.shelf-i.shelf),0);
  const pr=staffOf('predavac'),dk=staffOf('dokladac');
  const night=isNight();
  const sceneShelf=listed.slice(0,40).map(([id,i])=>`<div class="sh ${i.shelf?'':'e'}">${pIco(getP(id))}</div>`).join('');
  const sceneCust=S.queue.map((c,i)=>`<div class="cust" style="left:${30+i*30}px;${U.seenCust.has(c.id)?'animation:none':''}">${c.ico}</div>`).join('');
  const est=Math.round((S.closeH-S.openH)*60/MPS/30*sh.traffic*_chanMult('shop')*(has('light')?1.1:1)*(has('sign')?1.15:1)*.95);
  const qmax=QUEUE_MAX+(has('cashdesk2')?4:0);
  return `<h1>${sh.ico} ${sh.n}</h1><p class="sub">${sh.m2} m² · nájom ${eur(sh.m2*RENT_M2,0)}/mes · ${sh.types} druhov tovaru · max ${sh.shelf} ks na regál · ${sh.staff} zamestnancov</p>
  ${timeBar()}
  <div class="scene ${night?'night':''}"><div class="shelfs" style="${S.open?'':'opacity:.45'}">${sceneShelf||'<span class="small mut">Prázdne regály…</span>'}</div>${sceneCust}<div class="desk">${S.open?(pr.length?'🧑‍💼':'🧍'):''}</div>${night?'<div class="moon">🌙</div>':''}${S.open?'':'<div class="closedsign">ZATVORENÉ</div>'}<div class="lbl">${S.open?(pr.length?pr.length+'× predavač obsluhuje':'Pokladňu obsluhuješ ty'):'Predajňa je zatvorená'}</div></div>
  <div class="grid g3">
    <div class="card kpi"><div class="k">👥 Zákazníci</div><div class="v">~${est}/deň</div><div class="d mut">najviac na obed a 16:00–19:00</div></div>
    <div class="card kpi"><div class="k">🛍️ Dnes v predajni</div><div class="v">${eur(S.cur.revShop)}</div><div class="d mut">obslúžených ${S.stats.served} · odišlo ${S.stats.lost}</div></div>
    <div class="card kpi"><div class="k">🧺 Regály</div><div class="v">${listed.length}/${sh.types}</div><div class="d mut">${dk.length?'dopĺňa dokladač':'dopĺňaš ručne'}</div></div>
  </div>
  <h2>🛎️ Pokladňa ${S.queue.length?`<span class="tag acc">${S.queue.length}/${qmax}</span>`:''}</h2>
  ${S.queue.length?`<div class="list">${S.queue.map(c=>{const p=getP(c.pid);return `<div class="item" data-cd="${c.until}" data-tot="${c.pt||PATIENCE}"><div class="ico">${c.ico}</div>
    <div class="grow"><div class="nm">${esc(p.name)}</div><div class="sp">kupuje za <b class="ok">${eur(c.price)}</b> · trpezlivosť <b class="t">–</b></div><div class="bar g" style="margin-top:5px"><i></i></div></div>
    <button class="btn g" data-a="serve" data-id="${c.id}">Predať</button></div>`}).join('')}</div>
    ${S.queue.length>1?`<button class="btn p w" style="margin-top:8px" data-a="serveAll">Obslúžiť všetkých (${S.queue.length})</button>`:''}`
  :`<div class="empty"><div class="e">${S.open?'🧾':'🔒'}</div>${!S.open?'Predajňa je zatvorená. Otvor ju a zákazníci začnú chodiť.':pr.length?'Predavač sa o zákazníkov stará sám.':'Zatiaľ nikto nečaká. Zákazníci prichádzajú priebežne – maj plné regály a rozumné ceny.'}</div>`}
  <div class="row" style="margin-top:22px"><h2 class="grow" style="margin:0">🧺 Regály</h2><button class="btn s ${missing?'p':''}" data-a="fillAll" ${missing?'':'disabled'}>Doplniť regály${missing?` (${missing} ks)`:''}</button></div>
  <div class="list" style="margin-top:10px">${listed.map(([id,i])=>{const p=getP(id);return `<div class="item"><div class="ico sm">${pIco(p)}</div><div class="grow"><div class="nm">${esc(p.name)}</div>
    <div class="row" style="gap:8px"><div class="bar ${i.shelf===0?'b':i.shelf<sh.shelf/3?'w':'g'}" style="width:90px"><i style="width:${i.shelf/sh.shelf*100}%"></i></div><span class="sp">regál ${i.shelf}/${sh.shelf} · sklad ${i.qty} · ${eur(i.price)}</span></div></div>
    <button class="btn xs" data-a="tgl" data-id="${id}" data-k="shop">Stiahnuť</button></div>`}).join('')||`<div class="empty"><div class="e">🧺</div>V predajni nemáš vystavený žiadny tovar. V <b>Sklade</b> zapni pri produkte prepínač „Predajňa“.</div>`}</div>
  <h2>📐 Rozšírenie predajne</h2>
  ${nx?`<div class="card ${S.level<nx.lvl?'lock':''}"><div class="row"><div class="ico lg">📐</div><div class="grow"><h3>Rozšíriť na ${nx.m2} m²</h3>
    <div class="small mut">Prenajmeš susedný priestor, prebúraš stenu a dokúpiš regály. ${nx.n!==sh.n?'Z predajne sa stane: <b>'+nx.n+'</b>.':''}</div></div></div>
    <div class="grid g2" style="margin-top:12px;gap:6px">
     <div class="small">👥 Návštevnosť <b>${sh.traffic}× → <span class="ok">${nx.traffic}×</span></b></div>
     <div class="small">🧺 Druhy tovaru <b>${sh.types} → <span class="ok">${nx.types}</span></b></div>
     <div class="small">📦 Ks na regál <b>${sh.shelf} → <span class="ok">${nx.shelf}</span></b></div>
     <div class="small">🧑‍💼 Zamestnanci <b>${sh.staff} → <span class="ok">${nx.staff}</span></b></div>
     <div class="small">🏠 Nájom <b>${eur(sh.m2*RENT_M2,0)} → <span class="warn">${eur(nx.m2*RENT_M2,0)}</span>/mes</b></div>
    </div>
    <div class="row" style="margin-top:12px"><span class="price grow">${eur(nx.cost,0)}</span>${S.level<nx.lvl?`<span class="tag">🔒 od levelu ${nx.lvl}</span>`:`<button class="btn p" data-a="expand" ${S.cash<nx.cost?'disabled':''}>Rozšíriť predajňu</button>`}</div></div>`
  :'<div class="empty"><div class="e">🏙️</div>Máš maximálnu veľkosť predajne!</div>'}
  <h2>🛠️ Vylepšenia predajne</h2>
  <div class="grid gauto">${UPG.map(u=>{const own=has(u.id),lock=u.lvl&&S.level<u.lvl;return `<div class="card ${own?'glow':''} ${lock?'lock':''}">${own?'<span class="tag ok owned">✓ máš</span>':''}
    <div class="row"><div class="ico">${u.ico}</div><h3 class="grow" style="margin:0">${u.n}</h3></div><p class="small mut">${u.d}</p>
    ${own?'':lock?`<span class="tag">🔒 od levelu ${u.lvl}</span>`:`<div class="row"><span class="price grow">${eur(u.cost,0)}</span><button class="btn s p" data-a="buyUpg" data-id="${u.id}" ${S.cash<u.cost?'disabled':''}>Kúpiť</button></div>`}</div>`}).join('')}</div>
  <h2>🏬 Ďalšie pobočky</h2>
  <div class="card lock"><div class="row"><div class="ico lg">🏬</div><div class="grow"><h3 style="margin:0">Druhá predajňa v inom meste</h3><div class="small mut">Najprv vybuduj silnú prvú predajňu. Pobočky prídu v ďalšom update.</div></div><span class="tag">🚧 čoskoro</span></div></div>`;
};

// ---------- VIEW: zamestnanci ----------
VIEWS.staff=function(){
  const sh=shopDef(),now=Date.now(),g=S.staff.reduce((a,s)=>a+s.gross,0);
  return `<h1>👥 Zamestnanci</h1><p class="sub">Tím: <b>${S.staff.length}/${sh.staff}</b> ľudí (väčšia predajňa = viac miesta). Mzdy spolu <b>${eur(g,0)}</b> brutto/mes · firmu stoja <b>${eur(g*(1+ODVODY),0)}</b>/mes aj s odvodmi.</p>
  <h2>🧑‍🤝‍🧑 Tvoj tím</h2>
  <div class="list">${S.staff.map(s=>{const r=ROLES[s.role];return `<div class="item"><div class="ico">${r.ico}</div><div class="grow"><div class="nm">${esc(s.name)} <span class="small mut">· ${s.age} r.${s.edu?' · '+s.edu:''}</span></div>
    <div class="sp">${r.n} · ${starsHTML(s.stars)} · ${eur(s.gross,0)} brutto/mes</div></div><button class="btn xs r" data-a="fire" data-id="${s.id}">Prepustiť</button></div>`}).join('')||'<div class="empty"><div class="e">🧍</div>Zatiaľ robíš všetko sám. Nižšie si vyber pozíciu a spusti nábor.</div>'}</div>
  <h2>📋 Nábor – vyber pozíciu</h2>
  <p class="small mut" style="margin-top:-4px">Zverejníš inzerát (${RECRUIT_FEE} €), asi minútu prebiehajú pohovory a potom si vyberieš z uchádzačov.</p>
  <div class="grid gauto">${Object.keys(ROLES).map(role=>{const r=ROLES[role],rc=S.recruit[role],blk=roleBlock(role),cnt=staffOf(role).length;
    let act='';
    if(rc&&!rc.cands)act=`<div data-eta="${rc.end}" data-st="${rc.start}"><div class="row small"><span class="grow">🗣️ Prebiehajú pohovory…</span><b class="t">–</b></div><div class="bar" style="margin-top:6px"><i></i></div></div>`;
    else if(rc&&rc.cands)act=`<div class="small" style="margin-bottom:8px"><b>Uchádzači (${rc.cands.length})</b> · <button class="btn xs" data-a="cancelRec" data-r="${role}">Zrušiť nábor</button></div><div class="list">${rc.cands.map(c=>`<div class="cand">
      <div class="row"><b class="grow">${esc(c.name)}</b>${starsHTML(c.stars)}</div>
      <div class="small mut">${c.age} r. · prax ${c.exp} ${plural(c.exp,'rok','roky','rokov')} · ${c.edu}</div><div class="small" style="margin:3px 0">✨ ${c.note}</div>
      <div class="row" style="margin-top:6px"><span class="grow small"><b>${eur(c.gross,0)}</b> brutto/mes<br><span class="mut">firmu stojí ${eur(c.gross*(1+ODVODY),0)}</span></span>${blk?`<span class="tag">${blk}</span>`:`<button class="btn s p" data-a="hire2" data-r="${role}" data-id="${c.id}">Zamestnať</button>`}</div></div>`).join('')}</div>`;
    else act=blk?`<span class="tag">${blk}</span>`:`<button class="btn s p w" data-a="recruit" data-r="${role}" ${S.cash<RECRUIT_FEE?'disabled':''}>🔎 Hľadať zamestnanca (${RECRUIT_FEE} €)</button>`;
    return `<div class="card ${rc&&rc.cands?'glow':''}"><div class="row"><div class="ico">${r.ico}</div><div class="grow"><h3 style="margin:0">${r.n}</h3><div class="small mut">~${eur(r.gross,0)} brutto/mes${cnt?` · máš ${cnt}`:''}${r.max?` · max ${r.max}`:''}</div></div></div>
    <p class="small mut">${r.d}</p>${act}</div>`}).join('')}</div>`;
};

// ---------- VIEW: marketing (dni namiesto sekúnd) ----------
VIEWS.mkt=function(){
  return `<h1>📣 Marketing</h1><p class="sub">Reklama zvyšuje počet zákazníkov v predajni a objednávok na e-shope. Kampane rovnakého typu sa nesčítavajú.</p>
  <div class="grid gauto">${CAMPAIGNS.map(c=>{const a=S.camps.find(x=>x.id===c.id),lock=c.req==='eshop'&&!S.eshop;
    const left=a?(a.until-S.T)*MPS:0;
    return `<div class="card ${a?'glow':''} ${lock?'lock':''}"><div class="row"><div class="ico">${c.ico}</div><div class="grow"><h3 style="margin:0">${c.n}</h3><div class="small mut">${c.dur} ${plural(c.dur,'deň','dni','dní')}</div></div></div>
    <p class="small mut">${c.d}</p><div class="row small wrap" style="gap:10px;margin-bottom:10px"><span>🏪 ${pct(c.shop-1)}</span><span>🌐 ${pct(c.eshop-1)}</span></div>
    ${a?`<div class="small"><div class="row"><span class="grow ok">● Beží</span><b>ešte ${Math.floor(left/60)} h ${Math.floor(left%60)} min</b></div><div class="bar g" style="margin-top:5px"><i style="width:${clamp(left/(c.dur*1440)*100,0,100)}%"></i></div></div>`
    :lock?'<span class="tag">Potrebuješ e-shop</span>':`<div class="row"><span class="price grow">${eur(c.cost,0)}</span><button class="btn s p" data-a="camp" data-id="${c.id}" ${S.cash<c.cost?'disabled':''}>Spustiť</button></div>`}</div>`}).join('')}</div>
  <h2>🌍 Trhové udalosti</h2><p class="small mut">Náhodne sa objavujú udalosti, ktoré menia dopyt alebo ceny u dodávateľov.</p>
  <div class="list">${activeEvents().map(e=>`<div class="item"><div class="ico sm">${e.ico}</div><div class="grow"><div class="nm">${e.n}</div><div class="sp">${e.d}</div></div><span class="tag vi">aktívna</span></div>`).join('')||'<div class="empty small">Momentálne žiadna udalosť.</div>'}</div>`;
};

// ---------- VIEW: e-shop (mesačné poplatky) ----------
const _viewEshop=VIEWS.eshop;
VIEWS.eshop=function(){let h=_viewEshop();if(S.eshop){const pk=pkgDef();h=h.replace(eur(pk.fee)+'/deň',eur(pk.mfee,0)+'/mes')}
  if(S.eshop&&afterHours()&&!staffOf('skladnik').length)h=h.replace('<h2 class="grow"','<div class="alert b" style="width:100%;margin-bottom:8px"><span>🌙</span><span>Mimo otváracích hodín majú objednávky čas do rána – vybavíš ich, keď otvoríš.</span></div><h2 class="grow"');
  return h};
pkgCard=function(p){
  const cur=S.eshop&&S.eshop.pkg===p.id,lock=S.level<p.lvl,ci=S.eshop?PKGS.findIndex(x=>x.id===S.eshop.pkg):-1,pi=PKGS.indexOf(p);
  return `<div class="card ${cur?'glow':''} ${lock?'lock':''}"><div class="row"><h3 class="grow" style="margin:0">${p.n}</h3>${cur?'<span class="tag ok">aktuálny</span>':''}</div>
  <div style="margin:8px 0"><span class="price" style="font-size:22px">${eur(p.mfee,0)}</span><span class="small mut"> / mesiac</span></div>
  <div class="small mut">Zriadenie: ${eur(p.setup,0)} · platobná brána 1,5 % z objednávky</div><div class="sep"></div>
  ${p.feat.map(f=>`<div class="small">✓ ${f}</div>`).join('')}
  <div style="margin-top:12px">${lock?`<span class="tag">🔒 od levelu ${p.lvl}</span>`:S.eshop&&pi>ci?`<button class="btn s p w" data-a="upPkg" data-id="${p.id}" ${S.cash<p.setup?'disabled':''}>Prejsť na ${p.n} (${eur(p.setup,0)})</button>`:''}</div></div>`;
};
const _wizHTML=wizHTML;
wizHTML=function(){let h=_wizHTML();PKGS.forEach(p=>{h=h.split(eur(p.fee,0)+'/deň').join(eur(p.mfee,0)+'/mes').split('denný poplatok '+eur(p.fee,0)).join('mesačný poplatok '+eur(p.mfee,0)+' a 1,5 % z každej platby')});return h};

const _checkoutHTML=checkoutHTML;
checkoutHTML=function(ex){let h=_checkoutHTML(ex);return h.replace('" disabled>Nedostatok peňazí','">Zaplatiť (časť z kontokorentu)')};

// ---------- VIEW: banka ----------
function credit(){
  const n=Math.max(1,Math.min(7,S.days.length)),rev7=S.days.slice(-7).reduce((a,d)=>a+d.rev,0)/n;
  let sc=450+S.level*25+(S.rating-3)*80+Math.min(200,rev7/15)-debt()/400-(S.cash<0?80:0)+(S.bank.paid||0)*25-(S.bank.over||0)*60;
  sc=Math.round(clamp(sc,300,850));
  const g=sc>=720?'A':sc>=620?'B':sc>=520?'C':sc>=420?'D':'E';
  return {sc,g,rev7};
}
function maxLoan(L){const c=credit();const m=3000+S.level*2000+c.rev7*25+(c.sc-500)*15-debt();return Math.floor(clamp(m,0,L.max)/100)*100}
function quote(L,amt){const interest=amt*L.apr*(L.days+1)/(2*365),fee=amt*L.fee;return {interest,fee,daily:amt/L.days+interest/L.days,total:amt+interest+fee}}
const GC={A:'#22c55e',B:'#84cc16',C:'#f59e0b',D:'#f97316',E:'#ef4444'};
function viewBank(){
  const c=credit(),lim=odLimit(),b=S.bank;
  return `<h1>🏦 Banka</h1><p class="sub">Podnikateľský účet, sporenie a úvery pre ${esc(S.company)} s.r.o.</p>
  <div class="grid g2 m1">
   <div class="card bankcard"><div class="row"><b class="grow">TechBanka Business</b><span>💳</span></div>
    <div><div class="mut small">Bežný účet</div><div style="font-size:30px;font-weight:900;font-variant-numeric:tabular-nums">${eur(S.cash)}</div></div>
    <div class="row small"><span class="grow mut">${b.iban}</span><span class="mut">vedenie ${ACC_FEE} €/mes</span></div></div>
   <div class="card"><div class="row"><div class="grade" style="background:${GC[c.g]}22;color:${GC[c.g]}">${c.g}</div><div class="grow"><h3 style="margin:0">Úverové hodnotenie</h3><div class="small mut">skóre ${c.sc} / 850</div></div></div>
    <div class="bar" style="margin:10px 0"><i style="width:${(c.sc-300)/5.5}%;background:${GC[c.g]}"></i></div>
    <div class="small mut">Zlepšíš ho vyšším levelom, ratingom, stabilnými tržbami a splácaním úverov. Zhoršuje ho dlh a mínus na účte.</div>
    <div class="sep"></div><div class="row small"><span class="grow">Kontokorent (povolený mínus)</span><b>${eur(lim,0)}</b></div><div class="row small"><span class="grow mut">Úrok z kontokorentu</span><span>14,9 % p.a. · nad limit 25 %</span></div></div>
  </div>
  ${S.cash<0?`<div class="alert ${-S.cash>lim?'r':''}" style="margin-top:12px"><span>⚠️</span><span class="grow">Čerpáš kontokorent ${eur(-S.cash)} z ${eur(lim,0)}.${-S.cash>lim?' <b>Prekročený limit – po 3 dňoch bankrot!</b>':''}</span></div>`:''}
  <h2>🐷 Sporiaci účet</h2>
  <div class="card"><div class="row wrap"><div class="grow"><div class="small mut">Zostatok · úrok ${Math.round(SAV_APR*1000)/10} % p.a. (pripisuje sa denne)</div><div class="price" style="font-size:24px">${eur(b.sav)}</div>${b.savInt?`<div class="small ok">Zarobené na úrokoch: ${eur(b.savInt)}</div>`:''}</div>
   <button class="btn s" data-a="savModal" data-m="in">⬆️ Vložiť</button><button class="btn s" data-a="savModal" data-m="out" ${b.sav>0?'':'disabled'}>⬇️ Vybrať</button></div></div>
  <h2>📄 Moje úvery</h2>
  <div class="list">${b.loans.map(l=>`<div class="item" style="flex-wrap:wrap"><div class="ico">${l.ico}</div><div class="grow"><div class="nm">${l.n}</div>
    <div class="sp">Zostáva ${eur(l.left)} z ${eur(l.amt)} · ${l.daysLeft} ${plural(l.daysLeft,'deň','dni','dní')} · ${Math.round(l.apr*1000)/10} % p.a.</div>
    <div class="bar g" style="margin-top:6px"><i style="width:${(1-l.left/l.amt)*100}%"></i></div><div class="small mut" style="margin-top:4px">Denná splátka cca ${eur(l.amt/l.days+l.left*l.apr/365)}</div></div>
    <button class="btn xs" data-a="repay" data-id="${l.id}" ${S.cash<l.left*1.01?'disabled':''}>Splatiť (${eur(l.left*1.01,0)})</button></div>`).join('')||'<div class="empty small">Nemáš žiadny úver.</div>'}</div>
  <h2>💰 Ponuka úverov</h2>
  <div class="grid gauto">${LOANS.map(L=>{const lock=S.level<L.lvl,mx=maxLoan(L),ok=!lock&&mx>=L.min&&b.loans.length<3;
    return `<div class="card ${lock?'lock':''}"><div class="row"><div class="ico">${L.ico}</div><div class="grow"><h3 style="margin:0">${L.n}</h3><div class="small mut">${eur(L.min,0)} – ${eur(L.max,0)} · ${L.days} dní</div></div></div>
    <div class="small" style="margin:10px 0">Úrok <b>${Math.round(L.apr*1000)/10} % p.a.</b> · poplatok za poskytnutie ${L.fee*100} %</div>
    ${lock?`<span class="tag">🔒 od levelu ${L.lvl}</span>`:ok?`<div class="small ok" style="margin-bottom:8px">Banka ti schváli až ${eur(mx,0)}</div><button class="btn s p w" data-a="loanModal" data-id="${L.id}">Požiadať o úver</button>`
    :`<span class="tag bad">${b.loans.length>=3?'Max. 3 úvery naraz':'Nízke úverové hodnotenie / vysoký dlh'}</span>`}</div>`}).join('')}</div>
  <h2>💸 Pravidelné výdavky firmy</h2>${costsCard()}`;
}
function costsCard(){
  const L=dailyCosts(),tot=L.reduce((a,x)=>a+x.amt,0),lo=S.bank.loans.reduce((a,l)=>a+l.amt/l.days+l.left*l.apr/365,0);
  return `<div class="card"><div class="tblw"><table class="tbl"><tr><th>Položka</th><th class="r">Denne</th><th class="r">Mesačne</th></tr>
  ${L.map(x=>`<tr><td>${x.d}</td><td class="r">${eur(x.amt)}</td><td class="r">${eur(x.amt*30,0)}</td></tr>`).join('')}
  ${lo?`<tr><td>Splátky úverov (istina + úrok)</td><td class="r">${eur(lo)}</td><td class="r">${eur(lo*30,0)}</td></tr>`:''}
  <tr><td><b>Spolu</b></td><td class="r"><b>${eur(tot+lo)}</b></td><td class="r"><b>${eur((tot+lo)*30,0)}</b></td></tr></table></div>
  <p class="small mut" style="margin-bottom:0">Energie sa počítajú podľa toho, koľko hodín máš otvorené (dnes zatiaľ ${((S.cur.openMin||0)/60).toFixed(1)} h). K tomu sa pripočítavajú poplatky 1,1 % z platieb kartou${S.eshop?' a 1,5 % z e-shop objednávok':''} a doprava objednávok. Náklady sa strhávajú o polnoci.</p></div>`;
}
VIEWS.bank=viewBank;

// ---------- VIEW: účtovníctvo + karta Náklady ----------
const _viewAcc=VIEWS.acc;
VIEWS.acc=function(){
  if(U.accTab!=='costs')return _viewAcc().replace('<div class="chips">','<div class="chips"><button class="chip" data-a="accTab" data-t="costs">💸 Náklady</button>');
  const tabs=[['costs','💸 Náklady'],['sum','📊 Výsledovka'],['days','📅 Po dňoch'],['led','📒 Denník'],['tax','🏛️ Dane']];
  return `<h1>🧾 Účtovníctvo</h1><p class="sub">Príjmy, výdavky, zisk a dane tvojej firmy.</p>
  <div class="chips">${tabs.map(([k,n])=>`<button class="chip ${U.accTab===k?'on':''}" data-a="accTab" data-t="${k}">${n}</button>`).join('')}</div>${costsCard()}`;
};
VIEWS.more=function(){
  const b=badges();
  return `<h1>Viac</h1><div class="grid g2">${['pc','staff','bank','mkt','acc','set'].map(id=>{const n=NAV.find(x=>x.id===id);
    return `<button class="card hov" data-a="nav" data-v="${id}" style="text-align:left"><div style="font-size:30px">${n.i}</div><h3 style="margin:8px 0 0">${n.n}</h3>${b[id]?`<span class="badge" style="position:absolute;top:12px;right:12px">${b[id]}</span>`:''}</button>`}).join('')}</div>`;
};
const _viewSet=VIEWS.set;
VIEWS.set=function(){return _viewSet().replace(/TechImpérium v[\d.]+/,'TechImpérium v'+U1V+' (Update 1)')};

// ---------- AKCIE ----------
Object.assign(A,{
  timeModal:()=>openModal(timeModalHTML()),
  setOpen:d=>{d.v==='1'?openShop(false):closeShop(false);refreshTM();render()},
  setSpeed:d=>{S.speed=+d.v;S.paused=false;refreshTM();render()},
  pauseT:()=>{S.paused=!S.paused;toast(S.paused?'Hra je pozastavená.':'Hra pokračuje.','','⏸');refreshTM();render()},
  sleep:()=>{closeModal();sleepNight();render()},
  setHours:d=>{S.openH=+d.o;S.closeH=+d.c;toast(`Nové otváracie hodiny: ${S.openH}:00–${S.closeH}:00`,'ok','🕗');refreshTM();render()},
  toggleAuto:()=>{S.autoHours=!S.autoHours;refreshTM()},
  expand:()=>{const nx=SHOPS[S.shopLvl+1];if(!nx||S.cash<nx.cost||S.level<nx.lvl)return;
    if(!confirm(`Rozšíriť predajňu na ${nx.m2} m² za ${eur(nx.cost,0)}? Nájom stúpne na ${eur(nx.m2*RENT_M2,0)}/mes.`))return;
    book('Investície',-nx.cost,`Rozšírenie predajne na ${nx.m2} m²`);S.shopLvl++;confetti();sfx('lvl');toast(`Predajňa má teraz <b>${nx.m2} m²</b>!`,'vi','📐');save();render()},
  buyUpg:d=>{const u=UPG.find(x=>x.id===d.id);if(!u||has(u.id)||S.cash<u.cost)return;
    book('Investície',-u.cost,'Vylepšenie: '+u.n);S.upg[u.id]=true;if(u.id==='shelves')applyShops();sfx('lvl');toast(`Nainštalované: <b>${u.n}</b>`,'vi',u.ico);save();render()},
  recruit:d=>{const r=d.r;if(S.cash<RECRUIT_FEE||roleBlock(r))return;book('Nábor',-RECRUIT_FEE,`Inzerát – ${ROLES[r].n}`);
    S.recruit[r]={start:Date.now(),end:Date.now()+RECRUIT_MS,cands:null};toast(`Inzerát zverejnený. Pohovory na pozíciu ${ROLES[r].n} potrvajú asi minútu.`,'','📋');render()},
  cancelRec:d=>{delete S.recruit[d.r];render()},
  hire2:d=>{const rc=S.recruit[d.r];if(!rc||!rc.cands)return;const c=rc.cands.find(x=>x.id===+d.id);if(!c||roleBlock(d.r))return;
    S.staff.push({id:c.id,role:c.role,name:c.name,stars:c.stars,age:c.age,edu:c.edu,gross:c.gross,wage:dailyWage(c.gross),since:S.day});
    delete S.recruit[d.r];confetti();toast(`<b>${esc(c.name)}</b> nastúpil(a) ako ${ROLES[c.role].n.toLowerCase()}.`,'ok','🤝');save();render()},
  fire:d=>{const s=S.staff.find(x=>x.id===+d.id);if(!s)return;const sev=r2(s.gross*(1+ODVODY));
    if(!confirm(`Naozaj prepustiť ${s.name}? Zaplatíš mzdu za výpovednú dobu ${eur(sev,0)}.`))return;
    book('Mzdy',-sev,'Výpovedná doba: '+s.name);S.staff=S.staff.filter(x=>x!==s);render()},
  camp:d=>{const c=CAMPAIGNS.find(x=>x.id===d.id);if(S.cash<c.cost||S.camps.some(x=>x.id===c.id))return;
    book('Marketing',-c.cost,'Kampaň: '+c.n);S.camps.push({id:c.id,until:S.T+c.dur*SPD});toast(`Kampaň <b>${c.n}</b> spustená!`,'vi',c.ico);render()},
  placeOrder:d=>{
    const sup=SUPPLIERS.find(s=>s.id===U.sup),ex=d.x==='1';
    const cart=Object.entries(U.cart).filter(([,q])=>q>0);if(!cart.length)return;
    const items=cart.map(([id,q])=>({id,qty:q,cost:buyPrice(P[id],sup,q)}));
    const sub=r2(items.reduce((a,i)=>a+i.cost*i.qty,0)),cnt=items.reduce((a,i)=>a+i.qty,0),ship=sub>=500?0:6.9;
    const tot=r2(sub+ship+(ex?19.9:0));
    if(S.cash-tot<-odLimit())return toast('Na túto objednávku nemáš peniaze ani v rámci kontokorentu.','bad','💸');
    if(S.cash<tot&&!confirm(`Na účte máš ${eur(S.cash)}. Objednávku zaplatíš z kontokorentu (úrok 14,9 % p.a.). Pokračovať?`))return;
    book('Nákup tovaru',-sub,`Objednávka u ${sup.n} (${cnt} ks)`);
    if(ship)book('Doprava',-ship,'Doprava od dodávateľa');
    if(ex)book('Doprava',-19.9,'Expresné doručenie');
    const dur=(rnd(sup.ship[0],sup.ship[1])+Math.min(120,cnt*1.5))*(ex?.45:1)*(staffOf('logistik').length?.8:1);
    S.shipments.push({id:S.seq++,sup:sup.id,items,start:Date.now(),eta:Date.now()+dur*1000,express:ex});
    S.stats.purchases++;U.cart={};closeModal();floatCash(-tot);
    toast(`Objednané! Tovar dorazí približne o ${Math.max(1,Math.round(dur/60))} min.`,'ok','📦');save();render();
  },
  savModal:d=>{const inn=d.m==='in',mx=inn?Math.max(0,S.cash):S.bank.sav;
    openModal(`<h2 style="margin-top:0">${inn?'⬆️ Vložiť na sporiaci účet':'⬇️ Vybrať zo sporiaceho účtu'}</h2><p class="small mut">${inn?'Na bežnom účte':'Na sporiacom účte'} máš ${eur(mx)}.</p>
    <input class="inp" id="savAmt" type="number" inputmode="decimal" min="0" step="10" placeholder="Suma v €">
    <div class="row wrap" style="margin:10px 0">${[.25,.5,1].map(f=>`<button class="btn xs" data-a="savFill" data-v="${Math.floor(mx*f)}">${f===1?'Všetko':f*100+' %'}</button>`).join('')}</div>
    <button class="btn p w" data-a="savDo" data-m="${d.m}">Potvrdiť</button>`)},
  savFill:d=>{$('#savAmt').value=d.v},
  savDo:d=>{const v=r2(parseFloat(String($('#savAmt').value).replace(',','.'))||0);if(v<=0)return;
    if(d.m==='in'){if(v>S.cash)return toast('Toľko na bežnom účte nemáš.','bad','💸');book('Sporenie',-v,'Presun na sporiaci účet');S.bank.sav=r2(S.bank.sav+v)}
    else{if(v>S.bank.sav)return toast('Toľko na sporiacom účte nemáš.','bad','💸');S.bank.sav=r2(S.bank.sav-v);book('Sporenie',v,'Výber zo sporiaceho účtu')}
    closeModal();toast('Hotovo.','ok','🐷');render()},
  loanModal:d=>{const L=LOANS.find(x=>x.id===d.id),mx=maxLoan(L),st=Math.min(mx,Math.max(L.min,Math.round(mx/2/100)*100));
    openModal(`<div id="loanBox" data-id="${L.id}"><h2 style="margin-top:0">${L.ico} ${L.n}</h2>
    <div class="row"><span class="grow mut small">Výška úveru</span><span class="price" style="font-size:24px" id="lAmtT">${eur(st,0)}</span></div>
    <input type="range" class="range" id="loanAmt" min="${L.min}" max="${mx}" step="100" value="${st}">
    <div class="row small mut"><span class="grow">${eur(L.min,0)}</span><span>${eur(mx,0)}</span></div>
    <div class="card" style="margin:12px 0;padding:12px" id="lPrev"></div>
    <button class="chk" data-a="loanChk"><span class="bx">✓</span><span>Súhlasím s úverovými podmienkami a so spracovaním údajov v registri</span></button>
    <button class="btn p w" style="margin-top:10px" data-a="loanSign" id="loanBtn" disabled>Podpísať a čerpať úver</button></div>`);updLoan()},
  loanChk:(d,el)=>{el.classList.toggle('on');$('#loanBtn').disabled=!el.classList.contains('on')},
  loanSign:()=>{const L=LOANS.find(x=>x.id===$('#loanBox').dataset.id),amt=+$('#loanAmt').value;
    $('#loanBox').innerHTML=`<div style="text-align:center;padding:20px 0"><div class="spin"></div><h2 style="justify-content:center">Banka posudzuje žiadosť…</h2></div>`;
    setTimeout(()=>{
      if(!S)return;
      if(amt>maxLoan(L)){openModal(`<div style="text-align:center"><div style="font-size:54px">❌</div><h2 style="justify-content:center">Žiadosť zamietnutá</h2><p class="mut">Banka ti momentálne nepožičia ${eur(amt,0)}.</p><button class="btn w" data-a="closeModal">Zavrieť</button></div>`);return}
      const q=quote(L,amt);
      book('Úver',amt,`Čerpanie: ${L.n}`);book('Bankové poplatky',-q.fee,`Poplatok za poskytnutie úveru`);
      S.bank.loans.push({id:S.seq++,type:L.id,n:L.n,ico:L.ico,amt,left:amt,days:L.days,daysLeft:L.days,apr:L.apr,day:S.day});
      floatCash(amt);confetti();sfx('lvl');save();
      openModal(`<div style="text-align:center"><div style="font-size:54px">✅</div><h2 style="justify-content:center">Úver schválený!</h2><p class="mut">${eur(amt,0)} je na tvojom účte. Splácať sa bude automaticky každý deň o polnoci.</p><button class="btn p w" data-a="closeModal">Super</button></div>`);render();
    },1800)},
  repay:d=>{const l=S.bank.loans.find(x=>x.id===+d.id);if(!l)return;const fee=r2(l.left*.01);if(S.cash<l.left+fee)return;
    if(!confirm(`Predčasne splatiť ${eur(l.left)}? Banka účtuje poplatok 1 % (${eur(fee)}).`))return;
    book('Splátka úveru',-l.left,'Predčasné splatenie – '+l.n);book('Bankové poplatky',-fee,'Poplatok za predčasné splatenie');
    S.bank.loans=S.bank.loans.filter(x=>x!==l);S.bank.paid++;toast('Úver splatený!','ok','🏦');save();render()},
});
function updLoan(){
  const box=$('#loanBox');if(!box||!$('#loanAmt'))return;
  const L=LOANS.find(x=>x.id===box.dataset.id),amt=+$('#loanAmt').value,q=quote(L,amt);
  $('#lAmtT').textContent=eur(amt,0);
  $('#lPrev').innerHTML=`<div class="row small"><span class="grow mut">Splatnosť</span><b>${L.days} dní</b></div>
  <div class="row small"><span class="grow mut">Úroková sadzba</span><b>${Math.round(L.apr*1000)/10} % p.a.</b></div>
  <div class="row small"><span class="grow mut">Denná splátka (cca)</span><b>${eur(q.daily)}</b></div>
  <div class="row small"><span class="grow mut">Úroky spolu (cca)</span><b>${eur(q.interest)}</b></div>
  <div class="row small"><span class="grow mut">Poplatok za poskytnutie</span><b>${eur(q.fee)}</b></div>
  <div class="sep"></div><div class="row"><span class="grow">Zaplatíš spolu</span><b>${eur(q.total)}</b></div>`;
}
document.addEventListener('input',e=>{if(e.target.id==='loanAmt')updLoan()});

// ak je už rozohraná hra (napr. rýchle znovunačítanie), prispôsob ju
if(S){ensure(S);applyShops();render()}
else renderStart();
})();
