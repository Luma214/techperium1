/* TechImpérium – UPDATE 3 – nové produkty */
(function(){
CATS.hdd={n:'HDD disky',i:'🗃️'};
CATS.fan={n:'Ventilátory',i:'🌀'};
const sp=SUPPLIERS.find(s=>s.id==='computech');['hdd','fan'].forEach(c=>{if(!sp.cats.includes(c))sp.cats.push(c)});
const ADD=[
// ---- CPU ----
['r5-5500','cpu','AMD','Ryzen 5 5500',79,4,{s:'AM4',tdp:65,perf:34}],
['r7-5700x','cpu','AMD','Ryzen 7 5700X',149,4,{s:'AM4',tdp:65,perf:46}],
['r9-5900x','cpu','AMD','Ryzen 9 5900X',259,2,{s:'AM4',tdp:105,perf:56}],
['r5-7500f','cpu','AMD','Ryzen 5 7500F',139,5,{s:'AM5',tdp:65,perf:54}],
['r5-8600g','cpu','AMD','Ryzen 5 8600G (s grafikou)',199,3,{s:'AM5',tdp:65,perf:50}],
['r7-7700','cpu','AMD','Ryzen 7 7700',279,3,{s:'AM5',tdp:65,perf:68}],
['r7-9700x','cpu','AMD','Ryzen 7 9700X',329,3,{s:'AM5',tdp:105,perf:74}],
['r9-7900x','cpu','AMD','Ryzen 9 7900X',369,2,{s:'AM5',tdp:170,perf:82}],
['r9-9900x','cpu','AMD','Ryzen 9 9900X',429,3,{s:'AM5',tdp:120,perf:86}],
['r9-9950x','cpu','AMD','Ryzen 9 9950X',559,2,{s:'AM5',tdp:170,perf:93}],
['r9-7950x3d','cpu','AMD','Ryzen 9 7950X3D',559,2,{s:'AM5',tdp:120,perf:92}],
['i3-14100f','cpu','Intel','Core i3-14100F',89,4,{s:'LGA1700',tdp:110,perf:36}],
['i5-13400f','cpu','Intel','Core i5-13400F',149,4,{s:'LGA1700',tdp:148,perf:49}],
['i5-14600k','cpu','Intel','Core i5-14600K',279,4,{s:'LGA1700',tdp:181,perf:66}],
['i7-14700f','cpu','Intel','Core i7-14700F',339,3,{s:'LGA1700',tdp:219,perf:73}],
['u5-225f','cpu','Intel','Core Ultra 5 225F',199,3,{s:'LGA1851',tdp:121,perf:58}],
['u7-265kf','cpu','Intel','Core Ultra 7 265KF',279,3,{s:'LGA1851',tdp:250,perf:78}],
['r7-3700x-r','cpu','AMD','Ryzen 7 3700X',89,3,{s:'AM4',tdp:65,perf:38},1],
['i7-12700k-r','cpu','Intel','Core i7-12700K',179,3,{s:'LGA1700',tdp:190,perf:62},1],
// ---- GPU ----
['rtx5050','gpu','Gigabyte','GeForce RTX 5050 Windforce 8GB',259,4,{tdp:130,perf:38,vram:8}],
['rtx5060ti8','gpu','Palit','GeForce RTX 5060 Ti Infinity 3 8GB',389,3,{tdp:180,perf:52,vram:8}],
['rtx5060ti-z','gpu','Zotac','Gaming GeForce RTX 5060 Ti Twin Edge 16GB',439,4,{tdp:180,perf:54,vram:16}],
['rtx5070-a','gpu','ASUS','Prime GeForce RTX 5070 OC 12GB',619,4,{tdp:250,perf:66,vram:12}],
['rtx5070-p','gpu','Palit','GeForce RTX 5070 GamingPro 12GB',599,3,{tdp:250,perf:66,vram:12}],
['rtx5070ti-m','gpu','MSI','GeForce RTX 5070 Ti Ventus 3X OC 16GB',849,4,{tdp:300,perf:78,vram:16}],
['rtx5070ti-g','gpu','Gigabyte','GeForce RTX 5070 Ti Gaming OC 16GB',919,3,{tdp:300,perf:79,vram:16}],
['rtx5080-a','gpu','ASUS','Prime GeForce RTX 5080 OC 16GB',1199,3,{tdp:360,perf:88,vram:16}],
['rtx5090-rog','gpu','ASUS','ROG Astral GeForce RTX 5090 OC 32GB',3299,1,{tdp:600,perf:100,vram:32}],
['rtx4060ti','gpu','Gigabyte','GeForce RTX 4060 Ti Eagle 8GB',389,3,{tdp:160,perf:46,vram:8}],
['rtx4070s','gpu','MSI','GeForce RTX 4070 Super Ventus 2X 12GB',599,3,{tdp:220,perf:64,vram:12}],
['rx7600','gpu','Sapphire','Pulse Radeon RX 7600 8GB',259,3,{tdp:165,perf:38,vram:8}],
['rx7800xt','gpu','Sapphire','Pulse Radeon RX 7800 XT 16GB',469,3,{tdp:263,perf:62,vram:16}],
['rx7900xtx','gpu','XFX','Speedster MERC 310 RX 7900 XTX 24GB',899,2,{tdp:355,perf:82,vram:24}],
['rx9060xt8','gpu','ASRock','Challenger Radeon RX 9060 XT 8GB',309,3,{tdp:150,perf:48,vram:8}],
['rx9070xt-n','gpu','Sapphire','Nitro+ Radeon RX 9070 XT 16GB',799,3,{tdp:340,perf:78,vram:16}],
['arcb570','gpu','Intel','Arc B570 10GB',229,2,{tdp:150,perf:38,vram:10}],
['rtx3080-r','gpu','NVIDIA','GeForce RTX 3080 10GB',399,3,{tdp:320,perf:58,vram:10},1],
['rtx2060-r','gpu','NVIDIA','GeForce RTX 2060 6GB',139,3,{tdp:160,perf:28,vram:6},1],
['gtx1660s-r','gpu','NVIDIA','GeForce GTX 1660 Super 6GB',109,3,{tdp:125,perf:22,vram:6},1],
// ---- Dosky ----
['a520m','mb','ASRock','A520M-HDV',59,3,{s:'AM4',ram:'DDR4'}],
['b550-aorus','mb','Gigabyte','B550 Aorus Elite V2',129,3,{s:'AM4',ram:'DDR4'}],
['b650m-pro','mb','MSI','PRO B650M-A WiFi',149,4,{s:'AM5',ram:'DDR5'}],
['b650-eagle','mb','Gigabyte','B650 Eagle AX',159,3,{s:'AM5',ram:'DDR5'}],
['b850-sl','mb','ASRock','B850 Steel Legend WiFi',229,3,{s:'AM5',ram:'DDR5'}],
['x870-tom','mb','MSI','MAG X870 Tomahawk WiFi',299,3,{s:'AM5',ram:'DDR5'}],
['x870e-hero','mb','ASUS','ROG Crosshair X870E Hero',699,1,{s:'AM5',ram:'DDR5'}],
['b760m-d4','mb','MSI','PRO B760M-P DDR4',109,3,{s:'LGA1700',ram:'DDR4'}],
['z790-aorus','mb','Gigabyte','Z790 Aorus Elite AX',249,3,{s:'LGA1700',ram:'DDR5'}],
['z790-strix','mb','ASUS','ROG Strix Z790-E Gaming WiFi II',449,2,{s:'LGA1700',ram:'DDR5'}],
['b860m-pro','mb','MSI','PRO B860M-A WiFi',159,3,{s:'LGA1851',ram:'DDR5'}],
['z890-aorus','mb','Gigabyte','Z890 Aorus Elite WiFi7',299,2,{s:'LGA1851',ram:'DDR5'}],
['z890-hero','mb','ASUS','ROG Maximus Z890 Hero',699,1,{s:'LGA1851',ram:'DDR5'}],
// ---- RAM ----
['ram-d4-16c','ram','Crucial','16GB DDR4 3200',45,4,{t:'DDR4',gb:16}],
['ram-d4-64','ram','Kingston','Fury Beast 64GB DDR4 3200',199,2,{t:'DDR4',gb:64}],
['ram-d5-16','ram','Kingston','Fury Beast 16GB DDR5 5600',75,4,{t:'DDR5',gb:16}],
['ram-d5-32c','ram','Crucial','Pro 32GB DDR5 5600',129,4,{t:'DDR5',gb:32}],
['ram-d5-32f','ram','G.Skill','Flare X5 32GB DDR5 6000 CL30',159,4,{t:'DDR5',gb:32}],
['ram-d5-32v','ram','Corsair','Vengeance RGB 32GB DDR5 6400',175,4,{t:'DDR5',gb:32}],
['ram-d5-64k','ram','Kingston','Fury Beast RGB 64GB DDR5 6000',339,2,{t:'DDR5',gb:64}],
['ram-d5-64d','ram','Corsair','Dominator Titanium 64GB DDR5 6600',469,1,{t:'DDR5',gb:64}],
// ---- SSD ----
['sn5000-1','ssd','WD','Blue SN5000 1TB',75,4,{tb:1}],
['nv3-2','ssd','Kingston','NV3 2TB',119,4,{tb:2}],
['kc3000-2','ssd','Kingston','KC3000 2TB',159,3,{tb:2}],
['nm790-2','ssd','Lexar','NM790 2TB',139,3,{tb:2}],
['t705-2','ssd','Crucial','T705 2TB PCIe 5.0',279,2,{tb:2}],
['990pro-4','ssd','Samsung','990 PRO 4TB',369,2,{tb:4}],
['sn850x-4','ssd','WD','Black SN850X 4TB',329,2,{tb:4}],
['870evo-1','ssd','Samsung','870 EVO 1TB SATA',99,3,{tb:1}],
['mx500-1','ssd','Crucial','MX500 1TB SATA',79,3,{tb:1}],
// ---- HDD ----
['wdblue1','hdd','WD','Blue 1TB 7200 ot.',49,3,{}],
['bc2','hdd','Seagate','BarraCuda 2TB',69,4,{}],
['bc4','hdd','Seagate','BarraCuda 4TB',99,4,{}],
['wdred8','hdd','WD','Red Plus 8TB (NAS)',229,2,{}],
['n300-12','hdd','Toshiba','N300 12TB (NAS)',299,2,{}],
// ---- Zdroje ----
['rm750e','psu','Corsair','RM750e 750W',99,4,{w:750}],
['supremo750','psu','Endorfy','Supremo FM5 750W',99,3,{w:750}],
['a850gl','psu','MSI','MAG A850GL PCIE5 850W',109,4,{w:850}],
['focus850','psu','Seasonic','Focus GX-850 850W',139,3,{w:850}],
['sp12-1000','psu','be quiet!','Straight Power 12 1000W',199,2,{w:1000}],
['sf750','psu','Corsair','SF750 SFX 750W',189,2,{w:750}],
['hx1500i','psu','Corsair','HX1500i 1500W',349,1,{w:1500}],
// ---- Skrinky ----
['signum300','case','Endorfy','Signum 300 ARGB',89,4,{}],
['pb501','case','be quiet!','Pure Base 501 Airflow',99,3,{}],
['lancool216','case','Lian Li','Lancool 216',109,4,{}],
['c3500x','case','Corsair','3500X',109,4,{}],
['king95','case','Montech','King 95 Pro',139,3,{}],
['o11vision','case','Lian Li','O11 Vision',149,3,{}],
['meshify2','case','Fractal Design','Meshify 2',159,3,{}],
['h9flow','case','NZXT','H9 Flow',169,3,{}],
['c6500x','case','Corsair','6500X',199,2,{}],
['terra','case','Fractal Design','Terra (mini-ITX)',199,2,{}],
['nv7','case','Phanteks','NV7',219,2,{}],
// ---- Chladiče ----
['pa120se','cooler','Thermalright','Peerless Assassin 120 SE',39,5,{w:245}],
['purerock3','cooler','be quiet!','Pure Rock 3',49,3,{w:190}],
['lf3-280','cooler','Arctic','Liquid Freezer III 280',89,4,{w:280}],
['ls720','cooler','DeepCool','LS720 SE',119,3,{w:300}],
['nhu12a','cooler','Noctua','NH-U12A',129,2,{w:250}],
['titan360','cooler','Corsair','iCUE Link Titan 360 RX',229,2,{w:320}],
['ryujin3','cooler','ASUS','ROG Ryujin III 360',349,1,{w:330}],
// ---- Ventilátory ----
['p12-5','fan','Arctic','P12 PWM PST (5 ks)',29,5,{}],
['sw4','fan','be quiet!','Silent Wings 4 120 mm',25,3,{}],
['nfa12','fan','Noctua','NF-A12x25 G2',39,3,{}],
['slinf3','fan','Lian Li','UNI FAN SL-INF 120 (3 ks)',89,3,{}],
['rx120-3','fan','Corsair','iCUE LINK RX120 RGB (3 ks)',139,2,{}],
// ---- Telefóny ----
['ip16','phone','Apple','iPhone 16 128GB',749,4,{}],
['ip16plus','phone','Apple','iPhone 16 Plus 128GB',849,3,{}],
['ip17pro512','phone','Apple','iPhone 17 Pro 512GB',1579,3,{}],
['ip17pm1t','phone','Apple','iPhone 17 Pro Max 1TB',2079,2,{}],
['s25plus','phone','Samsung','Galaxy S25+ 256GB',999,3,{}],
['s25edge','phone','Samsung','Galaxy S25 Edge 256GB',1249,2,{}],
['s25fe','phone','Samsung','Galaxy S25 FE 128GB',649,4,{}],
['a36','phone','Samsung','Galaxy A36 5G 128GB',329,5,{}],
['a26','phone','Samsung','Galaxy A26 5G 128GB',279,4,{}],
['a06','phone','Samsung','Galaxy A06 64GB',119,4,{}],
['x15','phone','Xiaomi','15 256GB',999,3,{}],
['x15u','phone','Xiaomi','15 Ultra 512GB',1499,2,{}],
['x15t','phone','Xiaomi','15T 256GB',649,4,{}],
['rn14','phone','Xiaomi','Redmi Note 14 5G',249,5,{}],
['r14c','phone','Xiaomi','Redmi 14C',119,4,{}],
['f7pro','phone','POCO','F7 Pro 256GB',599,3,{}],
['x7pro','phone','POCO','X7 Pro 256GB',349,4,{}],
['pixel10','phone','Google','Pixel 10 128GB',899,3,{}],
['pixel9a','phone','Google','Pixel 9a 128GB',499,3,{}],
['op13','phone','OnePlus','13 256GB',999,2,{}],
['nord5','phone','OnePlus','Nord 5 256GB',449,3,{}],
['edge60','phone','Motorola','Edge 60 256GB',399,3,{}],
['g55','phone','Motorola','moto g55 5G',199,4,{}],
['honor400','phone','Honor','400 256GB',499,3,{}],
['nothing3a','phone','Nothing','Phone (3a) 128GB',349,3,{}],
['ip15-r','phone','Apple','iPhone 15 128GB',549,5,{},1],
['ip15pro-r','phone','Apple','iPhone 15 Pro 128GB',749,4,{},1],
['ip12-r','phone','Apple','iPhone 12 64GB',249,4,{},1],
['s22-r','phone','Samsung','Galaxy S22 128GB',279,3,{},1],
// ---- Notebooky ----
['vivo15','laptop','ASUS','Vivobook 15 i5',479,5,{}],
['aspire5','laptop','Acer','Aspire 5 15" Ryzen 5',549,4,{}],
['insp15','laptop','Dell','Inspiron 15 i5',599,4,{}],
['pav15','laptop','HP','Pavilion 15 Ryzen 7',649,3,{}],
['e14','laptop','Lenovo','ThinkPad E14 Gen 6',899,3,{}],
['loq15','laptop','Lenovo','LOQ 15 RTX 5050',949,4,{}],
['zen14','laptop','ASUS','Zenbook 14 OLED',999,3,{}],
['victus16','laptop','HP','Victus 16 RTX 5060',1099,4,{}],
['yoga7','laptop','Lenovo','Yoga Slim 7 14"',1099,3,{}],
['katana15','laptop','MSI','Katana 15 RTX 5060',1199,3,{}],
['surface7','laptop','Microsoft','Surface Laptop 7 13.8"',1299,2,{}],
['mba15-m4','laptop','Apple','MacBook Air 15" M4 16/256GB',1399,4,{}],
['legion5n','laptop','Lenovo','Legion 5 RTX 5060',1399,4,{}],
['xps13','laptop','Dell','XPS 13 (2025)',1499,2,{}],
['helios16','laptop','Acer','Predator Helios Neo 16 RTX 5070 Ti',1999,2,{}],
['mbp-m4pro','laptop','Apple','MacBook Pro 14" M4 Pro 24/512GB',2399,2,{}],
['g14','laptop','ASUS','ROG Zephyrus G14 RTX 5070 Ti',2499,2,{}],
['blade16','laptop','Razer','Blade 16 RTX 5080',3999,1,{}],
['mbp16-max','laptop','Apple','MacBook Pro 16" M4 Max 36GB/1TB',4199,1,{}],
['titan18','laptop','MSI','Titan 18 HX RTX 5090',5499,1,{}],
['lat5490-r','laptop','Dell','Latitude 5490 i5',249,4,{},1],
['eb840-r','laptop','HP','EliteBook 840 G6 i5',299,4,{},1],
['mbp13m1-r','laptop','Apple','MacBook Pro 13" M1 8/256GB',699,3,{},1],
];
ADD.forEach(a=>{if(!P[a[0]])P[a[0]]={id:a[0],cat:a[1],brand:a[2],name:a[3],price:a[4],pop:a[5],x:a[6]||{},r:!!a[7]}});
})();
/* =====================================================================
   TechImpérium – UPDATE 3  (verzia 0.4)
   ===================================================================== */
