// TechImpérium 2.0 – dáta hry: odvetvia, produkty, vylepšenia, majetok, úspechy, udalosti.
// Nové odvetvie = pridať jeden blok do ODV (rovnaký tvar ako ostatné).
var D = {};
D.VERSION = '2.0';
D.RELEASE = '14. 12. 2026';

// produkt: id, názov, ikonka, nákupná cena, predajná cena, dopyt (ks/deň na 1. úrovni), od úrovne, služba (bez skladu)
function P(id, n, e, cost, price, dem, lvl, svc) { return { id, n, e, cost, price, dem, lvl: lvl || 1, svc: !!svc }; }
// vylepšenie: id, názov, ikonka, cena, od úrovne, popis, efekt {dem, cap, price, rep, stock}
function U(id, n, e, cost, lvl, d, eff) { return { id, n, e, cost, lvl, d, eff }; }

D.GROUPS = [
  { id: 'gastro', n: 'Gastro', e: '🍽️' },
  { id: 'sluzby', n: 'Služby', e: '🛠️' },
  { id: 'vyroba', n: 'Výroba a farma', e: '🏭' },
  { id: 'obchod', n: 'Obchod', e: '🛍️' },
];

D.ODV = [
  {
    id: 'kaviaren', n: 'Kaviareň', e: '☕', g: 'gastro', stock: 'Suroviny', start: 3000,
    d: 'Káva, koláče a brunch. Lacný štart, rýchle tržby, nízke marže na kus.',
    staff: { n: 'Barista', e: '🧑‍🍳', wage: 1150, cap: 60 }, own: 55,
    lv: [
      { n: 'Kávový stánok', cost: 0, rent: 350, dem: 1 },
      { n: 'Malá kaviareň', cost: 5000, rent: 900, dem: 2.2 },
      { n: 'Kaviareň s terasou', cost: 44000, rent: 2100, dem: 4.2 },
      { n: 'Kaviareň v centre', cost: 242000, rent: 4800, dem: 7.5 },
      { n: 'Sieť kaviarní', cost: 859000, rent: 10500, dem: 12 },
    ],
    p: [
      P('espr', 'Espresso', '☕', 0.35, 1.9, 30), P('capp', 'Cappuccino', '🥛', 0.55, 2.7, 24), P('kolac', 'Domáci koláč', '🍰', 0.9, 2.9, 14),
      P('ice', 'Ľadová káva', '🧊', 0.7, 3.6, 14, 2), P('bag', 'Bageta', '🥖', 1.4, 4.3, 16, 2),
      P('smo', 'Smoothie', '🥤', 1.2, 4.5, 12, 3), P('brun', 'Brunch', '🍳', 3.2, 9.9, 12, 3),
      P('zrn', 'Zrnková káva 1 kg', '🫘', 6, 16, 7, 4), P('cat', 'Firemný catering', '🎉', 45, 140, 1.5, 5),
    ],
    u: [
      U('mach', 'Profi kávovar', '⚙️', 2500, 1, '+20 % kapacita', { cap: 0.2 }),
      U('wifi', 'Wi-Fi a zásuvky', '📶', 800, 1, '+10 % zákazníkov', { dem: 0.1 }),
      U('ig', 'Instagram reklama', '📸', 3000, 1, '+15 % zákazníkov', { dem: 0.15 }),
      U('loy', 'Vernostné karty', '💳', 2000, 1, '+5 % zákazníkov, +8 reputácia', { dem: 0.05, rep: 8 }),
      U('ter', 'Letná terasa', '⛱️', 12000, 2, '+20 % zákazníkov', { dem: 0.2 }),
      U('bar', 'Baristický kurz', '🎓', 6000, 2, 'Môžeš mať o 8 % vyššie ceny', { price: 0.08 }),
      U('wolt', 'Rozvoz cez Wolt', '🛵', 15000, 3, '+25 % zákazníkov', { dem: 0.25 }),
      U('roast', 'Vlastná pražiareň', '🔥', 60000, 4, 'Ceny +10 %, sklad +2 dni', { price: 0.1, stock: 2 }),
    ],
    rv: [['Coffee Point', 1], ['Kávička u Evky', 1.6], ['Starbucks', 4]],
  },
  {
    id: 'pizzeria', n: 'Pizzeria', e: '🍕', g: 'gastro', stock: 'Suroviny', start: 5000,
    d: 'Pizza, cestoviny a rozvoz. Vyššie ceny na objednávku, potrebuješ kuchárov.',
    staff: { n: 'Pizzaiolo', e: '👨‍🍳', wage: 1250, cap: 32 }, own: 30,
    lv: [
      { n: 'Pizza okienko', cost: 0, rent: 500, dem: 1 },
      { n: 'Malá pizzeria', cost: 6000, rent: 1200, dem: 2.2 },
      { n: 'Pizzeria s rozvozom', cost: 58000, rent: 2700, dem: 4.2 },
      { n: 'Reštaurácia', cost: 270000, rent: 5800, dem: 7.5 },
      { n: 'Sieť pizzerií', cost: 878000, rent: 12500, dem: 12 },
    ],
    p: [
      P('marg', 'Margherita', '🍕', 2, 7.5, 12), P('sal', 'Salámová pizza', '🍕', 2.6, 8.9, 10), P('kof', 'Kofola', '🥤', 0.5, 2.2, 14),
      P('quat', 'Quattro formaggi', '🧀', 3.3, 10.5, 8, 2), P('calz', 'Calzone', '🥟', 3, 9.9, 6, 2), P('tir', 'Tiramisu', '🍮', 1.3, 4.5, 7, 2),
      P('pasta', 'Cestoviny', '🍝', 2.4, 9, 9, 3), P('burg', 'Burger', '🍔', 3.5, 11.5, 9, 3),
      P('vino', 'Fľaša vína', '🍷', 2.5, 9, 5, 4), P('osl', 'Oslava (balík)', '🎂', 120, 380, 0.8, 5),
    ],
    u: [
      U('pec', 'Pec na drevo', '🔥', 6000, 1, 'Ceny +8 %', { price: 0.08 }),
      U('flyer', 'Letáky po meste', '📰', 900, 1, '+10 % zákazníkov', { dem: 0.1 }),
      U('menu', 'Obedové menu', '🍽️', 2500, 1, '+15 % zákazníkov', { dem: 0.15 }),
      U('roz', 'Vlastný rozvoz', '🛵', 9000, 2, '+25 % zákazníkov', { dem: 0.25 }),
      U('kuch', 'Väčšia kuchyňa', '🧑‍🍳', 14000, 2, '+25 % kapacita', { cap: 0.25 }),
      U('app', 'Objednávková appka', '📱', 20000, 3, '+20 % zákazníkov, +5 reputácia', { dem: 0.2, rep: 5 }),
      U('chef', 'Talianský šéfkuchár', '🇮🇹', 45000, 4, 'Ceny +12 %, +10 reputácia', { price: 0.12, rep: 10 }),
      U('chlad', 'Veľký chladiaci box', '❄️', 8000, 2, 'Sklad +2 dni', { stock: 2 }),
    ],
    rv: [['Pizza Mama', 1], ['Don Corleone', 1.8], ['Domino\'s', 4]],
  },
  {
    id: 'autoservis', n: 'Autoservis', e: '🔧', g: 'sluzby', stock: 'Diely a materiál', start: 6000,
    d: 'Oleje, pneumatiky, brzdy. Málo zákazníkov, ale každá zákazka sa oplatí.',
    staff: { n: 'Mechanik', e: '🧑‍🔧', wage: 1450, cap: 5 }, own: 5,
    lv: [
      { n: 'Garáž', cost: 0, rent: 400, dem: 1 },
      { n: 'Dielňa', cost: 13000, rent: 1100, dem: 2.2 },
      { n: 'Autoservis', cost: 87000, rent: 2600, dem: 4.2 },
      { n: 'Autocentrum', cost: 465000, rent: 5500, dem: 7.5 },
      { n: 'Sieť servisov', cost: 1470000, rent: 12000, dem: 12 },
    ],
    p: [
      P('olej', 'Výmena oleja', '🛢️', 28, 75, 1.6), P('pneu', 'Prezutie pneumatík', '🛞', 6, 40, 2.2), P('brzd', 'Brzdy', '🛑', 45, 140, 0.7),
      P('diag', 'Diagnostika', '💻', 3, 35, 1.2, 2, true), P('stk', 'Príprava na STK', '📋', 10, 60, 0.9, 2), P('klima', 'Plnenie klímy', '❄️', 15, 65, 1, 2),
      P('rozv', 'Rozvody', '⚙️', 120, 380, 0.4, 3), P('karo', 'Karoséria a lak', '🎨', 150, 520, 0.35, 3),
      P('det', 'Detailing', '✨', 25, 140, 0.7, 4), P('ojaz', 'Predaj ojazdeného auta', '🚗', 6500, 8200, 0.12, 5),
    ],
    u: [
      U('zdvih', 'Druhý zdvihák', '🏗️', 4000, 1, '+25 % kapacita', { cap: 0.25 }),
      U('google', 'Google profil a recenzie', '⭐', 600, 1, '+10 % zákazníkov, +5 reputácia', { dem: 0.1, rep: 5 }),
      U('nahr', 'Náhradné auto', '🚙', 7000, 1, '+15 % zákazníkov', { dem: 0.15 }),
      U('tester', 'Profi diagnostika', '🔌', 9000, 2, 'Ceny +8 %', { price: 0.08 }),
      U('sklad', 'Sklad dielov', '📦', 6000, 2, 'Sklad +3 dni', { stock: 3 }),
      U('flot', 'Zmluvy s firmami', '🤝', 18000, 3, '+25 % zákazníkov', { dem: 0.25 }),
      U('lak', 'Lakovacia komora', '🎨', 40000, 3, 'Ceny +10 %, +15 % kapacita', { price: 0.1, cap: 0.15 }),
      U('znac', 'Autorizácia značky', '🏅', 90000, 4, '+20 % zákazníkov, +10 reputácia', { dem: 0.2, rep: 10 }),
    ],
    rv: [['Garáž u Jana', 1], ['AutoFix', 2], ['Bosch Car Service', 4]],
  },
  {
    id: 'fitko', n: 'Fitko', e: '🏋️', g: 'sluzby', stock: 'Doplnky', start: 8000,
    d: 'Vstupy, permanentky a tréningy. Väčšina sú služby – skoro žiadny sklad.',
    staff: { n: 'Tréner', e: '🏃', wage: 1200, cap: 45 }, own: 40,
    lv: [
      { n: 'Garážové fitko', cost: 0, rent: 600, dem: 1 },
      { n: 'Fitness štúdio', cost: 9000, rent: 1500, dem: 2.2 },
      { n: 'Fitness centrum', cost: 57000, rent: 3400, dem: 4.2 },
      { n: 'Wellness a fitness', cost: 252000, rent: 7200, dem: 7.5 },
      { n: 'Sieť fitiek', cost: 895000, rent: 14500, dem: 12 },
    ],
    p: [
      P('vstup', 'Jednorazový vstup', '🎟️', 0.3, 4.5, 20, 1, true), P('perm', 'Mesačná permanentka', '📅', 1, 39, 1.3, 1, true), P('shake', 'Proteínový shake', '🥤', 1, 3.5, 8),
      P('pt', 'Osobný tréning', '💪', 0, 30, 1, 2, true), P('lek', 'Skupinová lekcia', '🧘', 0.2, 7, 8, 2, true),
      P('sauna', 'Sauna', '🧖', 0.8, 8, 6, 3, true), P('dopl', 'Výživové doplnky', '💊', 12, 29, 3, 3),
      P('mas', 'Masáž', '💆', 3, 35, 2, 4, true), P('online', 'Online program', '📲', 0, 19, 4, 5, true),
    ],
    u: [
      U('stroje', 'Nové stroje', '🏋️', 5000, 1, '+15 % zákazníkov', { dem: 0.15 }),
      U('hud', 'Ozvučenie a svetlá', '🎵', 1200, 1, '+8 % zákazníkov, +4 reputácia', { dem: 0.08, rep: 4 }),
      U('nonstop', 'Otvorené nonstop (čipy)', '🔑', 7000, 1, '+20 % kapacita', { cap: 0.2 }),
      U('satne', 'Luxusné šatne', '🚿', 10000, 2, 'Ceny +8 %', { price: 0.08 }),
      U('tiktok', 'TikTok s trénermi', '🎬', 6000, 2, '+20 % zákazníkov', { dem: 0.2 }),
      U('bazen', 'Bazén', '🏊', 60000, 3, '+20 % zákazníkov, ceny +6 %', { dem: 0.2, price: 0.06 }),
      U('app', 'Rezervačná appka', '📱', 15000, 3, '+20 % kapacita', { cap: 0.2 }),
      U('celeb', 'Známy fitness tréner', '🌟', 50000, 4, '+15 % zákazníkov, +12 reputácia', { dem: 0.15, rep: 12 }),
    ],
    rv: [['Gym Rocky', 1], ['FitZone', 2], ['Golem Club', 4]],
  },
  {
    id: 'farma', n: 'Farma', e: '🚜', g: 'vyroba', stock: 'Osivo a krmivo', start: 7000,
    d: 'Vajcia, zemiaky, mlieko až po export obilia. Stabilný a pokojný biznis.',
    staff: { n: 'Farmár', e: '👨‍🌾', wage: 1100, cap: 28 }, own: 26,
    lv: [
      { n: 'Záhumienok', cost: 0, rent: 250, dem: 1 },
      { n: 'Malá farma', cost: 6000, rent: 700, dem: 2.2 },
      { n: 'Rodinná farma', cost: 35000, rent: 1800, dem: 4.2 },
      { n: 'Agro družstvo', cost: 168000, rent: 4400, dem: 7.5 },
      { n: 'Agro holding', cost: 587000, rent: 9800, dem: 12 },
    ],
    p: [
      P('vaj', 'Vajcia (30 ks)', '🥚', 3, 7.5, 8), P('zem', 'Zemiaky (10 kg)', '🥔', 2.2, 6, 7), P('zel', 'Bedňa zeleniny', '🥬', 3, 9, 5),
      P('mlie', 'Mlieko (10 l)', '🥛', 3.5, 10, 6, 2), P('med', 'Med', '🍯', 3.5, 9, 4, 2),
      P('syr', 'Domáci syr', '🧀', 3, 9, 6, 3), P('hov', 'Hovädzie (5 kg)', '🥩', 30, 62, 1.6, 3),
      P('jah', 'Jahody (bedňa)', '🍓', 6, 16, 4, 4), P('obil', 'Obilie (tona)', '🌾', 150, 240, 0.35, 5),
    ],
    u: [
      U('trak', 'Starší traktor', '🚜', 5000, 1, '+25 % kapacita', { cap: 0.25 }),
      U('trh', 'Stánok na trhu', '🧺', 1500, 1, '+12 % zákazníkov', { dem: 0.12 }),
      U('bio', 'BIO certifikát', '🌱', 6000, 1, 'Ceny +10 %', { price: 0.1 }),
      U('chlad', 'Chladiareň', '❄️', 8000, 2, 'Sklad +3 dni', { stock: 3 }),
      U('rest', 'Zmluvy s reštauráciami', '🤝', 12000, 2, '+20 % zákazníkov', { dem: 0.2 }),
      U('fol', 'Fóliovníky', '🏕️', 20000, 3, '+20 % kapacita, +10 % zákazníkov', { cap: 0.2, dem: 0.1 }),
      U('dron', 'Drony a GPS', '🛰️', 45000, 4, '+25 % kapacita', { cap: 0.25 }),
      U('reta', 'Dodávky do Tesca', '🏬', 80000, 4, '+30 % zákazníkov', { dem: 0.3 }),
    ],
    rv: [['Farma Kováč', 1], ['Agro Zemplín', 2], ['Agrofert', 5]],
  },
  {
    id: 'pekaren', n: 'Pekáreň', e: '🥖', g: 'vyroba', stock: 'Suroviny', start: 4500,
    d: 'Rožky, chlieb, koláče. Stovky kusov denne za malé ceny.',
    staff: { n: 'Pekár', e: '🧑‍🍳', wage: 1150, cap: 320 }, own: 330,
    lv: [
      { n: 'Domáca pekáreň', cost: 0, rent: 300, dem: 1 },
      { n: 'Malá pekáreň', cost: 4000, rent: 900, dem: 2.2 },
      { n: 'Pekáreň s predajňou', cost: 41000, rent: 2100, dem: 4.2 },
      { n: 'Priemyselná pekáreň', cost: 209000, rent: 4900, dem: 7.5 },
      { n: 'Pekárenská sieť', cost: 826000, rent: 10800, dem: 12 },
    ],
    p: [
      P('rozok', 'Rožok', '🥐', 0.04, 0.15, 230), P('chlieb', 'Chlieb', '🍞', 0.45, 1.9, 30), P('pag', 'Pagáč', '🥨', 0.2, 0.9, 40),
      P('crois', 'Croissant', '🥐', 0.25, 1.2, 40, 2), P('kol', 'Koláč (kus)', '🧁', 0.4, 1.6, 30, 2),
      P('bagt', 'Bageta', '🥖', 0.5, 2, 40, 3), P('torta', 'Torta na objednávku', '🎂', 9, 32, 1.5, 3),
      P('palet', 'Paleta pre obchody', '🚚', 60, 150, 1, 4), P('exp', 'Export mrazeného pečiva', '🌍', 400, 900, 0.3, 5),
    ],
    u: [
      U('pec', 'Väčšia pec', '🔥', 3500, 1, '+25 % kapacita', { cap: 0.25 }),
      U('rano', 'Otvorené od 6:00', '🌅', 1000, 1, '+12 % zákazníkov', { dem: 0.12 }),
      U('kvas', 'Kváskový chlieb', '🫓', 4000, 1, 'Ceny +8 %', { price: 0.08 }),
      U('auto', 'Rozvozová dodávka', '🚐', 15000, 2, '+20 % zákazníkov', { dem: 0.2 }),
      U('linka', 'Výrobná linka', '🏭', 30000, 3, '+30 % kapacita', { cap: 0.3 }),
      U('mraz', 'Mraziaci box', '🧊', 9000, 2, 'Sklad +3 dni', { stock: 3 }),
      U('skoly', 'Desiaty do škôl', '🏫', 20000, 3, '+20 % zákazníkov', { dem: 0.2 }),
      U('znac', 'Vlastná značka v obchodoch', '🏷️', 70000, 4, 'Ceny +10 %, +10 reputácia', { price: 0.1, rep: 10 }),
    ],
    rv: [['Pekáreň Anička', 1], ['Zemplínsky chlebík', 2], ['Penam', 5]],
  },
  {
    id: 'elektronika', n: 'Elektronika', e: '📱', g: 'obchod', stock: 'Tovar', start: 5000,
    d: 'Káble, mobily, konzoly až po herné PC. Drahý tovar, nižšie marže.',
    staff: { n: 'Predavač', e: '🧑‍💼', wage: 1150, cap: 13 }, own: 12,
    lv: [
      { n: 'Stánok v nákupáku', cost: 0, rent: 300, dem: 1 },
      { n: 'Malá predajňa', cost: 9000, rent: 900, dem: 2.2 },
      { n: 'Predajňa', cost: 65000, rent: 2200, dem: 4.2 },
      { n: 'Predajňa + e-shop', cost: 358000, rent: 5400, dem: 7.5 },
      { n: 'Elektro reťazec', cost: 1336000, rent: 12000, dem: 12 },
    ],
    p: [
      P('kab', 'Káble a nabíjačky', '🔌', 3, 12, 6), P('kryt', 'Kryty a sklá', '📱', 2, 14, 5), P('sluch', 'Slúchadlá', '🎧', 15, 35, 2), P('repas', 'Repasovaný mobil', '♻️', 120, 199, 0.4),
      P('sams', 'Samsung Galaxy A', '📱', 170, 249, 0.6, 2), P('power', 'Powerbanka', '🔋', 12, 29, 2, 2),
      P('iph', 'iPhone', '🍏', 780, 999, 0.3, 3), P('nb', 'Notebook', '💻', 520, 699, 0.35, 3), P('ps5', 'PlayStation 5', '🎮', 430, 529, 0.3, 3),
      P('pc', 'Herné PC', '🖥️', 950, 1299, 0.18, 4), P('tv', 'TV 65"', '📺', 640, 899, 0.22, 4), P('gpu', 'Grafika RTX', '🟩', 1900, 2399, 0.12, 5),
    ],
    u: [
      U('vit', 'Osvetlené vitríny', '💡', 1500, 1, '+10 % zákazníkov', { dem: 0.1 }),
      U('serv', 'Servis displejov', '🛠️', 4000, 1, 'Ceny +6 %, +5 reputácia', { price: 0.06, rep: 5 }),
      U('fb', 'Reklama na Facebooku', '📣', 3000, 1, '+15 % zákazníkov', { dem: 0.15 }),
      U('splat', 'Nákup na splátky', '💳', 8000, 2, '+20 % zákazníkov', { dem: 0.2 }),
      U('sklad', 'Sklad za predajňou', '📦', 10000, 2, 'Sklad +3 dni', { stock: 3 }),
      U('demo', 'Herná zóna na skúšanie', '🕹️', 25000, 3, '+15 % zákazníkov, ceny +5 %', { dem: 0.15, price: 0.05 }),
      U('expr', 'Doručenie do 24 h', '🚚', 40000, 4, '+25 % zákazníkov', { dem: 0.25 }),
      U('apr', 'Apple Premium Partner', '🍏', 90000, 4, 'Ceny +8 %, +10 reputácia', { price: 0.08, rep: 10 }),
    ],
    rv: [['Mobil Centrum', 1], ['NAY', 3], ['Alza', 6]],
  },
  {
    id: 'oblecenie', n: 'Oblečenie', e: '👕', g: 'obchod', stock: 'Tovar', start: 4000,
    d: 'Tričká, mikiny, tenisky až po vlastnú kolekciu. Vysoké marže, sezónne výkyvy.',
    staff: { n: 'Predavačka', e: '🧑‍💼', wage: 1100, cap: 16 }, own: 14,
    lv: [
      { n: 'Stánok na trhu', cost: 0, rent: 250, dem: 1 },
      { n: 'Butik', cost: 7000, rent: 850, dem: 2.2 },
      { n: 'Módny obchod', cost: 62000, rent: 2000, dem: 4.2 },
      { n: 'Obchodný dom', cost: 311000, rent: 4900, dem: 7.5 },
      { n: 'Módna značka', cost: 1077000, rent: 10800, dem: 12 },
    ],
    p: [
      P('tric', 'Tričko', '👕', 4, 15, 5), P('pon', 'Ponožky', '🧦', 1, 5, 7), P('mik', 'Mikina', '🧥', 12, 35, 2.2),
      P('rif', 'Rifle', '👖', 14, 45, 1.8, 2), P('bund', 'Bunda', '🧥', 30, 89, 1.1, 2),
      P('ten', 'Tenisky', '👟', 40, 99, 1.4, 3), P('saty', 'Šaty', '👗', 18, 59, 1.4, 3),
      P('obl', 'Oblek', '🤵', 90, 249, 0.4, 4), P('kol', 'Vlastná kolekcia', '🏷️', 8, 39, 4, 5),
    ],
    u: [
      U('kab', 'Skúšobné kabínky', '🚪', 1000, 1, '+10 % zákazníkov', { dem: 0.1 }),
      U('ig', 'Instagram s modelkami', '📸', 3000, 1, '+15 % zákazníkov', { dem: 0.15 }),
      U('vyk', 'Pekná výklad', '🪟', 2500, 1, 'Ceny +6 %', { price: 0.06 }),
      U('eshop', 'Malý e-shop', '🛒', 9000, 2, '+25 % zákazníkov', { dem: 0.25 }),
      U('sklad', 'Sklad', '📦', 7000, 2, 'Sklad +3 dni', { stock: 3 }),
      U('znac', 'Značkové kúsky', '🏷️', 20000, 3, 'Ceny +10 %', { price: 0.1 }),
      U('infl', 'Spolupráca s influencerom', '🤳', 30000, 3, '+20 % zákazníkov, +8 reputácia', { dem: 0.2, rep: 8 }),
      U('show', 'Módna prehliadka', '💃', 80000, 4, '+15 % zákazníkov, ceny +8 %', { dem: 0.15, price: 0.08 }),
    ],
    rv: [['Second hand Lucia', 1], ['Reserved', 3], ['Zara', 5]],
  },
];

