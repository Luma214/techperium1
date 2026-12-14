// TechImpérium 3.0 – odvetvia, úrovne, vylepšenia, sklady.
// Produkt: [id, názov, ikonka, nákupná cena €, predajná cena €, váha dopytu, od úrovne (1–10), služba bez skladu]
// Dopyt sa dopočíta automaticky (D.calibrate), aby každé odvetvie bolo vyvážené.
var D = {};
D.VERSION = '3.0';
D.RELEASE = '14. 12. 2026';

D.GROUPS = [
  ['gastro', 'Gastro', '🍽️'], ['sluzby', 'Služby', '🛠️'], ['turizmus', 'Turizmus a zábava', '🏨'], ['vyroba', 'Výroba a farma', '🌾'],
  ['obchod', 'Obchod', '🛍️'], ['priemysel', 'Priemysel a stavby', '🏗️'], ['tech', 'Tech a financie', '💻'], ['mega', 'Mega biznis', '🚀'],
];
// tier: 0 študent, 1 malý biznis, 2 stredný, 3 veľký, 4 korporácia, 5 megakorporácia
D.TIER = [
  { n: 'Študentský biznis', ratio: 0.9 }, { n: 'Malý biznis', ratio: 0.16 }, { n: 'Stredná firma', ratio: 0.1 },
  { n: 'Veľká firma', ratio: 0.07 }, { n: 'Korporácia', ratio: 0.05 }, { n: 'Megakorporácia', ratio: 0.035 },
];

