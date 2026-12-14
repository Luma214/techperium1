// TechImpérium 3.1 – e-shop, marketing, kuriéri, reklamácie a recenzie.
// Pripája sa k engine cez obaly E.hour / E.endDay, takže 3.0 logika ostáva nedotknutá.
D.ES = {
  LV: [ // úrovne e-shopu: cena (× štart odvetvia), konverzia, max objednávok/deň, organická návštevnosť ×
    { n: 'Bez e-shopu', k: 0, conv: 0, cap: 0, org: 0 },
    { n: 'Facebook stránka', k: 0.3, conv: 0.02, cap: 20, org: 1 },
    { n: 'Shoptet e-shop', k: 1, conv: 0.03, cap: 120, org: 1.6 },
    { n: 'Vlastný e-shop', k: 4, conv: 0.038, cap: 800, org: 2.5 },
    { n: 'Marketplace (Alza, Amazon)', k: 15, conv: 0.046, cap: 6000, org: 5 },
    { n: 'Globálna platforma', k: 60, conv: 0.055, cap: 80000, org: 10 },
  ],
  CH: [ // marketingové kanály: cena za návštevu (€), kvalita (násobok konverzie)
    { id: 'google', n: 'Google Ads', e: '🔎', cpc: 0.3, q: 1.25 },
    { id: 'fb', n: 'Facebook a Instagram', e: '📘', cpc: 0.2, q: 0.9 },
    { id: 'tiktok', n: 'TikTok', e: '🎵', cpc: 0.1, q: 0.6 },
    { id: 'infl', n: 'Influenceri', e: '🤳', cpc: 0.15, q: 1.05 },
    { id: 'email', n: 'E-mail newsletter', e: '📧', cpc: 0.03, q: 1.4, maxV: 0.25 },
  ],
  BUDGETS: [0, 20, 100, 500, 2500, 10000, 50000, 250000],
  COURIER: [
    { id: 'posta', n: 'Slovenská pošta', e: '📮', cost: 3.2, conv: 0.9, rate: -0.02, d: 'najlacnejšia, pomalá' },
    { id: 'packeta', n: 'Packeta (Z-BOX)', e: '📦', cost: 3.5, conv: 1.05, rate: 0.01, d: 'výdajné boxy všade' },
    { id: 'dpd', n: 'DPD kuriér', e: '🚚', cost: 4.9, conv: 1.12, rate: 0.02, d: 'doručenie do 24 h' },
    { id: 'vlastne', n: 'Vlastné dodávky', e: '🚐', cost: 2.2, conv: 1.15, rate: 0.03, d: 'potrebuješ aspoň 1 kamión, fixne 3 000 €/mes', need: 'truck' },
  ],
  RETURNS: { obchod: 0.09, gastro: 0.02, vyroba: 0.03, sluzby: 0.02, turizmus: 0.04, priemysel: 0.03, tech: 0.03, mega: 0.02 },
};