// cenová stratégia: násobok ceny, násobok dopytu, zmena reputácie za deň
D.PRICE = {
  lacne: { n: 'Lacné', e: '🟢', pm: 0.9, dm: 1.22, rep: 0.15 },
  normal: { n: 'Normálne', e: '🔵', pm: 1, dm: 1, rep: 0 },
  drahe: { n: 'Drahé', e: '🟠', pm: 1.15, dm: 0.8, rep: -0.05 },
  luxus: { n: 'Luxus', e: '🔴', pm: 1.32, dm: 0.58, rep: -0.15 },
};
D.PRICE_ORDER = ['lacne', 'normal', 'drahe', 'luxus'];

D.DIFF = {
  lahka: { n: 'Ľahká', e: '😎', cash: 25000, d: 'Bohatá rodina ti požičala 25 000 €.' },
  normal: { n: 'Normálna', e: '🙂', cash: 10000, d: 'Úspory z brigád – 10 000 €.' },
  tazka: { n: 'Ťažká', e: '😬', cash: 5000, d: 'Len 5 000 €. Každá chyba bolí.' },
};

D.AVATARS = ['🧑', '👨', '👩', '🧔', '👱', '🧑‍🦱', '👨‍🦰', '🧑‍💼', '😎', '🤠'];

// automatizácie pre celý holding: jednorazová cena + mesačný poplatok za každú firmu
D.AUTO = [
  { id: 'restock', n: 'Automatické doobjednávanie', e: '📦', cost: 3000, fee: 120, d: 'Každý večer doplní zásoby podľa toho, ako rýchlo sa predávajú. Už žiadne „vypredané“.' },
  { id: 'price', n: 'Automatické ceny', e: '🏷️', cost: 5000, fee: 150, d: 'Každý deň nastaví ceny podľa dopytu. Keď je plno, zdraží, keď je prázdno, zlacní.' },
  { id: 'hr', n: 'HR manažér', e: '🧑‍💼', cost: 8000, fee: 400, d: 'Sám prijíma a prepúšťa ľudí podľa toho, koľko je zákazníkov.' },
  { id: 'acc', n: 'Účtovník', e: '📊', cost: 4000, fee: 250, d: 'Platí dane a odvody za teba a ušetrí 10 % na daniach.' },
];