D.ODV = [
  // ===== tier 0 – študent =====
  { id: 'bazos', n: 'Bazoš predajca', e: '📦', g: 'obchod', tier: 0, start: 300, noun: ['predaj', 'm'], unit: 'Pobočka', stock: 'sklad', staff: ['Brigádnik', '🧑', 450],
    d: 'Kupuješ lacno, predávaš drahšie – mobily, hry, tenisky z druhej ruky.',
    p: [['hry', 'Použité hry', '🎮', 12, 22, 5, 1], ['mob', 'Starší mobil', '📱', 60, 95, 1.2, 1], ['ten', 'Tenisky', '👟', 25, 45, 1.5, 1], ['kon', 'Konzola', '🕹️', 150, 220, 0.4, 2],
      ['nb', 'Notebook z druhej ruky', '💻', 180, 270, 0.4, 3], ['bic', 'Bicykel', '🚲', 90, 150, 0.5, 4], ['kolo', 'Kolobežka', '🛴', 120, 190, 0.6, 5], ['auto', 'Ojazdené auto', '🚗', 3500, 4600, 0.05, 7]] },
  { id: 'opravy', n: 'Oprava mobilov', e: '🔧', g: 'sluzby', tier: 0, start: 400, noun: ['servis', 'm'], unit: 'Servis', stock: 'sklad', staff: ['Brigádnik', '🧑‍🔧', 500],
    d: 'Výmena displejov a batérií z izby, neskôr vlastný servis.',
    p: [['disp', 'Výmena displeja', '📱', 25, 65, 2, 1], ['bat', 'Výmena batérie', '🔋', 10, 35, 2.5, 1], ['skl', 'Ochranné sklo', '🪟', 1, 9, 6, 1], ['kon', 'Výmena konektora', '🔌', 4, 30, 1.5, 2],
      ['nbs', 'Servis notebookov', '💻', 20, 70, 1, 3], ['dat', 'Záchrana dát', '💾', 5, 90, 0.4, 4], ['kons', 'Servis konzol', '🎮', 15, 60, 0.8, 5], ['fir', 'Firemné zmluvy', '🏢', 100, 450, 0.15, 7]] },
  { id: 'langose', n: 'Stánok s jedlom', e: '🌭', g: 'gastro', tier: 0, start: 450, noun: ['stánok', 'm'], unit: 'Stánok', stock: 'chlad', staff: ['Brigádnik', '🧑‍🍳', 480],
    d: 'Langoše, hot dogy a hranolky na trhoch a festivaloch.',
    p: [['lang', 'Langoš', '🫓', 0.7, 3.5, 10, 1], ['hot', 'Hot dog', '🌭', 0.6, 2.8, 10, 1], ['hran', 'Hranolky', '🍟', 0.4, 2.5, 8, 1], ['kof', 'Kofola', '🥤', 0.3, 1.8, 12, 1],
      ['burg', 'Burger', '🍔', 1.8, 6.5, 6, 3], ['wrap', 'Wrap', '🌯', 1.4, 5.5, 5, 4], ['pivo', 'Pivo', '🍺', 0.6, 2.5, 10, 5], ['catf', 'Catering na festivaly', '🎪', 300, 1100, 0.15, 7]] },
  // ===== tier 1 =====
  { id: 'kaviaren', n: 'Kaviareň', e: '☕', g: 'gastro', tier: 1, start: 3000, noun: ['kaviareň', 'f'], unit: 'Kaviareň', stock: 'chlad', staff: ['Barista', '🧑‍🍳', 1150],
    d: 'Káva, koláče a brunch. Rýchle tržby, nízke ceny.',
    p: [['espr', 'Espresso', '☕', 0.35, 1.9, 30, 1], ['capp', 'Cappuccino', '🥛', 0.55, 2.7, 24, 1], ['kol', 'Domáci koláč', '🍰', 0.9, 2.9, 14, 1], ['ice', 'Ľadová káva', '🧊', 0.7, 3.6, 14, 2],
      ['bag', 'Bageta', '🥖', 1.4, 4.3, 16, 3], ['smo', 'Smoothie', '🥤', 1.2, 4.5, 12, 4], ['brun', 'Brunch', '🍳', 3.2, 9.9, 12, 5], ['zrn', 'Zrnková káva 1 kg', '🫘', 6, 16, 6, 6],
      ['kap', 'Kapsule', '💊', 2, 6, 8, 7], ['cat', 'Firemný catering', '🎉', 45, 140, 1.2, 8]] },
  { id: 'kadernictvo', n: 'Kaderníctvo', e: '💇', g: 'sluzby', tier: 1, start: 3500, noun: ['salón', 'm'], unit: 'Salón', stock: 'sklad', staff: ['Kaderník', '💇', 1150],
    d: 'Strihanie, farbenie, barber. Skoro čisté služby.',
    p: [['str', 'Pánsky strih', '✂️', 0.5, 12, 8, 1, 1], ['dstr', 'Dámsky strih', '💇‍♀️', 1, 25, 5, 1, 1], ['far', 'Farbenie', '🎨', 8, 45, 2.5, 1], ['brad', 'Úprava brady', '🧔', 0.5, 8, 4, 2, 1],
      ['kos', 'Vlasová kozmetika', '🧴', 6, 15, 3, 3], ['svad', 'Svadobný účes', '👰', 5, 70, 0.5, 4], ['nech', 'Nechty', '💅', 3, 25, 3, 5], ['kozm', 'Kozmetika tváre', '🧖', 6, 40, 1.5, 6],
      ['akad', 'Kadernícka akadémia', '🎓', 50, 450, 0.1, 8, 1]] },
  { id: 'oblecenie', n: 'Oblečenie', e: '👕', g: 'obchod', tier: 1, start: 4000, noun: ['butik', 'm'], unit: 'Obchod', stock: 'sklad', staff: ['Predavačka', '🧑‍💼', 1100],
    d: 'Tričká, mikiny, tenisky až po vlastnú kolekciu.',
    p: [['tric', 'Tričko', '👕', 4, 15, 5, 1], ['pon', 'Ponožky', '🧦', 1, 5, 7, 1], ['mik', 'Mikina', '🧥', 12, 35, 2.2, 1], ['rif', 'Rifle', '👖', 14, 45, 1.8, 2],
      ['bund', 'Bunda', '🧥', 30, 89, 1.1, 3], ['ten', 'Tenisky', '👟', 40, 99, 1.4, 4], ['saty', 'Šaty', '👗', 18, 59, 1.4, 5], ['obl', 'Oblek', '🤵', 90, 249, 0.4, 6],
      ['kab', 'Kabelky', '👜', 35, 120, 0.8, 7], ['kol', 'Vlastná kolekcia', '🏷️', 8, 39, 4, 8]] },
  { id: 'pekaren', n: 'Pekáreň', e: '🥖', g: 'vyroba', tier: 1, start: 4500, noun: ['pekáreň', 'f'], unit: 'Pekáreň', stock: 'chlad', staff: ['Pekár', '🧑‍🍳', 1150],
    d: 'Rožky, chlieb, koláče – stovky kusov denne.',
    p: [['roz', 'Rožok', '🥐', 0.04, 0.15, 230, 1], ['chl', 'Chlieb', '🍞', 0.45, 1.9, 30, 1], ['pag', 'Pagáč', '🥨', 0.2, 0.9, 40, 1], ['cro', 'Croissant', '🥐', 0.25, 1.2, 40, 2],
      ['kol', 'Koláč', '🧁', 0.4, 1.6, 30, 3], ['bag', 'Bageta', '🥖', 0.5, 2, 40, 4], ['tor', 'Torta na objednávku', '🎂', 9, 32, 1.5, 5], ['pal', 'Paleta pre obchody', '🚚', 60, 150, 1, 6],
      ['mraz', 'Mrazené pečivo', '🧊', 40, 95, 1.5, 7], ['exp', 'Export', '🌍', 400, 900, 0.3, 9]] },
  { id: 'pizzeria', n: 'Pizzeria', e: '🍕', g: 'gastro', tier: 1, start: 5000, noun: ['pizzeria', 'f'], unit: 'Pizzeria', stock: 'chlad', staff: ['Pizzaiolo', '👨‍🍳', 1250],
    d: 'Pizza, cestoviny, rozvoz. Vyššie ceny na objednávku.',
    p: [['marg', 'Margherita', '🍕', 2, 7.5, 12, 1], ['sal', 'Salámová', '🍕', 2.6, 8.9, 10, 1], ['kof', 'Kofola', '🥤', 0.5, 2.2, 14, 1], ['qua', 'Quattro formaggi', '🧀', 3.3, 10.5, 8, 2],
      ['calz', 'Calzone', '🥟', 3, 9.9, 6, 3], ['tir', 'Tiramisu', '🍮', 1.3, 4.5, 7, 3], ['pas', 'Cestoviny', '🍝', 2.4, 9, 9, 4], ['burg', 'Burger', '🍔', 3.5, 11.5, 9, 5],
      ['vino', 'Víno', '🍷', 2.5, 9, 5, 6], ['osl', 'Oslavy', '🎂', 120, 380, 0.8, 8]] },
  { id: 'autoservis', n: 'Autoservis', e: '🚗', g: 'sluzby', tier: 1, start: 6000, noun: ['autoservis', 'm'], unit: 'Servis', stock: 'sklad', staff: ['Mechanik', '🧑‍🔧', 1450],
    d: 'Oleje, pneumatiky, brzdy. Málo zákazníkov, drahé zákazky.',
    p: [['olej', 'Výmena oleja', '🛢️', 28, 75, 1.6, 1], ['pneu', 'Prezutie', '🛞', 6, 40, 2.2, 1], ['brzd', 'Brzdy', '🛑', 45, 140, 0.7, 1], ['diag', 'Diagnostika', '💻', 3, 35, 1.2, 2, 1],
      ['stk', 'Príprava na STK', '📋', 10, 60, 0.9, 3], ['klim', 'Klimatizácia', '❄️', 15, 65, 1, 4], ['rozv', 'Rozvody', '⚙️', 120, 380, 0.4, 5], ['karo', 'Karoséria', '🎨', 150, 520, 0.35, 6],
      ['det', 'Detailing', '✨', 25, 140, 0.7, 7], ['ojaz', 'Predaj ojazdených áut', '🚙', 6500, 8200, 0.12, 9]] },
  { id: 'fitko', n: 'Fitko', e: '🏋️', g: 'sluzby', tier: 1, start: 8000, noun: ['fitko', 'n'], unit: 'Fitko', stock: 'sklad', staff: ['Tréner', '🏃', 1200],
    d: 'Vstupy, permanentky, tréningy – skoro bez skladu.',
    p: [['vst', 'Vstup', '🎟️', 0.3, 4.5, 20, 1, 1], ['perm', 'Permanentka', '📅', 1, 39, 1.3, 1, 1], ['shake', 'Proteínový shake', '🥤', 1, 3.5, 8, 1], ['pt', 'Osobný tréning', '💪', 0, 30, 1, 2, 1],
      ['lek', 'Skupinové lekcie', '🧘', 0.2, 7, 8, 3, 1], ['sauna', 'Sauna', '🧖', 0.8, 8, 6, 4, 1], ['dopl', 'Doplnky výživy', '💊', 12, 29, 3, 5], ['mas', 'Masáže', '💆', 3, 35, 2, 6, 1],
      ['online', 'Online programy', '📲', 0, 19, 4, 8, 1]] },
  // ===== tier 2 =====
  { id: 'elektronika', n: 'Elektronika', e: '📱', g: 'obchod', tier: 2, start: 15000, noun: ['predajňa', 'f'], unit: 'Predajňa', stock: 'sklad', staff: ['Predavač', '🧑‍💼', 1150],
    d: 'Mobily, konzoly, PC, TV – drahý tovar, nižšie marže.',
    p: [['kab', 'Káble a nabíjačky', '🔌', 3, 12, 6, 1], ['kryt', 'Kryty a sklá', '📱', 2, 14, 5, 1], ['sluch', 'Slúchadlá', '🎧', 15, 35, 2, 1], ['sams', 'Samsung Galaxy', '📱', 170, 249, 0.6, 2],
      ['iph', 'iPhone', '🍏', 780, 999, 0.3, 3], ['nb', 'Notebook', '💻', 520, 699, 0.35, 4], ['ps5', 'PlayStation', '🎮', 430, 529, 0.3, 5], ['pc', 'Herné PC', '🖥️', 950, 1299, 0.18, 6],
      ['tv', 'TV 65"', '📺', 640, 899, 0.22, 7], ['gpu', 'Grafiky RTX', '🟩', 1900, 2399, 0.12, 8], ['vr', 'VR okuliare', '🥽', 450, 649, 0.2, 9]] },
  { id: 'farma', n: 'Farma', e: '🚜', g: 'vyroba', tier: 2, start: 20000, noun: ['farma', 'f'], unit: 'Farma', stock: 'chlad', staff: ['Farmár', '👨‍🌾', 1100],
    d: 'Vajcia, mlieko, mäso až po export obilia.',
    p: [['vaj', 'Vajcia (30 ks)', '🥚', 3, 7.5, 8, 1], ['zem', 'Zemiaky 10 kg', '🥔', 2.2, 6, 7, 1], ['zel', 'Zelenina', '🥬', 3, 9, 5, 1], ['mli', 'Mlieko 10 l', '🥛', 3.5, 10, 6, 2],
      ['med', 'Med', '🍯', 3.5, 9, 4, 3], ['syr', 'Syry', '🧀', 3, 9, 6, 4], ['hov', 'Hovädzie 5 kg', '🥩', 30, 62, 1.6, 5], ['jah', 'Jahody', '🍓', 6, 16, 4, 6],
      ['obil', 'Obilie (tona)', '🌾', 150, 240, 0.35, 7], ['bio', 'BIO plyn', '⚡', 300, 700, 0.1, 9]] },
  { id: 'cestovka', n: 'Cestovná kancelária', e: '✈️', g: 'turizmus', tier: 2, start: 25000, noun: ['cestovka', 'f'], unit: 'Kancelária', stock: 'none', staff: ['Delegát', '🧳', 1200],
    d: 'Zájazdy k moru, lyžovačky a exotika.',
    p: [['chor', 'Chorvátsko', '🏖️', 380, 480, 0.8, 1, 1], ['egy', 'Egypt', '🐪', 620, 790, 0.6, 1, 1], ['ski', 'Lyžovačka', '⛷️', 300, 390, 0.6, 2, 1], ['tur', 'Turecko', '🕌', 550, 700, 0.7, 3, 1],
      ['poz', 'Poznávací zájazd', '🏛️', 450, 590, 0.4, 4, 1], ['exo', 'Exotika', '🌴', 1500, 1950, 0.2, 5, 1], ['krz', 'Výletná loď', '🛳️', 1200, 1580, 0.2, 6, 1], ['fir', 'Firemné výjazdy', '🏢', 6000, 8200, 0.05, 8, 1]] },
  { id: 'autopozicovna', n: 'Autopožičovňa', e: '🚙', g: 'turizmus', tier: 2, start: 30000, noun: ['požičovňa', 'f'], unit: 'Požičovňa', stock: 'none', staff: ['Agent', '🧑‍💼', 1200],
    d: 'Prenájom áut na deň, týždeň aj dlhodobo.',
    p: [['mal', 'Malé auto / deň', '🚗', 9, 32, 4, 1, 1], ['suv', 'SUV / deň', '🚙', 18, 59, 2, 2, 1], ['dod', 'Dodávka / deň', '🚐', 15, 55, 1.5, 3, 1], ['tyz', 'Týždenný prenájom', '📅', 70, 199, 1, 4, 1],
      ['lux', 'Luxusné auto', '🏎️', 80, 290, 0.3, 6, 1], ['dlh', 'Dlhodobý prenájom', '📝', 250, 520, 0.4, 7, 1], ['flot', 'Firemné flotily', '🚘', 2500, 4900, 0.05, 9, 1]] },
  { id: 'stavebna', n: 'Stavebná firma', e: '🏗️', g: 'priemysel', tier: 2, start: 50000, noun: ['stavebniny', 'f'], unit: 'Pobočka', stock: 'sklad', staff: ['Murár', '👷', 1400],
    d: 'Rekonštrukcie, domy, neskôr celé štvrte.',
    p: [['kup', 'Rekonštrukcia kúpeľne', '🛁', 3500, 5900, 0.12, 1], ['fas', 'Zateplenie fasády', '🏠', 7000, 11500, 0.06, 1], ['str', 'Strecha', '🏚️', 6000, 9800, 0.05, 2], ['dom', 'Rodinný dom', '🏡', 110000, 165000, 0.006, 3],
      ['hal', 'Hala', '🏭', 300000, 420000, 0.002, 5], ['byt', 'Bytovka', '🏢', 1200000, 1650000, 0.0006, 7], ['cest', 'Cesta (km)', '🛣️', 800000, 1050000, 0.0008, 8], ['stv', 'Celá štvrť', '🏙️', 9000000, 12500000, 0.00007, 10]] },
  { id: 'kino', n: 'Kino a zábava', e: '🎬', g: 'turizmus', tier: 2, start: 60000, noun: ['kino', 'n'], unit: 'Kino', stock: 'sklad', staff: ['Uvádzač', '🎟️', 1000],
    d: 'Filmy, popcorn, bowling, neskôr zábavné parky.',
    p: [['lis', 'Lístok', '🎟️', 2.5, 8.5, 40, 1, 1], ['pop', 'Popcorn', '🍿', 0.4, 4.5, 25, 1], ['nap', 'Nápoj', '🥤', 0.3, 3, 25, 1], ['3d', '3D / IMAX', '🕶️', 4, 13, 10, 3, 1],
      ['bow', 'Bowling', '🎳', 2, 15, 6, 4, 1], ['vr', 'VR zóna', '🥽', 2, 18, 4, 5, 1], ['esp', 'E-šport aréna', '🎮', 3, 20, 5, 7, 1], ['park', 'Zábavný park', '🎢', 8, 45, 6, 9, 1]] },
  { id: 'hotel', n: 'Hotel', e: '🏨', g: 'turizmus', tier: 2, start: 120000, noun: ['hotel', 'm'], unit: 'Hotel', stock: 'chlad', staff: ['Recepčný', '🛎️', 1150],
    d: 'Izby, wellness, konferencie, rezorty.',
    p: [['izb', 'Izba / noc', '🛏️', 18, 75, 8, 1, 1], ['ran', 'Raňajky', '🥐', 3, 12, 8, 1], ['apt', 'Apartmán', '🏠', 35, 160, 2, 3, 1], ['well', 'Wellness', '🧖', 4, 35, 4, 4, 1],
      ['kon', 'Konferencie', '🎤', 300, 1500, 0.3, 5, 1], ['svad', 'Svadby', '💒', 3000, 9000, 0.04, 6], ['rez', 'Rezort', '🏝️', 120, 450, 2, 8, 1]] },
  // ===== tier 3 =====
  { id: 'softver', n: 'Softvérová firma', e: '💻', g: 'tech', tier: 3, start: 200000, noun: ['štúdio', 'n'], unit: 'Kancelária', stock: 'none', staff: ['Programátor', '👨‍💻', 2800],
    d: 'Weby, appky, systémy pre firmy, vlastné SaaS.',
    p: [['web', 'Web pre firmu', '🌐', 300, 1500, 0.3, 1, 1], ['app', 'Mobilná appka', '📱', 2500, 12000, 0.05, 1, 1], ['sup', 'Podpora (mesiac)', '🛟', 50, 300, 1.2, 2, 1], ['eshop', 'E-shop na mieru', '🛒', 1500, 7000, 0.08, 3, 1],
      ['saas', 'SaaS predplatné', '☁️', 3, 29, 30, 5, 1], ['erp', 'ERP systém', '🏢', 20000, 90000, 0.008, 7, 1], ['gov', 'Štátna zákazka', '🏛️', 300000, 1100000, 0.0007, 9, 1]] },
  { id: 'logistika', n: 'Logistika a doprava', e: '🚛', g: 'priemysel', tier: 3, start: 250000, noun: ['depo', 'n'], unit: 'Depo', stock: 'none', staff: ['Vodič', '🚚', 1500],
    d: 'Kamióny, kuriéri a sklady pre iné firmy.',
    p: [['bal', 'Doručenie balíka', '📦', 2.2, 4.5, 120, 1, 1], ['pal', 'Preprava palety', '🪵', 25, 60, 5, 1, 1], ['kam', 'Kamión SK', '🚛', 350, 700, 0.6, 2, 1], ['skl', 'Skladovanie pre firmy', '🏬', 200, 600, 0.8, 3, 1],
      ['eu', 'Kamión do EÚ', '🌍', 1200, 2200, 0.3, 5, 1], ['zel', 'Železnica', '🚆', 4000, 7500, 0.06, 7, 1], ['lod', 'Kontajnerová loď', '🚢', 40000, 72000, 0.006, 9, 1]] },
  { id: 'reality', n: 'Reality a developer', e: '🏢', g: 'priemysel', tier: 3, start: 300000, noun: ['realitka', 'f'], unit: 'Kancelária', stock: 'none', staff: ['Maklér', '🧑‍💼', 1600],
    d: 'Predaj bytov, prenájmy, vlastné projekty.',
    p: [['pren', 'Správa prenájmu', '🔑', 30, 120, 3, 1, 1], ['pro', 'Provízia z predaja', '🏠', 400, 4500, 0.15, 1, 1], ['byt', 'Vlastný byt na predaj', '🏢', 120000, 165000, 0.01, 3], ['dom', 'Developerský dom', '🏡', 210000, 290000, 0.006, 5],
      ['obch', 'Obchodné priestory', '🏬', 500000, 720000, 0.002, 7], ['mrak', 'Mrakodrap', '🏙️', 40000000, 58000000, 0.00003, 10]] },
  { id: 'herne', n: 'Herné štúdio', e: '🎮', g: 'tech', tier: 3, start: 350000, noun: ['štúdio', 'n'], unit: 'Štúdio', stock: 'none', staff: ['Vývojár', '👾', 2600],
    d: 'Mobilné hry, PC hry, neskôr AAA tituly.',
    p: [['mob', 'Mobilná hra (stiahnutie)', '📱', 0.3, 2.5, 300, 1, 1], ['dlc', 'DLC', '🧩', 0.5, 6, 30, 2, 1], ['pc', 'PC hra', '🖥️', 3, 25, 20, 3, 1], ['kon', 'Konzolová hra', '🎮', 12, 60, 8, 5, 1],
      ['pass', 'Battle pass', '🎟️', 0.5, 10, 40, 6, 1], ['aaa', 'AAA hra', '🏆', 15, 70, 20, 8, 1], ['esp', 'E-šport liga', '🏟️', 50000, 160000, 0.01, 9, 1]] },
  { id: 'nabytok', n: 'Fabrika na nábytok', e: '🪑', g: 'priemysel', tier: 3, start: 400000, noun: ['fabrika', 'f'], unit: 'Fabrika', stock: 'sklad', staff: ['Robotník', '👷', 1250],
    d: 'Stoly, kuchyne, dodávky pre IKEA.',
    p: [['sto', 'Stolička', '🪑', 18, 45, 30, 1], ['stol', 'Stôl', '🍽️', 60, 140, 10, 1], ['skr', 'Skriňa', '🚪', 120, 280, 5, 2], ['kuch', 'Kuchyňa', '🍳', 1800, 3900, 0.4, 3],
      ['sed', 'Sedačka', '🛋️', 380, 850, 2, 4], ['kanc', 'Kancelársky nábytok', '🗄️', 9000, 18000, 0.15, 6], ['ikea', 'Dodávka pre IKEA', '🟦', 60000, 105000, 0.02, 8]] },
  { id: 'supermarket', n: 'Supermarket', e: '🛒', g: 'obchod', tier: 3, start: 500000, noun: ['supermarket', 'm'], unit: 'Predajňa', stock: 'chlad', staff: ['Pokladník', '🧑‍💼', 1050],
    d: 'Potraviny, drogéria, vlastná značka.',
    p: [['pec', 'Pečivo', '🥖', 0.1, 0.2, 2500, 1], ['mli', 'Mliečne', '🥛', 0.7, 1.1, 900, 1], ['maso', 'Mäso', '🥩', 4, 6.5, 250, 1], ['ovo', 'Ovocie a zelenina', '🍎', 1, 1.8, 700, 1],
      ['nap', 'Nápoje', '🥤', 0.6, 1.1, 900, 2], ['dro', 'Drogéria', '🧴', 1.5, 2.8, 300, 3], ['alk', 'Alkohol', '🍷', 4, 7, 150, 4], ['zn', 'Vlastná značka', '🏷️', 0.8, 1.8, 800, 6], ['online', 'Online nákup', '📦', 25, 42, 30, 8]] },
  // ===== tier 4 =====
  { id: 'banka', n: 'Banka', e: '🏦', g: 'tech', tier: 4, start: 3000000, noun: ['pobočka', 'f'], unit: 'Pobočka', stock: 'none', staff: ['Bankár', '🧑‍💼', 2200],
    d: 'Účty, hypotéky, úvery, investície.',
    p: [['ucet', 'Bežný účet (mesiac)', '💳', 0.6, 5, 400, 1, 1], ['karta', 'Kreditná karta', '💳', 5, 40, 30, 1, 1], ['uver', 'Spotrebný úver', '💶', 200, 900, 5, 2, 1], ['hyp', 'Hypotéka', '🏠', 1500, 6500, 1, 3, 1],
      ['inv', 'Investičné fondy', '📈', 80, 450, 6, 5, 1], ['firm', 'Firemné úvery', '🏢', 6000, 26000, 0.3, 7, 1], ['priv', 'Privátne bankovníctvo', '💎', 8000, 40000, 0.1, 9, 1]] },
  { id: 'ai', n: 'AI firma', e: '🤖', g: 'tech', tier: 4, start: 4000000, noun: ['laboratórium', 'n'], unit: 'Laboratórium', stock: 'none', staff: ['AI inžinier', '🧠', 5000],
    d: 'Chatboty, AI pre firmy, vlastný model ako Claude.',
    p: [['bot', 'Chatbot pre firmu', '💬', 200, 1500, 2, 1, 1], ['api', 'API (milión tokenov)', '🔌', 0.8, 4, 4000, 1, 1], ['pred', 'Predplatné Pro', '⭐', 4, 22, 1500, 3, 1], ['ent', 'Enterprise licencia', '🏢', 40000, 220000, 0.06, 5, 1],
      ['rob', 'AI roboty', '🦾', 20000, 55000, 0.2, 7, 1], ['agi', 'Superinteligencia', '🌌', 5000000, 25000000, 0.0004, 10, 1]] },
  { id: 'telekom', n: 'Telekom', e: '📡', g: 'tech', tier: 4, start: 5000000, noun: ['pobočka', 'f'], unit: 'Región', stock: 'sklad', staff: ['Technik siete', '📶', 1700],
    d: 'Mobilné paušály, internet, TV, 5G siete.',
    p: [['pau', 'Paušál (mesiac)', '📱', 6, 19, 1200, 1, 1], ['net', 'Internet (mesiac)', '🌐', 8, 24, 600, 1, 1], ['tv', 'Televízia', '📺', 5, 15, 400, 2, 1], ['mob', 'Mobily na splátky', '📱', 650, 820, 40, 3],
      ['fir', 'Firemné siete', '🏢', 3000, 9000, 1.2, 5, 1], ['g5', '5G pre mestá', '🗼', 250000, 600000, 0.01, 8, 1]] },
  { id: 'aerolinky', n: 'Letecká spoločnosť', e: '🛫', g: 'mega', tier: 4, start: 10000000, noun: ['základňa', 'f'], unit: 'Základňa', stock: 'sklad', staff: ['Pilot', '👨‍✈️', 6000],
    d: 'Lety po Európe, neskôr dlhé linky do sveta.',
    p: [['let', 'Letenka Európa', '🎫', 45, 89, 900, 1, 1], ['bag', 'Batožina', '🧳', 5, 35, 500, 1, 1], ['jed', 'Jedlo na palube', '🥪', 2, 9, 300, 2], ['biz', 'Business trieda', '💺', 180, 690, 40, 3, 1],
      ['car', 'Nákladné lety', '📦', 9000, 21000, 0.6, 5, 1], ['dlh', 'Dlhé linky', '🌍', 380, 890, 300, 7, 1], ['priv', 'Súkromné tryskáče', '🛩️', 9000, 32000, 1, 9, 1]] },
  { id: 'automobilka', n: 'Automobilka', e: '🏭', g: 'mega', tier: 4, start: 15000000, noun: ['závod', 'm'], unit: 'Závod', stock: 'sklad', staff: ['Montážnik', '🔩', 1600],
    d: 'Vlastné autá – od mestských áut po elektrické športiaky.',
    p: [['mal', 'Mestské auto', '🚗', 11000, 15900, 25, 1], ['suv', 'SUV', '🚙', 21000, 31000, 15, 2], ['ele', 'Elektromobil', '🔋', 28000, 42000, 10, 4], ['dod', 'Dodávka', '🚐', 19000, 27500, 6, 5],
      ['spo', 'Športiak', '🏎️', 60000, 115000, 2, 7], ['kam', 'Kamión', '🚛', 70000, 105000, 2, 8], ['auton', 'Samoriadiace taxi', '🤖', 40000, 70000, 6, 10]] },
  // ===== tier 5 =====
  { id: 'energetika', n: 'Energetika', e: '⚡', g: 'mega', tier: 5, start: 60000000, noun: ['elektráreň', 'f'], unit: 'Elektráreň', stock: 'none', staff: ['Energetik', '👷', 2500],
    d: 'Solárne, veterné, jadrové elektrárne a batérie.',
    p: [['dom', 'Elektrina domácnosti (mesiac)', '🏠', 35, 62, 30000, 1, 1], ['fir', 'Elektrina pre firmy', '🏢', 900, 1500, 800, 1, 1], ['sol', 'Solárne panely', '☀️', 4500, 7900, 30, 3], ['bat', 'Domáce batérie', '🔋', 3500, 6200, 25, 4],
      ['nab', 'Nabíjačky áut', '🔌', 4, 12, 20000, 6, 1], ['jad', 'Jadrový blok (zmluva)', '☢️', 40000000, 70000000, 0.002, 9, 1]] },
  { id: 'vesmir', n: 'Vesmírna firma', e: '🚀', g: 'mega', tier: 5, start: 150000000, noun: ['kozmodróm', 'm'], unit: 'Kozmodróm', stock: 'sklad', staff: ['Raketový inžinier', '👩‍🚀', 7000],
    d: 'Satelity, rakety, turistika do vesmíru a Mars. Ako Musk.',
    p: [['sat', 'Vynesenie satelitu', '🛰️', 3000000, 6500000, 0.08, 1, 1], ['net', 'Satelitný internet (mesiac)', '📡', 30, 89, 40000, 1, 1], ['tur', 'Vesmírna turistika', '👨‍🚀', 180000, 450000, 0.15, 3, 1],
      ['mes', 'Misia na Mesiac', '🌕', 150000000, 380000000, 0.002, 6, 1], ['mars', 'Kolónia na Marse', '🔴', 2000000000, 5500000000, 0.0002, 10, 1]] },
];

