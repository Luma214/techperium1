/* =====================================================================
   TechImpérium – UPDATE 4  (verzia 0.5)
   Časť A: základ, opravy, recenzie, menej klikania, zásoby
   ===================================================================== */
(function(){
'use strict';
const H=window.U4={hourly:[],dayPre:[],dayPost:[],ensure:[],V:'0.5'};
const MPS=0.4,SPD=3600;

// ---------- spoločné pomôcky ----------
H.has=k=>!!(S.upg&&S.upg[k]);
H.totOf=id=>{const i=S.inv[id];return i?i.qty+i.shelf:0};
H.incoming=id=>{let n=0;for(const s of S.shipments)for(const i of s.items)if(i.id===id)n+=i.qty;return n};
H.supOf=id=>{const p=P[id];if(!p)return null;return SUPPLIERS.find(s=>s.cats==='ref'?p.r:(!p.r&&s.cats.includes(p.cat)))};
H.mine=()=>Object.keys(S.inv).filter(id=>P[id]&&(S.inv[id].shop||S.inv[id].eshop||H.totOf(id)>0));
H.odLim=()=>1000+S.level*1000;
H.plural=(n,a,b,c)=>n===1?a:n>=2&&n<=4?b:c;
H.afterHours=()=>S.min<S.openH*60||S.min>=S.closeH*60;
const SIZE={software:0,mouse:.4,mousepad:.3,earbuds:.3,game:.25,ram:.3,cpu:.35,ssd:.25,hdd:.6,watch:.35,controller:.5,fan:.4,keyboard:1.1,headphones:.9,speakers:1.2,mb:1.1,gpu:1.6,psu:1.3,cooler:1,phone:.6,tablet:.9,joystick:2.2,appliance:2.8,console:2.4,case:4.5,monitor:3.8,laptop:2,tv:16,pcbuild:9,brand:.5};
H.shipCost=function(sup,items){
  const digital=sup.id==='softlic';
  const units=items.reduce((a,i)=>a+i.qty,0),value=items.reduce((a,i)=>a+i.cost*i.qty,0);
  let hd=items.reduce((a,i)=>a+(SIZE[getP(i.id).cat]??1)*i.qty,0);
  if(units>=50)hd*=.8;else if(units>=20)hd*=.9;
  return digital?0:r2(5.9+hd+(value<150?4.9:0)+value*.003);
};
H.order=function(sup,items,label){
  const sub=r2(items.reduce((a,i)=>a+i.cost*i.qty,0)),cnt=items.reduce((a,i)=>a+i.qty,0),sh=H.shipCost(sup,items);
  book('Nákup tovaru',-sub,`${label||'Objednávka'} – ${sup.n} (${cnt} ks)`);
  if(sh>0)book('Doprava',-sh,`Doprava a manipulácia – ${sup.n}`);
  const dur=(rnd(sup.ship[0],sup.ship[1])+Math.min(120,cnt*1.5))*(staffOf('logistik').length?.8:1);
  S.shipments.push({id:S.seq++,sup:sup.id,items,start:Date.now(),eta:Date.now()+dur*1000,express:false});
  S.stats.purchases++;
  return sub+sh;
};
H.orderTotal=(sup,items)=>items.reduce((a,i)=>a+i.cost*i.qty,0)+H.shipCost(sup,items);
H.netWorth=function(){
  const stock=Object.values(S.inv).reduce((a,i)=>a+(i.qty+i.shelf)*i.cost,0);
  const br=(S.branches||[]).reduce((a,b)=>a+b.invest*.6+Math.max(0,b.bal),0);
  const port=Object.entries(S.port||{}).reduce((a,[s,h])=>a+(h.q||0)*((S.mk2&&S.mk2[s])?S.mk2[s].p:0),0);
  const shop=SHOPS.slice(1,S.shopLvl+1).reduce((a,s)=>a+s.cost*.5,0)+Object.keys(S.upg||{}).length*800;
  const dbt=(S.bank?S.bank.loans:[]).reduce((a,l)=>a+l.left,0);
  return S.cash+(S.bank?S.bank.sav:0)+stock+br+port+shop-dbt;
};

// ---------- CSS ----------
const css=document.createElement('style');
css.textContent=`
@media (max-width:700px){.g2.m1{grid-template-columns:1fr!important}}
.meter>span:last-child{white-space:nowrap}
.minctl{display:flex;align-items:center;gap:8px;width:100%;margin-top:4px;font-size:12px;color:var(--mut)}
.row:has(>.minctl){flex-wrap:wrap}
.minctl .step button{width:26px;height:26px;font-size:15px}.minctl .step span{min-width:24px;font-size:13px}
.rev{padding:9px 0;border-bottom:1px solid var(--line);font-size:13px}
.rev .st{color:var(--gold);letter-spacing:1px}
.msg{border-left:4px solid var(--acc2)}
.msg.unread{box-shadow:0 0 0 1px rgba(139,92,246,.4)}
.mapw{position:relative;background:linear-gradient(180deg,#0f1a30,#0b1324);border:1px solid var(--line);border-radius:var(--r);padding:10px;margin-bottom:14px}
.badge-ach{display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 6px;border-radius:14px;background:var(--panel);border:1px solid var(--line);text-align:center;font-size:11.5px;font-weight:700}
.badge-ach.off{opacity:.35;filter:grayscale(1)}
.badge-ach .bi{font-size:28px}
.rankbar{height:10px;border-radius:8px;background:var(--line);overflow:hidden}.rankbar>i{display:block;height:100%;background:linear-gradient(90deg,#facc15,#f59e0b)}
`;
document.head.appendChild(css);

// ---------- 1) pomalší postup ----------
const _addXP=addXP;
addXP=function(n){_addXP(Math.max(1,Math.round(n*.4)))};

// ---------- 2) recenzie a reklamácie (rating sa dá aj stratiť) ----------
const RT={5:['Super obchod, všetko rýchlo a ochotne.','Výborná cena, určite prídem znova!','Spokojnosť, odporúčam.','Profesionálny prístup, tovar v poriadku.'],
 4:['Dobré, len trochu drahšie ako inde.','Spokojný, ale čakal som dlhšie.','V poriadku, nič extra.'],
 3:['Priemer. Cena mohla byť nižšia.','Nič moc, ale funguje to.','Dlho som čakal pri pokladni.'],
 2:['Predražené. Inde to majú lacnejšie.','Tovar mal chybu, musel som reklamovať.','Nemali na sklade, čo som chcel.'],
 1:['Hrozná skúsenosť, nikto ma neobslúžil!','Objednávka zrušená, peniaze vrátili až po týždni.','Už nikdy viac.']};
function addRev(s,pid){
  S.revs=S.revs||[];
  S.revs.push({s,t:pick(RT[s]),pid:pid||null,day:S.day});
  if(S.revs.length>150)S.revs.shift();
}
H.addRev=addRev;
const _doSale=doSale;
doSale=function(pid,qty,price,cost,ch){
  _doSale(pid,qty,price,cost,ch);
  const p=getP(pid);
  // reklamácie
  for(let i=0;i<qty;i++){if(p.cat!=='software'&&Math.random()<(p.r?.05:.015))(S.claims=S.claims||[]).push({pid,price,cost,day:S.day+rint(1,2)})}
  if(Math.random()>.35)return;
  let s=5;const r=price/p.price;
  if(r>1.03)s--;if(r>1.12)s--;if(r>1.25)s--;
  if(Math.random()<.16)s--;if(Math.random()<.05)s-=2;
  if(p.r&&Math.random()<.2)s--;
  if(ch==='shop'&&S.queue.length>5&&Math.random()<.5)s--;
  if(staffOf('upratovac').length&&s<5&&Math.random()<.25)s++;
  addRev(clamp(s,1,5),pid);
};
function recalcRating(){
  const R=S.revs||[];if(R.length<15)return;
  const last=R.slice(-100),avg=last.reduce((a,x)=>a+x.s,0)/last.length;
  S.rating=r2(clamp(avg,1,5));
}
H.hourly.push(recalcRating);
// stratení zákazníci a zrušené objednávky = zlé recenzie
const _simShop=simShop;
simShop=function(dt){const l=S.stats.lost;_simShop(dt);const d=S.stats.lost-l;for(let i=0;i<d;i++)if(Math.random()<.2)addRev(Math.random()<.5?1:2)};
function processClaims(){
  const due=(S.claims||[]).filter(c=>c.day<=S.day);if(!due.length)return;
  S.claims=S.claims.filter(c=>c.day>S.day);
  let sum=0,back=0;
  for(const c of due){book('Reklamácie',-c.price,`Reklamácia – ${getP(c.pid)?getP(c.pid).name:'tovar'}`);sum+=c.price;
    if(Math.random()<.5&&getP(c.pid)){inv(c.pid).qty+=1;back++}else{S.cur.exp+=0}
    if(Math.random()<.5)addRev(2,c.pid)}
  toast(`Reklamácie: ${due.length} ks, vrátil si ${eur(sum)}. ${back?back+' ks sa opravilo a vrátilo na sklad.':''}`,'warn','🔧');
}
H.dayPre.push(processClaims);
EXP_CATS.add('Reklamácie');

// ---------- 3) menej klikania: dlhšie termíny a trpezlivosť ----------
const ORDER_DL2=900,PAT2=75;
newOrder=function(id,iv,p){
  const q=(iv.price<80&&iv.qty>=2&&Math.random()<.2)?2:1;
  iv.qty-=q;
  const m=Math.random()<.5,sn=pick(SURN);
  S.orders.push({id:S.seq++,pid:id,qty:q,price:iv.price,cost:iv.cost,name:(m?pick(NAMES_M)+' '+sn[0]:pick(NAMES_F)+' '+sn[1]),city:pick(CITIES),T:S.T,dl:S.T+ORDER_DL2});
  S.cur.orders++;H.pendOrd=(H.pendOrd||0)+1;dirty();
};
let lastFl=0;
setInterval(()=>{
  if(!S||!H.pendOrd||Date.now()-lastFl<15000)return;
  if(S.set.nOrders!==false){const n=H.pendOrd;toast(n===1?'Nová objednávka na e-shope':`${n} ${H.plural(n,'nová objednávka','nové objednávky','nových objednávok')} na e-shope`,'vi','🛒');sfx('order')}
  H.pendOrd=0;lastFl=Date.now();
},1000);
const _simEshop=simEshop;
simEshop=function(dt){
  // nočné objednávky: po otvorení je na ne 15 minút (nie 5)
  for(const o of S.orders)if(!o.fx){o.fx=1;if(o.dl-o.T>ORDER_DL2+5)o.dl+=600}
  // skladníci teraz pracujú rýchlejšie
  const sk=staffOf('skladnik');
  if(sk.length&&S.eshop&&(!H.afterHours()||S.open)){S.tok.pk4=Math.min(sk.length*2,(S.tok.pk4||0)+dt*sk.reduce((a,x)=>a+.03+.006*x.stars,0));while(S.tok.pk4>=1&&S.orders.length){S.tok.pk4--;shipOrder(S.orders[0].id,true)}}
  const lo=S.stats.ordersLost;
  _simEshop(dt);
  const d=S.stats.ordersLost-lo;for(let i=0;i<d;i++)if(Math.random()<.3)addRev(Math.random()<.5?1:2);
  S.h4=(S.h4||0)+dt;
  while(S.h4>=150){S.h4-=150;H.hourly.forEach(f=>{try{f()}catch(e){console.error(e)}})}
};
spawnCustomer=function(){
  const list=Object.entries(S.inv).filter(([,i])=>i.shop&&i.shelf>0);
  if(!list.length){if(Object.values(S.inv).some(i=>i.shop)){S.stats.lost++;toastT('empty','Do predajne prišiel zákazník, ale regály sú prázdne!','warn','🫙')}return}
  let tot=0;const w=list.map(([id])=>{const v=prodMult(getP(id));tot+=v;return v});
  let x=Math.random()*tot,k=0;for(;k<w.length-1;k++){x-=w[k];if(x<=0)break}
  const [pid,iv]=list[k],p=getP(pid),r=iv.price/p.price;
  const ch=Math.min(.97,(priceF(r)*.88+sellerBonus())*(H.has('terminal')?1:.88));
  if(Math.random()>ch){if(r>1.08)toastT('pricey',`Zákazníkovi sa zdal <b>${esc(p.name)}</b> drahý (${eur(iv.price)}).`,'warn','💸');return}
  if(S.queue.length>=QUEUE_MAX+(H.has('cashdesk2')?4:0)){S.stats.lost++;toastT('qfull','Pri pokladni je plno, zákazník odišiel.','warn','🚶');return}
  iv.shelf--;const pt=PAT2*(H.has('ac')?1.4:1)*(staffOf('upratovac').length?1.25:1);
  S.queue.push({id:S.seq++,pid,price:iv.price,cost:iv.cost,ico:pick(CUSTOMERS),until:S.T+pt,pt});
  if(!staffOf('predavac').length&&S.set.nCust!==false){sfx('bell');toastT('cust','Pri pokladni čaká zákazník!','','🛎️',20)}
  dirty();
};

// ---------- 4) minimálna zásoba a auto-doobjednávanie ----------
function autoMin(){
  if(S.set.autoMin===false)return;
  const by={};
  for(const [id,iv] of Object.entries(S.inv)){
    if(!iv.min||!P[id])continue;
    const sup=H.supOf(id);if(!sup||S.level<sup.lvl)continue;
    const have=H.totOf(id)+H.incoming(id);
    if(have<iv.min){const q=Math.max(iv.min,iv.min*2-have);(by[sup.id]=by[sup.id]||{sup,items:[]}).items.push({id,qty:q,cost:buyPrice(P[id],sup,q)})}
  }
  let n=0,spent=0;
  for(const g of Object.values(by)){
    const t=H.orderTotal(g.sup,g.items);
    if(S.cash-t<(S.set.reserve||1000)){toastT('minres','Automatické doobjednanie čaká – na účte by ti neostala rezerva.','warn','💸',120);continue}
    spent+=H.order(g.sup,g.items,'Auto-doobjednanie');n+=g.items.length;
  }
  if(n){toast(`🔁 Automaticky doobjednané: ${n} ${H.plural(n,'produkt','produkty','produktov')} za ${eur(spent)}.`,'vi','🔁');dirty()}
}
H.hourly.push(autoMin);
// upozornenie vopred: čo dôjde skôr, než stihne prísť nový tovar
function warnLow(){
  const ids=H.mine().filter(id=>{const t=H.totOf(id),inc=H.incoming(id);if(t===0||inc)return false;const perH=((S.ps&&S.ps[id])||0)/2.5/12;return perH>0&&t<perH*2.5});
  if(ids.length)toastT('warnlow',`Čoskoro dôjde: <b>${ids.slice(0,3).map(id=>esc(P[id].name)).join(', ')}</b>${ids.length>3?' a ďalšie':''}. Objednaj včas – doručenie trvá pár minút.`,'warn','⏳',300);
}
H.hourly.push(warnLow);

// ---------- 5) pravidelné dodávky ----------
function runSubs(){
  const by={};
  for(const sb of (S.subs||[])){const sup=H.supOf(sb.pid);if(!sup)continue;(by[sup.id]=by[sup.id]||{sup,items:[]}).items.push({id:sb.pid,qty:sb.qty,cost:r2(buyPrice(P[sb.pid],sup,sb.qty)*.97)})}
  let spent=0,n=0;
  for(const g of Object.values(by)){if(S.cash-H.orderTotal(g.sup,g.items)<-H.odLim())continue;spent+=H.order(g.sup,g.items,'Pravidelná dodávka');n++}
  if(n)toast(`📅 Pravidelné dodávky objednané (${eur(spent)}). Dorazia počas noci.`,'','📅');
}
H.dayPost.push(runSubs);

// ---------- deň: háčiky ----------
const _endDay=endDay;
endDay=function(){
  H.dayPre.forEach(f=>{try{f()}catch(e){console.error(e)}});
  _endDay();
  if(!S)return;
  H.dayPost.forEach(f=>{try{f()}catch(e){console.error(e)}});
};

// ---------- nové úlohy ----------
[
 {id:'lvl15',n:'Dosiahni level 15',r:8000,c:s=>s.level>=15},
 {id:'job5',n:'Splň 5 zákaziek na PC',r:3000,c:s=>(s.stats.jobs||0)>=5},
 {id:'br1',n:'Otvor prvú pobočku',r:5000,c:s=>(s.branches||[]).length>=1},
 {id:'rate45',n:'Maj hodnotenie aspoň 4,5 ★ (z 40+ recenzií)',r:2500,c:s=>(s.revs||[]).length>=40&&s.rating>=4.5},
 {id:'b2b3',n:'Splň 3 firemné zákazky',r:6000,c:s=>(s.stats.b2b||0)>=3},
 {id:'brand1',n:'Uveď na trh vlastný produkt',r:5000,c:s=>(s.own||[]).length>=1},
 {id:'comp1',n:'Kúp konkurenta',r:15000,c:s=>(s.compBought||[]).length>=1},
 {id:'br5',n:'Maj 5 pobočiek',r:25000,c:s=>(s.branches||[]).length>=5},
 {id:'ipo',n:'Vstúp na burzu',r:20000,c:s=>!!(s.ipo&&s.ipo.listed)},
 {id:'lvl20',n:'Dosiahni level 20',r:20000,c:s=>s.level>=20},
 {id:'rev1m',n:'Celkové tržby 1 000 000 €',r:30000,c:s=>s.stats.revenue>=1e6},
 {id:'br10',n:'Maj 10 pobočiek',r:60000,c:s=>(s.branches||[]).length>=10},
 {id:'lvl25',n:'Dosiahni level 25',r:50000,c:s=>s.level>=25},
 {id:'rev10m',n:'Celkové tržby 10 000 000 €',r:150000,c:s=>s.stats.revenue>=1e7},
].forEach(m=>{if(!MISSIONS.some(x=>x.id===m.id))MISSIONS.push(m)});

// ---------- VIEW: sklad – min. zásoba a pravidelná dodávka ----------
const _vInv=VIEWS.inv;
VIEWS.inv=function(){
  let h=_vInv();
  h=h.replace(/(<button class="row small[^"]*" style="gap:7px" data-a="tgl" data-id="([^"]+)" data-k="eshop">[\s\S]*?E-shop<\/button>)/g,(m,a,id)=>{
    const iv=S.inv[id];if(!iv||!P[id])return a;
    const sub=(S.subs||[]).find(x=>x.pid===id);
    return a+`<div class="minctl"><span title="Minimálna zásoba – pod ňou sa tovar objedná sám">🔁 min</span><div class="step"><button data-a="minQ" data-id="${id}" data-d="-1">−</button><span>${iv.min||0}</span><button data-a="minQ" data-id="${id}" data-d="1">+</button></div><button class="btn xs ${sub?'p':''}" data-a="subOpen" data-id="${id}">📅${sub?' '+sub.qty:''}</button></div>`;
  });
  return h.replace('<div class="chips">',`<div class="small mut" style="margin:-4px 0 10px">🔁 <b>min</b> = minimálna zásoba. Keď klesne pod ňu, tovar sa objedná automaticky (${S.set.autoMin===false?'<span class="bad">vypnuté v Nastaveniach</span>':'zapnuté'}). 📅 = pravidelná denná dodávka (−3 %).</div><div class="chips">`);
};
// nákup – zoznam pravidelných dodávok
const _vBuy=VIEWS.buy;
VIEWS.buy=function(){
  let h=_vBuy();if(U.sup||!(S.subs||[]).length)return h;
  const card=`<div class="card" style="margin-bottom:14px"><h3>📅 Pravidelné dodávky</h3><div class="small mut" style="margin-bottom:6px">Objednajú sa každú noc o polnoci so zľavou 3 %.</div>${S.subs.map(sb=>`<div class="row small" style="padding:5px 0"><span class="grow">${sb.qty}× ${esc(P[sb.pid].name)}</span><button class="btn xs" data-a="subOpen" data-id="${sb.pid}">Upraviť</button></div>`).join('')}</div>`;
  const i=h.indexOf('<div class="grid gauto">');return i<0?h:h.slice(0,i)+card+h.slice(i);
};
function subHTML(id){
  const p=P[id],sub=(S.subs||[]).find(x=>x.pid===id),q=U.subq;
  const sup=H.supOf(id),c=sup?r2(buyPrice(p,sup,q)*.97):0;
  return `<h2 style="margin-top:0">📅 Pravidelná dodávka</h2><p class="small"><b>${esc(p.name)}</b></p>
  <p class="small mut">Každú noc o polnoci sa automaticky objedná zvolený počet kusov so zľavou 3 %. Ráno ich máš na sklade.</p>
  <div class="row" style="margin:12px 0"><span class="grow">Kusov denne</span><div class="step"><button data-a="subQ" data-d="-5">−5</button><button data-a="subQ" data-d="-1">−</button><span>${q}</span><button data-a="subQ" data-d="1">+</button><button data-a="subQ" data-d="5">+5</button></div></div>
  <div class="row small"><span class="grow mut">Cena za kus</span><b>${eur(c)}</b></div><div class="row small"><span class="grow mut">Denne spolu (bez dopravy)</span><b>${eur(c*q)}</b></div>
  <div class="row" style="margin-top:14px">${sub?'<button class="btn r" data-a="subDel">Zrušiť dodávku</button>':''}<button class="btn p grow" data-a="subSave" ${q>0?'':'disabled'}>${sub?'Uložiť':'Nastaviť dodávku'}</button></div>`;
}
Object.assign(A,{
  minQ:d=>{const iv=inv(d.id);iv.min=Math.max(0,(iv.min||0)+(+d.d)*(iv.min>=10&&Math.abs(+d.d)===1?1:1));render()},
  subOpen:d=>{U.subid=d.id;const sb=(S.subs||[]).find(x=>x.pid===d.id);U.subq=sb?sb.qty:5;openModal(subHTML(d.id))},
  subQ:d=>{U.subq=Math.max(0,U.subq+(+d.d));openModal(subHTML(U.subid))},
  subSave:()=>{S.subs=S.subs||[];const sb=S.subs.find(x=>x.pid===U.subid);if(sb)sb.qty=U.subq;else S.subs.push({pid:U.subid,qty:U.subq});closeModal();toast('Pravidelná dodávka nastavená.','ok','📅');save();render()},
  subDel:()=>{S.subs=(S.subs||[]).filter(x=>x.pid!==U.subid);closeModal();render()},
});

// ---------- nastavenia ----------
const _vSet=VIEWS.set;
VIEWS.set=function(){
  let h=_vSet().replace(/v0\.4/g,'v'+H.V).replace(/\(Update 3\)/,'(Update 4)');
  if(window.TI_LOG&&window.TI_LOG[1])h=h.split(window.TI_LOG[1].d).join(window.TI_LOG[0].d);
  const tg=(k,t,def)=>`<button class="row" data-a="setT2" data-k="${k}" style="width:100%;text-align:left"><span class="grow">${t}</span><span class="toggle ${(S.set[k]===undefined?def:S.set[k])?'on':''}"></span></button>`;
  return h.replace('<h2>🔔 Upozornenia</h2>',`<h2>🔁 Zásoby</h2><div class="card"><div class="list">${tg('autoMin','Automaticky doobjednávať tovar pod minimálnou zásobou',true)}
   <div class="row"><span class="grow">Rezerva na účte, ktorú auto-nákup nemíňa</span><div class="step"><button data-a="resQ" data-d="-500">−</button><span style="min-width:70px">${eur(S.set.reserve||1000,0)}</span><button data-a="resQ" data-d="500">+</button></div></div></div></div><h2>🔔 Upozornenia</h2>`);
};
Object.assign(A,{
  setT2:d=>{S.set[d.k]=S.set[d.k]===undefined?false:!S.set[d.k];render()},
  resQ:d=>{S.set.reserve=Math.max(0,(S.set.reserve||1000)+(+d.d));render()},
});

// ---------- stav ----------
H.ensure.push(s=>{
  s.revs=s.revs||[];s.claims=s.claims||[];s.subs=s.subs||[];
  if(s.set.autoMin===undefined)s.set.autoMin=true;
  if(!s.set.reserve)s.set.reserve=1000;
  s.stats.jobs=s.stats.jobs||0;s.stats.b2b=s.stats.b2b||0;
  // existujúci hráči: rating sa bude odteraz počítať z recenzií
  if(!s.u4){s.u4=true;if(s.rating>4.6)s.rating=4.6}
});
const _enterGame=enterGame;
enterGame=function(f){H.ensure.forEach(fn=>fn(S));_enterGame(f)};
})();
/* TechImpérium – UPDATE 4 – Časť B: konkurencia, zákazky, správy, B2B, novinky */
(function(){
'use strict';
const H=window.U4;

// =================== KONKURENCIA ===================
const CNAMES=[['MegaElektro','🏬'],['LacnéPC.sk','💸'],['TechKing','👑'],['ElektroBum','💥'],['ByteMarket','🛒'],['GigaShop','🧲']];
function newComp(){
  const used=new Set((S.comp||[]).map(c=>c.n).concat(S.compBought||[]));
  const c=CNAMES.find(x=>!used.has(x[0]))||[('Konkurent '+rint(2,99)),'🏪'];
  return {id:S.seq++,n:c[0],ico:c[1],str:r2(rnd(.7,1.2)),pidx:r2(rnd(.92,1.04)),promo:null,since:S.day};
}
function avgRatio(){
  const l=Object.entries(S.inv).filter(([id,i])=>(i.shop||i.eshop)&&getP(id));
  if(!l.length)return 1;return l.reduce((a,[id,i])=>a+i.price/getP(id).price,0)/l.length;
}
function myScore(){return (S.rating/4)*Math.pow(1/avgRatio(),2)*Math.pow(shopDef().traffic,.3)*(1+(S.compBonus||0))}
function compScore(c){return c.str*Math.pow(1/c.pidx,2)}
H.share=function(){if(!(S.comp||[]).length)return 1;const m=myScore();return m/(m+S.comp.reduce((a,c)=>a+compScore(c),0))};
function compF(){if(!(S.comp||[]).length)return 1;return .6+.8*H.share()+(S.compBonus||0)}
const _chanMult=chanMult;
chanMult=function(ch){return _chanMult(ch)*compF()};
const _prodMult=prodMult;
prodMult=function(p){let m=_prodMult(p);for(const c of (S.comp||[]))if(c.promo&&c.promo.until>=S.day&&c.promo.cat===p.cat)m*=.65;return m};
function compDay(){
  if(S.day<3)return;
  if(!S.comp)S.comp=[];
  if(S.comp.length<3&&(S.day>=(S.compNext||0))){S.comp.push(newComp());S.compNext=S.day+12;const c=S.comp[S.comp.length-1];
    inbox({type:'info',title:`${c.ico} Nový konkurent: ${c.n}`,text:`V meste otvoril predajňu ${c.n}. Bude ti brať zákazníkov – sleduj ceny a rating. Viac v sekcii Konkurencia.`})}
  for(const c of S.comp){
    c.str=r2(clamp(c.str+rnd(-.03,.06)+(S.day>30?.01:0),.4,2.6));
    c.pidx=r2(clamp(c.pidx+rnd(-.02,.02),.86,1.1));
    if((!c.promo||c.promo.until<S.day)&&Math.random()<.22){
      const cat=pick(['gpu','cpu','phone','laptop','console','headphones','monitor','tv','earbuds','mouse','keyboard']);
      c.promo={cat,until:S.day+1};
      inbox({type:'info',title:`${c.ico} ${c.n} má akciu`,text:`${c.n} zlacnil ${CATS[cat].n.toLowerCase()} o 15 %. Dnes a zajtra u teba záujem o ne klesne. Môžeš zľaviť alebo počkať.`});
    }
  }
}
H.dayPost.push(compDay);
function buyoutCost(c){return Math.round(c.str*90000*(1+S.day/40)/1000)*1000}
function viewComp(){
  if(!(S.comp||[]).length&&!(S.compBought||[]).length)return `<h1>🥊 Konkurencia</h1><div class="empty"><div class="e">🏙️</div>Zatiaľ máš mesto pre seba. Konkurenti sa objavia čoskoro.</div>`;
  const sh=H.share(),ar=avgRatio();
  return `<h1>🥊 Konkurencia</h1><p class="sub">Konkurenti ti berú zákazníkov v predajni aj na e-shope. Tvoj podiel na trhu závisí od tvojho hodnotenia, cien a veľkosti predajne.</p>
  <div class="card"><div class="row"><b class="grow">Tvoj podiel na trhu</b><span class="price">${Math.round(sh*100)} %</span></div>
   <div class="bar" style="height:12px;margin:8px 0"><i style="width:${sh*100}%"></i></div>
   <div class="small mut">Vplyv na dopyt: <b class="${compF()>=1?'ok':'warn'}">${Math.round((compF()-1)*100)>=0?'+':''}${Math.round((compF()-1)*100)} %</b> · tvoje ceny sú v priemere na ${Math.round(ar*100)} % trhovej ceny · hodnotenie ${S.rating.toFixed(2)} ★</div>
   <div class="small mut" style="margin-top:6px">💡 Nižšie ceny a lepšie recenzie = väčší podiel. Kúpou konkurenta získaš jeho zákazníkov natrvalo.</div></div>
  <h2>🏪 Konkurenti v meste</h2>
  <div class="list">${(S.comp||[]).map(c=>{const cs=compScore(c),tot=myScore()+S.comp.reduce((a,x)=>a+compScore(x),0);const cost=buyoutCost(c);
   return `<div class="card"><div class="row"><div class="ico">${c.ico}</div><div class="grow"><h3 style="margin:0">${c.n}</h3><div class="small mut">sila ${Math.round(c.str*100)} · ceny na ${Math.round(c.pidx*100)} % · podiel ${Math.round(cs/tot*100)} %</div></div></div>
   ${c.promo&&c.promo.until>=S.day?`<div class="alert" style="margin-top:8px"><span>🏷️</span><span>Akcia: ${CATS[c.promo.cat].n} −15 % (do dňa ${c.promo.until})</span></div>`:''}
   <div class="row" style="margin-top:10px"><span class="small mut grow">Kúpiť a pohltiť: <b>${eur(cost,0)}</b></span><button class="btn s p" data-a="compBuy" data-id="${c.id}" ${S.cash<cost||S.level<10?'disabled':''}>${S.level<10?'🔒 od lvl 10':'Kúpiť firmu'}</button></div></div>`}).join('')}</div>
  ${(S.compBought||[]).length?`<h2>🏆 Pohltení konkurenti</h2><div class="small">${S.compBought.map(n=>'✓ '+n).join('<br>')}</div><p class="small mut">Trvalý bonus k zákazníkom: +${Math.round((S.compBonus||0)*100)} %</p>`:''}`;
}

// =================== PC NA ZÁKAZKU ===================
const USES=[
 {u:'Kancelária a škola',min:25,b:[550,900],ico:'📝'},
 {u:'Hranie vo Full HD (Fortnite, CS2)',min:45,b:[950,1450],ico:'🎮'},
 {u:'Hranie v 1440p na vysokých detailoch',min:62,b:[1450,2300],ico:'🕹️'},
 {u:'4K hranie a streamovanie',min:80,b:[2500,3900],ico:'📺'},
 {u:'Pracovná stanica – 3D a strih videa',min:88,b:[3300,5200],ico:'🎬'},
];
function genJob(){
  const lv=S.level,pool=USES.filter((u,i)=>i<=Math.min(4,1+Math.floor(lv/4)));
  const u=pick(pool),m=Math.random()<.55,sn=pick(SURN);
  return {id:S.seq++,name:(m?pick(NAMES_M)+' '+sn[0]:pick(NAMES_F)+' '+sn[1]),use:u.u,ico:u.ico,min:u.min,budget:Math.round(rnd(u.b[0],u.b[1])/10)*10,dl:S.day+rint(2,3)};
}
function jobsTick(){
  if(S.level<2)return;
  S.jobs=(S.jobs||[]).filter(j=>{if(j.dl<S.day){toastT('jobexp',`Zákazka pre ${esc(j.name)} vypršala – zákazník si PC kúpil inde.`,'','📋',60);return false}return true});
  if(S.jobs.length<3&&!H.afterHours()&&Math.random()<.22){S.jobs.push(genJob());toastT('jobnew','Nová zákazka na PC v PC dielni!','vi','📋',60);dirty()}
}
H.hourly.push(jobsTick);
function eligible(j){return Object.keys(S.custom||{}).filter(id=>{const i=S.inv[id],p=getP(id);return i&&i.qty+i.shelf>0&&p.x.perf>=j.min&&i.price<=j.budget})}
function jobsHTML(){
  const J=S.jobs||[];
  return `<h2>📋 Zákazky od zákazníkov</h2><p class="small mut" style="margin-top:-4px">Zákazník chce PC s určitým výkonom do svojho rozpočtu. Zlož ho nižšie, nastav predajnú cenu v Sklade (max. rozpočet) a odovzdaj. Za výkon o 10+ vyšší dostaneš 5 % prepitné. Termín je v dňoch – žiadny stres.</p>
  <div class="list">${J.map(j=>{const el=eligible(j);return `<div class="card" style="padding:12px"><div class="row"><span class="ico sm">${j.ico}</span><div class="grow"><b>${esc(j.name)}</b><div class="small">${j.use}</div></div><span class="tag">do dňa ${j.dl}</span></div>
   <div class="row small wrap" style="gap:12px;margin-top:8px"><span>💶 Rozpočet <b>${eur(j.budget,0)}</b></span><span>⚡ Výkon aspoň <b>${j.min}</b> (${tierOf(j.min)})</span></div>
   <div class="row" style="margin-top:8px"><span class="small grow ${el.length?'ok':'mut'}">${el.length?el.length+' vhodné PC na sklade':'Nemáš vhodné PC – zlož ho nižšie'}</span><button class="btn s p" data-a="jobGive" data-id="${j.id}" ${el.length?'':'disabled'}>Odovzdať PC</button></div></div>`}).join('')||'<div class="empty small">Momentálne žiadne zákazky. Prichádzajú počas otváracích hodín.</div>'}</div>`;
}
const _vPC=VIEWS.pc;
VIEWS.pc=function(){const h=_vPC();if(S.level<2)return h;const i=h.indexOf('</p>');return i<0?h:h.slice(0,i+4)+jobsHTML()+'<h2>🔧 Skladanie</h2>'+h.slice(i+4)};

// =================== SPRÁVY A ROZHODNUTIA ===================
function inbox(m){S.inbox=S.inbox||[];m.id=S.seq++;m.day=S.day;m.read=false;S.inbox.unshift(m);if(S.inbox.length>30)S.inbox.length=30;dirty()}
H.inbox=inbox;
const DEAL_CATS=['mouse','earbuds','phone','gpu','cpu','ssd','headphones','console','monitor','controller','laptop'];
function genEvent(){
  const types=['deal','deal','influencer','soi','bulk','charity','b2b','b2b'];
  if(S.staff.length)types.push('raise','raise');
  const t=pick(types);
  if(t==='deal'){
    const sups=SUPPLIERS.filter(s=>S.level>=s.lvl&&s.id!=='vyroba'&&s.cats!=='ref');const sup=pick(sups);
    const items=supItems(sup).filter(p=>p.price<1600);if(!items.length)return;const p=pick(items);
    const q=p.price<80?rint(30,60):p.price<400?rint(12,25):rint(5,10),c=r2(buyPrice(p,sup,q)*.75);
    inbox({type:'deal',title:`🏷️ Výhodná ponuka od ${sup.n}`,text:`Dodávateľ potrebuje uvoľniť sklad. Ponúka <b>${q}× ${esc(p.brand)} ${esc(p.name)}</b> za ${eur(c)}/ks (o 25 % lacnejšie). Musíš zobrať všetky kusy. Spolu <b>${eur(c*q)}</b> + doprava.`,data:{sup:sup.id,pid:p.id,q,c},exp:S.day+1,opts:['Kúpiť všetko','Odmietnuť']});
  }else if(t==='influencer'){
    const l=Object.entries(S.inv).filter(([id,i])=>i.qty>0&&getP(id).price<1500&&getP(id).price>40);if(!l.length)return;const [pid]=pick(l),p=getP(pid);
    const fol=rint(40,400);
    inbox({type:'influencer',title:'🎬 Influencer chce spoluprácu',text:`Tiktoker s ${fol} 000 sledovateľmi chce zadarmo <b>${esc(p.name)}</b> (hodnota ${eur(p.price)}). Za to o tebe natočí video – 2 dni viac zákazníkov aj objednávok.`,data:{pid},exp:S.day+1,opts:['Súhlasiť','Odmietnuť']});
  }else if(t==='soi'){
    inbox({type:'soi',title:'🔍 Ohlásená kontrola zo SOI',text:'Slovenská obchodná inšpekcia príde zajtra skontrolovať cenovky, reklamačný poriadok a pokladňu. Môžeš si zaplatiť konzultanta, ktorý všetko pripraví, alebo riskovať.',opts:['Najať konzultanta (250 €)','Riskovať'],exp:S.day+1});
  }else if(t==='raise'){
    const st=pick(S.staff);
    inbox({type:'raise',title:`💬 ${st.name} chce prídavok`,text:`${esc(st.name)} (${ROLES[st.role].n.toLowerCase()}) žiada zvýšenie mzdy o 10 % na ${eur(st.gross*1.1,0)} brutto. Ak nesúhlasíš, môže odísť.`,data:{sid:st.id},opts:['Zvýšiť mzdu','Odmietnuť']});
  }else if(t==='bulk'){
    const l=Object.entries(S.inv).filter(([id,i])=>i.qty>=8&&getP(id).cat!=='pcbuild');if(!l.length)return;const [pid,iv]=pick(l),p=getP(pid),q=Math.min(iv.qty,rint(8,15));
    inbox({type:'bulk',title:'🏢 Firma chce hromadný nákup',text:`Miestna firma chce kúpiť <b>${q}× ${esc(p.name)}</b> so zľavou 12 % – za ${eur(iv.price*.88)}/ks, spolu ${eur(iv.price*.88*q)}.`,data:{pid,q},exp:S.day+1,opts:['Predať','Odmietnuť']});
  }else if(t==='charity'){
    inbox({type:'charity',title:'❤️ Charitatívna zbierka',text:'Miestna škola zbiera na počítačovú učebňu. Ak prispeješ 500 €, ľudia si to všimnú a napíšu o tebe pekné recenzie.',opts:['Prispieť 500 €','Teraz nie']});
  }else if(t==='b2b'){
    const cats=['laptop','monitor','mouse','keyboard','headphones','tablet','phone','ssd'];const cat=pick(cats);
    const items=Object.values(P).filter(p=>p.cat===cat&&!p.r);const avg=items.reduce((a,p)=>a+p.price,0)/items.length;
    const unit=Math.round(Math.min(avg,cat==='laptop'?900:cat==='phone'?600:cat==='monitor'?350:avg)*rnd(.85,1.05)),q=cat==='mouse'||cat==='keyboard'||cat==='ssd'?rint(20,40):rint(8,20);
    const who=pick(['Gymnázium','Mestský úrad','Účtovnícka firma','Nemocnica','Stavebná firma','IT startup','Základná škola']);
    inbox({type:'b2b',title:`📑 Tender: ${who} hľadá dodávateľa`,text:`${who} chce <b>${q} ks – ${CATS[cat].n.toLowerCase()}</b> za maximálne <b>${eur(unit,0)}/ks</b>. Dodaj z vlastného skladu ľubovoľné kusy tejto kategórie s predajnou cenou do ${eur(unit,0)}. Termín: ${3} dni.`,data:{cat,q,unit},exp:S.day+3,opts:['Dodať tovar','Odmietnuť'],keep:true});
  }
}
function evTick(){if(H.afterHours())return;if((S.inbox||[]).filter(m=>!m.done).length>=6)return;if(Math.random()<.1)genEvent()}
H.hourly.push(evTick);
H.dayPost.push(()=>{S.inbox=(S.inbox||[]).filter(m=>!(m.exp&&m.exp<S.day&&!m.done))});
function b2bAvail(d){return Object.entries(S.inv).filter(([id,i])=>getP(id).cat===d.cat&&i.price<=d.unit&&i.qty>0).reduce((a,[,i])=>a+i.qty,0)}
function act(m,o){
  const d=m.data||{};
  if(m.type==='deal'){if(o===0){const sup=SUPPLIERS.find(s=>s.id===d.sup),items=[{id:d.pid,qty:d.q,cost:d.c}];const t=H.orderTotal(sup,items);if(S.cash-t<-H.odLim())return toast('Nemáš dosť peňazí.','bad','💸');H.order(sup,items,'Výhodná ponuka');toast('Tovar objednaný za zvýhodnenú cenu!','ok','🏷️')}}
  else if(m.type==='influencer'){if(o===0){const iv=S.inv[d.pid];if(!iv||iv.qty<1)return toast('Tento tovar už nemáš na sklade.','bad','📦');iv.qty--;S.cur.exp+=iv.cost;S.stats.exp+=iv.cost;S.camps=S.camps.filter(c=>c.id!=='tiktok');S.camps.push({id:'tiktok',until:S.T+2*3600});toast('Video je vonku! 2 dni viac zákazníkov.','vi','🎬')}}
  else if(m.type==='soi'){if(o===0){book('Služby',-250,'Konzultant – príprava na kontrolu SOI');toast('Kontrola prebehla bez problémov.','ok','✅')}else{const risk=staffOf('uctovnik').length||staffOf('manazer').length?.15:.35;if(Math.random()<risk){const f=rint(400,900);book('Pokuty',-f,'Pokuta SOI – chýbajúce cenovky');toast(`SOI našla nedostatky. Pokuta ${eur(f,0)}.`,'bad','🔍')}else toast('Mal si šťastie – kontrola nenašla nič.','ok','🍀')}}
  else if(m.type==='raise'){const st=S.staff.find(x=>x.id===d.sid);if(st){if(o===0){st.gross=Math.round(st.gross*1.1/10)*10;st.wage=r2(st.gross*1.352/30);toast(`${esc(st.name)} je spokojný/á.`,'ok','😊')}else if(Math.random()<.4){S.staff=S.staff.filter(x=>x!==st);toast(`${esc(st.name)} dal(a) výpoveď a odišiel/odišla.`,'bad','🚪')}else toast(`${esc(st.name)} to prijal(a) a zostáva.`,'','😐')}}
  else if(m.type==='bulk'){if(o===0){const iv=S.inv[d.pid];if(!iv||iv.qty<d.q)return toast('Toľko kusov už nemáš.','bad','📦');iv.qty-=d.q;doSale(d.pid,d.q,r2(iv.price*.88),iv.cost,'shop');toast('Predaj firme uzavretý!','ok','🏢')}}
  else if(m.type==='charity'){if(o===0){book('Marketing',-500,'Príspevok na charitu');for(let i=0;i<8;i++)H.addRev(5);addXP(400);toast('Ďakujeme! Ľudia o tebe píšu pekné recenzie.','ok','❤️')}}
  else if(m.type==='b2b'){if(o===0){if(b2bAvail(d)<d.q)return toast(`Potrebuješ ${d.q} ks z kategórie ${CATS[d.cat].n} s cenou do ${eur(d.unit,0)} – máš ${b2bAvail(d)}.`,'warn','📦');
    let left=d.q;const l=Object.entries(S.inv).filter(([id,i])=>getP(id).cat===d.cat&&i.price<=d.unit&&i.qty>0).sort((a,b)=>a[1].cost-b[1].cost);
    for(const [id,i] of l){if(!left)break;const t=Math.min(left,i.qty);i.qty-=t;left-=t;doSale(id,t,d.unit,i.cost,'eshop')}
    S.stats.b2b=(S.stats.b2b||0)+1;addXP(800);confetti();toast('Tender splnený! Firma zaplatila.','ok','📑')}}
  m.done=true;m.read=true;
}
function viewInbox(){
  const M=S.inbox||[];M.forEach(m=>m.read=true);
  return `<h1>📬 Správy</h1><p class="sub">Ponuky, udalosti a rozhodnutia. Nič nehorí – ponuky platia do uvedeného dňa.</p>
  <div class="list">${M.map(m=>`<div class="card msg ${m.done?'':'unread'}" style="${m.done?'opacity:.55':''}"><div class="row"><b class="grow">${m.title}</b><span class="tiny mut">deň ${m.day}</span></div>
   <p class="small" style="margin:6px 0 10px">${m.text}</p>
   ${m.done?'<span class="tag">vybavené</span>':m.opts?`<div class="row wrap">${m.opts.map((o,i)=>`<button class="btn s ${i===0?'p':''}" data-a="ibx" data-id="${m.id}" data-o="${i}">${o}</button>`).join('')}${m.exp?`<span class="tiny mut">platí do dňa ${m.exp}</span>`:''}</div>`:`<button class="btn xs" data-a="ibx" data-id="${m.id}" data-o="-1">OK</button>`}</div>`).join('')||'<div class="empty"><div class="e">📭</div>Žiadne správy.</div>'}</div>`;
}

// =================== NOVINKY NA TRHU (uvedenie nových modelov) ===================
const LAUNCH=[
 {at:4,id:'r7-10800x3d',a:['cpu','AMD','Ryzen 7 10800X3D',529,5,{s:'AM5',tdp:120,perf:95}],pred:'r7-9800x3d'},
 {at:9,id:'ip18pro',a:['phone','Apple','iPhone 18 Pro 256GB',1399,5,{}],pred:'ip17pro'},
 {at:14,id:'rtx5080s',a:['gpu','NVIDIA','GeForce RTX 5080 Super 24GB',1299,4,{tdp:360,perf:92,vram:24}],pred:'rtx5080'},
 {at:20,id:'s26u',a:['phone','Samsung','Galaxy S26 Ultra 256GB',1349,4,{}],pred:'s25u'},
 {at:26,id:'mba-m5',a:['laptop','Apple','MacBook Air 13" M5 16/512GB',1199,5,{}],pred:'mba-m4'},
];
function addLaunched(id){const L=LAUNCH.find(x=>x.id===id);if(!L||P[id])return;const a=L.a;P[id]={id,cat:a[0],brand:a[1],name:a[2],price:a[3],pop:a[4],x:a[5],r:false,isNew:true}}
function applyAdj(){for(const id of (S.launched||[]))addLaunched(id);for(const [id,f] of Object.entries(S.padj||{}))if(P[id]&&!P[id]._adj){P[id].price=r2(P[id].price*f);P[id]._adj=1}}
function launchTick(){
  S.launchBase=S.launchBase||S.day;S.launched=S.launched||[];S.padj=S.padj||{};
  for(const L of LAUNCH){
    if(S.launched.includes(L.id)||S.day<S.launchBase+L.at)continue;
    S.launched.push(L.id);addLaunched(L.id);
    S.mkt=S.mkt||{};S.mkt[L.id]={t:1.75,s:1,d:.05};
    if(P[L.pred]){S.padj[L.pred]=.9;P[L.pred].price=r2(P[L.pred].price*.9);P[L.pred]._adj=1;if(S.mkt[L.pred])S.mkt[L.pred].t=r2(S.mkt[L.pred].t*.65)}
    inbox({type:'info',title:`🆕 Novinka na trhu: ${L.a[1]} ${L.a[2]}`,text:`Práve vyšiel nový model za ${eur(L.a[3],0)}. Zákazníci ho chcú (🔥 vysoký dopyt) a nájdeš ho u dodávateľa. Predchodca ${P[L.pred]?esc(P[L.pred].name):''} zlacnel o 10 % a záujem oň klesol – predaj ho, kým má hodnotu.`});
    toast(`Novinka na trhu: <b>${L.a[1]} ${L.a[2]}</b>`,'vi','🆕');
  }
}
H.dayPost.push(launchTick);
// štítok Novinka v katalógu
const _specOf=specOf;
specOf=function(p){const s=_specOf(p);return p.isNew?'🆕 Novinka · '+s:s};

// =================== stav, navigácia, akcie ===================
H.ensure.push(s=>{s.comp=s.comp||[];s.compBought=s.compBought||[];s.jobs=s.jobs||[];s.inbox=s.inbox||[];applyAdj();
  if(!s.inbox.length&&!s.u4b){s.u4b=true;setTimeout(()=>inbox({type:'info',title:'🚀 Vitaj vo verzii 0.5',text:'Odteraz ti sem budú chodiť ponuky, udalosti a tendre. Na rozhodnutie máš čas – nič nevyprší hneď.'}),50)}});
if(!NAV.some(n=>n.id==='inbox'))NAV.splice(1,0,{id:'inbox',n:'Správy',i:'📬'});
if(!NAV.some(n=>n.id==='comp'))NAV.splice(NAV.findIndex(n=>n.id==='branches')+1,0,{id:'comp',n:'Konkurencia',i:'🥊'});
VIEWS.inbox=viewInbox;VIEWS.comp=viewComp;
const _badges=badges;
badges=function(){const b=_badges();b.inbox=(S.inbox||[]).filter(m=>!m.read&&!m.done).length;b.pc=(S.jobs||[]).filter(j=>eligible(j).length).length||0;b.more=(b.more||0)+b.inbox;return b};
const _vDash=VIEWS.dash;
VIEWS.dash=function(){let h=_vDash();const n=(S.inbox||[]).filter(m=>!m.done&&m.opts).length;
  if(n)h=h.replace('<div class="grid g4">',`<div class="alert b" style="margin-bottom:14px"><span>📬</span><span class="grow">${n} ${H.plural(n,'správa čaká','správy čakajú','správ čaká')} na tvoje rozhodnutie</span><button class="btn s p" data-a="nav" data-v="inbox">Otvoriť</button></div><div class="grid g4">`);
  const j=(S.jobs||[]).length;if(j)h=h.replace('<div class="grid g4">',`<div class="alert b" style="margin-bottom:14px"><span>📋</span><span class="grow">${j} ${H.plural(j,'zákazka','zákazky','zákaziek')} na PC</span><button class="btn s" data-a="nav" data-v="pc">Pozrieť</button></div><div class="grid g4">`);
  return h};
Object.assign(A,{
  ibx:d=>{const m=(S.inbox||[]).find(x=>x.id===+d.id);if(!m)return;if(+d.o<0){m.done=true}else act(m,+d.o);save();render()},
  compBuy:d=>{const c=S.comp.find(x=>x.id===+d.id),cost=buyoutCost(c);if(S.cash<cost)return;
    if(!confirm(`Kúpiť firmu ${c.n} za ${eur(cost,0)}? Jej zákazníci prejdú k tebe natrvalo.`))return;
    book('Investície',-cost,`Akvizícia konkurenta ${c.n}`);S.comp=S.comp.filter(x=>x!==c);S.compBought.push(c.n);S.compBonus=r2((S.compBonus||0)+.08);S.compNext=S.day+15;
    confetti();sfx('lvl');toast(`${c.n} je teraz tvoja! +8 % zákazníkov natrvalo.`,'vi','🏆');save();render()},
  jobGive:d=>{const j=S.jobs.find(x=>x.id===+d.id);const el=eligible(j);if(!el.length)return;
    openModal(`<h2 style="margin-top:0">📋 Odovzdať PC – ${esc(j.name)}</h2><p class="small mut">${j.use} · rozpočet ${eur(j.budget,0)} · výkon ≥ ${j.min}</p><div class="list">${el.map(id=>{const p=getP(id),i=S.inv[id],tip=p.x.perf>=j.min+10;return `<div class="cand"><b class="small">${esc(p.name)}</b><div class="small mut">výkon ${p.x.perf} · cena ${eur(i.price)}${tip?' · <span class="ok">+5 % prepitné</span>':''}</div><button class="btn xs p" style="margin-top:6px" data-a="jobDo" data-j="${j.id}" data-id="${id}">Odovzdať za ${eur(i.price*(tip?1.05:1))}</button></div>`}).join('')}</div>`)},
  jobDo:d=>{const j=S.jobs.find(x=>x.id===+d.j),i=S.inv[d.id],p=getP(d.id);if(!j||!i)return;const tip=p.x.perf>=j.min+10;
    if(i.qty>0)i.qty--;else i.shelf--;
    doSale(d.id,1,r2(i.price*(tip?1.05:1)),i.cost,'shop');H.addRev(5,d.id);S.stats.jobs=(S.stats.jobs||0)+1;addXP(300);
    S.jobs=S.jobs.filter(x=>x!==j);closeModal();confetti();toast(`${esc(j.name)} je nadšený/á z nového PC!`,'ok','🖥️');save();render()},
});
})();
/* TechImpérium – UPDATE (v0.5) – Časť C: vlastná značka, kariéra, úspechy, výzvy, rebríček, offline zisk, mapa */
(function(){
'use strict';
const H=window.U4;

// =================== VLASTNÁ ZNAČKA ===================
CATS.brand={n:'Vlastná značka',i:'⭐'};
if(!SUPPLIERS.some(s=>s.id==='vyroba'))SUPPLIERS.push({id:'vyroba',n:'Vlastná výroba',ico:'🏭',d:'Partnerská továreň vyrába produkty tvojej vlastnej značky – najvyššia marža.',cats:['brand'],f:.38,lvl:10,ship:[240,360]});
const KINDS={mouse:['Myš','🖱️',[19,49,89]],mousepad:['Podložka','🟪',[12,29,49]],keyboard:['Klávesnica','⌨️',[29,79,149]],headphones:['Slúchadlá','🎧',[29,79,159]],earbuds:['Bezdrôtové slúchadlá','🎵',[19,59,119]],speakers:['Reproduktor','🔊',[25,69,139]],cable:['Nabíjačka a káble','🔌',[12,25,45]]};
const TIERS=[['Basic',3000,3],['Pro',8000,4],['Premium',15000,4]];
function addOwn(o){P[o.id]={id:o.id,cat:'brand',brand:S.company,name:o.name,price:o.price,pop:o.pop,x:{kind:o.kind},r:false,own:true}}
function viewBrand(){
  const lock=S.level<10;
  return `<h1>⭐ Vlastná značka</h1><p class="sub">Navrhni vlastné produkty s logom ${esc(S.company)}. Vývoj stojí peniaze, ale výroba je lacná – marža až 60 %. Vyrába ich partnerská továreň (dodávateľ „Vlastná výroba“).</p>
  ${lock?'<div class="empty"><div class="e">🔒</div>Vlastná značka sa odomkne na leveli 10.</div>':`
  <h2>🏭 Moje produkty</h2>
  <div class="list">${(S.own||[]).map(o=>{const iv=S.inv[o.id];return `<div class="item"><div class="ico">${KINDS[o.kind][1]}</div><div class="grow"><div class="nm">${esc(o.name)}</div><div class="sp">trhová cena ${eur(o.price)} · výroba ~${eur(o.price*.38)} · na sklade ${iv?iv.qty+iv.shelf:0} ks</div></div><button class="btn xs p" data-a="brandBuy" data-id="${o.id}">Vyrobiť</button></div>`}).join('')||'<div class="empty small">Zatiaľ nemáš žiadny vlastný produkt.</div>'}</div>
  <h2>🧪 Vyvinúť nový produkt</h2>
  <div class="grid gauto">${Object.entries(KINDS).map(([k,v])=>`<div class="card"><div class="row"><div class="ico">${v[1]}</div><h3 class="grow" style="margin:0">${v[0]}</h3></div>
   <div class="list" style="margin-top:10px">${TIERS.map((t,i)=>{const id='own-'+k+'-'+i,has=(S.own||[]).some(o=>o.id===id);return `<div class="row small"><span class="grow">${t[0]} · predaj ${eur(v[2][i],0)}</span>${has?'<span class="tag ok">máš</span>':`<button class="btn xs ${S.cash<t[1]?'':'p'}" data-a="brandDev" data-k="${k}" data-t="${i}" ${S.cash<t[1]?'disabled':''}>Vývoj ${eur(t[1],0)}</button>`}</div>`}).join('')}</div></div>`).join('')}</div>`}`;
}

// =================== KARIÉRA, ÚSPECHY, VÝZVY, REBRÍČEK ===================
const RANKS=[[0,'Živnostník','🧑‍🔧'],[50000,'Malá firma s.r.o.','🏪'],[250000,'Stredná firma','🏬'],[1e6,'Regionálny líder','🏢'],[5e6,'Národná sieť','🇸🇰'],[25e6,'Korporácia a.s.','🏛️'],[100e6,'Technologické impérium','👑']];
const rankOf=w=>{let r=0;RANKS.forEach((x,i)=>{if(w>=x[0])r=i});return r};
const ACH=[
 ['first','Prvý predaj','💶',s=>s.stats.sold>=1],['s100','100 predaných kusov','📦',s=>s.stats.sold>=100],['s1k','1 000 predaných kusov','🚚',s=>s.stats.sold>=1000],['s10k','10 000 predaných kusov','🏗️',s=>s.stats.sold>=10000],
 ['r10k','Tržby 10 000 €','💰',s=>s.stats.revenue>=1e4],['r100k','Tržby 100 000 €','💎',s=>s.stats.revenue>=1e5],['r1m','Milionár v tržbách','🤑',s=>s.stats.revenue>=1e6],
 ['o50','50 e-shop objednávok','🛒',s=>s.stats.ordersDone>=50],['o500','500 e-shop objednávok','📮',s=>s.stats.ordersDone>=500],
 ['pc1','Prvé zložené PC','🔧',s=>s.stats.pcBuilt>=1],['pc25','25 zložených PC','🖥️',s=>s.stats.pcBuilt>=25],['job10','10 zákaziek na PC','📋',s=>(s.stats.jobs||0)>=10],
 ['team5','Tím 5 ľudí','👥',s=>s.staff.length>=5],['team15','Tím 15 ľudí','🧑‍🤝‍🧑',s=>s.staff.length>=15],
 ['big','Predajňa 130 m²','📐',s=>s.shopLvl>=4],['mega','Megastore 400 m²','🏙️',s=>s.shopLvl>=7],
 ['br1','Prvá pobočka','🏬',s=>(s.branches||[]).length>=1],['br10','10 pobočiek','🗺️',s=>(s.branches||[]).length>=10],
 ['star','Hodnotenie 4,7 ★','⭐',s=>(s.revs||[]).length>=50&&s.rating>=4.7],['comp','Pohltený konkurent','🥊',s=>(s.compBought||[]).length>=1],
 ['brand','Vlastná značka','🏭',s=>(s.own||[]).length>=1],['ipo','Na burze','🔔',s=>!!(s.ipo&&s.ipo.listed)],['b2b','Firemný dodávateľ','📑',s=>(s.stats.b2b||0)>=3],
 ['debtfree','Bez dlhov','🕊️',s=>s.bank&&s.bank.paid>=1&&!s.bank.loans.length],['lvl20','Level 20','🎖️',s=>s.level>=20],
];
function achTick(){
  S.ach=S.ach||{};
  for(const [id,n,ico,c] of ACH)if(!S.ach[id]&&c(S)){S.ach[id]=S.day;toast(`Úspech odomknutý: <b>${ico} ${n}</b>`,'vi','🏆');sfx('lvl')}
  const w=H.netWorth(),r=rankOf(w);
  if(S.rank===undefined)S.rank=r;
  if(r>S.rank){S.rank=r;confetti();sfx('lvl');openModal(`<div style="text-align:center"><div style="font-size:64px">${RANKS[r][2]}</div><h1>Postup v kariére!</h1><p class="mut">Tvoja firma má hodnotu ${eur(w,0)}.<br>Nová hodnosť: <b>${RANKS[r][1]}</b></p><button class="btn p w" data-a="closeModal">Pokračovať</button></div>`)}
}
H.hourly.push(achTick);
// denná výzva
const DCH=[
 {k:'sales',n:'Predaj dnes {t} kusov tovaru',v:()=>S.cur.sales,base:a=>a.sales},
 {k:'rev',n:'Dosiahni dnes tržby {t}',v:()=>S.cur.rev,base:a=>a.rev,money:1},
 {k:'orders',n:'Získaj dnes {t} objednávok z e-shopu',v:()=>S.cur.orders,base:a=>a.orders,need:()=>!!S.eshop},
 {k:'served',n:'Obslúž dnes {t} zákazníkov v predajni',v:()=>S.stats.served-(S.dch.s0||0),base:a=>a.sales*.6},
];
function newDch(){
  const d=S.days.slice(-3),n=Math.max(1,d.length),avg={sales:d.reduce((a,x)=>a+x.sales,0)/n,rev:d.reduce((a,x)=>a+x.rev,0)/n,orders:d.reduce((a,x)=>a+x.orders,0)/n};
  const pool=DCH.filter(x=>!x.need||x.need());const c=pick(pool);
  let t=Math.max(c.money?500:5,c.base(avg)*1.15);t=c.money?Math.round(t/100)*100:Math.round(t);
  S.dch={day:S.day,k:c.k,t,s0:S.stats.served,done:false,claimed:false,reward:Math.round(Math.max(150,avg.rev*.04)/10)*10};
}
H.dayPost.push(newDch);
function dchInfo(){if(!S.dch||S.dch.day!==S.day)return null;const c=DCH.find(x=>x.k===S.dch.k);const v=c.v();return {c,v,t:S.dch.t,txt:c.n.replace('{t}',c.money?eur(S.dch.t,0):S.dch.t),p:Math.min(1,v/S.dch.t)}}
// rebríček (fiktívne firmy)
const TYC=[['Datacentrum SK',220000],['ByteShop',780000],['NovaTech',2.4e6],['ElektroSvet',9e6],['MegaElektro Group',38e6],['TechGigant SK',140e6]];
function tycW(i){return TYC[i][1]*Math.pow(1.004,S.day)}
function viewCareer(){
  const w=H.netWorth(),r=rankOf(w),nx=RANKS[r+1],dc=dchInfo();
  const lb=TYC.map((t,i)=>({n:t[0],w:tycW(i)})).concat([{n:S.company+' (ty)',w,me:1}]).sort((a,b)=>b.w-a.w);
  const got=ACH.filter(a=>(S.ach||{})[a[0]]).length;
  return `<h1>🏆 Kariéra</h1><p class="sub">Tvoja cesta od živnostníka k technologickému impériu.</p>
  <div class="card"><div class="row"><div style="font-size:44px">${RANKS[r][2]}</div><div class="grow"><div class="small mut">Hodnosť</div><h2 style="margin:2px 0">${RANKS[r][1]}</h2><div class="small mut">Hodnota firmy ${eur(w,0)}</div></div></div>
   ${nx?`<div class="rankbar" style="margin-top:12px"><i style="width:${clamp((w-RANKS[r][0])/(nx[0]-RANKS[r][0])*100,0,100)}%"></i></div><div class="small mut" style="margin-top:5px">Ďalej: ${nx[2]} ${nx[1]} pri ${eur(nx[0],0)}</div>`:'<div class="small ok" style="margin-top:8px">Dosiahol si vrchol! 👑</div>'}</div>
  <h2>🎯 Denná výzva</h2>
  ${dc?`<div class="card"><div class="row"><b class="grow">${dc.txt}</b><span class="tag acc">+${eur(S.dch.reward,0)}</span></div><div class="bar g" style="margin:10px 0;height:9px"><i style="width:${dc.p*100}%"></i></div>
   <div class="row small"><span class="grow mut">${dc.c.money?eur(dc.v,0):Math.floor(dc.v)} / ${dc.c.money?eur(dc.t,0):dc.t}</span>${S.dch.claimed?'<span class="tag ok">vyzdvihnuté</span>':dc.p>=1?'<button class="btn s g" data-a="dchClaim">Vyzdvihnúť odmenu</button>':'<span class="mut">platí do polnoci</span>'}</div></div>`
   :'<div class="card small mut">Nová výzva príde o polnoci.</div>'}
  <h2>📊 Rebríček najväčších tech firiem SK</h2>
  <div class="card">${lb.map((x,i)=>`<div class="row small" style="padding:6px 0;${x.me?'color:var(--acc);font-weight:800':''}"><span style="width:26px">${i+1}.</span><span class="grow">${esc(x.n)}</span><b>${eur(x.w,0)}</b></div>`).join('')}<div class="tiny mut" style="margin-top:6px">Ostatné firmy sú fiktívne a tiež rastú.</div></div>
  <h2>🎖️ Úspechy (${got}/${ACH.length})</h2>
  <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px">${ACH.map(([id,n,ico])=>`<div class="badge-ach ${(S.ach||{})[id]?'':'off'}"><span class="bi">${ico}</span>${n}</div>`).join('')}</div>`;
}

// =================== ZISK POČAS NEPRÍTOMNOSTI ===================
function offline(savedAt){
  if(!S||!savedAt)return;
  const mins=(Date.now()-savedAt)/60000;if(mins<10)return;
  const eq=Math.min(mins,480)/31*.5;   // herné dni s 50 % efektivitou
  let brT=0,main=0;const lines=[];
  for(const b of (S.branches||[])){const h=(b.hist||[]).slice(-3);if(!h.length)continue;const avg=h.reduce((a,x)=>a+x.profit,0)/h.length;if(avg<=0)continue;const add=r2(avg*eq);b.bal=r2(b.bal+add);brT+=add}
  if(brT)lines.push(`🏬 Pobočky zarobili <b>${eur(brT)}</b> (v ich pokladniach)`);
  if(staffOf('riaditel').length){const d=S.days.slice(-3);if(d.length){const avg=d.reduce((a,x)=>a+x.rev-x.cogs-x.exp-(x.revBr?x.revBr*.25:0),0)/d.length;if(avg>0){main=r2(avg*eq);book('Zisk počas neprítomnosti',main,'Riaditeľ viedol predajňu, kým si bol preč');lines.push(`🎩 Hlavná predajňa pod vedením riaditeľa: <b>${eur(main)}</b>`)}}}
  if(!lines.length)return;
  setTimeout(()=>openModal(`<div style="text-align:center"><div style="font-size:54px">💼</div><h1>Kým si bol preč…</h1><p class="mut small">Neboli si tu ${mins>=60?Math.floor(mins/60)+' h ':''}${Math.round(mins%60)} min. Firma pracovala za teba (zarátané max. 8 hodín, s polovičnou výkonnosťou).</p></div>
   <div class="list small" style="margin:12px 0">${lines.map(l=>`<div class="card" style="padding:10px">${l}</div>`).join('')}</div><button class="btn p w" data-a="closeModal">Super!</button>`),900);
}

// =================== MAPA SLOVENSKA ===================
const GEO={Bratislava:[17.11,48.15],'Košice':[21.26,48.72],'Žilina':[18.74,49.22],'Prešov':[21.24,49],'Nitra':[18.09,48.31],'Banská Bystrica':[19.15,48.74],'Trnava':[17.59,48.38],'Trenčín':[18.04,48.89],'Poprad':[20.3,49.06],'Martin':[18.92,49.07],'Piešťany':[17.83,48.59],'Michalovce':[21.92,48.75],'Zvolen':[19.13,48.58],'Spišská Nová Ves':[20.56,48.95],'Humenné':[21.91,48.94],'Levice':[18.6,48.22],'Komárno':[18.13,47.76],'Bardejov':[21.28,49.29],'Lučenec':[19.67,48.33],'Vranov n/T.':[21.68,48.89]};
const OUT=[[16.85,48.45],[17.05,48.05],[17.5,47.86],[18.0,47.76],[18.8,47.83],[19.6,48.2],[20.3,48.27],[21.1,48.48],[21.5,48.35],[22.1,48.4],[22.56,48.6],[22.55,49.08],[22.0,49.2],[21.5,49.42],[20.9,49.33],[20.4,49.4],[19.8,49.2],[19.45,49.6],[18.9,49.52],[18.5,49.05],[18.1,48.85],[17.6,48.85],[17.2,48.62]];
const pj=([x,y])=>[((x-16.8)/5.9*360).toFixed(1),((49.65-y)/1.95*190).toFixed(1)];
function mapSVG(){
  const pts=OUT.map(pj).map(p=>p.join(',')).join(' ');
  const pin=(c,col,lab,r)=>{const g=GEO[c];if(!g)return '';const [x,y]=pj(g);return `<circle cx="${x}" cy="${y}" r="${r||5}" fill="${col}" stroke="#fff" stroke-width="1.5"/><text x="${+x+8}" y="${+y+4}" font-size="10" fill="#cbd5e1" font-weight="700">${lab}</text>`};
  return `<div class="mapw"><svg viewBox="-6 -6 372 202" width="100%"><polygon points="${pts}" fill="#16233f" stroke="#2f4675" stroke-width="2"/>
  ${(S.branches||[]).map(b=>pin(b.city,'#22d3ee',b.city)).join('')}${pin(S.city,'#facc15','★ '+S.city,7)}</svg>
  <div class="row small mut" style="gap:14px;margin-top:4px"><span><span style="color:#facc15">●</span> hlavná predajňa</span><span><span style="color:#22d3ee">●</span> pobočky</span></div></div>`;
}
const _vBr=VIEWS.branches;
if(_vBr)VIEWS.branches=function(){const h=_vBr();const i=h.indexOf('</p>');return i<0?h:h.slice(0,i+4)+mapSVG()+h.slice(i+4)};

// =================== PREHĽAD: hodnosť + výzva ===================
const _vDash=VIEWS.dash;
VIEWS.dash=function(){
  let h=_vDash();const w=H.netWorth(),r=rankOf(w),dc=dchInfo();
  const card=`<div class="grid g2 m1" style="margin-top:12px"><div class="card hov" data-a="nav" data-v="career" style="cursor:pointer"><div class="row"><div style="font-size:34px">${RANKS[r][2]}</div><div class="grow"><div class="small mut">Hodnosť</div><b>${RANKS[r][1]}</b><div class="small mut">hodnota firmy ${eur(w,0)}</div></div></div></div>
   <div class="card">${dc?`<div class="row"><b class="grow small">🎯 ${dc.txt}</b><span class="tag acc">+${eur(S.dch.reward,0)}</span></div><div class="bar g" style="margin:8px 0"><i style="width:${dc.p*100}%"></i></div>${S.dch.claimed?'<span class="tag ok">splnené</span>':dc.p>=1?'<button class="btn xs g" data-a="dchClaim">Vyzdvihnúť</button>':'<span class="tiny mut">denná výzva · do polnoci</span>'}`:'<div class="small mut">🎯 Denná výzva príde o polnoci.</div>'}</div></div>`;
  const i=h.indexOf('<div class="card" style="margin-top:12px"><div class="row"><h3 class="grow" style="margin:0">Tržby');
  return i<0?h+card:h.slice(0,i)+card+h.slice(i);
};
// recenzie na prehľade
const _vDash2=VIEWS.dash;
VIEWS.dash=function(){const h=_vDash2();const R=(S.revs||[]).slice(-4).reverse();if(!R.length)return h;
  const card=`<h2>⭐ Posledné recenzie <span class="small mut">(${S.rating.toFixed(2)} z ${(S.revs||[]).length})</span></h2><div class="card">${R.map(r=>`<div class="rev"><span class="st">${'★'.repeat(r.s)}<span style="color:var(--line2)">${'★'.repeat(5-r.s)}</span></span> <span class="mut tiny">${r.pid&&getP(r.pid)?esc(getP(r.pid).name):''}</span><div>${r.t}</div></div>`).join('')}<div class="tiny mut" style="margin-top:6px">Hodnotenie sa počíta z posledných 100 recenzií. Ovplyvňujú ho ceny, čakanie, vypredaný tovar a reklamácie.</div></div>`;
  const i=h.indexOf('<h2>🔥 Čo sa práve predáva</h2>');return i<0?h+card:h.slice(0,i)+card+h.slice(i)};

// =================== stav, navigácia, akcie ===================
H.ensure.push(s=>{s.own=s.own||[];s.own.forEach(addOwn);s.ach=s.ach||{};if(!s.dch||s.dch.day!==s.day){const sv=S;newDch()}});
if(!NAV.some(n=>n.id==='career'))NAV.splice(NAV.findIndex(n=>n.id==='dash')+1,0,{id:'career',n:'Kariéra',i:'🏆'});
if(!NAV.some(n=>n.id==='brand'))NAV.splice(NAV.findIndex(n=>n.id==='pc')+1,0,{id:'brand',n:'Vlastná značka',i:'⭐'});
VIEWS.career=viewCareer;VIEWS.brand=viewBrand;
VIEWS.more=function(){
  const b=badges();
  return `<h1>Viac</h1><div class="grid g2">${['inbox','career','branches','comp','pc','brand','staff','bank','invest','mkt','acc','set'].map(id=>{const n=NAV.find(x=>x.id===id);if(!n)return '';
    return `<button class="card hov" data-a="nav" data-v="${id}" style="text-align:left"><div style="font-size:30px">${n.i}</div><h3 style="margin:8px 0 0">${n.n}</h3>${b[id]?`<span class="badge" style="position:absolute;top:12px;right:12px">${b[id]}</span>`:''}</button>`}).join('')}</div>`;
};
const _badges=badges;
badges=function(){const b=_badges();const dc=S&&dchInfo();b.career=dc&&dc.p>=1&&!S.dch.claimed?1:0;b.more=(b.more||0)+b.career;return b};
Object.assign(A,{
  brandDev:d=>{const k=d.k,t=+d.t,T=TIERS[t],K=KINDS[k];if(S.cash<T[1])return;
    const id='own-'+k+'-'+t;if((S.own||[]).some(o=>o.id===id))return;
    const o={id,kind:k,name:`${K[0]} ${T[0]}`,price:K[2][t],pop:T[2]};
    book('Investície',-T[1],`Vývoj produktu: ${S.company} ${o.name}`);S.own.push(o);addOwn(o);
    confetti();sfx('lvl');toast(`Nový produkt <b>${esc(S.company)} ${esc(o.name)}</b> je pripravený na výrobu!`,'vi','🏭');save();render()},
  brandBuy:d=>{U.sup='vyroba';U.cat='all';U.q='';U.cart={};nav('buy')},
  dchClaim:()=>{const dc=dchInfo();if(!dc||dc.p<1||S.dch.claimed)return;S.dch.claimed=true;book('Odmeny',S.dch.reward,'Denná výzva splnená');addXP(500);floatCash(S.dch.reward);confetti();save();render()},
});
// offline zisk – musí bežať pred uložením
const _enterGame=enterGame;
enterGame=function(f){const sa=!f&&S?S.savedAt:null;_enterGame(f);if(sa)offline(sa)};
})();
/* TechImpérium – UPDATE (v0.5) – Časť D: verzia a novinky */
(function(){
'use strict';
const V='0.5';
if(window.TI_LOG&&!window.TI_LOG.some(x=>x.v===V))window.TI_LOG.unshift({v:V,d:'1. 12. 2026 · 20:30',t:'Update 4 – Živé mesto a kariéra',items:[
 ['⚖️','Pomalší a vyváženejší postup – levely rastú pomalšie, hra vydrží dlhšie.'],
 ['⭐','Recenzie zákazníkov – hodnotenie sa počíta z posledných 100 recenzií a dá sa aj stratiť (drahé ceny, čakanie, vypredaný tovar, reklamácie).'],
 ['🔧','Reklamácie – časť tovaru sa vráti v záruke, repasovaný častejšie.'],
 ['😌','Menej klikania – objednávky z e-shopu majú 15 minút, zákazníci sú trpezlivejší.'],
 ['🔁','Minimálna zásoba – pri každom produkte nastavíš minimum a tovar sa objedná sám.'],
 ['📅','Pravidelné dodávky – každú noc automaticky, so zľavou 3 %.'],
 ['⏳','Upozornenie vopred, keď tovar čoskoro dôjde.'],
 ['🥊','Konkurencia v meste – súperi s akciami a cenami. Neskôr ich môžeš kúpiť.'],
 ['📋','PC na zakázku – zákazníci chcú PC s výkonom do svojho rozpočtu.'],
 ['📬','Správy s rozhodnutiami – výhodné ponuky, influenceri, kontrola SOI, prídavky, firemné tendre. Bez časového stresu.'],
 ['🆕','Novinky na trhu – vychádzajú nové modely a staršie zlacnejú.'],
 ['🏭','Vlastná značka – vyvíjaš vlastné produkty s vysokou maržou (od levelu 10).'],
 ['🏆','Kariéra – hodnosti od živnostníka po impérium, 25 úspechov, denné výzvy a rebríček firiem.'],
 ['💼','Zisk počas neprítomnosti – pobočky a riaditeľ zarábajú, aj keď hru nemáš otvorenú.'],
 ['🗺️','Mapa Slovenska s tvojimi pobočkami.'],
 ['📱','PC dielňa a sklad lepšie vyzerajú na mobile.'],
]});
const _renderStart=renderStart;
renderStart=function(){_renderStart();const t=document.querySelector('#start .tag.vi');if(t)t.textContent='v'+V};
const _updateNav=updateNav;
updateNav=function(f){_updateNav(f);const t=document.querySelector('#side .tiny');if(t)t.textContent='v'+V+' · ukladá sa automaticky'};
if(S){window.U4.ensure.forEach(fn=>fn(S));render()}else renderStart();
})();