D.LUX = [
  { id: 'mobil', n: 'Nový iPhone', e: '📱', cost: 1200, pr: 1 },
  { id: 'auto1', n: 'Ojazdená Octavia', e: '🚗', cost: 9000, pr: 2 },
  { id: 'rolex', n: 'Hodinky Rolex', e: '⌚', cost: 15000, pr: 3 },
  { id: 'bmw', n: 'Nové BMW M3', e: '🏎️', cost: 95000, pr: 4 },
  { id: 'byt', n: 'Byt v Michalovciach', e: '🏢', cost: 120000, pr: 5 },
  { id: 'dom', n: 'Dom so záhradou', e: '🏡', cost: 320000, pr: 8 },
  { id: 'chata', n: 'Chata v Tatrách', e: '🏔️', cost: 420000, pr: 8 },
  { id: 'porsche', n: 'Porsche 911', e: '🏁', cost: 210000, pr: 7 },
  { id: 'pent', n: 'Penthouse v Bratislave', e: '🌆', cost: 1200000, pr: 12 },
  { id: 'jachta', n: 'Jachta', e: '🛥️', cost: 3000000, pr: 15 },
  { id: 'lietadlo', n: 'Súkromné lietadlo', e: '✈️', cost: 9000000, pr: 20 },
  { id: 'klub', n: 'Vlastný futbalový klub', e: '⚽', cost: 30000000, pr: 30 },
  { id: 'vesmir', n: 'Let do vesmíru', e: '🚀', cost: 75000000, pr: 40 },
];