// úrovne prevádzky (spoločné pre všetky odvetvia)
D.LV = { dem: [1, 1.8, 3, 4.6, 6.8, 9.5, 13, 17, 22, 28], cost: [0, 2.5, 7, 18, 45, 110, 260, 600, 1400, 3200], rent: [1, 1.7, 2.7, 4, 5.8, 8, 10.5, 13.5, 17, 21] };
D.ADJ = { // názvy úrovní podľa rodu
  m: ['Začínajúci', 'Malý', 'Obľúbený', 'Väčší', 'Moderný', 'Veľký', 'Prémiový', 'Vlajkový', 'Mega', 'Legendárny'],
  f: ['Začínajúca', 'Malá', 'Obľúbená', 'Väčšia', 'Moderná', 'Veľká', 'Prémiová', 'Vlajková', 'Mega', 'Legendárna'],
  n: ['Začínajúce', 'Malé', 'Obľúbené', 'Väčšie', 'Moderné', 'Veľké', 'Prémiové', 'Vlajkové', 'Mega', 'Legendárne'],
};
D.lvName = (o, l) => D.ADJ[o.noun[1]][l] + ' ' + o.noun[0];

// cenové stratégie
D.PRICE = {
  lacne: { n: 'Lacné', e: '🟢', pm: 0.9, dm: 1.22, rep: 0.12 }, normal: { n: 'Normálne', e: '🔵', pm: 1, dm: 1, rep: 0 },
  drahe: { n: 'Drahé', e: '🟠', pm: 1.15, dm: 0.8, rep: -0.05 }, luxus: { n: 'Luxus', e: '🔴', pm: 1.32, dm: 0.58, rep: -0.12 },
};
D.PRICE_ORDER = ['lacne', 'normal', 'drahe', 'luxus'];