var ES = {
  BASKET: 1.6, // priemerne kusov v objednávke
  FEE: [0, 0.02, 0.025, 0.025, 0.12, 0.08], // platobná brána / provízia marketplace
  of(co) { return co.es || (co.es = { lvl: 0, bud: {}, courier: 'posta', free: false, support: 0, rating: 4, hub: null, t: ES.empty(), y: null, hist: [] }); },
  empty() { return { visits: 0, orders: 0, lost: 0, rev: 0, ship: 0, ads: 0, ret: 0, tickets: 0 }; },
  lvlCost(co) { const es = ES.of(co), nx = D.ES.LV[es.lvl + 1]; return nx ? r2(odvOf(co.id).start * nx.k * S.econ.infl) : 0; },
  upgrade(co) {
    const c = ES.lvlCost(co), es = ES.of(co); if (!c) return 'max';
    if (S.cash < c) return 'málo peňazí';
    if (!E.locsOf(co.id).length) return 'najprv otvor prevádzku';
    S.cash = r2(S.cash - c); co.inv += c; es.lvl++;
    if (!es.hub) es.hub = ES.defaultHub(co);
    E.log('🛒', `${co.name}: ${D.ES.LV[es.lvl].n}.`); E.checkAch(); return '';
  },
  defaultHub(co) { const ls = E.locsOf(co.id); const dc = ls.find(l => E.dcFor(l.city) && E.dcFor(l.city).city === l.city); return dc ? dc.city : (ls[0] || {}).city; },
  courier(co) { return D.ES.COURIER.find(c => c.id === ES.of(co).courier) || D.ES.COURIER[0]; },
  // organická návštevnosť: značka (počet prevádzok, reputácia, prestíž)
  organic(co) {
    const ls = E.locsOf(co.id); if (!ls.length) return 0;
    const cust = ES.storeCust(co), rep = ls.reduce((s, l) => s + l.rep, 0) / ls.length;
    return (30 + 2.5 * Math.pow(cust, 0.92)) * (0.5 + rep / 100) * D.ES.LV[ES.of(co).lvl].org * (1 + E.eff(co, 'dem'));
  },
  paid(co, ch) { // návštevy z kampane (klesajúci výnos pri veľkých rozpočtoch)
    const b = ES.of(co).bud[ch.id] || 0; if (!b) return 0;
    const raw = b / ch.cpc, sat = 1 / (1 + raw / (20000 * D.ES.LV[ES.of(co).lvl].org));
    return raw * sat * (ch.maxV ? 1 : 1);
  },
  storeCust(co) { return E.locsOf(co.id).reduce((s, l) => s + (l.y ? l.y.want : (l.dd || E.dayDem(l)).reduce((a, b) => a + b, 0)), 0); },
  conv(co) {
    const es = ES.of(co), L = D.ES.LV[es.lvl], c = ES.courier(co);
    return L.conv * c.conv * (es.free ? 1.25 : 1) * (0.6 + es.rating / 5 * 0.6) * D.PRICE[co.mode].dm;
  },
  // denný plán (prepočíta sa raz za deň)
  plan(co) {
    const es = ES.of(co), L = D.ES.LV[es.lvl]; if (!es.lvl || !es.hub) return null;
    const o = odvOf(co.id), maxL = Math.max(0, ...E.locsOf(co.id).map(l => l.lvl));
    let visits = ES.organic(co), q = visits;
    D.ES.CH.forEach(ch => { let v = ES.paid(co, ch); if (ch.maxV) v = Math.min(v, ES.organic(co) * ch.maxV * 4); visits += v; q += v * ch.q; });
    const conv = ES.conv(co) * (visits ? q / visits : 1) * S.econ.cycle * E.season(o, dateOf(S.day).getMonth());
    const market = 20 + ES.storeCust(co) * 0.25 * D.ES.LV[es.lvl].org; // trh online je obmedzený veľkosťou značky
    const orders = Math.min(visits * conv, L.cap, market);
    const prods = o.prod.map((p, i) => p.lvl <= maxL + 1 && p.price <= 1500 ? p.dem * Math.min(1, 60 / p.price + 0.3) * co.trend[i] : 0), tot = prods.reduce((a, b) => a + b, 0) || 1;
    return { visits, orders, lost: Math.max(0, visits * conv - Math.min(L.cap, market)), mix: prods.map(x => x / tot), acc: es.plan ? es.plan.acc : o.prod.map(() => 0) };
  },
  hour(h) {
    if (h < OPEN_H || h >= CLOSE_H) return;
    const w = HOUR_W[h - OPEN_H];
    for (const co of S.cos) {
      const es = co.es; if (!es || !es.lvl) continue;
      if (!es.plan || es.planDay !== S.day) { es.plan = ES.plan(co); es.planDay = S.day; }
      const P = es.plan; if (!P) continue;
      const o = odvOf(co.id), pool = E.pool(co.id, es.hub), c = ES.courier(co), t = es.t;
      // reklama sa platí priebežne
      const ads = D.ES.CH.reduce((s, ch) => s + (es.bud[ch.id] || 0), 0) * w;
      S.cash = r2(S.cash - ads); t.ads += ads;
      t.visits += P.visits * w;
      let rev = 0, n = 0, cancelled = 0;
      o.prod.forEach((p, i) => {
        if (!P.mix[i]) return;
        P.acc[i] += P.orders * w * P.mix[i] * rnd(0.8, 1.2);
        let k = Math.floor(P.acc[i]); P.acc[i] -= k; if (!k) return;
        if (!p.svc) { const have = pool[p.id] || 0; if (have < k) { cancelled += k - have; k = have; } pool[p.id] = have - k; }
        const pr = E.price(co, p, es.hub);
        const bk = p.svc ? 1 : ES.BASKET; rev += k * pr * bk; n += k;
        if (!p.svc) { const extra = Math.floor(k * (ES.BASKET - 1)); pool[p.id] = Math.max(0, (pool[p.id] || 0) - extra); }
        const cg = k * bk * E.unitCost(co, p, es.hub) * (p.svc ? 1 : E.srcMult(co.id, es.hub));
        if (p.svc) S.cash -= cg;
        S.today.cogs += cg; t.cogs = (t.cogs || 0) + cg;
      });
      if (!n && !cancelled) continue;
      const goods = o.prod.some(p => !p.svc && P.mix[o.prod.indexOf(p)]);
      const ship = goods ? n * c.cost * ctry(es.hub).price * S.econ.infl : 0;
      const shipPaid = es.free ? ship : ship * 0.3;           // zákazník platí časť dopravy, pri „zadarmo“ nič
      const ret = rev * (D.ES.RETURNS[o.g] || 0.03) * (es.rating < 3.5 ? 1.5 : 1) + rev * ES.FEE[es.lvl]; // vrátenia + poplatky platformy
      S.cash = r2(S.cash + rev - shipPaid - ret);
      t.orders += n; t.lost += cancelled; t.rev += rev; t.ship += shipPaid; t.ret += ret; t.tickets += n * 0.06 + cancelled * 0.5;
      S.today.rev += rev; S.today.cogs += shipPaid + ret; S.sold += n;
    }
  },
  endDay() {
    for (const co of S.cos) {
      const es = co.es; if (!es || !es.lvl) continue;
      const t = es.t, c = ES.courier(co);
      // podpora zákazníkov a recenzie
      const handled = es.support * 70, unanswered = Math.max(0, t.tickets - handled);
      const supportCost = es.support * 1100 * ODVODY * S.econ.infl / 30 + (c.id === 'vlastne' ? 3000 / 30 : 0) + D.ES.LV[es.lvl].k * odvOf(co.id).start * 0.004 / 30;
      S.cash = r2(S.cash - supportCost); S.month.fixed += supportCost; S.month.fixed += t.ads;
      const target = clamp(4.2 + c.rate * 10 - (t.orders ? t.lost / (t.orders + t.lost) * 3 : 0) - (t.tickets ? unanswered / t.tickets * 1.5 : 0) + (E.eff(co, 'price') > 0.1 ? 0.2 : 0), 1, 5);
      es.rating = clamp(es.rating + (target - es.rating) * 0.08, 1, 5);
      es.y = { ...t, support: supportCost, profit: t.rev - (t.cogs || 0) - t.ship - t.ret - t.ads - supportCost };
      es.hist.push({ d: S.day, orders: Math.round(t.orders), rev: Math.round(t.rev), profit: Math.round(es.y.profit) }); if (es.hist.length > 60) es.hist.shift();
      es.t = ES.empty();
      if (!E.locsOf(co.id).some(l => l.city === es.hub)) es.hub = ES.defaultHub(co);
      // automatický marketing (ak je HR/cenový analytik – použijeme cenového analytika ako marketingového)
      if (S.auto.price && es.autoAds) ES.autoBudget(co);
    }
  },
  autoBudget(co) { // jednoduchý optimalizátor: zvýš rozpočet, kým sa reklama oplatí
    const es = ES.of(co), y = es.y; if (!y) return;
    const margin = y.rev ? (y.rev - y.ship - y.ret) / y.rev : 0;
    D.ES.CH.forEach(ch => {
      const B = D.ES.BUDGETS, i = B.indexOf(es.bud[ch.id] || 0);
      const roas = y.ads ? y.rev * margin * 0.6 / y.ads : 3;
      if (roas > 1.6 && i < B.length - 1 && S.cash > B[i + 1] * 30) es.bud[ch.id] = B[i + 1];
      else if (roas < 1 && i > 0) es.bud[ch.id] = B[i - 1];
    });
  },
};