// úspechy: id, názov, ikonka, popis, odmena €
D.ACH = [
  ['prvy', 'Prvý predaj', '🎉', 'Predaj prvú vec', 200],
  ['zam', 'Zamestnávateľ', '🤝', 'Prijmi prvého zamestnanca', 500],
  ['lv2', 'Rastieme', '📈', 'Vylepši firmu na 2. úroveň', 1000],
  ['lv3', 'Stredná firma', '🏬', 'Firma na 3. úrovni', 3000],
  ['lv5', 'Na vrchole odvetvia', '👑', 'Firma na 5. úrovni', 20000],
  ['f2', 'Druhý biznis', '🧩', 'Vlastni 2 firmy', 2000],
  ['f4', 'Holding', '🏛️', 'Vlastni 4 firmy', 10000],
  ['f8', 'Impérium', '🌍', 'Vlastni všetkých 8 odvetví', 100000],
  ['m100', 'Stotisícový', '💰', 'Čistý majetok 100 000 €', 0],
  ['m1', 'Milionár', '💎', 'Čistý majetok 1 000 000 €', 0],
  ['m10', 'Multimilionár', '🏦', 'Čistý majetok 10 000 000 €', 0],
  ['m100m', 'Ako Musk', '🚀', 'Čistý majetok 100 000 000 €', 0],
  ['riv', 'Žralok', '🦈', 'Kúp konkurenta', 0],
  ['pob', 'Sieť', '🗺️', 'Otvor prvú pobočku', 0],
  ['pob10', 'Všade', '📍', 'Maj 10 pobočiek v jednej firme', 0],
  ['auto', 'Lenivý šéf', '🤖', 'Kúp všetky 4 automatizácie', 0],
  ['lux', 'Odmena', '🛍️', 'Kúp si prvú vec z majetku', 0],
  ['klub', 'Prezident klubu', '⚽', 'Kúp si futbalový klub', 0],
  ['rep', 'Obľúbený', '❤️', 'Reputácia firmy 90+', 5000],
  ['rok', 'Prvý rok', '🎂', 'Prežiť celý rok v biznise', 5000],
  ['mes50', 'Mašina na peniaze', '⚙️', 'Zisk 50 000 € za mesiac', 0],
];