// vylepšenia firmy (cena = štartovná cena odvetvia × k)
D.UPG = [
  ['rekl', 'Reklama v meste', '📣', 0.4, { dem: 0.1 }], ['vern', 'Vernostný program', '💳', 0.8, { dem: 0.06, rep: 6 }],
  ['skol', 'Školenia personálu', '🎓', 1.2, { cap: 0.15 }], ['dod', 'Lepší dodávatelia', '🤝', 2, { buy: -0.06 }],
  ['vyb', 'Moderné vybavenie', '⚙️', 4, { cap: 0.2 }], ['zn', 'Silná značka', '🏷️', 8, { price: 0.08 }],
  ['app', 'Mobilná aplikácia', '📲', 15, { dem: 0.12 }], ['tv', 'TV reklama', '📺', 40, { dem: 0.2 }],
  ['prem', 'Prémiová kvalita', '💎', 90, { price: 0.12, rep: 8 }], ['glob', 'Globálna značka', '🌍', 300, { dem: 0.15, price: 0.1 }],
];

// sklady v mestách (dni zásob navyše, zľava na nákup, cena, nájom/mes)
D.WH = {
  sklad: { n: 'Sklad', e: '🏬', days: 5, chladDays: 1, buy: 0, cost: 12000, rent: 400, d: '+5 dní zásob pre všetky firmy v meste' },
  chlad: { n: 'Chladiaci sklad', e: '❄️', days: 5, chladDays: 5, buy: 0, cost: 30000, rent: 900, d: '+5 dní zásob aj pre gastro, farmu a pekáreň' },
  velko: { n: 'Veľkoobchodný sklad', e: '🏭', days: 10, chladDays: 6, buy: -0.06, cost: 90000, rent: 2500, d: '+10 dní zásob, nákup v meste o 6 % lacnejšie' },
  dc: { n: 'Distribučné centrum', e: '🏗️', days: 12, chladDays: 8, buy: -0.1, cost: 450000, rent: 12000, d: 'Zásobuje celú krajinu kamiónmi, nákup o 10 % lacnejšie' },
};
D.WH_ORDER = ['sklad', 'chlad', 'velko', 'dc'];
D.WH_AUTO = [ // automatizácia skladu: náklady na manipuláciu (% hodnoty tovaru), cena = cena skladu × k
  { n: 'Skladníci', e: '🧑‍🏭', handle: 0.03, k: 0 }, { n: 'Vysokozdvižné vozíky', e: '🚜', handle: 0.02, k: 0.3 },
  { n: 'Skenery a WMS systém', e: '📟', handle: 0.012, k: 0.8 }, { n: 'Roboty a dopravníky', e: '🤖', handle: 0.005, k: 2.5 },
];
D.LOCAL_BUY = 0.08;     // nákup u lokálneho veľkoobchodu je o 8 % drahší
D.TRUCK = { cost: 95000, cap: 40000, km: 0.65 };   // vlastný kamión: cena, hodnota tovaru na jazdu, € za km

