/* =====================================================================
   TechImpérium – UPDATE 7  (verzia 0.7) – „Veľká firma“
   - personálna agentúra, HR manažér, zamestnať všetkých naraz
   - rozumný dopyt (bonusy sa nenásobia donekonečna)
   - samoobslužné pokladne, robotický sklad, centrálny sklad
   - nový tovar automaticky na e-shop aj do predajne + upozornenie
   - pobočky rastú so značkou, automatický výber zisku, školenie vedúcich
   - prevádzkový zisk oddelene od investícií, realistickejšia hodnota firmy
   ===================================================================== */
(function(){
'use strict';
const H=window.U4,H6=window.U6,V='0.7';
const ODV=.352;

// ---------- CSS ----------
const css=document.createElement('style');
css.textContent=`.agrow{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.agrow .btn{flex:1 1 30%;min-width:80px;padding:8px 6px}`;
document.head.appendChild(css);

// =================== 1) ROZUMNÝ DOPYT ===================
function soft(m){if(m<=1.5)return m;return 1.5+(Math.sqrt(m)-Math.sqrt(1.5))*1.6}
const _chan=chanMult;
chanMult=function(ch){return soft(_chan(ch))};

// =================== 2) AUTOMATIZÁCIA PRE VEĽKÉ FIRMY ===================
const UP7=[
 {id:'self',n:'Samoobslužné pokladne',ico:'🧾',cost:25000,lvl:12,d:'Časť zákazníkov sa obslúži sama – menej predavačov netreba čakať.'},
 {id:'robot',n:'Robotický sklad',ico:'🤖',cost:60000,lvl:14,req:'eshop',d:'Skladníci balia a odosielajú 2× rýchlejšie.'},
 {id:'central',n:'Centrálny sklad pre pobočky',ico:'🏭',cost:80000,lvl:12,d:'Pobočky nakupujú lacnejšie cez tvoj sklad: +3 % marža vo všetkých pobočkách.'},
];
const has7=k=>!!(S.upg7&&S.upg7[k]);
const _simStaff=simStaff;
simStaff=function(dt){
  _simStaff(dt);
  const t=S.tok;
  if(has7('self')&&S.open){t.sc=Math.min(3,(t.sc||0)+dt*.15*(1+S.shopLvl*.3));while(t.sc>=1&&S.queue.length){t.sc--;serveCustomer(S.queue[0].id,true)}}
  const sk=staffOf('skladnik');
  if(has7('robot')&&sk.length&&S.eshop&&(S.open||!(S.min<S.openH*60||S.min>=S.closeH*60))){
    t.rb=Math.min(sk.length*2,(t.rb||0)+dt*sk.reduce((a,x)=>a+.07+.014*x.stars,0));
    while(t.rb>=1&&S.orders.length){t.rb--;shipOrder(S.orders[0].id,true)}
  }
};
const _vShop=VIEWS.shop;
VIEWS.shop=function(){
  const h=_vShop();
  const sec=`<h2>🤖 Automatizácia pre veľké firmy</h2><div class="grid gauto">${UP7.map(u=>{const own=has7(u.id),lock=S.level<u.lvl||(u.req==='eshop'&&!S.eshop);
    return `<div class="card ${own?'glow':''} ${lock?'lock':''}">${own?'<span class="tag ok owned">✓ máš</span>':''}<div class="row"><div class="ico">${u.ico}</div><h3 class="grow" style="margin:0">${u.n}</h3></div><p class="small mut">${u.d}</p>
    ${own?'':lock?`<span class="tag">🔒 ${S.level<u.lvl?'od levelu '+u.lvl:'potrebuješ e-shop'}</span>`:`<div class="row"><span class="price grow">${eur(u.cost,0)}</span><button class="btn s p" data-a="buyUp7" data-id="${u.id}" ${S.cash<u.cost?'disabled':''}>Kúpiť</button></div>`}</div>`}).join('')}</div>`;
  const i=h.indexOf('<h2>🏬 Ďalšie pobočky</h2>');return i<0?h+sec:h.slice(0,i)+sec+h.slice(i);
};

// =================== 3) NÁBOR PRE VEĽKÚ FIRMU ===================
ROLES.hr={n:'HR manažér',ico:'📋',gross:2200,max:1,lvl:8,d:'Sám dopĺňa predavačov, skladníkov a dokladačov podľa odporúčaných počtov cez personálnu agentúru (lacnejší poplatok).'};
function cap(){if(H6&&H6.fixCaps)H6.fixCaps();return shopDef().staff}
function canRole(role){const r=ROLES[role];if(r.lvl&&S.level<r.lvl)return false;if(r.req==='eshop'&&!S.eshop)return false;return true}
function roomFor(role){const r=ROLES[role];let n=cap()-S.staff.length;if(r.max)n=Math.min(n,r.max-staffOf(role).length);return Math.max(0,n)}
const pickName=()=>{const m=Math.random()<.55,sn=pick(SURN);return m?pick(NAMES_M)+' '+sn[0]:pick(NAMES_F)+' '+sn[1]};
const EDU7=['Vyučený/á','SŠ s maturitou','SŠ s maturitou','VŠ – Bc.'];
function agencyHire(role,n,feeRate,silent){
  const r=ROLES[role];n=Math.min(n,roomFor(role));if(n<=0)return {n:0,fee:0};
  let fee=0;const hired=[];
  for(let i=0;i<n;i++){
    const stars=rint(2,4),gross=Math.max(930,Math.round(r.gross*(.85+stars*.06)*rnd(.95,1.05)/10)*10);
    fee+=gross*feeRate;
    const st={id:S.seq++,role,name:pickName(),stars,age:rint(20,55),edu:pick(EDU7),gross,wage:r2(gross*(1+ODV)/30),since:S.day};
    S.staff.push(st);hired.push(st);
  }
  book('Nábor',-r2(fee),`Personálna agentúra – ${n}× ${r.n.toLowerCase()}`);
  if(!silent)toast(`Agentúra dodala <b>${n}× ${r.n.toLowerCase()}</b> (poplatok ${eur(fee,0)}).`,'ok','🤝');
  return {n,fee};
}
function need7(){
  const sh=shopDef();
  const arr=sh.traffic*chanMult('shop')*1.3/30*(has7('self')?.75:1);
  const d=S.days.slice(-3),k=Math.max(1,d.length),ord=d.reduce((a,x)=>a+x.orders,0)/k||S.cur.orders;
  return {predavac:Math.max(1,Math.ceil(arr/.11)),skladnik:S.eshop?Math.max(1,Math.ceil(ord/(.11*(has7('robot')?2:1)*1800))):0,dokladac:Math.max(1,Math.ceil(Object.values(S.inv).filter(i=>i.shop).length/25))};
}
function hrTick(){
  if(!staffOf('hr').length||S.set.hrAuto===false)return;
  const nd=need7();let total=0;
  for(const role of ['predavac','skladnik','dokladac']){
    const miss=nd[role]-staffOf(role).length;if(miss<=0)continue;
    const n=Math.min(miss,5);if(S.cash<(S.set.reserve||1000)+n*600)continue;
    total+=agencyHire(role,n,.15,true).n;
  }
  if(total)H6.log(`HR manažér prijal ${total} ${total===1?'človeka':total<5?'ľudí':'ľudí'} cez agentúru.`,'📋');
}
H.hourly.push(hrTick);
function agencyHTML(){
  const roles=Object.keys(ROLES).filter(canRole),sel=U.agR||'predavac',r=ROLES[sel],room=roomFor(sel),nd=need7();
  return `<h2 style="margin-top:0">🏢 Personálna agentúra</h2><p class="small mut">Ľudia nastúpia hneď. Agentúra si vezme 30 % ich prvej hrubej mzdy. Kvalita 2–4 ★.</p>
  <div class="chips" style="flex-wrap:wrap">${roles.map(k=>`<button class="chip ${k===sel?'on':''}" data-a="agR" data-r="${k}">${ROLES[k].ico} ${ROLES[k].n}</button>`).join('')}</div>
  <div class="card" style="padding:12px"><div class="row"><b class="grow">${r.ico} ${r.n}</b><span class="small mut">máš ${staffOf(sel).length}${nd[sel]?` · odporúčané ~${nd[sel]}`:''}</span></div>
   <div class="small mut" style="margin-top:4px">~${eur(r.gross,0)} brutto/mes · voľné miesta: <b>${room}</b>${r.max?` · max. ${r.max}`:''}</div>
   <div class="agrow">${[1,5,10,25,50].map(n=>`<button class="btn s ${n<=room?'p':''}" data-a="agHire" data-n="${n}" ${n>room||S.cash<n*r.gross*.3?'disabled':''}>${n}×<br><span class="tiny">${eur(n*r.gross*.3,0)}</span></button>`).join('')}</div>
   ${nd[sel]&&nd[sel]>staffOf(sel).length&&room?`<button class="btn g w" style="margin-top:8px" data-a="agHire" data-n="${Math.min(room,nd[sel]-staffOf(sel).length)}">Doplniť na odporúčaný počet (+${Math.min(room,nd[sel]-staffOf(sel).length)})</button>`:''}</div>
  ${room===0?'<div class="alert" style="margin-top:10px"><span>📐</span><span>Nemáš voľné miesta – rozšír predajňu alebo prejdi na väčší balík e-shopu.</span></div>':''}`;
}
const _vStaff=VIEWS.staff;
VIEWS.staff=function(){
  let h=_vStaff();
  h=h.replace(/(<button class="btn xs" data-a="cancelRec" data-r="([a-z]+)">)/g,(m,a,role)=>`<button class="btn xs g" data-a="hireAll" data-r="${role}">Zamestnať všetkých</button> `+a);
  const hr=staffOf('hr').length;
  const card=`<div class="card glow" style="margin-bottom:12px"><div class="row wrap"><div class="grow" style="min-width:100%"><b>🏢 Hromadný nábor</b><div class="small mut">Personálna agentúra – 1 až 50 ľudí naraz, bez čakania.${hr?` HR manažér dopĺňa ľudí sám (${S.set.hrAuto===false?'vypnuté':'zapnuté'}).`:' Alebo zamestnaj HR manažéra (od levelu 8) a bude to robiť sám.'}</div></div>
   <button class="btn p" data-a="agency">Otvoriť agentúru</button>${hr?`<button class="btn s" data-a="hrTg">${S.set.hrAuto===false?'Zapnúť HR':'Vypnúť HR'}</button>`:''}</div></div>`;
  const i=h.indexOf('</p>');return i<0?h:h.slice(0,i+4)+card+h.slice(i+4);
};

// =================== 4) TOVAR AUTOMATICKY VŠADE ===================
const _arrive=arrive;
arrive=function(sh){
  _arrive(sh);
  if(S.set.autoEshop===false)return;
  let over=0,eOver=0;
  for(const it of sh.items){
    const iv=S.inv[it.id];if(!iv)continue;
    if(!iv.shop){if(shopCount()<shopDef().types)iv.shop=true;else over++}
    if(S.eshop&&!iv.eshop){if(eshopCount()<pkgDef().limit)iv.eshop=true;else eOver++}
  }
  if(over||eOver)toastT('over7',`${over?`${over} ${over===1?'produkt sa nezmestil':'produktov sa nezmestilo'} do predajne${S.eshop&&!eOver?' – sú len na e-shope':''}. `:''}${eOver?`${eOver} sa nezmestilo na e-shop (limit balíka). `:''}Zváž rozšírenie.`,'warn','⚠️',300);
};

// =================== 5) POBOČKY RASTÚ SO ZNAČKOU ===================
function brandF(){
  const pr=(S.me&&S.me.prest)||0,camps=(S.camps||[]).length;
  return clamp(1+S.level*.06+pr/2000+(S.rating-3)*.15+camps*.08,1,6);
}
H.dayPost.push(()=>{
  const bf=brandF(),cm=has7('central')?.03:0;let add=0;
  for(const b of (S.branches||[])){
    const last=b.hist&&b.hist[b.hist.length-1];if(!last||last.day!==S.day-1)continue;
    const extraRev=last.rev*(bf-1),extra=r2(extraRev*.22+(last.rev+extraRev)*cm);
    if(extra<=0)continue;
    b.bal=r2(b.bal+extra);last.rev=r2(last.rev+extraRev);last.profit=r2(last.profit+extra);add+=extra;
    const dd=S.days[S.days.length-1];if(dd){dd.rev+=extraRev;dd.cogs+=extraRev-extra}
    S.stats.revenue+=extraRev;
  }
  if(S.set.brAuto){let t=0;for(const b of (S.branches||[]))if(b.bal>0){book('Prevod z pobočky',b.bal,`Automatický prevod zisku – ${b.city}`);t+=b.bal;b.bal=0}if(t)H6.log(`Zisk z pobočiek automaticky prevedený: ${eur(t)}`,'🏬')}
});
const _vBr=VIEWS.branches;
if(_vBr)VIEWS.branches=function(){
  const h=_vBr();const bf=brandF();
  const card=`<div class="card" style="margin-bottom:12px"><div class="row wrap"><div class="grow"><b>⭐ Sila tvojej značky: ${bf.toFixed(2)}×</b><div class="small mut">Pobočky predávajú viac, čím vyšší je tvoj level, rating, prestíž a čím viac reklamy beží.${has7('central')?' Centrálny sklad: +3 % marža.':''}</div></div>
   <button data-a="brAutoTg" class="row small" style="gap:8px"><span>Auto prevod zisku denne</span><span class="toggle ${S.set.brAuto?'on':''}"></span></button></div></div>`;
  const i=h.indexOf('<div class="mapw">');return i<0?h:h.slice(0,i)+card+h.slice(i);
};
// školenie vedúceho v detaile pobočky
const _open=openModal;
openModal=function(html,nc){
  if(typeof html==='string'&&html.includes('data-a="bMgrSwap"')){
    const m=html.match(/data-a="bMgrSwap" data-id="(\d+)"/);
    if(m){const b=(S.branches||[]).find(x=>x.id===+m[1]);if(b&&b.mgr.stars<5){const c=3000*b.mgr.stars;html=html.replace('<button class="btn s" data-a="bMgrSwap"',`<button class="btn s" data-a="bTrain" data-id="${b.id}" ${S.cash<c?'disabled':''}>🎓 Školenie vedúceho → ${b.mgr.stars+1}★ (${eur(c,0)})</button><button class="btn s" data-a="bMgrSwap"`)}}
  }
  return _open(html,nc);
};

// =================== 6) PREVÁDZKOVÝ ZISK A HODNOTA FIRMY ===================
const invToday=()=>S.ledger.filter(l=>l.day===S.day&&l.cat==='Investície').reduce((a,l)=>a-l.amt,0);
const _vDash=VIEWS.dash;
VIEWS.dash=function(){
  const h=_vDash(),inv=invToday(),op=S.cur.rev-S.cur.cogs-S.cur.exp+inv;
  return h.replace(/<div class="k">💹 Dnešný zisk<\/div><div class="v (ok|bad)">[^<]*<\/div><div class="d mut">[^<]*<\/div>/,
   `<div class="k">💹 Prevádzkový zisk dnes</div><div class="v ${op>=0?'ok':'bad'}">${eur(op)}</div><div class="d mut">${inv>0?`investície dnes ${eur(inv,0)} zvlášť`:'po nákupe, nájme a mzdách'}</div>`);
};
function valuation7(){
  const d=S.days.slice(-14);
  const invBy={};S.ledger.forEach(l=>{if(l.cat==='Investície')invBy[l.day]=(invBy[l.day]||0)-l.amt});
  const prof=d.map(x=>x.rev-x.cogs-x.exp+(invBy[x.day]||0)).sort((a,b)=>a-b);
  const med=prof.length?prof[Math.floor(prof.length/2)]:0;
  const stock=Object.values(S.inv).reduce((a,i)=>a+(i.qty+i.shelf)*i.cost,0);
  const br=(S.branches||[]).reduce((a,b)=>a+b.invest*.6+Math.max(0,b.bal),0);
  const dbt=S.bank.loans.reduce((a,l)=>a+l.left,0);
  const shopV=SHOPS.slice(1,S.shopLvl+1).reduce((a,s)=>a+s.cost*.5,0);
  return Math.max(1000,Math.max(0,med)*365*5+S.cash+S.bank.sav+stock+br+shopV-dbt);
}
const price7=()=>r2(valuation7()/1e6*(S.ipo.mood||1));
H.dayPost.push(()=>{if(S.ipo&&S.ipo.hist&&S.ipo.hist.length)S.ipo.hist[S.ipo.hist.length-1]=price7()});
const _vInv=VIEWS.invest;
if(_vInv)VIEWS.invest=function(){
  let h=_vInv();if(S.level<3)return h;
  const a=h.indexOf('<h2>🏢'),b=h.indexOf('<h2>💼');if(a<0||b<0)return h;
  const val=valuation7(),pr=price7(),own=S.ipo.own,mood=S.ipo.mood||1;
  const card=`<h2>🏢 ${esc(S.company)} a.s.</h2><div class="card">
   <div class="small mut">Cena akcie ${S.ipo.listed?'(obchoduje sa na burze)':'(vnútorná hodnota)'}</div><div class="price" style="font-size:28px">${eur(pr)}</div>
   <div class="sep"></div>
   <div class="row small"><span class="grow mut">Hodnota firmy (1 000 000 akcií)</span><b>${eur(val,0)}</b></div>
   <div class="row small"><span class="grow mut">Tvoj podiel</span><b>${Math.round(own*100)} %</b></div>
   <div class="row small"><span class="grow mut">Hodnota tvojho podielu</span><b class="ok">${eur(val*own,0)}</b></div>
   <div class="small mut" style="margin-top:8px">Počíta sa z bežného (stredného) prevádzkového zisku za 14 dní × 365 × 5 + majetok firmy − dlhy. Rekordné dni ani investície ju už nenafukujú.</div>
   <div class="sep"></div>
   ${!S.ipo.listed?(S.level<8||val<250000?'<span class="tag">🔒 IPO od levelu 8 a hodnoty firmy 250 000 €</span>':`<div class="row wrap">${[10,20,30].map(x=>`<button class="btn s p" data-a="ipo7" data-v="${x}">IPO – predať ${x} % (${eur(val*x/100*.93,0)})</button>`).join('')}</div><div class="tiny mut" style="margin-top:6px">Banka si za IPO vezme 7 %.</div>`)
    :`<div class="row wrap">${own>.51?`<button class="btn s" data-a="sh7" data-v="sell">Predať 5 % (${eur(val*.05*mood*.97,0)})</button>`:'<span class="tag">Musíš si nechať aspoň 51 %</span>'}${own<1?`<button class="btn s p" data-a="sh7" data-v="buy">Spätne odkúpiť 5 % (${eur(Math.min(.05,1-own)*val*mood*1.02,0)})</button>`:''}</div>`}</div>`;
  return h.slice(0,a)+card+h.slice(b);
};

// =================== akcie ===================
Object.assign(A,{
  buyUp7:d=>{const u=UP7.find(x=>x.id===d.id);if(!u||S.cash<u.cost||has7(u.id))return;book('Investície',-u.cost,'Automatizácia: '+u.n);S.upg7[u.id]=true;confetti();sfx('lvl');toast(`Nainštalované: <b>${u.n}</b>`,'vi','🏗️');save();render()},
  agency:()=>{U.agR=U.agR||'predavac';openModal(agencyHTML())},
  agR:d=>{U.agR=d.r;openModal(agencyHTML())},
  agHire:d=>{const r=ROLES[U.agR],n=+d.n;if(S.cash<n*r.gross*.3)return toast('Na poplatok agentúre nemáš peniaze.','bad','💸');agencyHire(U.agR,n,.3);save();openModal(agencyHTML());render()},
  hireAll:d=>{const rc=S.recruit[d.r];if(!rc||!rc.cands)return;let n=0;
    for(const c of rc.cands.slice()){if(roomFor(d.r)<=0)break;S.staff.push({id:c.id,role:c.role,name:c.name,stars:c.stars,age:c.age,edu:c.edu,gross:c.gross,wage:r2(c.gross*(1+ODV)/30),since:S.day});rc.cands=rc.cands.filter(x=>x!==c);n++}
    if(!rc.cands.length)delete S.recruit[d.r];
    toast(n?`Zamestnal si ${n}× ${ROLES[d.r].n.toLowerCase()}.`:'Nemáš voľné miesta.',n?'ok':'warn','🤝');save();render()},
  hrTg:()=>{S.set.hrAuto=S.set.hrAuto===false;render()},
  brAutoTg:()=>{S.set.brAuto=!S.set.brAuto;render()},
  bTrain:d=>{const b=S.branches.find(x=>x.id===+d.id);if(!b||b.mgr.stars>=5)return;const c=3000*b.mgr.stars;if(S.cash<c)return;
    book('Investície',-c,`Školenie vedúceho – pobočka ${b.city}`);b.mgr.stars++;toast(`${esc(b.mgr.name)} absolvoval(a) školenie – teraz ${b.mgr.stars}★.`,'ok','🎓');save();A.bOpen({id:String(b.id)})},
  ipo7:d=>{const p=+d.v/100,val=valuation7(),get=r2(val*p*.93);if(!confirm(`Vstúpiť na burzu a predať ${d.v} % firmy za ${eur(get,0)}?`))return;
    book('Emisia akcií',get,`IPO – predaj ${d.v} % akcií`);S.ipo.listed=true;S.ipo.own=r2(1-p);confetti();sfx('lvl');toast(`${esc(S.company)} je na burze! Získal si ${eur(get,0)}.`,'vi','🔔');save();render()},
  sh7:d=>{const val=valuation7(),mood=S.ipo.mood||1;
    if(d.v==='sell'){if(S.ipo.own-.05<.51)return;const get=r2(val*.05*mood*.97);book('Emisia akcií',get,'Predaj 5 % akcií');S.ipo.own=r2(S.ipo.own-.05);floatCash(get)}
    else{const x=Math.min(.05,1-S.ipo.own),c=r2(x*val*mood*1.02);if(S.cash<c)return toast('Nemáš dosť peňazí.','bad','💸');book('Odkúpenie akcií',-c,`Spätný odkup ${Math.round(x*100)} % akcií`);S.ipo.own=r2(S.ipo.own+x)}
    save();render()},
});

// =================== nastavenia, verzia, stav ===================
const _vSet=VIEWS.set;
VIEWS.set=function(){
  let h=_vSet().replace(/v0\.6/g,'v'+V).replace(/\(Update 6\)/,'(Update 7)');
  if(window.TI_LOG)h=h.replace(/(Aktuálna verzia <b>v[\d.]+<\/b><br><span class="small mut">)[^<]*/,'$1'+window.TI_LOG[0].d);
  return h.replace('<h2>🔔 Upozornenia</h2>',`<h2>📦 Nový tovar</h2><div class="card"><button class="row" data-a="setT2" data-k="autoEshop" style="width:100%;text-align:left"><span class="grow">Dorazený tovar automaticky vystaviť na e-shop aj v predajni</span><span class="toggle ${S.set.autoEshop!==false?'on':''}"></span></button></div><h2>🔔 Upozornenia</h2>`);
};
if(window.TI_LOG&&!window.TI_LOG.some(x=>x.v===V))window.TI_LOG.unshift({v:V,d:'1. 12. 2026 · 22:30',t:'Update 7 – Veľká firma',items:[
 ['🏢','Personálna agentúra – 1 až 50 ľudí naraz, bez čakania (poplatok 30 % prvej mzdy).'],
 ['📋','HR manažér – sám dopĺňa predavačov, skladníkov a dokladačov podľa potreby.'],
 ['✅','Pri bežnom nábore tlačidlo „Zamestnať všetkých“.'],
 ['⚖️','Rozumný dopyt – reklamy a bonusy sa už nenásobia donekonečna. Zákazníkov a objednávok je toľko, že ich zvládneš rozumným tímom.'],
 ['🧾','Samoobslužné pokladne a 🤖 robotický sklad pre veľké firmy.'],
 ['📦','Dorazený tovar sa sám vystaví na e-shop aj v predajni. Keď sa nezmestí, upozorní ťa.'],
 ['🏬','Pobočky rastú so silou tvojej značky (level, rating, prestíž, reklama). Centrálny sklad, školenie vedúcich a automatický prevod zisku.'],
 ['💹','Na Prehľade prevádzkový zisk zvlášť od investícií – rozšírenie už nevyzerá ako strata.'],
 ['📈','Hodnota firmy na burze sa počíta z bežných dní, nie z rekordov.'],
]});
const _rs=renderStart;renderStart=function(){_rs();const t=document.querySelector('#start .tag.vi');if(t)t.textContent='v'+V};
const _un=updateNav;updateNav=function(f){_un(f);const t=document.querySelector('#side .tiny');if(t)t.textContent='v'+V+' · ukladá sa automaticky'};
H.ensure.push(s=>{s.upg7=s.upg7||{};if(s.set.autoEshop===undefined)s.set.autoEshop=true;if(s.set.brAuto===undefined)s.set.brAuto=false});
if(S){H.ensure.forEach(fn=>fn(S));render()}else renderStart();
})();