// udalosti s rozhodnutím; efekt: cash, rep, dem/cap/closed na X dní, restock zľava, wage
D.EVENTS = [
  { id: 'infl', e: '🤳', t: 'Influencer ponúka spoluprácu', d: 'Známa slovenská influencerka chce natočiť video o tvojej firme.',
    a: [{ n: 'Zaplatiť 1 500 €', cash: -1500, dem: [0.3, 7] }, { n: 'Odmietnuť', }] },
  { id: 'pokaz', e: '💥', t: 'Pokazilo sa zariadenie', d: 'Hlavné zariadenie prestalo fungovať.',
    a: [{ n: 'Opraviť hneď (900 €)', cash: -900 }, { n: 'Počkať na lacnejšieho technika', cap: [-0.35, 4] }] },
  { id: 'recenz', e: '⭐', t: 'Zlá recenzia na Google', d: 'Nespokojný zákazník napísal tvrdú recenziu.',
    a: [{ n: 'Slušne odpovedať a dať zľavu', cash: -50, rep: 3 }, { n: 'Ignorovať', rep: -6 }] },
  { id: 'fest', e: '🎪', t: 'Mestské dni Michaloviec', d: 'Môžeš mať stánok na festivale.',
    a: [{ n: 'Prenajať stánok (700 €)', cash: -700, dem: [0.45, 3] }, { n: 'Nejdem', }] },
  { id: 'dodav', e: '🚛', t: 'Dodávateľ má výpredaj', d: 'Ponúka všetky zásoby o 30 % lacnejšie.',
    a: [{ n: 'Doplniť všetko so zľavou', restock: 0.7 }, { n: 'Netreba', }] },
  { id: 'konk', e: '⚔️', t: 'Konkurencia robí veľké zľavy', d: 'Konkurent spustil týždeň mega zliav.',
    a: [{ n: 'Spustiť vlastnú akciu (1 000 €)', cash: -1000, dem: [0.1, 5] }, { n: 'Nereagovať', dem: [-0.18, 5] }] },
  { id: 'tv', e: '📺', t: 'Reportáž v televízii', d: 'Regionálna televízia chce o tebe natočiť reportáž.',
    a: [{ n: 'Jasné, poďte!', rep: 8, dem: [0.15, 4] }, { n: 'Nemám čas', }] },
  { id: 'sutaz', e: '🏆', t: 'Súťaž Podnikateľ roka', d: 'Tvoja firma bola nominovaná. Prihláška stojí 300 €.',
    a: [{ n: 'Prihlásiť sa (300 €)', cash: -300, luck: [0.45, 6000, 6] }, { n: 'Nie', }] },
  { id: 'chrip', e: '🤒', t: 'Chrípková sezóna', d: 'Polovica ľudí je na PN.',
    a: [{ n: 'Zaplatiť brigádnikov (800 €)', cash: -800 }, { n: 'Zvládneme to', cap: [-0.3, 4] }] },
  { id: 'elek', e: '⚡', t: 'Výpadok elektriny', d: 'V celej štvrti nejde prúd.',
    a: [{ n: 'Požičať generátor (1 200 €)', cash: -1200 }, { n: 'Zavrieť na deň', closed: 1 }] },
  { id: 'futbal', e: '⚽', t: 'Sponzoring futbalového klubu', d: 'Miestny klub hľadá sponzora na dresy.',
    a: [{ n: 'Sponzorovať (1 000 €)', cash: -1000, rep: 10 }, { n: 'Nie', }] },
  { id: 'bloger', e: '🍴', t: 'Bloger hľadá najlepší podnik', d: 'Chce vyskúšať tvoje produkty zadarmo.',
    a: [{ n: 'Dať mu to zadarmo (300 €)', cash: -300, rep: 6, dem: [0.15, 5] }, { n: 'Nie', }] },
  { id: 'mzda', e: '💬', t: 'Zamestnanci chcú vyššie mzdy', d: 'Tím sa sťažuje, že ceny rastú a výplaty nie.',
    a: [{ n: 'Pridať 8 %', wage: 0.08, rep: 4 }, { n: 'Odmietnuť', cap: [-0.15, 10], rep: -3 }] },
  { id: 'grant', e: '🇪🇺', t: 'Eurofondy', d: 'Môžeš požiadať o dotáciu na modernizáciu.',
    a: [{ n: 'Podať žiadosť (200 €)', cash: -200, luck: [0.5, 4000, 0] }, { n: 'Zbytočná byrokracia', }] },
];