D.AUTO = [
  { id: 'restock', n: 'Logistický manažér', e: '📦', cost: 3000, fee: 150, d: 'Každý večer doplní zásoby vo všetkých mestách – z distribučných centier, inak u lokálnych veľkoobchodov.' },
  { id: 'price', n: 'Cenový analytik', e: '🏷️', cost: 5000, fee: 200, d: 'Každý deň nastaví cenovú stratégiu každej firmy podľa vyťaženia.' },
  { id: 'hr', n: 'HR oddelenie', e: '🧑‍💼', cost: 8000, fee: 500, d: 'Sám prijíma a prepúšťa ľudí vo všetkých prevádzkach.' },
  { id: 'acc', n: 'Účtovná firma', e: '📊', cost: 4000, fee: 300, d: 'Platí DPH, dane a odvody za teba a ušetrí 8 % na dani zo zisku.' },
];

D.LUX = [
  ['mobil', 'Nový iPhone', '📱', 1200, 1], ['auto1', 'Ojazdená Octavia', '🚗', 9000, 2], ['rolex', 'Hodinky Rolex', '⌚', 15000, 3], ['bmw', 'BMW M3', '🏎️', 95000, 4],
  ['byt', 'Byt v Michalovciach', '🏢', 120000, 5], ['porsche', 'Porsche 911', '🏁', 210000, 6], ['dom', 'Vila so záhradou', '🏡', 650000, 8], ['chata', 'Chata v Tatrách', '🏔️', 900000, 8],
  ['pent', 'Penthouse v Bratislave', '🌆', 2500000, 12], ['ferrari', 'Zbierka Ferrari', '🐎', 5000000, 12], ['jachta', 'Jachta v Monaku', '🛥️', 25000000, 18], ['lietadlo', 'Súkromné lietadlo', '✈️', 60000000, 20],
  ['klub', 'Futbalový klub v lige', '⚽', 150000000, 30], ['ostrov', 'Súkromný ostrov', '🏝️', 400000000, 35], ['vesmir', 'Let na obežnú dráhu', '🚀', 1000000000, 45],
];