(function(){
'use strict';
const V='0.4';
const MPS=0.4,SPD=3600,ODV=.352;

// ---------- história verzií (spoločná pre ďalšie updaty) ----------
window.TI_LOG=[
 {v:'0.4',d:'1. 12. 2026 · 19:30',t:'Update 3 – Pobočky, burza a doobjednávanie',items:[
  ['❗','U dodávateľov hneď vidíš výkričník, kde ti tovar došiel alebo dochádza, a zelenú fajku, kde je všetko v poriadku.'],
  ['🔁','Záložka „Moje produkty“ u dodávateľa: stav každého tovaru, dopyt a odporúčaný počet kusov na nákup.'],
  ['🛒','Hromadné doobjednanie chýbajúceho tovaru – nastavíš kusy pri každom produkte a vidíš celkovú cenu aj s dopravou.'],
  ['🔴','Vypredaný tovar je jasne označený v predajni, na e-shope aj v sklade.'],
  ['🚚','Realistická doprava – cena podľa veľkosti tovaru, počtu kusov a hodnoty zásielky (TV stojí viac ako myška).'],
  ['🏬','Pobočky – otvor až 10 predajní v iných mestách. Starajú sa o ne vedúci, ty len vyberáš zisk.'],
  ['🎩','Prevádzkový riaditeľ – prevezme celý chod hlavnej predajne vrátane doobjednávania tovaru.'],
  ['📈','Burza – hodnota tvojej firmy a vlastné akcie, vstup na burzu (IPO) a obchodovanie s akciami tech firiem.'],
  ['🧩','Takmer 160 nových produktov: procesory, grafiky, dosky, RAM, SSD, HDD, zdroje, skrinky, chladiče, ventilátory, telefóny a notebooky.'],
 ]},
 {v:'0.3',d:'1. 12. 2026 · 17:00',t:'Update 2 – Živý trh a plynulejšia hra',items:[
  ['📦','Pri nákupe vidíš, koľko kusov máš.'],['📈','Dynamický dopyt a nasýtenie trhu.'],['🔕','Súhrnné upozornenia na objednávky.'],['📱','Opravené sekanie pri posúvaní na mobile.']]},
 {v:'0.2',d:'1. 12. 2026 · 15:40',t:'Update 1 – Čas, banka a nábor',items:[
  ['🕗','Deň a noc, otváranie predajne, rýchlosť času.'],['🤝','Nábor s pohovormi.'],['📐','Rozširovanie predajne a vylepšenia.'],['🏦','Banka a realistické náklady.']]},
 {v:'0.1',d:'1. 12. 2026 · 14:50',t:'Prvé vydanie',items:[['🏪','Predajňa, sklad, dodávatelia, e-shop, zamestnanci, PC dielňa, účtovníctvo, marketing.']]},
];
function logHTML(all){
  const L=window.TI_LOG,list=all?L:[L[0]];
  return `<div style="text-align:center;margin-bottom:6px"><div style="font-size:50px">🚀</div>
   <div class="tag vi" style="font-size:12px;padding:4px 10px">Verzia ${L[0].v}</div>
   <h1 style="margin:10px 0 2px">${L[0].t}</h1><div class="small mut">Vydané ${L[0].d}</div></div>
   ${list.map((c,i)=>`${i?`<div class="sep"></div><h3 style="margin-top:4px">v${c.v} · ${c.t} <span class="small mut">(${c.d})</span></h3>`:''}
   <div class="list small" style="margin:12px 0">${c.items.map(([ic,t])=>`<div class="row" style="align-items:flex-start"><span class="ico sm">${ic}</span><span class="grow" style="padding-top:7px">${t}</span></div>`).join('')}</div>`).join('')}
   <p class="small mut" style="text-align:center">Tvoj postup ostáva uložený.</p>
   <div class="row">${all?'':'<button class="btn s" data-a="showLogAll">Staršie verzie</button>'}<button class="btn p grow" data-a="closeModal">OK</button></div>`;
}
let logShown=false;
const _renderStart=renderStart;
renderStart=function(){
  _renderStart();
  const t=document.querySelector('#start .tag.vi');if(t)t.textContent='v'+V;
  if(U.startMode==='home'&&!logShown){logShown=true;setTimeout(()=>openModal(logHTML(false)),450)}
};
const _updateNav=updateNav;
updateNav=function(f){_updateNav(f);const t=document.querySelector('#side .tiny');if(t)t.textContent='v'+V+' · ukladá sa automaticky'};

// ---------- CSS ----------
const css=document.createElement('style');
css.textContent=`
.stbad{color:#f87171}.stlow{color:#fbbf24}.stok{color:#4ade80}
.supst{display:flex;align-items:center;gap:6px;margin-top:10px;padding:8px 10px;border-radius:10px;font-size:13px;font-weight:700}
.supst.bad{background:rgba(239,68,68,.12);color:#fca5a5}.supst.ok{background:rgba(34,197,94,.1);color:#86efac}.supst.low{background:rgba(245,158,11,.12);color:#fcd34d}
.excl{position:absolute;top:-8px;right:-8px;width:28px;height:28px;border-radius:50%;background:#ef4444;color:#fff;font-weight:900;display:grid;place-items:center;font-size:16px;box-shadow:0 4px 14px rgba(239,68,68,.5);animation:pulse 1.6s infinite}
.okmark{position:absolute;top:-8px;right:-8px;width:28px;height:28px;border-radius:50%;background:#22c55e;color:#fff;font-weight:900;display:grid;place-items:center;font-size:14px}
.rsrow{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid var(--line)}
.branch{cursor:pointer}
.stock-up{color:#4ade80}.stock-dn{color:#f87171}
`;
document.head.appendChild(css);

// ---------- pomocné ----------
const odLim=()=>1000+S.level*1000;
const totOf=id=>{const i=S.inv[id];return i?i.qty+i.shelf:0};
function incoming(id){let n=0;for(const s of S.shipments)for(const i of s.items)if(i.id===id)n+=i.qty;return n}
function supOf(id){const p=P[id];if(!p)return null;return SUPPLIERS.find(s=>s.cats==='ref'?p.r:(!p.r&&s.cats.includes(p.cat)))}
function recQty(id){
  const p=getP(id),iv=S.inv[id]||{price:p.price};
  const d=demandInfo(iv,p).f;
  const base=p.price<50?14:p.price<150?9:p.price<400?6:p.price<1000?4:2;
  let r=Math.round(base*clamp(d,.4,1.8)*Math.sqrt(shopDef().traffic));
  r=Math.max(r,Math.round(((S.ps&&S.ps[id])||0)*1.3));
  return clamp(r,1,99);
}
function stOf(id){
  const t=totOf(id),inc=incoming(id),rec=recQty(id);
  if(t===0&&!inc)return 'out';
  if(t+inc<Math.ceil(rec/2))return 'low';
  return 'ok';
}
const ST={out:['🔴','Vypredané','stbad'],low:['🟠','Dochádza','stlow'],ok:['🟢','Na sklade OK','stok']};
// produkty, ktoré hráč predáva (alebo predával)
function mine(){return Object.keys(S.inv).filter(id=>P[id]&&(S.inv[id].shop||S.inv[id].eshop||totOf(id)>0))}
function needs(){return mine().filter(id=>{const s=supOf(id);return s&&S.level>=s.lvl&&stOf(id)!=='ok'})}
function supStatus(sup){
  const my=mine().filter(id=>supOf(id)===sup);
  let out=0,low=0;my.forEach(id=>{const s=stOf(id);if(s==='out')out++;else if(s==='low')low++});
  return {n:my.length,out,low};
}

// ---------- realistická doprava ----------
const SIZE={software:0,mouse:.4,mousepad:.3,earbuds:.3,game:.25,ram:.3,cpu:.35,ssd:.25,hdd:.6,watch:.35,controller:.5,fan:.4,keyboard:1.1,headphones:.9,speakers:1.2,mb:1.1,gpu:1.6,psu:1.3,cooler:1,phone:.6,tablet:.9,joystick:2.2,appliance:2.8,console:2.4,case:4.5,monitor:3.8,laptop:2,tv:16,pcbuild:9};
function shipCost(sup,items,ex){
  const digital=sup.id==='softlic';
  const units=items.reduce((a,i)=>a+i.qty,0),value=items.reduce((a,i)=>a+i.cost*i.qty,0);
  let handling=items.reduce((a,i)=>a+(SIZE[getP(i.id).cat]??1)*i.qty,0);
  if(units>=50)handling*=.8;else if(units>=20)handling*=.9;
  const base=digital?0:5.9,small=(!digital&&value<150)?4.9:0,ins=digital?0:value*.003;
  let t=base+handling+small+ins,exf=0;
  if(ex&&!digital){exf=Math.max(14.9,t*.4);t+=exf}
  return {base,handling:r2(handling),small,ins:r2(ins),ex:r2(exf),total:r2(t),digital};
}
function placeOrder(sup,items,ex,silent){
  const sub=r2(items.reduce((a,i)=>a+i.cost*i.qty,0)),cnt=items.reduce((a,i)=>a+i.qty,0),sc=shipCost(sup,items,ex);
  book('Nákup tovaru',-sub,`Objednávka u ${sup.n} (${cnt} ks)`);
  if(sc.total>0)book('Doprava',-sc.total,`Doprava a manipulácia – ${sup.n}${ex?' (expres)':''}`);
  const dur=(rnd(sup.ship[0],sup.ship[1])+Math.min(120,cnt*1.5))*(ex?.45:1)*(staffOf('logistik').length?.8:1);
  S.shipments.push({id:S.seq++,sup:sup.id,items,start:Date.now(),eta:Date.now()+dur*1000,express:ex});
  S.stats.purchases++;
  if(!silent)floatCash(-(sub+sc.total));
  return {tot:sub+sc.total,dur};
}
checkoutHTML=function(express){
  const sup=SUPPLIERS.find(s=>s.id===U.sup);
  const cart=Object.entries(U.cart).filter(([,q])=>q>0);
  const items=cart.map(([id,q])=>({id,qty:q,cost:buyPrice(P[id],sup,q)}));
  const sub=r2(items.reduce((a,i)=>a+i.cost*i.qty,0)),cnt=items.reduce((a,i)=>a+i.qty,0),sc=shipCost(sup,items,express),tot=r2(sub+sc.total);
  const t1=Math.round((sup.ship[0]+Math.min(120,cnt*1.5))*(express?.45:1)/60),t2=Math.round((sup.ship[1]+Math.min(120,cnt*1.5))*(express?.45:1)/60);
  const can=S.cash-tot>=-odLim();
  return `<h2 style="margin-top:0">🧾 Objednávka – ${sup.n}</h2>
  <div class="list">${items.map(i=>`<div class="row small"><span class="grow">${i.qty}× ${esc(P[i.id].brand)} ${esc(P[i.id].name)}</span><b>${eur(i.cost*i.qty)}</b></div>`).join('')}</div>
  <div class="sep"></div>
  <div class="row small"><span class="grow mut">Tovar spolu (${cnt} ks)</span><b>${eur(sub)}</b></div>
  ${sc.digital?'<div class="row small"><span class="grow mut">Digitálne doručenie</span><b>zdarma</b></div>':`
  <div class="row small"><span class="grow mut">Základná sadzba prepravy</span><b>${eur(sc.base)}</b></div>
  <div class="row small"><span class="grow mut">Manipulácia podľa veľkosti tovaru${cnt>=20?' (množstevná zľava)':''}</span><b>${eur(sc.handling)}</b></div>
  ${sc.small?`<div class="row small"><span class="grow mut">Príplatok za malú objednávku (pod 150 €)</span><b>${eur(sc.small)}</b></div>`:''}
  <div class="row small"><span class="grow mut">Poistenie zásielky (0,3 %)</span><b>${eur(sc.ins)}</b></div>
  ${sc.ex?`<div class="row small"><span class="grow mut">Expresné doručenie</span><b>${eur(sc.ex)}</b></div>`:''}
  <button class="row chk ${express?'on':''}" data-a="express" data-v="${express?0:1}" style="width:100%"><span class="bx">✓</span><span class="grow" style="text-align:left">Expresné doručenie (2× rýchlejšie, +40 % k doprave, min. 14,90 €)</span></button>`}
  <div class="row" style="margin:8px 0 14px"><span class="grow">Spolu</span><span class="price" style="font-size:22px">${eur(tot)}</span></div>
  <div class="small mut" style="margin-bottom:12px">⏱️ Doručenie: ${t1}–${t2} min · Na účte: ${eur(S.cash)}${S.cash<tot&&can?' · zvyšok z kontokorentu':''}</div>
  <button class="btn p w" data-a="placeOrder" data-x="${express?1:0}" ${can?'':'disabled'}>${can?'Zaplatiť a objednať':'Nedostatok peňazí'}</button>`;
};
A.placeOrder=function(d){
  const sup=SUPPLIERS.find(s=>s.id===U.sup),ex=d.x==='1';
  const cart=Object.entries(U.cart).filter(([,q])=>q>0);if(!cart.length)return;
  const items=cart.map(([id,q])=>({id,qty:q,cost:buyPrice(P[id],sup,q)}));
  const sub=items.reduce((a,i)=>a+i.cost*i.qty,0),tot=sub+shipCost(sup,items,ex).total;
  if(S.cash-tot<-odLim())return toast('Na túto objednávku nemáš peniaze ani v rámci kontokorentu.','bad','💸');
  const r=placeOrder(sup,items,ex);U.cart={};closeModal();
  toast(`Objednané za ${eur(r.tot)}! Tovar dorazí približne o ${Math.max(1,Math.round(r.dur/60))} min.`,'ok','📦');save();render();
};

// ---------- hromadné doobjednanie ----------
function rsInit(){U.rs={};needs().forEach(id=>U.rs[id]=Math.max(1,recQty(id)-totOf(id)-incoming(id)))}
function rsCalc(){
  const by={};
  for(const [id,q] of Object.entries(U.rs||{})){if(q<=0)continue;const s=supOf(id);(by[s.id]=by[s.id]||{sup:s,items:[]}).items.push({id,qty:q,cost:buyPrice(P[id],s,q)})}
  let total=0;const groups=Object.values(by).map(g=>{const sub=g.items.reduce((a,i)=>a+i.cost*i.qty,0),sc=shipCost(g.sup,g.items,false);total+=sub+sc.total;return Object.assign(g,{sub,ship:sc.total})});
  return {groups,total};
}
function restockHTML(){
  const ids=Object.keys(U.rs||{});
  if(!ids.length)return `<div style="text-align:center"><div style="font-size:54px">✅</div><h2 style="justify-content:center">Všetok tovar je v poriadku</h2><p class="mut">Nič ti nechýba ani nedochádza.</p><button class="btn p w" data-a="closeModal">OK</button></div>`;
  const c=rsCalc(),can=S.cash-c.total>=-odLim();
  const bySup={};ids.forEach(id=>{const s=supOf(id);(bySup[s.id]=bySup[s.id]||[]).push(id)});
  return `<div id="rsBox"><h2 style="margin-top:0">🔁 Doobjednať chýbajúci tovar</h2>
  <p class="small mut">Počet kusov je predvyplnený podľa dopytu a toho, koľko sa ti predáva. Môžeš ho zmeniť.</p>
  <div class="row wrap" style="gap:6px;margin-bottom:8px"><span class="small mut">Všetkým:</span><button class="btn xs" data-a="rsAll" data-v="rec">Odporúčané</button><button class="btn xs" data-a="rsAll" data-v="5">5 ks</button><button class="btn xs" data-a="rsAll" data-v="10">10 ks</button><button class="btn xs" data-a="rsAll" data-v="0">0</button></div>
  ${Object.entries(bySup).map(([sid,list])=>{const g=c.groups.find(x=>x.sup.id===sid),sup=SUPPLIERS.find(s=>s.id===sid);
   return `<div class="card" style="padding:12px;margin-bottom:10px"><div class="row"><span>${sup.ico}</span><b class="grow">${sup.n}</b>${g?`<span class="small mut">${eur(g.sub+g.ship)}</span>`:''}</div>
   ${list.map(id=>{const p=P[id],st=ST[stOf(id)],q=U.rs[id];return `<div class="rsrow"><div class="grow" style="min-width:0"><div class="small" style="font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.name)}</div>
   <div class="tiny"><span class="${st[2]}">${st[0]} ${st[1]}</span> · máš ${totOf(id)}${incoming(id)?' (+'+incoming(id)+' na ceste)':''} · odporúčané ${recQty(id)} · ${eur(buyPrice(p,sup,Math.max(1,q)))}/ks</div></div>
   <div class="step"><button data-a="rsQ" data-id="${id}" data-d="-1">−</button><span>${q}</span><button data-a="rsQ" data-id="${id}" data-d="1">+</button></div></div>`}).join('')}
   ${g?`<div class="tiny mut" style="margin-top:6px">Tovar ${eur(g.sub)} + doprava ${eur(g.ship)}</div>`:''}</div>`}).join('')}
  <div class="row" style="margin:10px 0"><span class="grow">Spolu (${c.groups.length} ${c.groups.length===1?'objednávka':c.groups.length<5?'objednávky':'objednávok'})</span><span class="price" style="font-size:22px">${eur(c.total)}</span></div>
  <div class="small mut" style="margin-bottom:10px">Na účte: ${eur(S.cash)}</div>
  <button class="btn p w" data-a="rsOrder" ${c.total>0&&can?'':'disabled'}>${can?'Objednať všetko':'Nedostatok peňazí'}</button></div>`;
}
function openRestock(){rsInit();openModal(restockHTML())}
function rerenderRS(){const sh=$('#modal .sheet'),sc=sh?sh.scrollTop:0;openModal(restockHTML());const s2=$('#modal .sheet');if(s2)s2.scrollTop=sc}

// ---------- NÁKUP: zoznam dodávateľov so stavom ----------
const _viewBuy=VIEWS.buy;
VIEWS.buy=function(){
  if(U.sup){
    if(U.cat==='mine')return supMineView();
    return _viewBuy().replace('<div class="chips">',`<div class="chips"><button class="chip" data-a="cat" data-c="mine">🔁 Moje produkty${supStatus(SUPPLIERS.find(s=>s.id===U.sup)).out?' ❗':''}</button>`);
  }
  const nd=needs().length;
  return `<h1>Nákup tovaru</h1><p class="sub">Tvoja zľava u dodávateľov: <b class="ok">${Math.round(discPct()*100)} %</b> · pri 10+ ks −3 %, pri 25+ ks −5 % · doprava podľa veľkosti a množstva tovaru.</p>
  ${nd?`<div class="card glow row" style="margin-bottom:14px"><div style="font-size:30px">🔁</div><div class="grow"><b>${nd} ${nd===1?'produkt treba':nd<5?'produkty treba':'produktov treba'} doobjednať</b><div class="small mut">Vypredané alebo dochádzajúce – objednáš všetko naraz.</div></div><button class="btn p" data-a="restock">Doobjednať</button></div>`
  :(mine().length?`<div class="alert b" style="margin-bottom:14px"><span>✅</span><span>Všetok tovar, ktorý predávaš, je na sklade v poriadku.</span></div>`:'')}
  <div class="grid gauto">${SUPPLIERS.map(s=>{const lock=S.level<s.lvl,st=lock?null:supStatus(s);
    const badge=!st||!st.n?'':st.out?'<div class="excl">!</div>':st.low?'<div class="excl" style="background:#f59e0b">!</div>':'<div class="okmark">✓</div>';
    const line=!st?'':!st.n?'<div class="supst" style="background:var(--bg2);color:var(--mut)">Zatiaľ od nich nič nepredávaš</div>'
      :st.out||st.low?`<div class="supst ${st.out?'bad':'low'}">❗ ${st.out?st.out+' vypredané':''}${st.out&&st.low?' · ':''}${st.low?st.low+' dochádza':''} – treba kúpiť tovar</div>`
      :`<div class="supst ok">✅ Tovar v poriadku (${st.n} ${st.n===1?'produkt':st.n<5?'produkty':'produktov'})</div>`;
    return `<div class="card hov ${lock?'lock':''}" ${lock?'':`data-a="openSup" data-id="${s.id}"`} style="cursor:${lock?'default':'pointer'};overflow:visible">${badge}
    <div class="row"><div class="ico lg">${s.ico}</div><div class="grow"><h3>${s.n}</h3><div class="small mut">${supItems(s).length} produktov · doručenie ${Math.round(s.ship[0]/60)}–${Math.round(s.ship[1]/60)} min</div></div></div>
    <p class="small mut" style="margin-bottom:0">${s.d}</p>${lock?`<span class="tag" style="margin-top:10px">🔒 od levelu ${s.lvl}</span>`:line}</div>`}).join('')}</div>${shipmentsHTML()}`;
};
function supMineView(){
  const sup=SUPPLIERS.find(s=>s.id===U.sup);
  const ids=mine().filter(id=>supOf(id)===sup).sort((a,b)=>({out:0,low:1,ok:2})[stOf(a)]-({out:0,low:1,ok:2})[stOf(b)]);
  const cart=Object.entries(U.cart).filter(([,q])=>q>0),cnt=cart.reduce((a,[,q])=>a+q,0),sum=cart.reduce((a,[id,q])=>a+buyPrice(P[id],sup,q)*q,0);
  const cats=[...new Set(supItems(sup).map(p=>p.cat))];
  return `<div class="row" style="margin-bottom:6px"><button class="btn s" data-a="backSup">← Dodávatelia</button></div>
  <div class="row" style="margin:6px 0 12px"><div class="ico lg">${sup.ico}</div><div><h1 style="margin:0">${sup.n}</h1><div class="small mut">${sup.d}</div></div></div>
  <div class="chips"><button class="chip on" data-a="cat" data-c="mine">🔁 Moje produkty</button><button class="chip" data-a="cat" data-c="all">Všetko</button><button class="chip" data-a="cat" data-c="hot">🔥 Najžiadanejšie</button>${cats.map(c=>`<button class="chip" data-a="cat" data-c="${c}">${CATS[c].i} ${CATS[c].n}</button>`).join('')}</div>
  ${ids.some(id=>stOf(id)!=='ok')?`<button class="btn p w" style="margin-bottom:10px" data-a="addRecAll">➕ Pridať do košíka všetko odporúčané</button>`:''}
  <div class="list">${ids.map(id=>{const p=P[id],iv=S.inv[id],s=stOf(id),st=ST[s],d=demandInfo(iv,p),rec=recQty(id),need=Math.max(0,rec-totOf(id)-incoming(id)),q=U.cart[id]||0;
    return `<div class="item" style="flex-wrap:wrap;align-items:flex-start;${s==='out'?'border-color:rgba(239,68,68,.5)':''}"><div class="ico">${pIco(p)}</div>
    <div class="grow" style="min-width:160px"><div class="nm" style="white-space:normal">${esc(p.brand)} ${esc(p.name)}</div>
    <div class="row wrap" style="gap:6px;margin-top:4px"><span class="tag ${s==='out'?'bad':s==='low'?'ref':'ok'}">${st[0]} ${st[1]}</span><span class="tag">📦 máš ${totOf(id)} ks</span>${incoming(id)?`<span class="tag acc">🚚 +${incoming(id)}</span>`:''}</div>
    <div class="row wrap small" style="gap:10px;margin-top:5px"><span>Dopyt: <b class="${d.c==='g'?'ok':d.c==='w'?'warn':'bad'}">${d.t}</b></span><span class="mut">nákup ${eur(buyPrice(p,sup,Math.max(1,q||need)))}/ks</span></div>
    ${s!=='ok'?`<div class="small" style="margin-top:4px">💡 Odporúčaný nákup: <b>${need} ks</b></div>`:''}</div>
    <div style="display:flex;flex-direction:column;align-items:flex-end;gap:5px"><div class="step"><button data-a="cq" data-id="${id}" data-d="-1">−</button><span>${q}</span><button data-a="cq" data-id="${id}" data-d="1">+</button></div>
    ${need?`<button class="btn xs p" data-a="addRec" data-id="${id}" data-q="${need}">+${need} odporúčané</button>`:''}</div></div>`}).join('')||'<div class="empty"><div class="e">📦</div>Od tohto dodávateľa zatiaľ nič nepredávaš. Pozri si záložku Všetko.</div>'}</div>
  ${cnt?`<div style="position:sticky;bottom:calc(84px + var(--sb));z-index:5;margin-top:14px"><div class="card glow row" style="padding:12px 14px;background:#141d31"><div class="grow"><b>${cnt} ks v košíku</b><div class="small mut">tovar ${eur(sum)} + doprava</div></div><button class="btn s" data-a="clearCart">Vyprázdniť</button><button class="btn p" data-a="checkout">Objednať</button></div></div>`:''}`;
}

// ---------- vypredané v predajni, e-shope, sklade, prehľade ----------
function soldBanner(where){
  const ids=mine().filter(id=>where==='eshop'?S.inv[id].eshop:where==='shop'?S.inv[id].shop:true).filter(id=>totOf(id)===0);
  if(!ids.length)return '';
  return `<div class="alert r" style="margin-bottom:12px;flex-wrap:wrap"><span>🔴</span><span class="grow"><b>Vypredané (${ids.length}):</b> ${ids.slice(0,4).map(id=>esc(P[id].name)).join(', ')}${ids.length>4?' a ďalšie':''}</span><button class="btn s p" data-a="restock">Doobjednať</button></div>`;
}
const _vShop=VIEWS.shop;
VIEWS.shop=function(){return _vShop().replace('<div class="row" style="margin-top:22px"><h2 class="grow" style="margin:0">🧺 Regály',soldBanner('shop')+'<div class="row" style="margin-top:22px"><h2 class="grow" style="margin:0">🧺 Regály').replace(/regál 0\/(\d+) · sklad 0 ·/g,'<b class="bad">VYPREDANÉ</b> ·')};
const _vEshop=VIEWS.eshop;
VIEWS.eshop=function(){let h=_vEshop();if(!S.eshop)return h;const i=h.indexOf('<h2>🏷️ Produkty na e-shope</h2>');return i<0?h:h.slice(0,i)+'<h2>🏷️ Produkty na e-shope</h2>'+soldBanner('eshop')+h.slice(i+'<h2>🏷️ Produkty na e-shope</h2>'.length)};
const _vInv=VIEWS.inv;
VIEWS.inv=function(){let h=_vInv();const n=needs().length;
  if(n)h=h.replace('<div class="chips">',`<div class="card glow row" style="margin-bottom:12px;padding:12px"><span style="font-size:24px">🔁</span><span class="grow small"><b>${n} ${n===1?'produkt':'produktov'}</b> je vypredaných alebo dochádza</span><button class="btn s p" data-a="restock">Doobjednať</button></div><div class="chips">`);
  return h};
const _vDash=VIEWS.dash;
VIEWS.dash=function(){let h=_vDash();const n=needs().filter(id=>stOf(id)==='out').length;
  if(n){const al=`<div class="alert r" style="margin-bottom:14px"><span>🔴</span><span class="grow">${n} ${n===1?'produkt je vypredaný':'produkty sú vypredané'}</span><button class="btn s p" data-a="restock">Doobjednať</button></div>`;h=h.replace('<div class="grid g4">',al+'<div class="grid g4">')}
  return h};
const _badges=badges;
badges=function(){const b=_badges();b.buy=needs().filter(id=>stOf(id)==='out').length;b.more=(b.more||0);return b};

// ---------- sledovanie predaja (pre odporúčania) ----------
const _doSale=doSale;
doSale=function(pid,qty,price,cost,ch){_doSale(pid,qty,price,cost,ch);S.ps=S.ps||{};S.ps[pid]=(S.ps[pid]||0)+qty};

// ---------- PREVÁDZKOVÝ RIADITEĽ ----------
ROLES.riaditel={n:'Prevádzkový riaditeľ',ico:'🎩',gross:2900,max:1,lvl:8,d:'Prevezme celý chod hlavnej predajne: otvára a zatvára, obsluhuje, dopĺňa regály, odosiela objednávky a sám doobjednáva tovar, keď dochádza. Ty len zbieraš zisk.'};
const _simStaff=simStaff;
simStaff=function(dt){
  _simStaff(dt);
  const r=staffOf('riaditel')[0];if(!r)return;
  S.autoHours=true;
  const t=S.tok;
  if(S.open){t.rs=Math.min(2,(t.rs||0)+dt*(.06+.01*r.stars));while(t.rs>=1&&S.queue.length){t.rs--;serveCustomer(S.queue[0].id,true)}}
  t.rf=Math.min(10,(t.rf||0)+dt*.5);
  const max=shopDef().shelf;
  while(t.rf>=1){let best=null,bv=2;for(const iv of Object.values(S.inv))if(iv.shop&&iv.qty>0&&iv.shelf<max){const v=iv.shelf/max;if(v<bv){bv=v;best=iv}}if(!best)break;best.qty--;best.shelf++;t.rf--}
  if(S.eshop){t.ro=Math.min(2,(t.ro||0)+dt*.035);while(t.ro>=1&&S.orders.length){t.ro--;shipOrder(S.orders[0].id,true)}}
  t.rr=(t.rr||0)+dt;
  if(t.rr>=300){t.rr=0;autoRestock(r)}
};
function autoRestock(r){
  const ids=needs();if(!ids.length)return;
  const by={};ids.forEach(id=>{const s=supOf(id),q=Math.max(1,recQty(id)-totOf(id)-incoming(id));(by[s.id]=by[s.id]||{sup:s,items:[]}).items.push({id,qty:q,cost:buyPrice(P[id],s,q)})});
  let spent=0,n=0;
  for(const g of Object.values(by)){
    const tot=g.items.reduce((a,i)=>a+i.cost*i.qty,0)+shipCost(g.sup,g.items,false).total;
    if(S.cash-tot<2000)continue;
    placeOrder(g.sup,g.items,false,true);spent+=tot;n+=g.items.length;
  }
  if(n){toast(`🎩 ${esc(r.name)} doobjednal ${n} ${n===1?'produkt':n<5?'produkty':'produktov'} za ${eur(spent)}.`,'vi','🎩');dirty()}
}

// ---------- POBOČKY ----------
const BCITIES=[['Bratislava',24,1.6],['Košice',16,1.3],['Žilina',13,1.1],['Prešov',12,1.05],['Nitra',12,1.05],['Banská Bystrica',12,1.05],['Trnava',13,1.05],['Trenčín',12,1],['Poprad',11,.95],['Martin',10,.9],['Piešťany',11,.9],['Michalovce',9,.85],['Zvolen',9,.85],['Spišská Nová Ves',9,.85],['Humenné',8,.8],['Levice',8,.8],['Komárno',8,.8],['Bardejov',8,.78],['Lučenec',8,.78]];
const BSZ=[[40,1.25],[60,1.55],[90,1.9],[130,2.35],[180,2.85],[260,3.5]];
const BMAX=10,BLVL=5;
const bStaff=m2=>Math.ceil(m2/25);
function bOpenCost(city,si){const c=BCITIES.find(x=>x[0]===city),m2=BSZ[si][0];const fit=m2*320,dep=3*m2*c[1],stock=m2*180,adm=1500;return {fit,dep,stock,adm,total:fit+dep+stock+adm}}
function bMgrGross(st){return 1700+st*150}
function bDaily(b){
  const c=BCITIES.find(x=>x[0]===b.city),[m2,tr]=BSZ[b.si];
  const ev=activeEvents().reduce((a,e)=>a*(e.all||1),1);
  const ramp=Math.min(1,.55+b.age*.15);
  const rev=1800*tr*c[2]*(.8+b.mgr.stars*.08)*(.8+S.rating*.07)*ev*ramp*(b.ad&&b.ad>S.day?1.2:1)*rnd(.85,1.15);
  const margin=.215+b.mgr.stars*.005;
  const cogs=rev*(1-margin);
  const staffG=bMgrGross(b.mgr.stars)+bStaff(m2)*1000;
  const costs={rent:m2*c[1]/30,staff:staffG*(1+ODV)/30,energy:(35+m2*1.1)/30+12*m2*.011,other:(70+m2*.47)/30};
  const exp=Object.values(costs).reduce((a,x)=>a+x,0);
  return {rev:r2(rev),cogs:r2(cogs),exp:r2(exp),costs,profit:r2(rev-cogs-exp)};
}
function bMonthly(b){const c=BCITIES.find(x=>x[0]===b.city),m2=BSZ[b.si][0];return {rent:m2*c[1],staff:(bMgrGross(b.mgr.stars)+bStaff(m2)*1000)*(1+ODV)}}
function processBranches(){
  for(const b of S.branches){
    const r=bDaily(b);b.age++;
    b.bal=r2(b.bal+r.profit);
    b.hist.push({day:S.day,rev:r.rev,profit:r.profit});if(b.hist.length>30)b.hist.shift();
    S.cur.rev+=r.rev;S.cur.cogs+=r.cogs;S.cur.exp+=r.exp;
    S.stats.revenue+=r.rev;S.stats.cogs+=r.cogs;S.stats.exp+=r.exp;S.stats.profit+=r.rev-r.cogs;
    S.cur.revBr=(S.cur.revBr||0)+r.rev;
    if(b.bal<-3000){const need=-b.bal;S.cash=r2(S.cash-need);S.ledger.unshift({T:S.T,day:S.day,cat:'Prevod na pobočku',amt:-need,desc:`Dorovnanie straty – pobočka ${b.city}`});b.bal=0;toast(`Pobočka ${b.city} bola v strate, dorovnal si ${eur(need)} z hlavného účtu.`,'warn','🏬')}
  }
}
function bValue(b){return b.invest*.6+Math.max(0,b.bal)}
function genMgrs(){return [0,1,2].map(()=>{const m=Math.random()<.55,sn=pick(SURN),stars=clamp(Math.round(rnd(1,5.3)),1,5);return {name:(m?pick(NAMES_M)+' '+sn[0]:pick(NAMES_F)+' '+sn[1]),stars,age:rint(26,58),exp:rint(2,20)}})}
function viewBranches(){
  const can=S.level>=BLVL,tot=S.branches.reduce((a,b)=>a+Math.max(0,b.bal),0);
  const today=S.branches.reduce((a,b)=>a+(b.hist.length?b.hist[b.hist.length-1].profit:0),0);
  return `<h1>🏬 Pobočky</h1><p class="sub">Hlavná predajňa v meste ${esc(S.city)} je tvoja – tam si vedúci ty. Ďalšie pobočky riadia vedúci, ktorých si najmeš. Zisk sa im hromadí v pokladni a ty si ho vyberieš. Tržby a náklady pobočiek idú do účtovníctva aj do daní.</p>
  <div class="grid g3">
   <div class="card kpi"><div class="k">🏬 Pobočky</div><div class="v">${S.branches.length}/${BMAX}</div><div class="d mut">+ hlavná predajňa</div></div>
   <div class="card kpi"><div class="k">💰 V pokladniach</div><div class="v ok">${eur(tot)}</div><div class="d mut">pripravené na výber</div></div>
   <div class="card kpi"><div class="k">📈 Včerajší zisk</div><div class="v ${today>=0?'ok':'bad'}">${eur(today)}</div><div class="d mut">všetky pobočky spolu</div></div>
  </div>
  ${tot>0?`<button class="btn g w" style="margin-top:12px" data-a="bTakeAll">💰 Vybrať zisk zo všetkých pobočiek (${eur(tot)})</button>`:''}
  <h2>🏪 Hlavná predajňa</h2>
  <div class="card row"><div class="ico lg">${shopDef().ico}</div><div class="grow"><h3 style="margin:0">${esc(S.city)} – ${shopDef().n}</h3><div class="small mut">${shopDef().m2} m² · vedúci: ${staffOf('riaditel').length?'🎩 '+esc(staffOf('riaditel')[0].name)+' (riaditeľ)':'ty'}</div></div><button class="btn s" data-a="nav" data-v="shop">Otvoriť</button></div>
  <h2>🗺️ Moje pobočky</h2>
  <div class="list">${S.branches.map(b=>{const m2=BSZ[b.si][0],last=b.hist[b.hist.length-1];return `<div class="card branch" data-a="bOpen" data-id="${b.id}" style="padding:14px"><div class="row"><div class="ico">🏬</div><div class="grow"><h3 style="margin:0">${b.city}</h3>
    <div class="small mut">${m2} m² · vedúci ${esc(b.mgr.name)} ${starsHTML(b.mgr.stars)} · ${bStaff(m2)} zam.</div></div>
    <div style="text-align:right"><div class="price ${b.bal>=0?'ok':'bad'}">${eur(b.bal)}</div><div class="tiny mut">v pokladni</div></div></div>
    <div class="row small" style="margin-top:8px;gap:14px"><span class="mut">Včera: tržby ${last?eur(last.rev,0):'–'} · zisk <b class="${last&&last.profit<0?'bad':'ok'}">${last?eur(last.profit):'–'}</b></span>${b.age<3?'<span class="tag acc">rozbieha sa</span>':''}</div></div>`}).join('')||'<div class="empty"><div class="e">🗺️</div>Zatiaľ nemáš žiadnu pobočku.</div>'}</div>
  <h2>➕ Otvoriť novú pobočku</h2>
  ${!can?`<div class="card lock"><span class="tag">🔒 od levelu ${BLVL}</span><p class="small mut">Najprv rozbehni hlavnú predajňu.</p></div>`
   :S.branches.length>=BMAX?'<div class="empty">Máš maximálny počet pobočiek.</div>'
   :`<div class="card"><p class="small mut" style="margin-top:0">Vyber mesto a veľkosť. Uvidíš presné náklady na otvorenie aj mesačné výdavky.</p><button class="btn p w" data-a="bNew">🏗️ Naplánovať novú pobočku</button></div>`}`;
}
function bNewHTML(){
  const w=U.bw,used=new Set(S.branches.map(b=>b.city).concat([S.city]));
  const cities=BCITIES.filter(c=>!used.has(c[0]));
  if(!w.city)w.city=cities[0][0];
  const c=BCITIES.find(x=>x[0]===w.city),oc=bOpenCost(w.city,w.si),m2=BSZ[w.si][0];
  const fake={city:w.city,si:w.si,mgr:w.mgr||{stars:3},age:10,ad:0};const est=bDaily(fake);
  const mo=bMonthly(fake);
  return `<div id="bwBox"><h2 style="margin-top:0">🏗️ Nová pobočka</h2>
  <label class="small mut">Mesto</label><select class="inp" data-u3="bCity" style="margin:4px 0 12px">${cities.map(x=>`<option ${x[0]===w.city?'selected':''}>${x[0]}</option>`).join('')}</select>
  <div class="small mut" style="margin:-6px 0 12px">Nájom ${c[1]} €/m²/mes · kúpyschopnosť ${Math.round(c[2]*100)} %</div>
  <label class="small mut">Veľkosť</label><div class="chips" style="flex-wrap:wrap;margin-top:4px">${BSZ.map((z,i)=>`<button class="chip ${w.si===i?'on':''}" data-a="bSize" data-v="${i}">${z[0]} m²</button>`).join('')}</div>
  <div class="card" style="padding:12px;margin:8px 0"><b class="small">Náklady na otvorenie</b>
   <div class="row small"><span class="grow mut">Rekonštrukcia a vybavenie (${m2} m² × 320 €)</span><b>${eur(oc.fit,0)}</b></div>
   <div class="row small"><span class="grow mut">Kaucia – 3 mesačné nájmy</span><b>${eur(oc.dep,0)}</b></div>
   <div class="row small"><span class="grow mut">Počiatočný tovar</span><b>${eur(oc.stock,0)}</b></div>
   <div class="row small"><span class="grow mut">Živnostenský úrad, pokladne, IT</span><b>${eur(oc.adm,0)}</b></div>
   <div class="sep"></div><div class="row"><span class="grow">Spolu</span><span class="price">${eur(oc.total,0)}</span></div></div>
  <div class="card" style="padding:12px;margin-bottom:8px"><b class="small">Mesačné náklady (odhad)</b>
   <div class="row small"><span class="grow mut">Nájom</span><b>${eur(mo.rent,0)}</b></div>
   <div class="row small"><span class="grow mut">Mzdy vedúceho + ${bStaff(m2)} zamestnancov s odvodmi</span><b>${eur(mo.staff,0)}</b></div>
   <div class="row small"><span class="grow mut">Energie a ostatné</span><b>${eur((est.costs.energy+est.costs.other)*30,0)}</b></div>
   <div class="sep"></div><div class="row small"><span class="grow">Odhad tržieb / zisku denne</span><b>${eur(est.rev,0)} / <span class="${est.profit>=0?'ok':'bad'}">${eur(est.profit,0)}</span></b></div>
   <div class="tiny mut">Prvé 3 dni sa pobočka rozbieha (nižšie tržby). Zisk závisí od vedúceho a tvojho ratingu.</div></div>
  <b class="small">Vyber vedúceho pobočky</b>
  <div class="list" style="margin:8px 0">${w.mgrs.map((m,i)=>`<div class="cand pkg ${w.mi===i?'sel':''}" data-a="bMgr" data-v="${i}" style="cursor:pointer;${w.mi===i?'border-color:var(--acc)':''}"><div class="row"><b class="grow">${esc(m.name)}</b>${starsHTML(m.stars)}</div><div class="small mut">${m.age} r. · prax ${m.exp} r. · ${eur(bMgrGross(m.stars),0)} brutto/mes</div></div>`).join('')}</div>
  <button class="btn p w" data-a="bBuild" ${w.mi==null||S.cash<oc.total?'disabled':''}>${S.cash<oc.total?'Nedostatok peňazí':`Otvoriť pobočku za ${eur(oc.total,0)}`}</button></div>`;
}
function bDetailHTML(b){
  const m2=BSZ[b.si][0],r=bDaily(Object.assign({},b,{age:99})),mo=bMonthly(b),nx=BSZ[b.si+1];
  const upCost=nx?Math.round((nx[0]-m2)*320+(nx[0]-m2)*180):0;
  const h7=b.hist.slice(-7);
  return `<h2 style="margin-top:0">🏬 Pobočka ${b.city}</h2>
  <div class="row"><div class="grow"><div class="small mut">V pokladni pobočky</div><div class="price ${b.bal>=0?'ok':'bad'}" style="font-size:28px">${eur(b.bal)}</div></div>${b.bal>0?`<button class="btn g" data-a="bTake" data-id="${b.id}">💰 Vybrať zisk</button>`:''}</div>
  <div class="card" style="padding:12px;margin:12px 0"><div class="row"><span class="ico sm">👔</span><div class="grow"><b>${esc(b.mgr.name)}</b> ${starsHTML(b.mgr.stars)}<div class="tiny mut">vedúci · ${eur(bMgrGross(b.mgr.stars),0)} brutto/mes · sám najíma ${bStaff(m2)} zamestnancov a objednáva tovar</div></div></div></div>
  <b class="small">Posledné dni</b>
  <div class="tblw"><table class="tbl"><tr><th>Deň</th><th class="r">Tržby</th><th class="r">Zisk</th></tr>${h7.slice().reverse().map(x=>`<tr><td>${x.day}</td><td class="r">${eur(x.rev,0)}</td><td class="r ${x.profit>=0?'ok':'bad'}">${eur(x.profit)}</td></tr>`).join('')||'<tr><td colspan="3" class="mut">Zatiaľ žiadne údaje – prvé výsledky budú o polnoci.</td></tr>'}</table></div>
  <div class="card" style="padding:12px;margin:12px 0"><b class="small">Mesačné náklady</b>
   <div class="row small"><span class="grow mut">Nájom ${m2} m²</span><b>${eur(mo.rent,0)}</b></div>
   <div class="row small"><span class="grow mut">Mzdy s odvodmi</span><b>${eur(mo.staff,0)}</b></div>
   <div class="row small"><span class="grow mut">Energie a ostatné</span><b>${eur((r.costs.energy+r.costs.other)*30,0)}</b></div></div>
  <div class="grid g2" style="gap:8px">
   ${nx?`<button class="btn s" data-a="bUp" data-id="${b.id}" ${S.cash<upCost?'disabled':''}>📐 Rozšíriť na ${nx[0]} m² (${eur(upCost,0)})</button>`:'<span class="tag">Max. veľkosť</span>'}
   <button class="btn s" data-a="bAd" data-id="${b.id}" ${S.cash<600||(b.ad&&b.ad>S.day)?'disabled':''}>📣 ${b.ad&&b.ad>S.day?'Reklama beží':'Miestna reklama 7 dní (600 €)'}</button>
   <button class="btn s" data-a="bMgrSwap" data-id="${b.id}">👔 Vymeniť vedúceho (79 €)</button>
   <button class="btn s r" data-a="bSell" data-id="${b.id}">Predať pobočku (${eur(b.invest*.45,0)})</button>
  </div>`;
}

// ---------- BURZA ----------
const STK=[['NVDA','NVIDIA',165,.022],['AMD','AMD',185,.024],['AAPL','Apple',225,.012],['MSFT','Microsoft',420,.011],['INTC','Intel',28,.026],['SMSN','Samsung Electronics',58,.016],['ASML','ASML',720,.018],['TSM','TSMC',210,.017]];
const SHARES=1000000;
function valuation(){
  const d=S.days.slice(-30),n=Math.max(1,d.length);
  const inv=S.ledger.filter(l=>l.cat==='Investície'&&l.day>S.day-30).reduce((a,l)=>a-l.amt,0);
  const p=(d.reduce((a,x)=>a+x.rev-x.cogs-x.exp,0)+inv)/n;
  const stockV=Object.values(S.inv).reduce((a,i)=>a+(i.qty+i.shelf)*i.cost,0);
  const br=S.branches.reduce((a,b)=>a+bValue(b),0);
  const dbt=S.bank.loans.reduce((a,l)=>a+l.left,0);
  const shopV=SHOPS.slice(1,S.shopLvl+1).reduce((a,s)=>a+s.cost*.5,0);
  return Math.max(1000,Math.max(0,p)*365*8+S.cash+S.bank.sav+stockV+br+shopV-dbt);
}
function sharePrice(){return r2(valuation()/SHARES*(S.ipo.mood||1))}
function hourMarket(){
  for(const [sym,,base,vol] of STK){const m=S.mk2[sym];const g=Math.sqrt(-2*Math.log(Math.random()||1e-9))*Math.cos(2*Math.PI*Math.random());m.p=r2(Math.max(1,m.p*Math.exp(g*vol*.35+.0002)))}
  S.ipo.mood=clamp((S.ipo.mood||1)*Math.exp((Math.random()-.5)*.03)+(1-(S.ipo.mood||1))*.05,.75,1.3);
}
function dayMarket(){
  for(const [sym] of STK){const m=S.mk2[sym];m.h.push(m.p);if(m.h.length>40)m.h.shift()}
  S.ipo.hist.push(sharePrice());if(S.ipo.hist.length>40)S.ipo.hist.shift();
}
function spark(arr,w=120,h=34){
  if(!arr||arr.length<2)return '<span class="tiny mut">zbiera sa história…</span>';
  const mn=Math.min(...arr),mx=Math.max(...arr),rg=mx-mn||1;
  const pts=arr.map((v,i)=>`${(i/(arr.length-1)*w).toFixed(1)},${(h-(v-mn)/rg*(h-4)-2).toFixed(1)}`).join(' ');
  const up=arr[arr.length-1]>=arr[0];
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><polyline fill="none" stroke="${up?'#4ade80':'#f87171'}" stroke-width="2" points="${pts}"/></svg>`;
}
function chg(arr,cur){if(!arr||!arr.length)return '';const a=arr[Math.max(0,arr.length-7)],c=(cur-a)/a;return `<span class="small ${c>=0?'stock-up':'stock-dn'}">${c>=0?'▲':'▼'} ${Math.abs(c*100).toFixed(1)} %</span>`}
function viewInvest(){
  if(S.level<3)return `<h1>📈 Burza</h1><div class="empty"><div class="e">🔒</div>Burza sa odomkne na leveli 3.</div>`;
  const val=valuation(),pr=sharePrice(),own=S.ipo.own,mine=val*own;
  const port=Object.entries(S.port).filter(([,h])=>h.q>0);
  const portV=port.reduce((a,[s,h])=>a+h.q*S.mk2[s].p,0),portC=port.reduce((a,[,h])=>a+h.q*h.avg,0);
  return `<h1>📈 Burza</h1><p class="sub">Hodnota tvojej firmy, vlastné akcie a investovanie do akcií technologických firiem.</p>
  <h2>🏢 ${esc(S.company)} a.s.</h2>
  <div class="card"><div class="row wrap"><div class="grow"><div class="small mut">Cena akcie ${S.ipo.listed?'(obchoduje sa na burze)':'(vnútorná hodnota – firma zatiaľ nie je na burze)'}</div>
   <div class="row" style="gap:10px"><span class="price" style="font-size:28px">${eur(pr)}</span>${chg(S.ipo.hist,pr)}</div></div>${spark(S.ipo.hist.concat([pr]),140,44)}</div>
   <div class="sep"></div>
   <div class="row small"><span class="grow mut">Hodnota firmy (${num(SHARES)} akcií)</span><b>${eur(val,0)}</b></div>
   <div class="row small"><span class="grow mut">Tvoj podiel</span><b>${Math.round(own*100)} %</b></div>
   <div class="row small"><span class="grow mut">Hodnota tvojho podielu</span><b class="ok">${eur(mine,0)}</b></div>
   <div class="small mut" style="margin-top:8px">Hodnota firmy rastie so ziskom (posledných 30 dní × 365 × 8), hotovosťou, tovarom, pobočkami a klesá s dlhmi.</div>
   <div class="sep"></div>
   ${!S.ipo.listed?(S.level<8||val<250000?`<span class="tag">🔒 Vstup na burzu (IPO) od levelu 8 a hodnoty firmy 250 000 €</span>`:`<p class="small" style="margin-top:0">Môžeš vstúpiť na burzu a predať časť firmy investorom. Získaš peniaze na rast, ale budeš vlastniť menej.</p><div class="row wrap">${[10,20,30].map(x=>`<button class="btn s p" data-a="ipo" data-v="${x}">IPO – predať ${x} % (${eur(val*x/100*.93,0)})</button>`).join('')}</div><div class="tiny mut" style="margin-top:6px">Banka, ktorá IPO pripraví, si vezme 7 %.</div>`)
   :`<div class="row wrap">${own>.51?`<button class="btn s" data-a="shSell">Predať 5 % (${eur(val*.05*(S.ipo.mood||1)*.97,0)})</button>`:'<span class="tag">Musíš si nechať aspoň 51 %</span>'}${own<1?`<button class="btn s p" data-a="shBuy">Spätne odkúpiť 5 % (${eur(Math.min(.05,1-own)*val*(S.ipo.mood||1)*1.02,0)})</button>`:''}</div>`}
  </div>
  <h2>💼 Moje investície</h2>
  ${port.length?`<div class="card"><div class="row"><span class="grow mut small">Hodnota portfólia</span><b>${eur(portV)}</b></div><div class="row"><span class="grow mut small">Zisk / strata</span><b class="${portV-portC>=0?'ok':'bad'}">${eur(portV-portC)}</b></div></div>`:'<div class="small mut">Zatiaľ nemáš žiadne akcie.</div>'}
  <h2>🌍 Akcie technologických firiem</h2>
  <p class="small mut" style="margin-top:-4px">Ceny sú v hre simulované, menia sa každú hernú hodinu. Poplatok za obchod 0,25 % (min. 2 €).</p>
  <div class="list">${STK.map(([sym,n])=>{const m=S.mk2[sym],h=S.port[sym];return `<div class="item"><div class="ico sm" style="font-size:11px;font-weight:900">${sym}</div><div class="grow"><div class="nm">${n}</div>
   <div class="row" style="gap:8px"><b>${eur(m.p)}</b>${chg(m.h,m.p)}${h&&h.q?`<span class="tag ok">máš ${h.q}</span>`:''}</div></div>${spark(m.h.concat([m.p]),80,28)}<button class="btn xs p" data-a="stk" data-s="${sym}">Obchodovať</button></div>`}).join('')}</div>`;
}
function stkHTML(sym){
  const st=STK.find(x=>x[0]===sym),m=S.mk2[sym],h=S.port[sym]||{q:0,avg:0},q=U.sq||1,val=q*m.p,fee=Math.max(2,val*.0025);
  return `<h2 style="margin-top:0">${st[1]} (${sym})</h2>
  <div class="row"><span class="price grow" style="font-size:26px">${eur(m.p)}</span>${spark(m.h.concat([m.p]),120,40)}</div>
  ${h.q?`<div class="small mut">Máš ${h.q} ks · priemerná nákupná cena ${eur(h.avg)} · zisk <span class="${m.p>=h.avg?'ok':'bad'}">${eur((m.p-h.avg)*h.q)}</span></div>`:''}
  <div class="row" style="margin:14px 0"><span class="grow">Počet akcií</span><div class="step"><button data-a="sq" data-d="-10">−10</button><button data-a="sq" data-d="-1">−</button><span>${q}</span><button data-a="sq" data-d="1">+</button><button data-a="sq" data-d="10">+10</button></div></div>
  <div class="row small"><span class="grow mut">Hodnota</span><b>${eur(val)}</b></div><div class="row small"><span class="grow mut">Poplatok</span><b>${eur(fee)}</b></div>
  <div class="row" style="margin-top:14px"><button class="btn g grow" data-a="stkBuy" data-s="${sym}" ${S.cash<val+fee?'disabled':''}>Kúpiť</button><button class="btn r grow" data-a="stkSell" data-s="${sym}" ${h.q<q?'disabled':''}>Predať</button></div>`;
}

// ---------- stav, migrácia, deň ----------
function ensure3(s){
  if(!s.ps)s.ps={};
  if(!s.branches)s.branches=[];
  if(!s.ipo)s.ipo={own:1,listed:false,hist:[],mood:1};
  if(!s.port)s.port={};
  if(!s.mk2){s.mk2={};STK.forEach(([sym,,p])=>s.mk2[sym]={p:r2(p*rnd(.92,1.08)),h:[]})}
  STK.forEach(([sym,,p])=>{if(!s.mk2[sym])s.mk2[sym]={p,h:[]}});
  if(s.mkAcc3===undefined)s.mkAcc3=0;
}
const _enterGame=enterGame;
enterGame=function(f){ensure3(S);_enterGame(f)};
const _endDay=endDay;
endDay=function(){
  processBranches();
  for(const k in S.ps){S.ps[k]=S.ps[k]*.6;if(S.ps[k]<.3)delete S.ps[k]}
  dayMarket();
  _endDay();
};
const _simEshop=simEshop;
simEshop=function(dt){_simEshop(dt);S.mkAcc3=(S.mkAcc3||0)+dt;while(S.mkAcc3>=150){S.mkAcc3-=150;hourMarket()}};

// ---------- navigácia ----------
if(!NAV.some(n=>n.id==='branches'))NAV.splice(NAV.findIndex(n=>n.id==='eshop')+1,0,{id:'branches',n:'Pobočky',i:'🏬'});
if(!NAV.some(n=>n.id==='invest'))NAV.splice(NAV.findIndex(n=>n.id==='bank')+1,0,{id:'invest',n:'Burza',i:'📈'});
VIEWS.branches=viewBranches;VIEWS.invest=viewInvest;
VIEWS.more=function(){
  const b=badges();
  return `<h1>Viac</h1><div class="grid g2">${['branches','pc','staff','bank','invest','mkt','acc','set'].map(id=>{const n=NAV.find(x=>x.id===id);
    return `<button class="card hov" data-a="nav" data-v="${id}" style="text-align:left"><div style="font-size:30px">${n.i}</div><h3 style="margin:8px 0 0">${n.n}</h3>${b[id]?`<span class="badge" style="position:absolute;top:12px;right:12px">${b[id]}</span>`:''}</button>`}).join('')}</div>`;
};
const _vSet=VIEWS.set;
VIEWS.set=function(){return _vSet().replace(/v0\.3/g,'v'+V).replace(/\(Update 2\)/,'(Update 3)').replace(window.TI_LOG[1].d,window.TI_LOG[0].d)};
// select v sprievodcovi pobočky
document.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.u3==='bCity'&&U.bw){U.bw.city=e.target.value;openModal(bNewHTML())}});

// ---------- AKCIE ----------
const findB=id=>S.branches.find(b=>b.id===+id);
Object.assign(A,{
  showLog:()=>openModal(logHTML(false)),
  showLogAll:()=>openModal(logHTML(true)),
  openSup:d=>{U.sup=d.id;const s=SUPPLIERS.find(x=>x.id===d.id),st=supStatus(s);U.cat=(st.out||st.low)?'mine':'all';U.q='';U.cart={};nav('buy')},
  restock:()=>openRestock(),
  rsQ:d=>{U.rs[d.id]=Math.max(0,(U.rs[d.id]||0)+(+d.d));rerenderRS()},
  rsAll:d=>{for(const id in U.rs)U.rs[id]=d.v==='rec'?Math.max(1,recQty(id)-totOf(id)-incoming(id)):+d.v;rerenderRS()},
  rsOrder:()=>{const c=rsCalc();if(!c.total||S.cash-c.total<-odLim())return;
    let n=0;for(const g of c.groups){placeOrder(g.sup,g.items,false,true);n++}
    floatCash(-c.total);closeModal();toast(`Odoslaných ${n} ${n===1?'objednávka':n<5?'objednávky':'objednávok'} za ${eur(c.total)}. Tovar je na ceste.`,'ok','🚚');save();render()},
  addRec:d=>{U.cart[d.id]=(U.cart[d.id]||0)+(+d.q);render()},
  addRecAll:()=>{const sup=SUPPLIERS.find(s=>s.id===U.sup);mine().filter(id=>supOf(id)===sup&&stOf(id)!=='ok').forEach(id=>{const n=Math.max(0,recQty(id)-totOf(id)-incoming(id));if(n)U.cart[id]=Math.max(U.cart[id]||0,n)});render()},
  // pobočky
  bNew:()=>{U.bw={si:1,city:null,mgrs:genMgrs(),mi:null};openModal(bNewHTML())},
  bSize:d=>{U.bw.si=+d.v;openModal(bNewHTML())},
  bMgr:d=>{U.bw.mi=+d.v;U.bw.mgr=U.bw.mgrs[+d.v];openModal(bNewHTML())},
  bBuild:()=>{const w=U.bw,oc=bOpenCost(w.city,w.si);if(w.mi==null||S.cash<oc.total||S.branches.length>=BMAX)return;
    book('Investície',-oc.total,`Otvorenie pobočky ${w.city} (${BSZ[w.si][0]} m²)`);
    S.branches.push({id:S.seq++,city:w.city,si:w.si,mgr:w.mgrs[w.mi],bal:0,invest:oc.total,age:0,hist:[],opened:S.day,ad:0});
    closeModal();confetti();sfx('lvl');toast(`Pobočka <b>${w.city}</b> je otvorená! Prvé výsledky uvidíš o polnoci.`,'vi','🏬');save();render()},
  bOpen:d=>{const b=findB(d.id);if(b)openModal(bDetailHTML(b))},
  bTake:d=>{const b=findB(d.id);if(!b||b.bal<=0)return;book('Prevod z pobočky',b.bal,`Výber zisku – pobočka ${b.city}`);floatCash(b.bal);b.bal=0;closeModal();sfx('cash');save();render()},
  bTakeAll:()=>{let t=0;S.branches.forEach(b=>{if(b.bal>0){book('Prevod z pobočky',b.bal,`Výber zisku – pobočka ${b.city}`);t+=b.bal;b.bal=0}});if(t){floatCash(t);sfx('cash');toast(`Vybral si ${eur(t)} zo všetkých pobočiek.`,'ok','💰')}save();render()},
  bUp:d=>{const b=findB(d.id),m2=BSZ[b.si][0],nx=BSZ[b.si+1];if(!nx)return;const c=Math.round((nx[0]-m2)*500);if(S.cash<c)return;
    book('Investície',-c,`Rozšírenie pobočky ${b.city} na ${nx[0]} m²`);b.si++;b.invest+=c;openModal(bDetailHTML(b));toast(`Pobočka ${b.city} má teraz ${nx[0]} m².`,'vi','📐');save()},
  bAd:d=>{const b=findB(d.id);if(S.cash<600)return;book('Marketing',-600,`Miestna reklama – pobočka ${b.city}`);b.ad=S.day+7;openModal(bDetailHTML(b))},
  bMgrSwap:d=>{const b=findB(d.id);if(S.cash<79)return;book('Nábor',-79,'Inzerát – vedúci pobočky');U.bs={id:b.id,mgrs:genMgrs()};
    openModal(`<h2 style="margin-top:0">👔 Nový vedúci – ${b.city}</h2><p class="small mut">Súčasný: ${esc(b.mgr.name)} ${starsHTML(b.mgr.stars)}</p><div class="list">${U.bs.mgrs.map((m,i)=>`<div class="cand"><div class="row"><b class="grow">${esc(m.name)}</b>${starsHTML(m.stars)}</div><div class="small mut">${m.age} r. · prax ${m.exp} r. · ${eur(bMgrGross(m.stars),0)} brutto/mes</div><button class="btn xs p" style="margin-top:6px" data-a="bMgrSet" data-v="${i}">Vymeniť</button></div>`).join('')}</div>`)},
  bMgrSet:d=>{const b=findB(U.bs.id);b.mgr=U.bs.mgrs[+d.v];toast(`Novým vedúcim pobočky ${b.city} je ${esc(b.mgr.name)}.`,'ok','👔');openModal(bDetailHTML(b));save()},
  bSell:d=>{const b=findB(d.id),v=r2(b.invest*.45);if(!confirm(`Predať pobočku ${b.city} za ${eur(v,0)}? Peniaze v jej pokladni (${eur(b.bal)}) sa prevedú na tvoj účet.`))return;
    book('Predaj pobočky',v,`Predaj pobočky ${b.city}`);if(b.bal)book('Prevod z pobočky',b.bal,`Pokladňa pobočky ${b.city}`);S.branches=S.branches.filter(x=>x!==b);closeModal();save();render()},
  // burza
  ipo:d=>{const p=+d.v/100,val=valuation(),get=r2(val*p*.93);if(!confirm(`Vstúpiť na burzu a predať ${d.v} % firmy za ${eur(get,0)}?`))return;
    book('Emisia akcií',get,`IPO – predaj ${d.v} % akcií investorom`);S.ipo.listed=true;S.ipo.own=r2(1-p);confetti();sfx('lvl');toast(`${esc(S.company)} je na burze! Získal si ${eur(get,0)}.`,'vi','🔔');save();render()},
  shSell:()=>{if(S.ipo.own-.05<.51)return;const get=r2(valuation()*.05*(S.ipo.mood||1)*.97);book('Emisia akcií',get,'Predaj 5 % akcií');S.ipo.own=r2(S.ipo.own-.05);floatCash(get);save();render()},
  shBuy:()=>{const x=Math.min(.05,1-S.ipo.own),c=r2(x*valuation()*(S.ipo.mood||1)*1.02);if(S.cash<c)return toast('Nemáš dosť peňazí.','bad','💸');book('Odkúpenie akcií',-c,`Spätný odkup ${Math.round(x*100)} % akcií`);S.ipo.own=r2(S.ipo.own+x);save();render()},
  stk:d=>{U.sq=1;U.ssym=d.s;openModal(stkHTML(d.s))},
  sq:d=>{U.sq=Math.max(1,(U.sq||1)+(+d.d));openModal(stkHTML(U.ssym))},
  stkBuy:d=>{const m=S.mk2[d.s],q=U.sq,val=r2(q*m.p),fee=r2(Math.max(2,val*.0025));if(S.cash<val+fee)return;
    const h=S.port[d.s]||(S.port[d.s]={q:0,avg:0});h.avg=r2((h.avg*h.q+val)/(h.q+q));h.q+=q;
    book('Akcie',-val,`Nákup ${q}× ${d.s} @ ${eur(m.p)}`);book('Bankové poplatky',-fee,'Poplatok za obchod s akciami');openModal(stkHTML(d.s));toast(`Kúpil si ${q}× ${d.s}.`,'ok','📈');render()},
  stkSell:d=>{const m=S.mk2[d.s],h=S.port[d.s],q=U.sq;if(!h||h.q<q)return;const val=r2(q*m.p),fee=r2(Math.max(2,val*.0025));
    h.q-=q;book('Akcie',val,`Predaj ${q}× ${d.s} @ ${eur(m.p)}`);book('Bankové poplatky',-fee,'Poplatok za obchod s akciami');openModal(stkHTML(d.s));toast(`Predal si ${q}× ${d.s} (${(m.p-h.avg)>=0?'zisk':'strata'} ${eur((m.p-h.avg)*q)}).`,'ok','📉');render()},
});

if(S){ensure3(S);render()}else renderStart();
})();