D.MONTHS = ['január', 'február', 'marec', 'apríl', 'máj', 'jún', 'júl', 'august', 'september', 'október', 'november', 'december'];
D.DAYS = ['Po', 'Ut', 'St', 'Št', 'Pi', 'So', 'Ne'];
D.SEASON = [0.85, 0.85, 0.92, 0.95, 1, 1, 0.95, 0.95, 1.05, 1.05, 1.15, 1.35];

D.NEWS = [
  'Celá hra je prerobená – už to nie je len elektronika!',
  '8 odvetví v 4 skupinách: Gastro, Služby, Výroba a farma, Obchod',
  'Holding – podnikaj vo viacerých odvetviach naraz a prepínaj medzi firmami',
  'Automatizácie na kúpu: doobjednávanie, ceny, HR manažér, účtovník',
  'Žiadne papierovačky – stačí vybrať cenu (Lacné / Normálne / Drahé / Luxus) a doplniť zásoby',
  'Konkurenti, ktorých môžeš kúpiť, a pobočky od 4. úrovne',
  'Majetok – od iPhonu až po futbalový klub a let do vesmíru',
  'Pauza a zrýchlenie 2× / 5× / 10×, zisk aj keď nehráš (až 3 dni)',
  'Nová hra – staré uloženie z verzie 1.0 sa nepoužíva',
];

// ===== balans (jedno miesto na doladenie tempa hry) =====
D.BAL = { dem: 1.7 };
D.ODV.forEach(o => {
  o.own = Math.round(o.own * D.BAL.dem);
  o.staff.cap = Math.round(o.staff.cap * D.BAL.dem);
  o.p.forEach(p => { p.dem = +(p.dem * D.BAL.dem).toFixed(2); });
});