D.ACH = [
  ['prvy', 'Prvý predaj', '🎉', 'Predaj prvú vec', 50], ['mat', 'Maturant', '🎓', 'Zmaturuj', 1000], ['zam', 'Zamestnávateľ', '🤝', 'Prijmi prvého zamestnanca', 300],
  ['p2', 'Druhá prevádzka', '🏪', 'Otvor druhú prevádzku', 500], ['m2', 'Druhé mesto', '🗺️', 'Pôsob v 2 mestách', 1000], ['m10', 'Celý kraj', '📍', 'Pôsob v 10 mestách', 10000],
  ['m40', 'Celé Slovensko', '🇸🇰', 'Pôsob v 40 slovenských mestách', 100000], ['abroad', 'Do zahraničia', '✈️', 'Otvor prevádzku mimo Slovenska', 0], ['eu10', 'Európan', '🇪🇺', 'Pôsob v 10 krajinách', 0],
  ['world', 'Globálny hráč', '🌍', 'Pôsob na 3 kontinentoch', 0], ['f3', 'Podnikateľ', '🧩', 'Vlastni 3 firmy', 3000], ['f10', 'Holding', '🏛️', 'Vlastni 10 firiem', 0], ['f30', 'Konglomerát', '🌐', 'Vlastni všetky odvetvia', 0],
  ['l5', 'Moderná prevádzka', '⭐', 'Prevádzka na 5. úrovni', 5000], ['l10', 'Legenda', '👑', 'Prevádzka na 10. úrovni', 0], ['wh', 'Skladník', '🏬', 'Postav prvý sklad', 0],
  ['dc', 'Logistik', '🏗️', 'Postav distribučné centrum', 0], ['truck', 'Vlastná flotila', '🚛', 'Kúp si kamión', 0], ['s100', 'Sto prevádzok', '💯', 'Maj 100 prevádzok', 0],
  ['s1000', 'Tisíc prevádzok', '🏙️', 'Maj 1000 prevádzok', 0], ['n10k', 'Desaťtisícový', '💶', 'Čistý majetok 10 000 €', 0], ['n100k', 'Stotisícový', '💰', 'Čistý majetok 100 000 €', 0],
  ['n1m', 'Milionár', '💎', 'Čistý majetok 1 mil. €', 0], ['n10m', 'Multimilionár', '🏦', 'Čistý majetok 10 mil. €', 0], ['n100m', 'Stomilionár', '🚀', 'Čistý majetok 100 mil. €', 0],
  ['n1b', 'Miliardár', '🌟', 'Čistý majetok 1 mld. €', 0], ['n100b', 'Ako Musk', '👽', 'Čistý majetok 100 mld. €', 0], ['auto', 'Lenivý šéf', '🤖', 'Kúp všetky automatizácie', 0],
  ['lux', 'Odmena', '🛍️', 'Kúp si prvú vec z majetku', 0], ['klub', 'Prezident klubu', '⚽', 'Kúp futbalový klub', 0], ['rok', 'Prvý rok', '🎂', 'Prežiť rok v biznise', 2000], ['r10', 'Dekáda', '🏅', '10 rokov v biznise', 0],
];

