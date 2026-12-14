// TechImpérium 3.0 – engine: čas, predaj, sklady, logistika, dane, ekonomika.
// Všetky peniaze sa zaokrúhľujú na centy (r2), aby sa nikdy nič „neprepočítalo zle“.
var SAVE_KEY = 'techimperium_v3';
var OPEN_H = 7, CLOSE_H = 19;
var SEC_OPEN = 6.5, SEC_CLOSED = 1;          // reálne sekundy na hernú hodinu pri 1× (1 deň ≈ 90 s)
var HOUR_W = [0.6, 0.8, 1, 1.1, 1.4, 1.3, 1, 0.9, 1, 1.1, 1, 0.8];
(function () { const s = HOUR_W.reduce((a, b) => a + b, 0); for (let i = 0; i < HOUR_W.length; i++) HOUR_W[i] /= s; })();
var ODVODY = 1.362, SCHOOL_END = 180;        // maturita 30. 6. 2027
var S = null;

const r2 = x => Math.round(x * 100) / 100;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const rnd = (a, b) => a + Math.random() * (b - a);
const dateOf = d => new Date(2027, 0, 1 + d);
const cityOf = id => M.byId[id];
const ctry = id => M.country(M.byId[id].cc);
const odvOf = id => D.byId[id];

var E = {
  // ================= nová hra =================
  newGame(o) {
    S = {
      v: 3, name: o.name, av: o.av, day: 0, hour: OPEN_H, speed: 1, cash: 500, loan: 0, uid: 1,
      cos: [], locs: [], stock: {}, wh: [], trucks: 0, ships: [], auto: {}, lux: [], ach: {}, log: [], inbox: [],
      month: E.emptyMonth(), months: [], year: { rev: 0, profit: 0 }, taxDue: null,
      econ: { cycle: 1, infl: 1, recess: false }, hist: [], nextEv: 5, sold: 0, seenVer: '', light: false, savedAt: Date.now(),
      today: E.emptyDay(), school: true, home: 'petrovce',
    };
    E.log('🎒', `${o.name} začína ako študent s 500 € v Petrovciach nad Laborcom. Maturita je 30. júna 2027.`);
    return S;
  },
  emptyMonth() { return { rev: 0, cogs: 0, fixed: 0, purch: 0, vat: 0 }; },
  emptyDay() { return { rev: 0, cogs: 0, want: 0, served: 0 }; },
  log(e, t) { S.log.unshift({ d: S.day, e, t }); if (S.log.length > 120) S.log.length = 120; },
  id() { return S.uid++; },

  // ================= mesto a krajina =================
  cityF(c) { return Math.sqrt(cityOf(c).pop / 38); },
  setupF(c) { return Math.max(0.6, Math.sqrt(cityOf(c).pop / 38)) * ctry(c).price; },
  rentF(c) { return Math.max(0.5, Math.pow(cityOf(c).pop / 38, 0.35)) * ctry(c).price; },
  wageF(c) { return 1 + (ctry(c).wage - 1) * 0.5; },
  regionOpen(reg) { return E.netWorth() >= M.REG[reg].nw || S.locs.some(l => ctry(l.city).reg === reg); },
  cityOpen(c) { return E.regionOpen(ctry(c).reg); },
  maxLocs(c) { return clamp(Math.floor(cityOf(c).pop / 12), 1, 60); },

  // ================= firmy =================
  co(id) { return S.cos.find(c => c.id === id); },
  locsOf(co, city) { return S.locs.filter(l => l.co === co && (!city || l.city === city)); },
  eff(co, k) { return co.upg.reduce((s, u) => s + ((D.UPG.find(x => x[0] === u) || [])[4] || {})[k] || 0, 0) || 0; },
  canFound(o) {
    if (S.cos.some(c => c.id === o.id)) return 'už máš';
    if (S.school && o.tier > 0) return 'až po maturite';
    if (S.school && S.locs.length >= 2) return 'popri škole max 2 prevádzky';
    return '';
  },
  openCost(oid, city) { const o = odvOf(oid); return r2(o.start * E.setupF(city) * S.econ.infl); },
  canOpen(oid, city) {
    const o = odvOf(oid);
    if (!E.cityOpen(city)) return `odomkne sa pri majetku ${UI.big(M.REG[ctry(city).reg].nw)}`;
    if (S.school && S.locs.length >= 2) return 'popri škole max 2 prevádzky';
    if (E.locsOf(oid, city).length >= E.maxLocs(city)) return 'mesto je plné';
    if (o.tier === 0 && E.locsOf(oid).length >= 8) return 'študentský biznis má max 8 prevádzok';
    if (o.tier === 0 && cityOf(city).cc !== 'SK') return 'len na Slovensku';
    if (S.cash < E.openCost(oid, city)) return 'málo peňazí';
    return '';
  },
  found(oid, city, name) {
    const o = odvOf(oid); const why = E.canFound(o) || E.canOpen(oid, city); if (why) return why;
    S.cos.push({ id: oid, name: name || o.n, mode: 'normal', upg: [], trend: o.prod.map(() => 1), founded: S.day, inv: 0 });
    E.open(oid, city, true);
    E.log(o.e, `Založil si firmu ${name || o.n}.`);
    return '';
  },
  open(oid, city, free) {
    const o = odvOf(oid), co = E.co(oid);
    const why = E.canOpen(oid, city); if (why) return why;
    const cost = E.openCost(oid, city);
    S.cash = r2(S.cash - cost); co.inv += cost;
    const founder = S.locs.length === 0;
    const l = { uid: E.id(), co: oid, city, lvl: 0, staff: founder ? 0 : 1, rep: 50, founder, acc: o.prod.map(() => 0), capAcc: 0, dd: null, t: E.emptyDay(), inv: cost, built: S.day };
    S.locs.push(l);
    E.restockCity(oid, city, 'local');
    if (!founder) E.log('📍', `${o.n}: nová prevádzka v meste ${cityOf(city).n}.`);
    E.checkAch(); return '';
  },
  lvlCost(l) { return r2(odvOf(l.co).start * D.LV.cost[l.lvl + 1] * E.setupF(l.city) * S.econ.infl); },
  levelUp(l) {
    if (l.lvl >= 9) return 'max';
    if (S.school && l.lvl >= 2) return 'popri škole max 3. úroveň';
    const c = E.lvlCost(l); if (S.cash < c) return 'málo peňazí';
    S.cash = r2(S.cash - c); l.inv += c; E.co(l.co).inv += c; l.lvl++; l.dd = null; l.rep = Math.min(100, l.rep + 3);
    E.log('⬆️', `${odvOf(l.co).n} ${cityOf(l.city).n}: ${D.lvName(odvOf(l.co), l.lvl)} (${l.lvl + 1}. úroveň).`);
    E.checkAch(); return '';
  },
  sell(l) { // predaj prevádzky
    if (l.founder) return 'zakladateľskú prevádzku nepredáš';
    const v = r2(l.inv * 0.5); S.cash = r2(S.cash + v); S.locs = S.locs.filter(x => x !== l);
    E.log('💼', `Predaná prevádzka ${odvOf(l.co).n} ${cityOf(l.city).n} za ${UI.eur(v)}.`); return '';
  },
  buyUpg(co, u) {
    const c = r2(odvOf(co.id).start * u[3]); if (co.upg.includes(u[0]) || S.cash < c) return 'nie';
    S.cash = r2(S.cash - c); co.inv += c; co.upg.push(u[0]);
    if (u[4].rep) E.locsOf(co.id).forEach(l => l.rep = Math.min(100, l.rep + u[4].rep));
    S.locs.forEach(l => { if (l.co === co.id) l.dd = null; });
    E.log(u[2], `${co.name}: ${u[1]}.`); return '';
  },
  upgCost(co, u) { return r2(odvOf(co.id).start * u[3]); },

  // ================= dopyt a kapacita =================
  season(o, m) {
    const g = o.g;
    if (g === 'turizmus') return [0.75, 0.8, 0.85, 0.9, 1, 1.25, 1.45, 1.45, 1.05, 0.9, 0.8, 1.05][m];
    if (g === 'gastro') return [0.85, 0.85, 0.92, 0.98, 1.05, 1.12, 1.18, 1.18, 1.02, 0.95, 0.9, 1.05][m];
    if (g === 'obchod') return [0.85, 0.8, 0.9, 0.95, 1, 0.95, 0.92, 0.95, 1, 1.05, 1.2, 1.45][m];
    if (g === 'vyroba') return [0.85, 0.85, 0.95, 1, 1.05, 1.1, 1.15, 1.2, 1.15, 1, 0.9, 1][m];
    return [0.95, 0.95, 1, 1, 1, 1, 0.95, 0.95, 1.05, 1.05, 1.05, 1.05][m];
  },
  dayDem(l) { // denný dopyt prevádzky po produktoch (cache na deň)
    const o = odvOf(l.co), co = E.co(l.co), dt = dateOf(S.day), dow = (dt.getDay() + 6) % 7;
    const n = E.locsOf(l.co, l.city).length;
    const base = D.LV.dem[l.lvl] * E.cityF(l.city) * (0.55 + l.rep / 100 * 0.9) * D.PRICE[co.mode].dm * (1 + E.eff(co, 'dem'))
      * E.season(o, dt.getMonth()) * (dow === 6 ? 0.7 : dow === 5 ? 1.12 : 1) * S.econ.cycle * Math.pow(n, -0.35) * (1 + Math.min(0.3, E.prestige() * 0.003));
    const boost = l.boost && l.boost.until > S.day ? 1 + l.boost.v : 1;
    return o.prod.map((p, i) => p.lvl <= l.lvl + 1 ? p.dem * base * boost * co.trend[i] : 0);
  },
  cap(l) {
    const o = odvOf(l.co), co = E.co(l.co);
    const own = l.founder ? o.own * (S.school ? 0.5 : 1) * D.LV.dem[l.lvl] ** 0.35 : 0;
    const pen = l.capPen && l.capPen.until > S.day ? 1 + l.capPen.v : 1;
    return (own + l.staff * o.cap) * (1 + E.eff(co, 'cap')) * pen;
  },
  recStaff(l) {
    const o = odvOf(l.co), co = E.co(l.co), capM = 1 + E.eff(co, 'cap');
    const want = E.dayDem(l).reduce((a, b) => a + b, 0) * 1.08;
    const own = l.founder ? o.own * (S.school ? 0.5 : 1) * D.LV.dem[l.lvl] ** 0.35 * capM : 0;
    return Math.max(l.founder ? 0 : 1, Math.ceil(Math.max(0, want - own) / (o.cap * capM)));
  },
  price(co, p, city) { return p.price * D.PRICE[co.mode].pm * (1 + E.eff(co, 'price')) * ctry(city).price * S.econ.infl; },
  unitCost(co, p, city) { return p.cost * ctry(city).price * S.econ.infl; },

  // ================= sklady =================
  key(co, city) { return co + '|' + city; },
  pool(co, city) { const k = E.key(co, city); return S.stock[k] || (S.stock[k] = {}); },
  whIn(city) { return S.wh.filter(w => w.city === city); },
  stockDays(oid, city) {
    const o = odvOf(oid); let best = 0;
    E.whIn(city).forEach(w => { const t = D.WH[w.type]; best = Math.max(best, o.chlad ? t.chladDays : t.days); });
    return 7 + best;
  },
  cityDem(oid, city) { // súčet denného dopytu všetkých prevádzok firmy v meste
    const o = odvOf(oid), tot = o.prod.map(() => 0);
    E.locsOf(oid, city).forEach(l => { (l.dd || (l.dd = E.dayDem(l))).forEach((d, i) => tot[i] += d); });
    return tot;
  },
  dcFor(city) { const cc = cityOf(city).cc; return S.wh.find(w => w.type === 'dc' && cityOf(w.city).cc === cc); },
  bestAuto(city) { return E.whIn(city).reduce((m, w) => Math.max(m, w.auto), -1); },
  // koľko kusov treba doplniť a za koľko (zdroj: dc / velko / local)
  needs(oid, city) {
    const o = odvOf(oid), co = E.co(oid), dem = E.cityDem(oid, city), days = E.stockDays(oid, city), pool = E.pool(oid, city);
    const inTransit = {}; S.ships.filter(s => s.co === oid && s.to === city).forEach(s => { for (const k in s.items) inTransit[k] = (inTransit[k] || 0) + s.items[k]; });
    const items = {}; let value = 0;
    o.prod.forEach((p, i) => {
      if (p.svc || !dem[i]) return;
      const tgt = Math.ceil(dem[i] * days), q = tgt - (pool[p.id] || 0) - (inTransit[p.id] || 0);
      if (q > 0) { items[p.id] = q; value += q * E.unitCost(co, p, city); }
    });
    return { items, value };
  },
  source(oid, city) {
    const dc = E.dcFor(city), co = E.co(oid);
    const upg = E.eff(co, 'buy');
    if (dc) return { type: 'dc', mult: 1 + D.WH.dc.buy + upg, from: dc.city, km: dc.city === city ? 0 : M.dist(dc.city, city), auto: dc.auto };
    if (E.whIn(city).some(w => w.type === 'velko')) return { type: 'velko', mult: 1 + D.WH.velko.buy + upg, from: city, km: 0, auto: E.bestAuto(city) };
    return { type: 'local', mult: 1 + D.LOCAL_BUY + upg, from: city, km: 0, auto: E.bestAuto(city) };
  },
  srcMult(oid, city) { const s = E.source(oid, city); let m = s.mult; if (s.auto >= 0) m *= 1 + D.WH_AUTO[s.auto].handle; if (s.km) m *= 1 + s.km * E.truckRate() / D.TRUCK.cap; return m; },
  invValue() { let v = 0; for (const k in S.stock) { const o = odvOf(k.split('|')[0]); const st = S.stock[k]; o.prod.forEach(p => { if (st[p.id]) v += st[p.id] * p.cost * S.econ.infl; }); } return v; },
  truckRate() { return S.trucks > 0 ? D.TRUCK.km : D.TRUCK.km * 2; },
  quote(oid, city) { // cena doplnenia
    const n = E.needs(oid, city), src = E.source(oid, city);
    if (!n.value) return { cost: 0, goods: 0, transport: 0, handle: 0, src, items: n.items };
    const goods = n.value * src.mult;
    const handle = src.auto >= 0 ? goods * D.WH_AUTO[src.auto].handle : 0;
    const transport = src.km ? src.km * E.truckRate() * Math.ceil(goods / D.TRUCK.cap) : 0;
    return { cost: r2(goods + handle + transport), goods: r2(goods), transport: r2(transport), handle: r2(handle), src, items: n.items };
  },
  restockCity(oid, city, force) {
    const q = E.quote(oid, city); if (!q.cost) return 0;
    let cost = q.cost, items = q.items, src = q.src;
    if (force === 'local' && src.type === 'dc' && src.km) { // okamžite lokálne
      src = { type: 'local', mult: 1 + D.LOCAL_BUY, km: 0 }; cost = r2(E.needs(oid, city).value * src.mult);
    }
    const liq = E.liquidity();
    if (liq < cost) { // čiastočný nákup za dostupné peniaze (vrátane kontokorentu)
      const f = (liq - 50) / cost; if (f < 0.05) return -1;
      const it2 = {}; for (const k in items) { const q = Math.floor(items[k] * f); if (q > 0) it2[k] = q; }
      items = it2; cost = r2(cost * f);
    }
    S.cash = r2(S.cash - cost); S.month.purch += cost; S.month.cogsBuy = (S.month.cogsBuy || 0) + cost;
    if (src.type === 'dc' && src.km) {
      const hours = Math.ceil(src.km / 70) + 2;
      S.ships.push({ id: E.id(), co: oid, from: src.from, to: city, items, value: cost, dep: S.day * 24 + S.hour, arr: S.day * 24 + S.hour + hours });
    } else {
      const pool = E.pool(oid, city); for (const k in items) pool[k] = (pool[k] || 0) + items[k];
    }
    return cost;
  },
  restockCo(oid) { let t = 0; [...new Set(E.locsOf(oid).map(l => l.city))].forEach(c => { const x = E.restockCity(oid, c); if (x > 0) t += x; }); return r2(t); },
  restockAll() { let t = 0; S.cos.forEach(c => t += E.restockCo(c.id)); return r2(t); },
  quoteCo(oid) { return r2([...new Set(E.locsOf(oid).map(l => l.city))].reduce((s, c) => s + E.quote(oid, c).cost, 0)); },
  buildWh(city, type) {
    const t = D.WH[type], cost = r2(t.cost * E.setupF(city) * S.econ.infl);
    if (S.cash < cost) return 'málo peňazí';
    if (!E.cityOpen(city)) return 'krajina je zamknutá';
    if (S.wh.some(w => w.city === city && w.type === type)) return 'už máš';
    if (type === 'dc' && E.dcFor(city)) return 'v krajine už máš distribučné centrum';
    S.cash = r2(S.cash - cost); S.wh.push({ uid: E.id(), city, type, auto: 0, inv: cost });
    S.locs.forEach(l => { if (l.city === city) l.dd = null; });
    E.log(t.e, `${t.n} postavený v meste ${cityOf(city).n}.`); E.checkAch(); return '';
  },
  whCost(city, type) { return r2(D.WH[type].cost * E.setupF(city) * S.econ.infl); },
  whAutoCost(w) { const nx = D.WH_AUTO[w.auto + 1]; return nx ? r2(D.WH[w.type].cost * nx.k * E.setupF(w.city)) : 0; },
  whAuto(w) { const c = E.whAutoCost(w); if (!c || S.cash < c) return 'nie'; S.cash = r2(S.cash - c); w.inv += c; w.auto++; E.log(D.WH_AUTO[w.auto].e, `${D.WH[w.type].n} ${cityOf(w.city).n}: ${D.WH_AUTO[w.auto].n}.`); return ''; },
  buyTruck() { const c = r2(D.TRUCK.cost * S.econ.infl); if (S.cash < c) return 'nie'; S.cash = r2(S.cash - c); S.trucks++; E.log('🚛', `Kúpil si kamión (${S.trucks}).`); E.checkAch(); return ''; },

  // ================= hodina =================
  hour(h) {
    // doručenie zásielok
    const now = S.day * 24 + h;
    if (S.ships.length) S.ships = S.ships.filter(s => {
      if (s.arr > now) return true;
      const pool = E.pool(s.co, s.to); for (const k in s.items) pool[k] = (pool[k] || 0) + s.items[k];
      return false;
    });
    if (h < OPEN_H || h >= CLOSE_H) return;
    const w = HOUR_W[h - OPEN_H], T = S.today;
    for (const l of S.locs) {
      const o = odvOf(l.co), co = E.co(l.co);
      if (!l.dd) { l.dd = E.dayDem(l); l.sm = E.srcMult(l.co, l.city); }
      if (l.closed > S.day) continue;
      const capH = E.cap(l) * w;
      l.capAcc = Math.min(l.capAcc + capH, capH * 2 + 1);
      const pool = E.pool(l.co, l.city);
      let want = 0; const wants = [];
      for (let i = 0; i < o.prod.length; i++) {
        if (!l.dd[i]) { wants.push(0); continue; }
        l.acc[i] += l.dd[i] * w * rnd(0.8, 1.2);
        const n = Math.floor(l.acc[i]); l.acc[i] -= n; wants.push(n); want += n;
      }
      if (!want) continue;
      const ratio = Math.min(1, Math.floor(l.capAcc) / want);
      let served = 0, rev = 0, cogs = 0;
      for (let i = 0; i < o.prod.length; i++) {
        const n = wants[i]; if (!n) continue;
        const p = o.prod[i];
        let s = ratio >= 1 ? n : Math.min(n, Math.floor(n * ratio + Math.random()));
        if (!p.svc) { const have = pool[p.id] || 0; if (have < s) { s = have; l.t.out = (l.t.out || 0) + 1; } pool[p.id] = have - s; }
        if (!s) continue;
        const pr = E.price(co, p, l.city), uc = E.unitCost(co, p, l.city) * (l.sm || 1.08);
        rev += s * pr; cogs += s * uc; served += s;
        if (p.svc) S.cash -= s * uc;
      }
      l.capAcc = Math.max(0, l.capAcc - served);
      S.cash = r2(S.cash + rev);
      l.t.rev += rev; l.t.cogs += cogs; l.t.want += want; l.t.served += served;
      T.rev += rev; T.cogs += cogs; T.want += want; T.served += served; S.sold += served;
    }
    if (h === 20 - 1 && S.auto.restock) E.restockAll();
  },

  // ================= koniec dňa =================
  fixedOf(l) {
    const o = odvOf(l.co);
    return (o.rent * D.LV.rent[l.lvl] * E.rentF(l.city) * 1.25 + l.staff * o.staff[2] * ODVODY * E.wageF(l.city)) * S.econ.infl / 30;
  },
  whFixed(w) { return D.WH[w.type].rent * E.rentF(w.city) * S.econ.infl / 30 + (w.auto >= 1 ? D.WH[w.type].rent * 0.3 * w.auto / 30 : 0); },
  endDay(quiet) {
    let fixed = 0; const day = S.day;
    for (const l of S.locs) {
      const f = E.fixedOf(l); fixed += f;
      const t = l.t, lost = t.want ? (t.want - t.served) / t.want : 0, co = E.co(l.co);
      l.y = { rev: t.rev, profit: t.rev - t.cogs - f, want: t.want, served: t.served, out: t.out || 0 };
      if (!(l.closed > S.day)) l.rep = clamp(l.rep + D.PRICE[co.mode].rep + (lost > 0.15 ? -lost * 3 : 0.3) - (t.out ? 0.4 : 0) + (60 - l.rep) * 0.01, 15, 100);
      l.t = E.emptyDay(); l.dd = null;
      if (S.auto.hr) { const r = E.recStaff(l); if (l.staff < r) l.staff = r; else if (l.staff > r + 1) l.staff--; }
    }
    S.wh.forEach(w => fixed += E.whFixed(w));
    fixed += S.trucks * 1500 / 30;
    fixed += D.AUTO.filter(a => S.auto[a.id]).reduce((s, a) => s + a.fee, 0) * Math.max(1, S.cos.length) / 30;
    fixed += S.loan * 0.08 / 365 + (S.cash < 0 ? -S.cash * 0.12 / 365 : 0);
    const rez = S.today.rev * E.overhead(); fixed += rez; S.rezia = rez;
    if (!S.school) fixed += 420 / 30; // odvody živnostníka
    fixed = r2(fixed);
    S.cash = r2(S.cash - fixed);
    const T = S.today, profit = T.rev - T.cogs - fixed;
    S.month.rev += T.rev; S.month.cogs += T.cogs; S.month.fixed += fixed;
    S.hist.push({ d: day, rev: r2(T.rev), profit: r2(profit), nw: Math.round(E.netWorth()) }); if (S.hist.length > 730) S.hist.shift();
    S.yesterday = { rev: T.rev, profit, want: T.want, served: T.served };
    S.today = E.emptyDay();
    // firmy: trendy, ceny
    S.cos.forEach(co => {
      co.trend = co.trend.map(t => clamp(t * rnd(0.95, 1.05) + (1 - t) * 0.04, 0.7, 1.35));
      if (S.auto.price) {
        const ls = E.locsOf(co.id); if (!ls.length) return;
        const want = ls.reduce((s, l) => s + l.y.want, 0), served = ls.reduce((s, l) => s + l.y.served, 0), cap = ls.reduce((s, l) => s + E.cap(l), 0);
        const idx = D.PRICE_ORDER.indexOf(co.mode), load = want / Math.max(1, cap);
        if (load > 1.12 && idx < 3) co.mode = D.PRICE_ORDER[idx + 1];
        else if (load < 0.6 && idx > 0) co.mode = D.PRICE_ORDER[idx - 1];
      }
    });
    // ekonomika
    const ec = S.econ; ec.infl *= 1 + 0.03 / 365;
    ec.cycle = clamp(ec.cycle + rnd(-0.006, 0.006) + (1.02 - ec.cycle) * 0.004, 0.78, 1.15);
    if (!ec.recess && ec.cycle < 0.88) { ec.recess = true; E.log('📉', 'Ekonomika padá do recesie – ľudia míňajú menej.'); }
    if (ec.recess && ec.cycle > 0.96) { ec.recess = false; E.log('📈', 'Recesia skončila, ekonomika znova rastie.'); }
    if (Math.random() < 0.0015) { ec.cycle = Math.max(0.78, ec.cycle - 0.12); E.log('💥', 'Finančná kríza! Dopyt prudko klesol.'); }

    S.day++; S.hour = 0;
    if (S.school && S.day >= SCHOOL_END) { S.school = false; E.log('🎓', 'Zmaturoval si! Teraz môžeš podnikať naplno – všetky malé biznisy sú odomknuté.'); }
    if (S.taxDue && S.day >= S.taxDue.due) {
      const pay = r2(S.taxDue.amt * 1.15); S.cash = r2(S.cash - pay);
      E.log('⚠️', `Dane neboli zaplatené včas – strhnutých ${UI.eur(pay)} aj s pokutou.`); S.taxDue = null;
    }
    if (dateOf(S.day).getDate() === 1) E.endMonth();
    if (S.day >= S.nextEv) { S.nextEv = S.day + Math.floor(rnd(5, 10)); if (!quiet) E.addDecision(); }
    S.inbox = S.inbox.filter(x => { if (x.exp <= S.day) { E.decide(x, x.ev.a.length - 1, true); return false; } return true; });
    E.checkAch();
  },
  endMonth() {
    const m = S.month, pd = dateOf(S.day - 1), label = D.MONTHS[pd.getMonth()] + ' ' + pd.getFullYear();
    const profit = m.rev - m.cogs - m.fixed;
    const vat = m.rev * 0.23; // DPH platia zákazníci navyše, len informačne
    S.year.rev += m.rev; S.year.profit += profit;
    const rate = S.year.profit > 100000 ? 0.21 : 0.15;
    let tax = profit > 0 ? profit * rate : 0;
    if (tax > 0) {
      if (S.auto.acc) { tax = r2(tax * 0.92); S.cash = r2(S.cash - tax); E.log('📊', `Účtovná firma zaplatila daň ${UI.eur(tax)} za ${label}.`); }
      else { S.taxDue = { amt: r2(tax + (S.taxDue ? S.taxDue.amt : 0)), due: S.day + 20, label }; E.log('🧾', `Daň za ${label}: ${UI.eur(tax)} – zaplať do 20 dní (Peniaze).`); }
    }
    S.months.unshift({ label, rev: r2(m.rev), cost: r2(m.cogs + m.fixed), profit: r2(profit), tax: r2(tax), vat: r2(vat) });
    if (S.months.length > 36) S.months.length = 36;
    if (pd.getMonth() === 11) S.year = { rev: 0, profit: 0 };
    E.log('📅', `${label}: tržby ${UI.big(m.rev)}, zisk ${UI.big(profit)}.`);
    S.month = E.emptyMonth();
  },

  // ================= rozhodnutia (namiesto vyskakovacích okien) =================
  addDecision() {
    if (!S.locs.length || S.inbox.length >= 3) return;
    const l = S.locs[Math.floor(Math.random() * S.locs.length)];
    const ev = D.EVENTS[Math.floor(Math.random() * D.EVENTS.length)];
    S.inbox.push({ id: E.id(), ev, loc: l.uid, exp: S.day + 5, k: Math.max(1, Math.round(odvOf(l.co).start / 3000)) });
  },
  decide(x, i, auto) {
    const c = x.ev.a[i], l = S.locs.find(z => z.uid === x.loc);
    S.inbox = S.inbox.filter(z => z !== x);
    if (!l) return;
    const k = Math.min(x.k, 200), msgs = [];
    if (c.cash) { if (S.cash < -c.cash * k && c.cash < 0) { E.log('⏳', `${x.ev.t}: na „${c.n}“ nebolo dosť peňazí.`); return; } S.cash = r2(S.cash + c.cash * k); }
    if (c.rep) l.rep = clamp(l.rep + c.rep, 5, 100);
    if (c.dem) l.boost = { v: c.dem[0], until: S.day + c.dem[1] };
    if (c.closed) l.closed = S.day + c.closed;
    if (c.cap) l.capPen = { v: c.cap[0], until: S.day + c.cap[1] };
    if (c.luck) { if (Math.random() < c.luck[0]) { S.cash = r2(S.cash + c.luck[1] * k); msgs.push('vyšlo to: +' + UI.eur(c.luck[1] * k)); } else msgs.push('nevyšlo to'); }
    E.log(x.ev.e, `${x.ev.t} (${odvOf(l.co).n} ${cityOf(l.city).n}): ${auto ? 'automaticky – ' : ''}${c.n.replace('{X}', UI.eur(-(c.cash || 0) * k))}${msgs.length ? ' – ' + msgs.join(', ') : ''}`);
  },

  // ================= čas =================
  advance(sec) {
    if (!S.speed) return;
    let left = sec * S.speed, g = 0;
    while (left > 0 && g++ < 400) {
      const h = Math.floor(S.hour), spH = h >= OPEN_H && h < CLOSE_H ? SEC_OPEN : SEC_CLOSED;
      const toNext = (h + 1 - S.hour) * spH;
      if (left < toNext) { S.hour += left / spH; left = 0; }
      else { left -= toNext; S.hour = h + 1; E.hour(h); if (S.hour >= 24) E.endDay(); }
    }
  },
  offline(sec) {
    const avg = (12 * SEC_OPEN + 12 * SEC_CLOSED) / 24, hours = Math.min(24 * 5, Math.floor(sec / avg));
    if (hours < 1) return null;
    const c0 = S.cash, d0 = S.day;
    for (let i = 0; i < hours; i++) { const h = Math.floor(S.hour); E.hour(h); S.hour = h + 1; if (S.hour >= 24) E.endDay(true); }
    return { cash: r2(S.cash - c0), days: S.day - d0, hours };
  },

  // ================= peniaze =================
  prestige() { return S.lux.reduce((s, id) => s + (D.LUX.find(x => x[0] === id) || [0, 0, 0, 0, 0])[4], 0); },
  overhead() { const n = S.locs.length; return n <= 2 ? 0 : Math.min(0.25, 0.02 * Math.log(1 + n)); },
  bizValue() {
    const h = S.hist.slice(-30), avg = h.length ? h.reduce((s, x) => s + x.profit, 0) / h.length : 0;
    const inv = S.locs.reduce((s, l) => s + l.inv, 0) + S.cos.reduce((s, c) => s + c.upg.reduce((a, u) => a + E.upgCost(c, D.UPG.find(x => x[0] === u)), 0), 0)
      + S.wh.reduce((s, w) => s + w.inv, 0) + S.trucks * D.TRUCK.cost * 0.5;
    return inv * 0.6 + Math.max(0, avg) * 120;
  },
  netWorth() { return S.cash - S.loan + E.invValue() * 0.9 + E.bizValue() + S.lux.reduce((s, id) => s + D.LUX.find(x => x[0] === id)[3] * 0.6, 0); },
  overdraft() { if (S.school) return 0; const h = S.hist.slice(-30), rev = h.reduce((a, x) => a + x.rev, 0); return Math.max(3000, rev * 0.5, (E.loanLimit() - S.loan) * 0.5); },
  liquidity() { return S.cash + E.overdraft(); },
  loanLimit() { if (S.school) return 2000; return Math.max(0, Math.round((15000 + Math.max(0, E.netWorth()) * 0.5) / 1000) * 1000); },
  borrow(x) { if (S.loan + x > E.loanLimit()) return 'limit'; S.loan += x; S.cash = r2(S.cash + x); E.log('🏦', `Úver ${UI.eur(x)}.`); return ''; },
  repay(x) { x = Math.min(x, S.loan, Math.max(0, S.cash)); if (x <= 0) return 'nie'; S.loan = r2(S.loan - x); S.cash = r2(S.cash - x); return ''; },
  payTax() { if (!S.taxDue || S.cash < S.taxDue.amt) return 'nie'; S.cash = r2(S.cash - S.taxDue.amt); E.log('🧾', `Daň zaplatená: ${UI.eur(S.taxDue.amt)}.`); S.taxDue = null; return ''; },
  buyAuto(a) { if (S.auto[a.id] || S.cash < a.cost) return 'nie'; S.cash = r2(S.cash - a.cost); S.auto[a.id] = true; E.log(a.e, `Kúpené: ${a.n}.`); E.checkAch(); return ''; },
  buyLux(x) { if (S.lux.includes(x[0]) || S.cash < x[3]) return 'nie'; S.cash = r2(S.cash - x[3]); S.lux.push(x[0]); E.log(x[2], `Kúpil si: ${x[1]}!`); E.checkAch(); return ''; },

  // ================= úspechy =================
  checkAch() {
    const nw = E.netWorth(), L = S.locs, cities = new Set(L.map(l => l.city));
    const sk = [...cities].filter(c => cityOf(c).cc === 'SK').length, countries = new Set([...cities].map(c => cityOf(c).cc));
    const regs = new Set([...cities].map(c => ctry(c).reg));
    const has = {
      prvy: S.sold > 0, mat: !S.school, zam: L.some(l => l.staff > 0), p2: L.length >= 2, m2: cities.size >= 2, m10: cities.size >= 10, m40: sk >= 40,
      abroad: [...countries].some(c => c !== 'SK'), eu10: countries.size >= 10, world: regs.has('svet') && regs.has('eu'), f3: S.cos.length >= 3, f10: S.cos.length >= 10, f30: S.cos.length >= D.ODV.length,
      l5: L.some(l => l.lvl >= 4), l10: L.some(l => l.lvl >= 9), wh: S.wh.length > 0, dc: S.wh.some(w => w.type === 'dc'), truck: S.trucks > 0, s100: L.length >= 100, s1000: L.length >= 1000,
      n10k: nw >= 1e4, n100k: nw >= 1e5, n1m: nw >= 1e6, n10m: nw >= 1e7, n100m: nw >= 1e8, n1b: nw >= 1e9, n100b: nw >= 1e11,
      auto: D.AUTO.every(a => S.auto[a.id]), lux: S.lux.length > 0, klub: S.lux.includes('klub'), rok: S.day >= 365, r10: S.day >= 3650,
    };
    D.ACH.forEach(a => {
      if (S.ach[a[0]] === undefined && has[a[0]]) { S.ach[a[0]] = S.day; S.cash = r2(S.cash + a[4]); E.log(a[2], `Úspech: ${a[1]}${a[4] ? ' (+' + UI.eur(a[4]) + ')' : ''}`); if (typeof UI !== 'undefined' && UI.ticker) UI.ticker(`${a[2]} ${a[1]}`); }
    });
  },
  save() { try { S.savedAt = Date.now(); localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { } },
  load() { try { const r = localStorage.getItem(SAVE_KEY); if (!r) return null; const s = JSON.parse(r); return s && s.v === 3 ? s : null; } catch (e) { return null; } },
};

D.MONTHS = ['január', 'február', 'marec', 'apríl', 'máj', 'jún', 'júl', 'august', 'september', 'október', 'november', 'december'];
D.DAYS = ['Po', 'Ut', 'St', 'Št', 'Pi', 'So', 'Ne'];
// rozhodnutia: sumy sa násobia veľkosťou odvetvia
D.EVENTS = [
  { e: '🤳', t: 'Influencer ponúka spoluprácu', d: 'Známa influencerka chce natočiť video o prevádzke.', a: [{ n: 'Zaplatiť {X}', cash: -400, dem: [0.3, 7] }, { n: 'Odmietnuť' }] },
  { e: '💥', t: 'Pokazilo sa zariadenie', d: 'Hlavné zariadenie prestalo fungovať.', a: [{ n: 'Opraviť hneď za {X}', cash: -250 }, { n: 'Počkať na lacnejšieho technika', cap: [-0.35, 4] }] },
  { e: '⭐', t: 'Zlá recenzia na Google', d: 'Nespokojný zákazník napísal tvrdú recenziu.', a: [{ n: 'Ospravedlniť sa a dať zľavu ({X})', cash: -20, rep: 3 }, { n: 'Ignorovať', rep: -6 }] },
  { e: '🎪', t: 'Mestské dni', d: 'Mesto organizuje festival – môžeš mať stánok.', a: [{ n: 'Prenajať stánok za {X}', cash: -200, dem: [0.45, 3] }, { n: 'Nejdem' }] },
  { e: '📺', t: 'Reportáž v televízii', d: 'Regionálna televízia chce natočiť reportáž.', a: [{ n: 'Jasné, poďte!', rep: 8, dem: [0.15, 4] }, { n: 'Nemám čas' }] },
  { e: '🏆', t: 'Súťaž Podnikateľ roka', d: 'Prihláška do súťaže.', a: [{ n: 'Prihlásiť sa ({X})', cash: -80, luck: [0.45, 1500] }, { n: 'Nie' }] },
  { e: '🤒', t: 'Chrípková sezóna', d: 'Polovica ľudí je na PN.', a: [{ n: 'Zaplatiť brigádnikov ({X})', cash: -220 }, { n: 'Zvládneme to', cap: [-0.3, 4] }] },
  { e: '⚡', t: 'Výpadok elektriny', d: 'V štvrti nejde prúd.', a: [{ n: 'Požičať generátor ({X})', cash: -300 }, { n: 'Zavrieť na deň', closed: 1 }] },
  { e: '⚽', t: 'Sponzoring futbalového klubu', d: 'Miestny klub hľadá sponzora na dresy.', a: [{ n: 'Sponzorovať ({X})', cash: -250, rep: 10 }, { n: 'Nie' }] },
  { e: '🍴', t: 'Bloger hľadá najlepší podnik', d: 'Chce vyskúšať tvoje služby zadarmo.', a: [{ n: 'Dať mu to zadarmo ({X})', cash: -80, rep: 6, dem: [0.15, 5] }, { n: 'Nie' }] },
  { e: '🇪🇺', t: 'Eurofondy', d: 'Môžeš požiadať o dotáciu na modernizáciu.', a: [{ n: 'Podať žiadosť ({X})', cash: -50, luck: [0.5, 1200] }, { n: 'Zbytočná byrokracia' }] },
  { e: '🏗️', t: 'Rekonštrukcia cesty', d: 'Pred prevádzkou sa bude 6 dní kopať.', a: [{ n: 'Zaplatiť reklamné tabule ({X})', cash: -120 }, { n: 'Nič nerobiť', cap: [-0.25, 6] }] },
];
