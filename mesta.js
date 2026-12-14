// TechImpérium 3.0 – mapa: krajiny a mestá
// krajina: názov, vlajka, región (sk/cee/eu/svet), index miezd, index cien, potrebný čistý majetok na vstup
var M = {};
M.REG = {
  sk: { n: 'Slovensko', nw: 0 },
  cee: { n: 'Česko a susedia', nw: 500000 },
  eu: { n: 'Európa', nw: 10000000 },
  svet: { n: 'Svet', nw: 200000000 },
};
M.C = {
  SK: ['Slovensko', '🇸🇰', 'sk', 1, 1], CZ: ['Česko', '🇨🇿', 'cee', 1.25, 1.05], AT: ['Rakúsko', '🇦🇹', 'cee', 2.4, 1.35], HU: ['Maďarsko', '🇭🇺', 'cee', 0.95, 0.95],
  PL: ['Poľsko', '🇵🇱', 'cee', 1.05, 0.9], UA: ['Ukrajina', '🇺🇦', 'cee', 0.45, 0.6],
  DE: ['Nemecko', '🇩🇪', 'eu', 2.6, 1.3], GB: ['Veľká Británia', '🇬🇧', 'eu', 2.6, 1.45], FR: ['Francúzsko', '🇫🇷', 'eu', 2.4, 1.35], ES: ['Španielsko', '🇪🇸', 'eu', 1.8, 1.1],
  IT: ['Taliansko', '🇮🇹', 'eu', 2, 1.2], NL: ['Holandsko', '🇳🇱', 'eu', 2.7, 1.4], BE: ['Belgicko', '🇧🇪', 'eu', 2.7, 1.35], DK: ['Dánsko', '🇩🇰', 'eu', 3.3, 1.6],
  SE: ['Švédsko', '🇸🇪', 'eu', 2.7, 1.45], NO: ['Nórsko', '🇳🇴', 'eu', 3.6, 1.75], FI: ['Fínsko', '🇫🇮', 'eu', 2.6, 1.5], IE: ['Írsko', '🇮🇪', 'eu', 3, 1.6],
  PT: ['Portugalsko', '🇵🇹', 'eu', 1.4, 1.05], GR: ['Grécko', '🇬🇷', 'eu', 1.3, 1.05], TR: ['Turecko', '🇹🇷', 'eu', 0.7, 0.7], RO: ['Rumunsko', '🇷🇴', 'eu', 0.95, 0.8],
  BG: ['Bulharsko', '🇧🇬', 'eu', 0.8, 0.75], RS: ['Srbsko', '🇷🇸', 'eu', 0.8, 0.8], HR: ['Chorvátsko', '🇭🇷', 'eu', 1.2, 1], SI: ['Slovinsko', '🇸🇮', 'eu', 1.6, 1.1],
  CH: ['Švajčiarsko', '🇨🇭', 'eu', 4.5, 2.1], LV: ['Lotyšsko', '🇱🇻', 'eu', 1.3, 1], LT: ['Litva', '🇱🇹', 'eu', 1.4, 1], EE: ['Estónsko', '🇪🇪', 'eu', 1.6, 1.1],
  LU: ['Luxembursko', '🇱🇺', 'eu', 4, 1.7], MC: ['Monako', '🇲🇨', 'eu', 4, 2.4],
  US: ['USA', '🇺🇸', 'svet', 3.6, 1.6], CA: ['Kanada', '🇨🇦', 'svet', 2.9, 1.5], MX: ['Mexiko', '🇲🇽', 'svet', 0.6, 0.7], BR: ['Brazília', '🇧🇷', 'svet', 0.55, 0.75],
  AR: ['Argentína', '🇦🇷', 'svet', 0.5, 0.65], AE: ['SAE', '🇦🇪', 'svet', 2.4, 1.4], SA: ['Saudská Arábia', '🇸🇦', 'svet', 1.8, 1.1], JP: ['Japonsko', '🇯🇵', 'svet', 2.2, 1.3],
  KR: ['Kórea', '🇰🇷', 'svet', 2.1, 1.3], CN: ['Čína', '🇨🇳', 'svet', 1, 0.85], HK: ['Hongkong', '🇭🇰', 'svet', 2.2, 1.45], SG: ['Singapur', '🇸🇬', 'svet', 3.1, 1.6],
  IN: ['India', '🇮🇳', 'svet', 0.3, 0.45], TH: ['Thajsko', '🇹🇭', 'svet', 0.5, 0.6], AU: ['Austrália', '🇦🇺', 'svet', 3, 1.55], EG: ['Egypt', '🇪🇬', 'svet', 0.25, 0.45],
  NG: ['Nigéria', '🇳🇬', 'svet', 0.2, 0.5], ZA: ['JAR', '🇿🇦', 'svet', 0.6, 0.7],
};
// mesto: id, názov, krajina, šírka, dĺžka, obyvatelia (tisíce, s okolím)
M.CITIES = [
  // ---- Slovensko (okresné mestá) ----
  ['petrovce', 'Petrovce nad Laborcom', 'SK', 48.78, 21.89, 1.5], ['michalovce', 'Michalovce', 'SK', 48.755, 21.915, 38],
  ['bratislava', 'Bratislava', 'SK', 48.148, 17.107, 475], ['kosice', 'Košice', 'SK', 48.716, 21.261, 229], ['presov', 'Prešov', 'SK', 48.998, 21.24, 85],
  ['zilina', 'Žilina', 'SK', 49.223, 18.739, 80], ['bbystrica', 'Banská Bystrica', 'SK', 48.736, 19.146, 76], ['nitra', 'Nitra', 'SK', 48.307, 18.086, 77],
  ['trnava', 'Trnava', 'SK', 48.377, 17.588, 63], ['trencin', 'Trenčín', 'SK', 48.894, 18.044, 54], ['martin', 'Martin', 'SK', 49.066, 18.923, 52],
  ['poprad', 'Poprad', 'SK', 49.059, 20.297, 50], ['prievidza', 'Prievidza', 'SK', 48.775, 18.624, 45], ['zvolen', 'Zvolen', 'SK', 48.577, 19.125, 41],
  ['pbystrica', 'Považská Bystrica', 'SK', 49.121, 18.426, 38], ['nzamky', 'Nové Zámky', 'SK', 47.985, 18.162, 37], ['snves', 'Spišská Nová Ves', 'SK', 48.944, 20.565, 35],
  ['komarno', 'Komárno', 'SK', 47.763, 18.129, 33], ['levice', 'Levice', 'SK', 48.215, 18.607, 32], ['humenne', 'Humenné', 'SK', 48.937, 21.906, 31],
  ['bardejov', 'Bardejov', 'SK', 49.293, 21.276, 32], ['lmikulas', 'Liptovský Mikuláš', 'SK', 49.083, 19.612, 30], ['lucenec', 'Lučenec', 'SK', 48.33, 19.667, 26],
  ['piestany', 'Piešťany', 'SK', 48.594, 17.827, 27], ['ruzomberok', 'Ružomberok', 'SK', 49.075, 19.303, 26], ['topolcany', 'Topoľčany', 'SK', 48.559, 18.171, 25],
  ['trebisov', 'Trebišov', 'SK', 48.629, 21.72, 23], ['cadca', 'Čadca', 'SK', 49.437, 18.79, 23], ['rsobota', 'Rimavská Sobota', 'SK', 48.383, 20.022, 22],
  ['dstreda', 'Dunajská Streda', 'SK', 47.993, 17.616, 23], ['partizanske', 'Partizánske', 'SK', 48.629, 18.383, 22], ['sala', 'Šaľa', 'SK', 48.151, 17.877, 22],
  ['vranov', 'Vranov nad Topľou', 'SK', 48.889, 21.684, 22], ['pezinok', 'Pezinok', 'SK', 48.289, 17.267, 23], ['hlohovec', 'Hlohovec', 'SK', 48.426, 17.803, 21],
  ['senica', 'Senica', 'SK', 48.68, 17.366, 20], ['brezno', 'Brezno', 'SK', 48.806, 19.638, 20], ['nmvah', 'Nové Mesto nad Váhom', 'SK', 48.757, 17.831, 20],
  ['malacky', 'Malacky', 'SK', 48.436, 17.018, 18], ['snina', 'Snina', 'SK', 48.988, 22.152, 19], ['roznava', 'Rožňava', 'SK', 48.661, 20.531, 19],
  ['dkubin', 'Dolný Kubín', 'SK', 49.209, 19.296, 19], ['banovce', 'Bánovce nad Bebravou', 'SK', 48.721, 18.258, 19], ['kezmarok', 'Kežmarok', 'SK', 49.135, 20.429, 17],
  ['puchov', 'Púchov', 'SK', 49.124, 18.326, 17], ['galanta', 'Galanta', 'SK', 48.19, 17.727, 15], ['senec', 'Senec', 'SK', 48.22, 17.4, 20],
  ['skalica', 'Skalica', 'SK', 48.845, 17.226, 15], ['levoca', 'Levoča', 'SK', 49.025, 20.588, 15], ['slubovna', 'Stará Ľubovňa', 'SK', 49.299, 20.686, 16],
  ['sabinov', 'Sabinov', 'SK', 49.103, 21.098, 12], ['detva', 'Detva', 'SK', 48.557, 19.419, 14], ['ziar', 'Žiar nad Hronom', 'SK', 48.589, 18.853, 19],
  ['bstiavnica', 'Banská Štiavnica', 'SK', 48.449, 18.91, 10], ['zarnovica', 'Žarnovica', 'SK', 48.484, 18.721, 6], ['krupina', 'Krupina', 'SK', 48.355, 19.068, 7],
  ['vkrtis', 'Veľký Krtíš', 'SK', 48.21, 19.348, 12], ['poltar', 'Poltár', 'SK', 48.431, 19.795, 5], ['revuca', 'Revúca', 'SK', 48.683, 20.117, 12],
  ['knm', 'Kysucké Nové Mesto', 'SK', 49.3, 18.786, 16], ['bytca', 'Bytča', 'SK', 49.224, 18.558, 11], ['tteplice', 'Turčianske Teplice', 'SK', 48.86, 18.86, 6],
  ['tvrdosin', 'Tvrdošín', 'SK', 49.336, 19.555, 9], ['namestovo', 'Námestovo', 'SK', 49.407, 19.48, 8], ['myjava', 'Myjava', 'SK', 48.753, 17.568, 12],
  ['ilava', 'Ilava', 'SK', 48.998, 18.235, 5], ['stropkov', 'Stropkov', 'SK', 49.205, 21.651, 10], ['svidnik', 'Svidník', 'SK', 49.306, 21.569, 11],
  ['medzilaborce', 'Medzilaborce', 'SK', 49.272, 21.904, 6], ['gelnica', 'Gelnica', 'SK', 48.855, 20.938, 6], ['sobrance', 'Sobrance', 'SK', 48.745, 22.181, 6],
  ['zmoravce', 'Zlaté Moravce', 'SK', 48.385, 18.4, 11], ['sturovo', 'Štúrovo', 'SK', 47.799, 18.717, 10], ['handlova', 'Handlová', 'SK', 48.728, 18.761, 16],
  // ---- Česko a susedia ----
  ['praha', 'Praha', 'CZ', 50.075, 14.437, 1350], ['brno', 'Brno', 'CZ', 49.195, 16.607, 380], ['ostrava', 'Ostrava', 'CZ', 49.82, 18.262, 285],
  ['plzen', 'Plzeň', 'CZ', 49.738, 13.373, 175], ['olomouc', 'Olomouc', 'CZ', 49.594, 17.25, 100], ['zlin', 'Zlín', 'CZ', 49.226, 17.667, 75],
  ['viden', 'Viedeň', 'AT', 48.208, 16.373, 1950], ['graz', 'Graz', 'AT', 47.07, 15.439, 290], ['linz', 'Linz', 'AT', 48.306, 14.286, 210], ['salzburg', 'Salzburg', 'AT', 47.809, 13.055, 155],
  ['budapest', 'Budapešť', 'HU', 47.498, 19.04, 1750], ['debrecin', 'Debrecín', 'HU', 47.531, 21.627, 200], ['miskovec', 'Miškovec', 'HU', 48.103, 20.778, 150],
  ['varsava', 'Varšava', 'PL', 52.23, 21.012, 1800], ['krakov', 'Krakov', 'PL', 50.065, 19.945, 800], ['vroclav', 'Vroclav', 'PL', 51.108, 17.039, 670],
  ['katovice', 'Katovice', 'PL', 50.264, 19.023, 290], ['rzeszow', 'Rzeszów', 'PL', 50.041, 21.999, 200], ['gdansk', 'Gdansk', 'PL', 54.352, 18.646, 480],
  ['uzhorod', 'Užhorod', 'UA', 48.621, 22.288, 115], ['lvov', 'Ľvov', 'UA', 49.839, 24.029, 720], ['kyjev', 'Kyjev', 'UA', 50.45, 30.523, 2900],
  // ---- Európa ----
  ['londyn', 'Londýn', 'GB', 51.507, -0.128, 9000], ['manchester', 'Manchester', 'GB', 53.48, -2.242, 2800], ['birmingham', 'Birmingham', 'GB', 52.486, -1.89, 2900],
  ['paris', 'Paríž', 'FR', 48.857, 2.352, 11000], ['lyon', 'Lyon', 'FR', 45.764, 4.836, 1700], ['marseille', 'Marseille', 'FR', 43.296, 5.37, 1600], ['nice', 'Nice', 'FR', 43.71, 7.262, 950],
  ['berlin', 'Berlín', 'DE', 52.52, 13.405, 3700], ['mnichov', 'Mníchov', 'DE', 48.135, 11.582, 1500], ['hamburg', 'Hamburg', 'DE', 53.551, 9.994, 1900],
  ['frankfurt', 'Frankfurt', 'DE', 50.11, 8.682, 760], ['kolin', 'Kolín nad Rýnom', 'DE', 50.938, 6.96, 1080], ['stuttgart', 'Stuttgart', 'DE', 48.776, 9.183, 630],
  ['madrid', 'Madrid', 'ES', 40.417, -3.704, 6700], ['barcelona', 'Barcelona', 'ES', 41.385, 2.173, 5600], ['valencia', 'Valencia', 'ES', 39.47, -0.376, 1600],
  ['rim', 'Rím', 'IT', 41.903, 12.496, 4300], ['milan', 'Miláno', 'IT', 45.464, 9.19, 3200], ['neapol', 'Neapol', 'IT', 40.852, 14.268, 3000], ['benatky', 'Benátky', 'IT', 45.441, 12.316, 260],
  ['amsterdam', 'Amsterdam', 'NL', 52.368, 4.904, 1200], ['rotterdam', 'Rotterdam', 'NL', 51.924, 4.478, 650], ['brusel', 'Brusel', 'BE', 50.85, 4.352, 2100],
  ['kodan', 'Kodaň', 'DK', 55.676, 12.568, 1400], ['stokholm', 'Štokholm', 'SE', 59.329, 18.069, 1600], ['oslo', 'Oslo', 'NO', 59.914, 10.752, 1100],
  ['helsinki', 'Helsinki', 'FI', 60.17, 24.938, 1300], ['dublin', 'Dublin', 'IE', 53.35, -6.26, 1400], ['lisabon', 'Lisabon', 'PT', 38.722, -9.139, 2900],
  ['porto', 'Porto', 'PT', 41.158, -8.629, 1700], ['ateny', 'Atény', 'GR', 37.984, 23.728, 3100], ['istanbul', 'Istanbul', 'TR', 41.008, 28.978, 15500],
  ['bukurest', 'Bukurešť', 'RO', 44.427, 26.103, 2100], ['sofia', 'Sofia', 'BG', 42.698, 23.322, 1300], ['belehrad', 'Belehrad', 'RS', 44.787, 20.457, 1400],
  ['zahreb', 'Záhreb', 'HR', 45.815, 15.982, 800], ['split', 'Split', 'HR', 43.508, 16.44, 350], ['lublana', 'Ľubľana', 'SI', 46.057, 14.506, 290],
  ['zurich', 'Zürich', 'CH', 47.377, 8.542, 1400], ['zeneva', 'Ženeva', 'CH', 46.204, 6.143, 600], ['riga', 'Riga', 'LV', 56.95, 24.105, 610],
  ['vilnius', 'Vilnius', 'LT', 54.687, 25.28, 590], ['tallinn', 'Tallinn', 'EE', 59.437, 24.754, 450], ['luxemburg', 'Luxemburg', 'LU', 49.611, 6.13, 130],
  ['monako', 'Monako', 'MC', 43.738, 7.425, 40],
  // ---- Svet ----
  ['newyork', 'New York', 'US', 40.713, -74.006, 19000], ['losangeles', 'Los Angeles', 'US', 34.052, -118.244, 13000], ['chicago', 'Chicago', 'US', 41.878, -87.63, 9500],
  ['miami', 'Miami', 'US', 25.762, -80.192, 6100], ['sanfrancisco', 'San Francisco', 'US', 37.775, -122.419, 4700], ['lasvegas', 'Las Vegas', 'US', 36.17, -115.14, 2300],
  ['toronto', 'Toronto', 'CA', 43.653, -79.383, 6200], ['mexiko', 'Mexiko', 'MX', 19.433, -99.133, 21000], ['saopaulo', 'São Paulo', 'BR', -23.551, -46.633, 22000],
  ['buenosaires', 'Buenos Aires', 'AR', -34.604, -58.382, 15000], ['dubaj', 'Dubaj', 'AE', 25.205, 55.271, 3600], ['rijad', 'Rijád', 'SA', 24.713, 46.675, 7600],
  ['tokio', 'Tokio', 'JP', 35.676, 139.65, 37000], ['soul', 'Soul', 'KR', 37.566, 126.978, 26000], ['sanghaj', 'Šanghaj', 'CN', 31.23, 121.474, 27000],
  ['peking', 'Peking', 'CN', 39.904, 116.407, 21000], ['hongkong', 'Hongkong', 'HK', 22.319, 114.169, 7500], ['singapur', 'Singapur', 'SG', 1.352, 103.82, 5900],
  ['bombaj', 'Bombaj', 'IN', 19.076, 72.878, 21000], ['bangkok', 'Bangkok', 'TH', 13.756, 100.502, 10700], ['sydney', 'Sydney', 'AU', -33.869, 151.209, 5300],
  ['melbourne', 'Melbourne', 'AU', -37.814, 144.963, 5000], ['kahira', 'Káhira', 'EG', 30.044, 31.236, 21000], ['lagos', 'Lagos', 'NG', 6.524, 3.379, 15000],
  ['johannesburg', 'Johannesburg', 'ZA', -26.204, 28.047, 6000],
];
M.byId = {};
M.CITIES.forEach(c => { M.byId[c[0]] = { id: c[0], n: c[1], cc: c[2], lat: c[3], lon: c[4], pop: c[5] }; });
M.country = cc => { const c = M.C[cc]; return { cc, n: c[0], flag: c[1], reg: c[2], wage: c[3], price: c[4] }; };
M.dist = (a, b) => { // km
  const A = M.byId[a], B = M.byId[b]; if (!A || !B) return 0;
  const R = 6371, r = Math.PI / 180, dLa = (B.lat - A.lat) * r, dLo = (B.lon - A.lon) * r;
  const h = Math.sin(dLa / 2) ** 2 + Math.cos(A.lat * r) * Math.cos(B.lat * r) * Math.sin(dLo / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)) * 1.25); // ×1.25 cesty
};