D.NEWS = [
  'Úplne nová hra – začínaš ako študent s 500 € a môžeš sa vypracovať až na svetového magnáta',
  'Interaktívna mapa: celé Slovensko (75 miest), Česko a susedia, 50 miest Európy a svet',
  '30 odvetví v 8 skupinách – od Bazošu a stánku s langošmi po banky, aerolinky a vesmírnu firmu',
  '10 úrovní každej prevádzky, prevádzky v ľubovoľnom počte miest',
  'Sklady v mestách (bežný, chladiaci, veľkoobchod, distribučné centrum), automatizácia až po roboty',
  'Logistika: kamióny vozia tovar z distribučných centier, vlastná flotila',
  'Reálna ekonomika, ktorá sa počíta sama – DPH, odvody, daň, inflácia, recesie',
  'Žiadne vyskakovacie okná – rozhodnutia čakajú v Prehľade',
  'Ďalšie časti: e-shop a marketing, manažéri, burza a konkurencia, kariéra a výskum',
];

D.KX = { autoservis: 1.3, cestovka: 1.25, kadernictvo: 1.2, softver: 1.1, opravy: 1.1 }; // jemné doladenie
// ===== automatický balans: dopyt každého odvetvia sa dopočíta z cieľového zisku =====
D.calibrate = function () {
  D.ODV.forEach(o => {
    const p1 = o.p.filter(p => p[6] === 1);
    const margin = p1.reduce((s, p) => s + p[5] * (p[4] - p[3] * (p[7] || o.stock === 'none' ? 1 : 1 + 0.08)), 0); // € marže za deň pri k = 1
    o.rent = Math.max(30, Math.round(o.start * 0.06));
    const wage = o.staff[2] * 1.362;
    const target = o.start * D.TIER[o.tier].ratio + o.rent * 1.25 + wage;
    o.k = target / (30 * margin) * 1.3 * (D.KX[o.id] || 1);
    const units = p1.reduce((s, p) => s + p[5], 0) * o.k;  // zákazníkov za deň na 1. úrovni
    o.own = Math.max(2, Math.round(units * 1.2));
    o.cap = Math.max(1, Math.round(units * 1.05));          // jeden zamestnanec
    o.prod = o.p.map(p => ({ id: p[0], n: p[1], e: p[2], cost: p[3], price: p[4], dem: p[5] * o.k, lvl: p[6], svc: !!p[7] || o.stock === 'none' }));
    o.chlad = o.stock === 'chlad';
  });
  D.byId = {}; D.ODV.forEach(o => { D.byId[o.id] = o; });
};
D.calibrate();