// ===== napojenie na engine =====
(function () {
  const h0 = E.hour, d0 = E.endDay, a0 = E.checkAch, cd0 = E.cityDem;
  E.cityDem = function (oid, city) { // zásoby v expedičnom meste musia pokryť aj e-shop
    const t = cd0(oid, city), co = E.co(oid), es = co && co.es;
    if (es && es.lvl && es.hub === city) { const P = es.plan || ES.plan(co); if (P) P.mix.forEach((m, i) => t[i] += P.orders * m); }
    return t;
  };
  E.hour = function (h) { h0(h); ES.hour(h); };
  E.endDay = function (q) { ES.endDay(); d0(q); };
  D.ACH.push(['es1', 'Online', '🛒', 'Spusti prvý e-shop', 500], ['es4', 'Na Alze', '🏪', 'E-shop na úrovni Marketplace', 0], ['es1k', 'Tisíc objednávok', '📦', '1 000 online objednávok za deň', 0], ['star', 'Päť hviezdičiek', '⭐', 'Hodnotenie e-shopu 4,8+', 0]);
  E.checkAch = function () {
    if (S) {
      const es = S.cos.map(c => c.es).filter(x => x && x.lvl);
      const ok = { es1: es.length > 0, es4: es.some(x => x.lvl >= 4), es1k: es.some(x => x.y && x.y.orders >= 1000), star: es.some(x => x.rating >= 4.8 && x.y && x.y.orders > 20) };
      for (const k in ok) if (ok[k] && S.ach[k] === undefined) { const a = D.ACH.find(x => x[0] === k); S.ach[k] = S.day; S.cash = r2(S.cash + a[4]); E.log(a[2], 'Úspech: ' + a[1]); if (typeof UI !== 'undefined' && UI.ticker) UI.ticker(a[2] + ' ' + a[1]); }
    }
    a0();
  };
  D.VERSION = '3.1';
  D.NEWS.unshift('3.1: E-shop pre každú firmu – od Facebook stránky po globálnu platformu', 'Marketing: Google, Facebook, TikTok, influenceri, newsletter s denným rozpočtom', 'Kuriéri: pošta, Packeta, DPD alebo vlastné dodávky, doprava zadarmo', 'Hodnotenie e-shopu, reklamácie, vrátenia a zákaznícka podpora');
})();
