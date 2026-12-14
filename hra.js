// TechImpérium 2.0 – logika hry (SIM) a obrazovky (UI). Dáta sú v odvetvia.js.
var SAVE_KEY = 'techimperium_v2';
var OPEN_H = 7, CLOSE_H = 19;              // otvorené 7:00 – 19:00
var SEC_OPEN = 3.5, SEC_CLOSED = 0.35;     // reálne sekundy na hernú hodinu pri 1×
var HOUR_W = [0.6, 0.8, 1, 1.1, 1.4, 1.3, 1, 0.9, 1, 1.1, 1, 0.8];
var HOUR_SUM = HOUR_W.reduce((a, b) => a + b, 0);
var TAX = 0.21, ODVODY = 1.36, LOAN_RATE = 0.08;

var S = null;

// ================= pomocné =================
const odvOf = f => D.ODV.find(o => o.id === f.id);
const lvOf = f => odvOf(f).lv[f.lvl];
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const dateOf = day => new Date(2027, 0, 1 + day);

var SIM = {
  newGame(o) {
    const odv = D.ODV.find(x => x.id === o.odv);
    S = {
      v: 2, ver: D.VERSION, seenVer: D.VERSION, name: o.name, av: o.av, diff: o.diff,
      cash: D.DIFF[o.diff].cash - odv.start, loan: 0, day: 0, hour: OPEN_H, speed: 1,
      firms: [], active: 0, auto: {}, lux: [], ach: {}, log: [], month: SIM.emptyMonth(), monthHist: [],
      taxDue: null, nextEvent: 4, sold: 0, light: false, savedAt: Date.now(),
    };
    const f = SIM.makeFirm(odv, o.firmName, 0);
    S.firms.push(f);
    f.inv = odv.start;
    SIM.restock(f);
    SIM.log('🎉', `Založil si firmu ${f.name}. Veľa šťastia!`);
    return S;
  },
  emptyMonth() { return { rev: 0, cogs: 0, fixed: 0 }; },
  makeFirm(odv, name, staff) {
    const f = { id: odv.id, name: name || odv.n, lvl: 0, staff: staff, stock: {}, acc: {}, trend: {}, padj: {}, mode: 'normal', upg: [],
      rep: 50, riv: [], pob: 0, hist: [], today: SIM.emptyDay(), wageMul: 1, mods: [], capAcc: 0, inv: 0, founded: S ? S.day : 0 };
    odv.p.forEach(p => { f.stock[p.id] = 0; f.acc[p.id] = 0; f.trend[p.id] = 1; f.padj[p.id] = 1; });
    return f;
  },
  emptyDay() { return { rev: 0, cogs: 0, want: 0, served: 0, lost: 0, out: 0, fixed: 0, sold: {} }; },
  log(e, t) { S.log.unshift({ d: S.day, e, t }); if (S.log.length > 60) S.log.length = 60; },

  // ---------- vlastnosti firmy ----------
  eff(f, k) { const o = odvOf(f); return f.upg.reduce((s, id) => s + ((o.u.find(u => u.id === id) || {}).eff || {})[k] || 0, 0) || 0; },
  mod(f, k) { return f.mods.filter(m => m.k === k).reduce((s, m) => s + m.v, 0); },
  isFounder(f) { return S.firms[0] === f; },
  cap(f) {
    const o = odvOf(f);
    const base = (SIM.isFounder(f) ? o.own : 0) + f.staff * o.staff.cap;
    return Math.max(0, base * (1 + SIM.eff(f, 'cap')) * (1 + SIM.mod(f, 'cap')));
  },
  prestige() { return S.lux.reduce((s, id) => s + (D.LUX.find(l => l.id === id) || {}).pr || 0, 0); },
  unlocked(f) { return odvOf(f).p.filter(p => p.lvl <= f.lvl + 1); },
  price(f, p) { return p.price * D.PRICE[f.mode].pm * (1 + SIM.eff(f, 'price')) * (f.padj[p.id] || 1); },
  baseDem(f, p) { // dopyt za deň bez náhody, dňa v týždni a cien
    return p.dem * lvOf(f).dem * (1 + SIM.eff(f, 'dem')) * (1 + 0.12 * f.riv.length) * (0.55 + f.rep / 100 * 0.9) * (1 + Math.min(0.3, SIM.prestige() * 0.004));
  },
  dayFactor(day) {
    const dt = dateOf(day), dow = (dt.getDay() + 6) % 7;
    return D.SEASON[dt.getMonth()] * (dow === 6 ? 0.6 : dow === 5 ? 1.15 : 1);
  },
  demand(f, p, day) {
    const pa = f.padj[p.id] || 1;
    return SIM.baseDem(f, p) * D.PRICE[f.mode].dm * Math.pow(pa, -2.2) * (f.trend[p.id] || 1) * SIM.dayFactor(day) * Math.max(0.1, 1 + SIM.mod(f, 'dem'));
  },
  totalDemand(f) { return SIM.unlocked(f).reduce((s, p) => s + SIM.demand(f, p, S.day), 0); },
  stockDays(f) { return 3 + SIM.eff(f, 'stock'); },
  stockTarget(f, p) { // koľko kusov držať na sklade
    if (p.svc) return 0;
    const avgSold = SIM.avgSold(f, p.id);
    const est = Math.max(avgSold, SIM.demand(f, p, S.day) * 0.9);
    return Math.max(2, Math.ceil(est * SIM.stockDays(f)));
  },
  avgSold(f, pid) {
    const h = f.hist.slice(-3); if (!h.length) return 0;
    return h.reduce((s, d) => s + ((d.sold || {})[pid] || 0), 0) / h.length;
  },
  restockCost(f, mult) {
    return SIM.unlocked(f).reduce((s, p) => s + Math.max(0, SIM.stockTarget(f, p) - f.stock[p.id]) * p.cost, 0) * (mult || 1);
  },
  restock(f, mult) {
    let cost = 0;
    SIM.unlocked(f).forEach(p => { const need = Math.max(0, SIM.stockTarget(f, p) - f.stock[p.id]); f.stock[p.id] += need; cost += need * p.cost; });
    cost *= (mult || 1);
    S.cash -= cost;
    return cost;
  },
  restockOne(f, p) {
    const need = Math.max(0, SIM.stockTarget(f, p) - f.stock[p.id]);
    f.stock[p.id] += need; S.cash -= need * p.cost; return need * p.cost;
  },
  recStaff(f) {
    const o = odvOf(f), capM = (1 + SIM.eff(f, 'cap')) * (1 + SIM.mod(f, 'cap'));
    const want = Math.max(SIM.totalDemand(f), SIM.avgWant(f)) * 1.1;
    const own = SIM.isFounder(f) ? o.own * capM : 0;
    return Math.max(SIM.isFounder(f) ? 0 : 1, Math.ceil(Math.max(0, want - own) / (o.staff.cap * capM)));
  },
  avgWant(f) { const h = f.hist.slice(-3); return h.length ? h.reduce((s, d) => s + d.want, 0) / h.length : 0; },
  avgProfit(f, n) { const h = f.hist.slice(-(n || 7)); return h.length ? h.reduce((s, d) => s + d.profit, 0) / h.length : 0; },
  wageMonth(f) { return odvOf(f).staff.wage * f.wageMul * ODVODY; },
  fixedDay(f) {
    const L = lvOf(f);
    return (L.rent * 1.25 + f.staff * SIM.wageMonth(f) + f.pob * 2400) / 30;
  },
  pobCost(f) { return Math.round(odvOf(f).lv[4].cost * 0.3 * (1 + f.pob * 0.15)); },
  rivalCost(f, i) { const r = odvOf(f).rv[i]; return Math.round(r[1] * Math.pow(f.lvl + 1, 1.7) * 9000); },
  firmValue(f) { return f.inv * 0.6 + Math.max(0, SIM.avgProfit(f, 14)) * 30 * 6; },
  netWorth() {
    return S.cash - S.loan + S.firms.reduce((s, f) => s + SIM.firmValue(f), 0) + S.lux.reduce((s, id) => s + D.LUX.find(l => l.id === id).cost * 0.6, 0);
  },
  loanLimit() { return Math.max(0, Math.round((15000 + Math.max(0, SIM.netWorth()) * 0.5) / 1000) * 1000); },
  newFirmCost(odv) { return Math.round(odv.start * 1.5 + odv.staff.wage); },

  // ---------- simulácia jednej hodiny ----------
  stepHour(h, quiet) {
    if (h >= OPEN_H && h < CLOSE_H) {
      const w = HOUR_W[h - OPEN_H] / HOUR_SUM;
      S.firms.forEach(f => SIM.sellHour(f, w));
    }
  },
  sellHour(f, w) {
    if (f.mods.some(m => m.k === 'closed')) return;
    const t = f.today, prods = SIM.unlocked(f);
    const capH = SIM.cap(f) * w;
    f.capAcc = Math.min(f.capAcc + capH, capH * 2 + 1);
    const wants = prods.map(p => {
      f.acc[p.id] += SIM.demand(f, p, S.day) * w * rnd(0.75, 1.25);
      const n = Math.floor(f.acc[p.id]); f.acc[p.id] -= n; return n;
    });
    const totalWant = wants.reduce((a, b) => a + b, 0);
    if (!totalWant) return;
    const ratio = Math.min(1, Math.floor(f.capAcc) / totalWant);
    let served = 0;
    prods.forEach((p, i) => {
      let n = wants[i]; if (!n) return;
      let s = ratio >= 1 ? n : Math.floor(n * ratio + Math.random());
      s = Math.min(s, n);
      if (!p.svc) { if (f.stock[p.id] < s) { s = f.stock[p.id]; t.out++; } f.stock[p.id] -= s; }
      const price = SIM.price(f, p);
      t.rev += s * price; t.cogs += s * p.cost; S.cash += s * price;
      if (p.svc) S.cash -= s * p.cost;
      t.sold[p.id] = (t.sold[p.id] || 0) + s;
      served += s;
    });
    f.capAcc = Math.max(0, f.capAcc - served);
    t.want += totalWant; t.served += served; t.lost += totalWant - served;
    S.sold += served;
  },

  // ---------- koniec dňa ----------
  endDay(quiet) {
    const day = S.day;
    let holdFixed = 0;
    const nAuto = Object.keys(S.auto).length;
    S.firms.forEach(f => {
      const t = f.today;
      const fixed = SIM.fixedDay(f);
      let pobProfit = 0;
      if (f.pob) pobProfit = f.pob * Math.max(-60, SIM.avgProfit(f, 7) * 0.55);
      t.fixed = fixed; t.pob = pobProfit;
      S.cash += pobProfit - fixed;
      const profit = t.rev - t.cogs - fixed + pobProfit;
      f.hist.push({ d: day, rev: t.rev + Math.max(0, pobProfit), profit, want: t.want, served: t.served, lost: t.lost, out: t.out, sold: t.sold });
      if (f.hist.length > 30) f.hist.shift();
      S.month.rev += t.rev; S.month.cogs += t.cogs; S.month.fixed += fixed - pobProfit;
      // reputácia
      const lostR = t.want ? t.lost / t.want : 0;
      let dr = D.PRICE[f.mode].rep + (lostR > 0.15 ? -lostR * 3 : 0.3) - (t.out ? 0.8 : 0) + (60 - f.rep) * 0.01;
      if (!f.mods.some(m => m.k === 'closed')) f.rep = clamp(f.rep + dr, 5, 100);
      // trendy produktov
      odvOf(f).p.forEach(p => { f.trend[p.id] = clamp(f.trend[p.id] * rnd(0.94, 1.06) + (1 - f.trend[p.id]) * 0.05, 0.65, 1.4); });
      // automatické ceny
      if (S.auto.price) {
        const idx = D.PRICE_ORDER.indexOf(f.mode), load = t.want / Math.max(1, SIM.cap(f));
        if ((lostR > 0.12 || load > 1.1) && idx < 3) f.mode = D.PRICE_ORDER[idx + 1];
        else if (load < 0.6 && idx > 0) f.mode = D.PRICE_ORDER[idx - 1];
        odvOf(f).p.forEach(p => { f.padj[p.id] = clamp(1 + (f.trend[p.id] - 1) * 0.35, 0.9, 1.12); });
      }
      f.mods = f.mods.filter(m => m.until > day);
      f.today = SIM.emptyDay();
      // HR manažér
      if (S.auto.hr) {
        const need = SIM.recStaff(f);
        if (f.staff < need) { const add = Math.min(need - f.staff, 5 + Math.ceil(f.staff * 0.2)); f.staff += add; if (!quiet) SIM.log('🧑‍💼', `HR prijal ${add}× ${odvOf(f).staff.n} (${f.name})`); }
        else if (f.staff > need + 1) { f.staff--; }
      }
      // doobjednávanie
      if (S.auto.restock) SIM.restock(f);
    });
    holdFixed = nAuto ? D.AUTO.filter(a => S.auto[a.id]).reduce((s, a) => s + a.fee, 0) * S.firms.length / 30 : 0;
    holdFixed += S.loan * LOAN_RATE / 365;
    S.cash -= holdFixed; S.month.fixed += holdFixed;

    S.day++; S.hour = 0;
    const dt = dateOf(S.day);
    // dane po termíne
    if (S.taxDue && S.day >= S.taxDue.due) {
      const pay = Math.round(S.taxDue.amt * 1.15);
      S.cash -= pay; SIM.log('⚠️', `Dane neboli zaplatené včas – strhnutých ${UI.eur(pay)} aj s pokutou 15 %.`);
      S.taxDue = null;
    }
    if (dt.getDate() === 1) SIM.endMonth(quiet);
    if (!quiet && S.day >= S.nextEvent) { S.nextEvent = S.day + Math.floor(rnd(4, 8)); UI.queueEvent(); }
    SIM.checkAch();
  },
  endMonth(quiet) {
    const m = S.month, profit = m.rev - m.cogs - m.fixed;
    const pd = dateOf(S.day - 1);
    const label = D.MONTHS[pd.getMonth()] + ' ' + pd.getFullYear();
    let tax = profit > 0 ? profit * TAX : 0;
    if (tax > 0) {
      if (S.auto.acc) { tax *= 0.9; S.cash -= tax; SIM.log('📊', `Účtovník zaplatil dane ${UI.eur(tax)} za ${label}.`); }
      else { S.taxDue = { amt: Math.round(tax + (S.taxDue ? S.taxDue.amt : 0)), due: S.day + 10, label }; SIM.log('🧾', `Dane za ${label}: ${UI.eur(tax)} – zaplať do 10 dní.`); }
    }
    S.monthHist.unshift({ label, rev: m.rev, cost: m.cogs + m.fixed, profit, tax });
    if (S.monthHist.length > 24) S.monthHist.length = 24;
    if (profit >= 50000) S.ach_mes50 = true;
    SIM.log('📅', `Mesiac ${label}: tržby ${UI.eur(m.rev)}, zisk ${UI.eur(profit)}.`);
    S.month = SIM.emptyMonth();
  },

  // ---------- čas ----------
  advance(realSec) {
    if (!S.speed) return;
    let left = realSec * S.speed;
    let guard = 0;
    while (left > 0 && guard++ < 500) {
      const h = Math.floor(S.hour), open = h >= OPEN_H && h < CLOSE_H;
      const spH = open ? SEC_OPEN : SEC_CLOSED;
      const toNext = (h + 1 - S.hour) * spH;
      if (left < toNext) { S.hour += left / spH; left = 0; }
      else {
        left -= toNext; S.hour = h + 1;
        SIM.stepHour(h);
        if (S.hour >= 24) SIM.endDay();
        if (UI.pendingEvent) break;
      }
    }
  },
  offline(sec) {
    const hours = Math.min(72, Math.floor(sec / ((12 * SEC_OPEN + 12 * SEC_CLOSED) / 24)));
    if (hours < 1) return null;
    const cash0 = S.cash, day0 = S.day;
    for (let i = 0; i < hours; i++) {
      const h = Math.floor(S.hour);
      SIM.stepHour(h, true); S.hour = h + 1;
      if (S.hour >= 24) SIM.endDay(true);
    }
    return { cash: S.cash - cash0, days: S.day - day0, hours };
  },

  // ---------- akcie hráča ----------
  levelUp(f) {
    const nx = odvOf(f).lv[f.lvl + 1]; if (!nx || S.cash < nx.cost) return false;
    S.cash -= nx.cost; f.inv += nx.cost; f.lvl++; f.rep = clamp(f.rep + 5, 5, 100);
    SIM.log('📈', `${f.name} je teraz ${nx.n}!`);
    if (S.auto.restock) SIM.restock(f);
    SIM.checkAch(); return true;
  },
  buyUpg(f, u) {
    if (f.upg.includes(u.id) || S.cash < u.cost || f.lvl + 1 < u.lvl) return false;
    S.cash -= u.cost; f.inv += u.cost; f.upg.push(u.id);
    if (u.eff.rep) f.rep = clamp(f.rep + u.eff.rep, 5, 100);
    SIM.log(u.e, `${f.name}: kúpené ${u.n}.`); return true;
  },
  buyPob(f) {
    const c = SIM.pobCost(f); if (f.lvl < 3 || f.pob >= 10 || S.cash < c) return false;
    S.cash -= c; f.inv += c; f.pob++; SIM.log('📍', `${f.name}: otvorená ${f.pob}. pobočka.`); SIM.checkAch(); return true;
  },
  buyRival(f, i) {
    const c = SIM.rivalCost(f, i); if (f.riv.includes(i) || S.cash < c) return false;
    S.cash -= c; f.inv += c * 0.8; f.riv.push(i); SIM.log('🦈', `Kúpil si konkurenta ${odvOf(f).rv[i][0]}! Ich zákazníci sú teraz tvoji.`); SIM.checkAch(); return true;
  },
  hire(f, n) { f.staff = Math.max(0, f.staff + n); },
  buyAuto(a) { if (S.auto[a.id] || S.cash < a.cost) return false; S.cash -= a.cost; S.auto[a.id] = true; SIM.log(a.e, `Kúpené: ${a.n}.`); SIM.checkAch(); return true; },
  buyLux(l) { if (S.lux.includes(l.id) || S.cash < l.cost) return false; S.cash -= l.cost; S.lux.push(l.id); SIM.log(l.e, `Kúpil si: ${l.n}!`); SIM.checkAch(); return true; },
  newFirm(odv, name) {
    const c = SIM.newFirmCost(odv); if (S.cash < c || S.firms.some(f => f.id === odv.id)) return false;
    S.cash -= c; const f = SIM.makeFirm(odv, name, 1); f.inv = c; S.firms.push(f); SIM.restock(f);
    SIM.log(odv.e, `Založil si novú firmu ${f.name}.`); SIM.checkAch(); return f;
  },
  borrow(x) { if (S.loan + x > SIM.loanLimit()) return false; S.loan += x; S.cash += x; SIM.log('🏦', `Úver ${UI.eur(x)}.`); return true; },
  repay(x) { x = Math.min(x, S.loan, Math.max(0, S.cash)); if (x <= 0) return false; S.loan -= x; S.cash -= x; return true; },
  payTax() { if (!S.taxDue || S.cash < S.taxDue.amt) return false; S.cash -= S.taxDue.amt; SIM.log('🧾', `Dane zaplatené: ${UI.eur(S.taxDue.amt)}.`); S.taxDue = null; return true; },

  applyChoice(f, ev, c) {
    const msgs = [];
    if (c.cash) S.cash += c.cash;
    if (c.rep) f.rep = clamp(f.rep + c.rep, 5, 100);
    if (c.dem) f.mods.push({ k: 'dem', v: c.dem[0], until: S.day + c.dem[1] });
    if (c.cap) f.mods.push({ k: 'cap', v: c.cap[0], until: S.day + c.cap[1] });
    if (c.closed) f.mods.push({ k: 'closed', v: 1, until: S.day + c.closed });
    if (c.restock) { const cost = SIM.restock(f, c.restock); msgs.push('Doplnené za ' + UI.eur(cost)); }
    if (c.wage) f.wageMul *= 1 + c.wage;
    if (c.luck) {
      if (Math.random() < c.luck[0]) { S.cash += c.luck[1]; if (c.luck[2]) f.rep = clamp(f.rep + c.luck[2], 5, 100); msgs.push('Vyšlo to! +' + UI.eur(c.luck[1])); }
      else msgs.push('Tentoraz to nevyšlo.');
    }
    SIM.log(ev.e, `${ev.t}: ${c.n}${msgs.length ? ' – ' + msgs.join(', ') : ''}`);
    return msgs.join(' ');
  },

  // ---------- úspechy ----------
  checkAch() {
    const nw = SIM.netWorth(), F = S.firms;
    const has = {
      prvy: S.sold > 0, zam: F.some(f => f.staff > 0), lv2: F.some(f => f.lvl >= 1), lv3: F.some(f => f.lvl >= 2), lv5: F.some(f => f.lvl >= 4),
      f2: F.length >= 2, f4: F.length >= 4, f8: F.length >= 8, m100: nw >= 1e5, m1: nw >= 1e6, m10: nw >= 1e7, m100m: nw >= 1e8,
      riv: F.some(f => f.riv.length), pob: F.some(f => f.pob), pob10: F.some(f => f.pob >= 10), auto: D.AUTO.every(a => S.auto[a.id]),
      lux: S.lux.length > 0, klub: S.lux.includes('klub'), rep: F.some(f => f.rep >= 90), rok: S.day >= 365, mes50: !!S.ach_mes50,
    };
    D.ACH.forEach(a => {
      if (!S.ach[a[0]] && has[a[0]]) {
        S.ach[a[0]] = S.day; S.cash += a[4];
        UI.toast(`${a[2]} Úspech: ${a[1]}${a[4] ? ' (+' + UI.eur(a[4]) + ')' : ''}`, 'gold');
        SIM.log(a[2], `Úspech: ${a[1]}`);
      }
    });
  },

  save() {
    try { S.savedAt = Date.now(); localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { }
  },
  load() {
    try { const r = localStorage.getItem(SAVE_KEY); if (!r) return null; const s = JSON.parse(r); return s && s.v === 2 ? s : null; } catch (e) { return null; }
  },
};

// ================= UI =================
var UI = {
  tab: 'home', sub: null, pendingEvent: false, modalOpen: false, last: 0,
  eur(x, dec) {
    const n = Math.abs(x) < 100 && dec !== 0 ? 2 : 0;
    return (x < 0 ? '−' : '') + Math.abs(x).toLocaleString('sk-SK', { minimumFractionDigits: n, maximumFractionDigits: n }) + ' €';
  },
  big(x) {
    const a = Math.abs(x), s = x < 0 ? '−' : '';
    if (a >= 1e9) return s + (a / 1e9).toFixed(2).replace('.', ',') + ' mld €';
    if (a >= 1e6) return s + (a / 1e6).toFixed(2).replace('.', ',') + ' mil €';
    return UI.eur(x, 0);
  },
  esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); },
  $(id) { return document.getElementById(id); },
  f() { return S.firms[S.active] || S.firms[0]; },

  // ---------- štart ----------
  boot() {
    document.addEventListener('click', UI.onClick);
    const s = SIM.load();
    UI.title(s);
  },
  title(s) {
    UI.$('app').innerHTML = `<div class="title-screen">
      <div class="logo-ico">🏙️</div><div class="logo">TechImpérium</div>
      <div class="mut">Verzia ${D.VERSION} · Vyber si biznis a vybuduj impérium</div>
      ${s ? `<button class="btn" data-act="continue">▶️ Pokračovať (${UI.esc(s.name)})</button>` : ''}
      <button class="btn ${s ? 'sec' : ''}" data-act="create">✨ Nová hra</button></div>`;
  },
  cr: null,
  create() {
    if (!UI.cr) UI.cr = { name: '', av: D.AVATARS[0], diff: 'normal', odv: 'kaviaren', firmName: '' };
    const c = UI.cr, cash = D.DIFF[c.diff].cash;
    const groups = D.GROUPS.map(g => `<h3>${g.e} ${g.n}</h3>` + D.ODV.filter(o => o.g === g.id).map(o => {
      const ok = cash >= o.start + 500;
      return `<button class="opt ${c.odv === o.id ? 'on' : ''}" data-act="crOdv" data-a="${o.id}" ${ok ? '' : 'disabled style="opacity:.45"'}>
        <div class="row sb"><b>${o.e} ${o.n}</b><span class="badge">${UI.eur(o.start, 0)}</span></div>
        <small class="mut">${o.d}${ok ? '' : ' · Málo peňazí na štart.'}</small></button>`;
    }).join('')).join('');
    UI.$('app').innerHTML = `<div class="create">
      <h1>✨ Nová hra</h1>
      <div class="card"><label class="f">Tvoje meno</label><input type="text" id="crName" maxlength="20" placeholder="Michal" value="${UI.esc(c.name)}">
      <label class="f">Postava</label><div class="row wrapf">${D.AVATARS.map(a => `<button class="round ${c.av === a ? 'on' : ''}" style="${c.av === a ? 'border-color:var(--acc);background:color-mix(in srgb,var(--acc) 25%,var(--card2))' : ''}" data-act="crAv" data-a="${a}">${a}</button>`).join('')}</div></div>
      <div class="card"><h2>💰 Štartovné peniaze</h2>${Object.entries(D.DIFF).map(([k, d]) => `<button class="opt ${c.diff === k ? 'on' : ''}" data-act="crDiff" data-a="${k}"><b>${d.e} ${d.n} – ${UI.eur(d.cash, 0)}</b><br><small class="mut">${d.d}</small></button>`).join('')}</div>
      <div class="card"><h2>🏢 V čom budeš podnikať?</h2><div class="mut sm">Neskôr si môžeš založiť firmy aj v ďalších odvetviach.</div>${groups}
      <label class="f">Názov firmy</label><input type="text" id="crFirm" maxlength="28" placeholder="${UI.esc(D.ODV.find(o => o.id === c.odv).n)} ${UI.esc(c.name || 'Michal')}" value="${UI.esc(c.firmName)}"></div>
      <button class="btn full" data-act="crStart">🚀 Začať podnikať</button></div>`;
  },
  crSync() { const n = UI.$('crName'), f = UI.$('crFirm'); if (n) UI.cr.name = n.value.trim(); if (f) UI.cr.firmName = f.value.trim(); },

  startGame() {
    document.body.classList.toggle('light', !!S.light);
    UI.$('app').innerHTML = `<header id="top"><div class="tb">
        <div class="tb-sun" id="sun">☀️</div><div class="tb-date"><b id="tbDate"></b><small id="tbTime"></small></div>
        <div class="tb-cash"><b id="tbCash"></b><small id="tbCashS">hotovosť</small></div>
        <div class="spd" id="spd">${[0, 1, 2, 5, 10].map(s => `<button data-act="speed" data-a="${s}">${s ? s + '×' : '⏸'}</button>`).join('')}</div>
      </div></header>
      <div id="wrap"><nav id="nav">${[['home', '🏠', 'Prehľad'], ['firma', '🏪', 'Firma'], ['ludia', '👥', 'Ľudia'], ['rozvoj', '⬆️', 'Rozvoj'], ['peniaze', '🏦', 'Peniaze'], ['ciele', '🏆', 'Ciele']]
        .map(([id, e, n]) => `<button data-act="tab" data-a="${id}" id="nav_${id}"><i>${e}</i>${n}<span class="dot hidden" id="dot_${id}"></span></button>`).join('')}</nav>
      <main id="main"></main></div><div id="toasts"></div><div id="modalRoot"></div>`;
    UI.render();
    if (S.seenVer !== D.VERSION) UI.whatsNew();
    clearInterval(UI.timer);
    UI.last = performance.now();
    UI.timer = setInterval(UI.tick, 100);
    clearInterval(UI.saver); UI.saver = setInterval(SIM.save, 8000);
    document.addEventListener('visibilitychange', () => { if (document.hidden) SIM.save(); else UI.resume(); });
  },
  resume() {
    if (!S || !S.savedAt) return;
    const sec = (Date.now() - S.savedAt) / 1000;
    if (sec > 90 && S.speed) { const r = SIM.offline(sec); if (r && r.hours > 2) UI.offlineModal(r); }
    UI.last = performance.now();
  },
  offlineModal(r) {
    UI.modal(`<h2>👋 Vitaj späť!</h2><p class="mut">Kým si bol preč, firmy fungovali ďalej (${r.days ? r.days + ' dní' : r.hours + ' hodín'}).</p>
      <div class="big ${r.cash >= 0 ? 'pos' : 'neg'}">${r.cash >= 0 ? '+' : ''}${UI.eur(r.cash, 0)}</div><div class="btns"><button class="btn full" data-act="closeModal">Pokračovať</button></div>`);
  },

  tick() {
    const now = performance.now(), dt = Math.min(1, (now - UI.last) / 1000); UI.last = now;
    if (!UI.modalOpen) SIM.advance(dt);
    UI.top();
    UI.renderAcc = (UI.renderAcc || 0) + dt;
    if (UI.renderAcc >= 1 && !UI.modalOpen) { UI.renderAcc = 0; UI.render(true); }
    if (UI.pendingEvent && !UI.modalOpen) UI.showEvent();
  },
  top() {
    const dt = dateOf(S.day), h = Math.floor(S.hour), mi = Math.floor((S.hour - h) * 60 / 10) * 10;
    UI.$('tbDate').textContent = `${D.DAYS[(dt.getDay() + 6) % 7]} ${dt.getDate()}. ${D.MONTHS[dt.getMonth()]} ${dt.getFullYear()}`;
    const open = h >= OPEN_H && h < CLOSE_H;
    UI.$('tbTime').textContent = `${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')} · ${open ? 'otvorené' : 'zatvorené'}`;
    UI.$('sun').textContent = h < 6 || h >= 20 ? '🌙' : h < 8 ? '🌅' : h >= 18 ? '🌇' : '☀️';
    document.body.classList.toggle('night', h < 6 || h >= 20);
    const c = UI.$('tbCash'); c.textContent = UI.big(S.cash); c.className = S.cash < 0 ? 'neg' : '';
    UI.$('spd').querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.a === S.speed));
    const al = UI.alerts();
    UI.$('dot_home').classList.toggle('hidden', !al.length);
  },

  // ---------- upozornenia ----------
  alerts() {
    const a = [];
    if (S.cash < 0) a.push(['bad', '💸', 'Si v mínuse! Vezmi si úver v Peniazoch alebo zníž náklady.', 'peniaze']);
    if (S.taxDue) a.push(['warn', '🧾', `Zaplať dane ${UI.eur(S.taxDue.amt, 0)} (do ${dateOf(S.taxDue.due).getDate()}. ${D.MONTHS[dateOf(S.taxDue.due).getMonth()]}).`, 'peniaze']);
    S.firms.forEach((f, i) => {
      const low = SIM.unlocked(f).filter(p => !p.svc && f.stock[p.id] < Math.max(1, SIM.demand(f, p, S.day) * 0.6));
      if (low.length && !S.auto.restock) a.push(['warn', '📦', `${f.name}: dochádzajú zásoby (${low.length}×). Doplň ich.`, 'firma', i]);
      const last = f.hist[f.hist.length - 1];
      if (last && last.want > 5 && last.lost / last.want > 0.15 && !S.auto.hr) a.push(['warn', '👥', `${f.name}: nestíhaš obslúžiť ${Math.round(last.lost / last.want * 100)} % zákazníkov – prijmi ľudí.`, 'ludia', i]);
      if (SIM.cap(f) === 0) a.push(['bad', '🚫', `${f.name}: nemáš žiadnych zamestnancov, firma nepredáva.`, 'ludia', i]);
    });
    return a;
  },

  // ---------- render ----------
  render(soft) {
    const m = UI.$('main'); if (!m) return;
    D_NAV_ON();
    const y = window.scrollY;
    m.innerHTML = UI['v_' + UI.tab]();
    if (soft) window.scrollTo(0, y);
    function D_NAV_ON() { document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b.dataset.a === UI.tab)); }
  },
  firmSwitch() {
    if (S.firms.length < 2) return '';
    return `<div class="tabs">${S.firms.map((f, i) => `<button class="${i === S.active ? 'on' : ''}" data-act="pick" data-a="${i}">${odvOf(f).e} ${UI.esc(f.name)}</button>`).join('')}</div>`;
  },
  stat(l, v, cls) { return `<div class="stat"><small>${l}</small><b class="${cls || ''}">${v}</b></div>`; },
  repBar(r) { return `<div class="bar ${r >= 65 ? 'ok' : r >= 40 ? '' : 'bad'}"><i style="width:${r}%"></i></div>`; },

  v_home() {
    const nw = SIM.netWorth();
    const todayProfit = S.firms.reduce((s, f) => s + f.today.rev - f.today.cogs, 0);
    const y = S.firms.reduce((s, f) => s + (f.hist.length ? f.hist[f.hist.length - 1].profit : 0), 0);
    const al = UI.alerts();
    return `<div class="card hero"><div class="row"><div class="ico" style="font-size:26px;width:50px;height:50px">${S.av}</div>
        <div class="grow"><div class="t">${UI.esc(S.name)}</div><div class="mut sm">${S.firms.length > 1 ? 'Holding · ' + S.firms.length + (S.firms.length < 5 ? ' firmy' : ' firiem') : 'Podnikateľ'}</div></div></div>
        <div class="mut sm" style="margin-top:12px">Čistý majetok</div><div class="big">${UI.big(nw)}</div>
        <div class="stats" style="margin-top:10px">${UI.stat('Hotovosť', UI.big(S.cash), S.cash < 0 ? 'neg' : '')}${UI.stat('Dnes (hrubý zisk)', UI.big(todayProfit), 'pos')}${UI.stat('Včera (čistý zisk)', UI.big(y), y < 0 ? 'neg' : 'pos')}${UI.stat('Úver', UI.big(S.loan))}</div></div>
      ${al.length ? `<div class="card warnc"><h2>🔔 Treba vyriešiť</h2><div class="list">${al.map(x => `<button class="li" style="width:100%;text-align:left" data-act="goAlert" data-a="${x[3]}" data-b="${x[4] ?? ''}"><div class="ico">${x[1]}</div><div class="grow sm">${x[2]}</div><span class="mut">›</span></button>`).join('')}</div></div>` : ''}
      <div class="card"><div class="row sb"><h2>🏢 Moje firmy</h2>${S.firms.length < D.ODV.length ? '<button class="btn sm" data-act="newFirm">➕ Nová firma</button>' : ''}</div>
      <div class="list">${S.firms.map((f, i) => {
        const o = odvOf(f), last = f.hist[f.hist.length - 1];
        return `<button class="li" style="width:100%;text-align:left" data-act="openFirm" data-a="${i}"><div class="ico">${o.e}</div>
          <div class="grow"><div class="t">${UI.esc(f.name)}</div><div class="mut xs">${lvOf(f).n} · ${f.staff} ľudí${f.pob ? ' · ' + f.pob + ' pobočiek' : ''} · ❤️ ${Math.round(f.rep)}</div></div>
          <div style="text-align:right"><b class="${last && last.profit < 0 ? 'neg' : 'pos'}">${last ? UI.big(last.profit) : '–'}</b><div class="mut xs">včera</div></div></button>`;
      }).join('')}</div></div>
      <div class="card"><h2>📜 Denník</h2><div class="list">${S.log.slice(0, 15).map(l => `<div class="li sm"><span>${l.e}</span><div class="grow">${UI.esc(l.t)}</div><span class="mut xs">${dateOf(l.d).getDate()}.${dateOf(l.d).getMonth() + 1}.</span></div>`).join('') || '<div class="mut sm">Zatiaľ nič.</div>'}</div></div>`;
  },

  v_firma() {
    const f = UI.f(), o = odvOf(f), t = f.today;
    const prods = o.p;
    const cost = SIM.restockCost(f);
    const auto = S.auto.price;
    return `${UI.firmSwitch()}
      <div class="card hero"><div class="row"><div class="ico" style="font-size:24px">${o.e}</div><div class="grow"><div class="t">${UI.esc(f.name)}</div><div class="mut sm">${o.n} · ${lvOf(f).n} (${f.lvl + 1}/5)</div></div></div>
        <div class="stats" style="margin-top:12px">${UI.stat('Tržby dnes', UI.eur(t.rev, 0))}${UI.stat('Hrubý zisk dnes', UI.eur(t.rev - t.cogs, 0), 'pos')}
        ${UI.stat('Zákazníci', `${t.served} / ${t.want}`, t.lost > t.want * 0.15 ? 'wrn' : '')}${UI.stat('Náklady / deň', UI.eur(SIM.fixedDay(f), 0), 'neg')}</div>
        <div class="row sb sm" style="margin-top:10px"><span>❤️ Reputácia</span><b>${Math.round(f.rep)} / 100</b></div>${UI.repBar(f.rep)}</div>
      <div class="card"><h2>🏷️ Ceny ${auto ? '<span class="badge ok">AUTO</span>' : ''}</h2>
        <div class="mut sm">${auto ? 'Ceny sa nastavujú samy podľa dopytu.' : 'Jedno nastavenie pre celú firmu. Lacné = viac zákazníkov, drahé = väčší zisk na kus.'}</div>
        <div class="row wrapf" style="gap:6px;margin-top:8px">${D.PRICE_ORDER.map(k => `<button class="btn sm ${f.mode === k ? '' : 'sec'}" data-act="mode" data-a="${k}" ${auto ? 'disabled' : ''}>${D.PRICE[k].e} ${D.PRICE[k].n}</button>`).join('')}</div></div>
      <div class="card"><div class="row sb"><h2>📦 ${o.stock}</h2>${S.auto.restock ? '<span class="badge ok">AUTO</span>' : ''}</div>
        ${S.auto.restock ? '<div class="mut sm">Zásoby sa dopĺňajú každý večer samy.</div>' : ''}
        <button class="btn full ${cost > 0 ? '' : 'sec'}" data-act="restock" ${cost > 0 && S.cash >= cost ? '' : 'disabled'}>🚚 Doplniť všetko${cost > 0 ? ' – ' + UI.eur(cost, 0) : ' (plné)'}</button>
        <div class="list" style="margin-top:6px">${prods.map(p => {
          if (p.lvl > f.lvl + 1) return `<div class="li" style="opacity:.45"><div class="ico">🔒</div><div class="grow"><div class="t">${p.n}</div><div class="mut xs">od ${p.lvl}. úrovne (${o.lv[p.lvl - 1].n})</div></div></div>`;
          const tgt = SIM.stockTarget(f, p), st = f.stock[p.id], pct = p.svc ? 100 : Math.min(100, st / Math.max(1, tgt) * 100);
          const tr = f.trend[p.id], tri = tr > 1.15 ? '🔥' : tr < 0.85 ? '❄️' : '';
          return `<div class="li"><div class="ico">${p.e}</div><div class="grow"><div class="row sb"><span class="t sm">${p.n} ${tri}</span><b class="sm">${UI.eur(SIM.price(f, p))}</b></div>
            <div class="mut xs">nákup ${UI.eur(p.cost)} · dnes predané ${t.sold[p.id] || 0}${p.svc ? ' · služba' : ` · sklad ${st} ks${st === 0 ? ' · <b class="neg">VYPREDANÉ</b>' : ''}`}</div>
            ${p.svc ? '' : `<div class="bar ${pct < 30 ? 'bad' : pct < 60 ? 'warn' : 'ok'}" style="margin-top:4px"><i style="width:${pct}%"></i></div>`}</div>
            ${p.svc || st >= tgt ? '' : `<button class="btn sm sec" data-act="restockOne" data-a="${p.id}">+</button>`}</div>`;
        }).join('')}</div></div>`;
  },

  v_ludia() {
    const f = UI.f(), o = odvOf(f), cap = SIM.cap(f), dem = SIM.totalDemand(f), rec = SIM.recStaff(f);
    const load = Math.min(100, dem / Math.max(1, cap) * 100);
    return `${UI.firmSwitch()}
      <div class="card"><h2>${o.staff.e} Tím – ${UI.esc(f.name)}</h2>
        <div class="stats">${UI.stat('Zamestnanci', f.staff)}${UI.stat('Mzda (s odvodmi)', UI.eur(SIM.wageMonth(f), 0) + '/mes')}${UI.stat('Kapacita', Math.round(cap) + ' / deň')}${UI.stat('Zákazníci chcú', '≈ ' + Math.round(dem) + ' / deň')}</div>
        <div class="row sb sm" style="margin-top:10px"><span>Vyťaženie</span><b>${Math.round(dem / Math.max(1, cap) * 100)} %</b></div>
        <div class="bar ${load > 95 ? 'bad' : load > 80 ? 'warn' : 'ok'}"><i style="width:${load}%"></i></div>
        ${SIM.isFounder(f) ? `<div class="mut xs" style="margin-top:6px">V tejto firme pracuješ aj ty – zvládneš ${o.own} zákazníkov denne.</div>` : ''}
        ${S.auto.hr ? '<div class="badge ok" style="margin-top:10px">🧑‍💼 HR manažér prijíma ľudí sám</div>' : `
        <div class="row" style="margin-top:12px;gap:8px"><button class="btn sec" data-act="hire" data-a="-1" ${f.staff ? '' : 'disabled'}>➖</button>
          <div class="grow" style="text-align:center"><b style="font-size:22px">${f.staff}</b></div><button class="btn" data-act="hire" data-a="1">➕</button></div>
        <div class="mut sm" style="margin-top:8px">Odporúčam: <b>${rec}</b> ${rec === 1 ? 'človek' : 'ľudí'}.</div>
        ${rec !== f.staff ? `<button class="btn full ok" style="margin-top:8px" data-act="hireRec">✅ Nastaviť na ${rec} (hromadný nábor)</button>` : ''}`}</div>
      <div class="card"><h2>💡 Ako to funguje</h2><div class="mut sm">Každý ${o.staff.n.toLowerCase()} obslúži ${o.staff.cap} zákazníkov denne. Keď je vyťaženie nad 100 %, zákazníci odchádzajú a klesá reputácia. Prázdni ľudia stoja peniaze.</div></div>`;
  },

  v_rozvoj() {
    const f = UI.f(), o = odvOf(f), nx = o.lv[f.lvl + 1];
    return `${UI.firmSwitch()}
      <div class="card hero"><h2>🏗️ Úroveň firmy</h2>
        <div class="row wrapf" style="gap:4px">${o.lv.map((l, i) => `<span class="badge ${i <= f.lvl ? 'acc' : ''}">${i + 1}. ${l.n}</span>`).join('')}</div>
        ${nx ? `<div style="margin-top:12px"><b>Ďalej: ${nx.n}</b><div class="mut sm">${Math.round(nx.dem / lvOf(f).dem * 100 - 100)} % viac zákazníkov, nové produkty: ${o.p.filter(p => p.lvl === f.lvl + 2).map(p => p.e + ' ' + p.n).join(', ') || '–'}. Nájom ${UI.eur(nx.rent, 0)}/mes.</div>
          <button class="btn full" style="margin-top:10px" data-act="levelUp" ${S.cash >= nx.cost ? '' : 'disabled'}>⬆️ Vylepšiť za ${UI.big(nx.cost)}</button></div>` : '<div class="badge ok" style="margin-top:10px">👑 Maximálna úroveň</div>'}</div>
      <div class="card"><h2>🔧 Vylepšenia</h2><div class="list">${o.u.map(u => {
        const own = f.upg.includes(u.id), lock = f.lvl + 1 < u.lvl;
        return `<div class="li" ${lock ? 'style="opacity:.5"' : ''}><div class="ico">${u.e}</div><div class="grow"><div class="t sm">${u.n}</div><div class="mut xs">${lock ? '🔒 od ' + u.lvl + '. úrovne · ' : ''}${u.d}</div></div>
          ${own ? '<span class="badge ok">✓</span>' : `<button class="btn sm" data-act="upg" data-a="${u.id}" ${!lock && S.cash >= u.cost ? '' : 'disabled'}>${UI.big(u.cost)}</button>`}</div>`;
      }).join('')}</div></div>
      <div class="card"><h2>📍 Pobočky (${f.pob}/10)</h2>${f.lvl < 3 ? `<div class="mut sm">Pobočky sa odomknú na 4. úrovni (${o.lv[3].n}).</div>` :
        `<div class="mut sm">Pobočku riadi vedúci (2 400 €/mes). Prináša asi 55 % denného zisku hlavnej prevádzky – sama, bez starostí.</div>
        ${f.pob < 10 ? `<button class="btn full" style="margin-top:10px" data-act="pob" ${S.cash >= SIM.pobCost(f) ? '' : 'disabled'}>➕ Otvoriť pobočku – ${UI.big(SIM.pobCost(f))}</button>` : ''}`}</div>
      <div class="card"><h2>⚔️ Konkurencia</h2><div class="mut sm">Kúp konkurenta a prevezmi jeho zákazníkov (+12 % zákazníkov natrvalo).</div><div class="list">${o.rv.map((r, i) => {
        const own = f.riv.includes(i);
        return `<div class="li"><div class="ico">${own ? '🦈' : '🏪'}</div><div class="grow"><div class="t sm">${r[0]}</div><div class="mut xs">veľkosť ${'●'.repeat(Math.min(6, Math.round(r[1])))}</div></div>
          ${own ? '<span class="badge ok">Tvoja</span>' : `<button class="btn sm" data-act="rival" data-a="${i}" ${S.cash >= SIM.rivalCost(f, i) ? '' : 'disabled'}>${UI.big(SIM.rivalCost(f, i))}</button>`}</div>`;
      }).join('')}</div></div>`;
  },

  v_peniaze() {
    const lim = SIM.loanLimit(), free = Math.max(0, lim - S.loan);
    const nf = S.firms.length;
    return `<div class="card hero"><h2>🏦 Banka</h2><div class="stats">${UI.stat('Hotovosť', UI.big(S.cash), S.cash < 0 ? 'neg' : '')}${UI.stat('Úver', UI.big(S.loan))}${UI.stat('Limit úveru', UI.big(lim))}${UI.stat('Úrok', '8 % ročne')}</div>
        <div class="btns">${[5000, 20000, 100000, 500000, 2000000].filter(x => x <= free).slice(0, 4).map(x => `<button class="btn sm" data-act="borrow" data-a="${x}">+ ${UI.big(x)}</button>`).join('') || '<span class="mut sm">Na ďalší úver nemáš limit.</span>'}</div>
        ${S.loan > 0 ? `<div class="btns"><button class="btn sm sec" data-act="repay" data-a="5000">Splatiť 5 000 €</button><button class="btn sm sec" data-act="repay" data-a="all">Splatiť všetko</button></div>` : ''}</div>
      <div class="card ${S.taxDue ? 'warnc' : ''}"><h2>🧾 Dane</h2>${S.auto.acc ? '<div class="mut sm">Dane platí účtovník automaticky (o 10 % menej).</div>' :
        S.taxDue ? `<div>Za ${S.taxDue.label}: <b>${UI.eur(S.taxDue.amt, 0)}</b></div><div class="mut sm">Termín: ${dateOf(S.taxDue.due).getDate()}. ${D.MONTHS[dateOf(S.taxDue.due).getMonth()]}. Po termíne pokuta 15 %.</div>
          <button class="btn full" style="margin-top:8px" data-act="payTax" ${S.cash >= S.taxDue.amt ? '' : 'disabled'}>Zaplatiť</button>` : '<div class="mut sm">Všetko zaplatené. Daň 21 % zo zisku sa počíta raz za mesiac.</div>'}</div>
      <div class="card"><h2>🤖 Automatizácie</h2><div class="mut sm">Platia pre všetky firmy. Mesačný poplatok × počet firiem (${nf}).</div><div class="list">${D.AUTO.map(a => `<div class="li"><div class="ico">${a.e}</div><div class="grow"><div class="t sm">${a.n}</div><div class="mut xs">${a.d} Poplatok ${UI.eur(a.fee * nf, 0)}/mes.</div></div>
        ${S.auto[a.id] ? '<span class="badge ok">✓</span>' : `<button class="btn sm" data-act="auto" data-a="${a.id}" ${S.cash >= a.cost ? '' : 'disabled'}>${UI.big(a.cost)}</button>`}</div>`).join('')}</div></div>
      <div class="card"><h2>📊 Mesiace</h2>${S.monthHist.length ? `<div class="scroll-x"><table><tr><th>Mesiac</th><th>Tržby</th><th>Náklady</th><th>Zisk</th></tr>${S.monthHist.slice(0, 12).map(m => `<tr><td>${m.label}</td><td>${UI.big(m.rev)}</td><td>${UI.big(m.cost)}</td><td class="${m.profit < 0 ? 'neg' : 'pos'}">${UI.big(m.profit)}</td></tr>`).join('')}</table></div>` : '<div class="mut sm">Prvý mesiac ešte beží.</div>'}
        <div class="mut xs" style="margin-top:6px">Tento mesiac zatiaľ: tržby ${UI.big(S.month.rev)}, zisk ${UI.big(S.month.rev - S.month.cogs - S.month.fixed)}</div></div>
      <div class="card"><h2>🛍️ Majetok a odmeny</h2><div class="mut sm">Každá vec zvyšuje tvoju prestíž (viac zákazníkov vo všetkých firmách, max +30 %). Prestíž: <b>${SIM.prestige()}</b></div><div class="list">${D.LUX.map(l => `<div class="li"><div class="ico">${l.e}</div><div class="grow"><div class="t sm">${l.n}</div><div class="mut xs">+${l.pr} prestíž</div></div>
        ${S.lux.includes(l.id) ? '<span class="badge ok">Tvoje</span>' : `<button class="btn sm" data-act="lux" data-a="${l.id}" ${S.cash >= l.cost ? '' : 'disabled'}>${UI.big(l.cost)}</button>`}</div>`).join('')}</div></div>`;
  },

  v_ciele() {
    const n = Object.keys(S.ach).length;
    return `<div class="card hero"><h2>🏆 Úspechy</h2><div class="mut sm">${n} / ${D.ACH.length} splnených</div><div class="bar" style="margin-top:6px"><i style="width:${n / D.ACH.length * 100}%"></i></div>
        <div class="list" style="margin-top:8px">${D.ACH.map(a => `<div class="li" ${S.ach[a[0]] !== undefined ? '' : 'style="opacity:.5"'}><div class="ico">${S.ach[a[0]] !== undefined ? a[2] : '🔒'}</div><div class="grow"><div class="t sm">${a[1]}</div><div class="mut xs">${a[3]}${a[4] ? ' · odmena ' + UI.eur(a[4], 0) : ''}</div></div>${S.ach[a[0]] !== undefined ? '<span class="badge ok">✓</span>' : ''}</div>`).join('')}</div></div>
      <div class="card"><h2>📈 Štatistiky</h2><div class="stats">${UI.stat('Dní v biznise', S.day)}${UI.stat('Predaných kusov', S.sold.toLocaleString('sk-SK'))}${UI.stat('Firiem', S.firms.length)}${UI.stat('Prestíž', SIM.prestige())}</div></div>
      <div class="card"><h2>⚙️ Nastavenia</h2><div class="btns"><button class="btn sm sec" data-act="theme">${S.light ? '🌙 Tmavý režim' : '☀️ Svetlý režim'}</button><button class="btn sm sec" data-act="whatsNew">ℹ️ Čo je nové (${D.VERSION})</button><button class="btn sm bad" data-act="resetAsk">🗑️ Nová hra</button></div>
        <div class="mut xs" style="margin-top:8px">Hra sa ukladá sama každých pár sekúnd.</div></div>`;
  },

  // ---------- modaly ----------
  modal(html) {
    UI.modalOpen = true;
    UI.$('modalRoot').innerHTML = `<div id="modal"><div class="mbox">${html}</div></div>`;
  },
  closeModal() { UI.modalOpen = false; UI.$('modalRoot').innerHTML = ''; UI.render(true); },
  whatsNew() {
    UI.modal(`<div class="badge acc">Verzia ${D.VERSION} · ${D.RELEASE}</div><h2 style="margin-top:8px">🚀 TechImpérium 2.0</h2>
      <div class="list">${D.NEWS.map(n => `<div class="li sm"><span>✅</span><div class="grow">${n}</div></div>`).join('')}</div>
      <div class="btns"><button class="btn full" data-act="seenVer">OK, hrám!</button></div>`);
  },
  newFirmModal() {
    const own = S.firms.map(f => f.id);
    UI.modal(`<h2>➕ Nová firma</h2><div class="mut sm">Nová firma začína s jedným zamestnancom a plnými zásobami.</div>
      ${D.GROUPS.map(g => `<h3>${g.e} ${g.n}</h3>` + D.ODV.filter(o => o.g === g.id).map(o => {
        const c = SIM.newFirmCost(o), has = own.includes(o.id);
        return `<button class="choice" data-act="newFirmGo" data-a="${o.id}" ${has || S.cash < c ? 'disabled style="opacity:.45"' : ''}><b>${o.e} ${o.n} ${has ? '· už máš' : '· ' + UI.eur(c, 0)}</b><small>${o.d}</small></button>`;
      }).join('')).join('')}
      <div class="btns"><button class="btn sec full" data-act="closeModal">Zrušiť</button></div>`);
  },
  queueEvent() { UI.pendingEvent = true; },
  showEvent() {
    UI.pendingEvent = false;
    const f = S.firms[Math.floor(Math.random() * S.firms.length)];
    const ev = D.EVENTS[Math.floor(Math.random() * D.EVENTS.length)];
    UI.curEvent = { f, ev };
    UI.modal(`<div class="badge">${odvOf(f).e} ${UI.esc(f.name)}</div><h2 style="margin-top:8px">${ev.e} ${ev.t}</h2><p class="mut">${ev.d}</p>
      ${ev.a.map((c, i) => `<button class="choice" data-act="evPick" data-a="${i}" ${c.cash && S.cash < -c.cash ? 'disabled style="opacity:.45"' : ''}><b>${c.n}</b></button>`).join('')}`);
  },
  toast(t, cls) {
    const r = UI.$('toasts'); if (!r) return;
    const d = document.createElement('div'); d.className = 'toast ' + (cls || ''); d.textContent = t; r.appendChild(d);
    setTimeout(() => d.remove(), 3500);
  },

  // ---------- kliky ----------
  onClick(e) {
    const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
    const a = b.dataset.a, act = b.dataset.act, f = S ? UI.f() : null;
    if (act.startsWith('cr')) UI.crSync();
    switch (act) {
      case 'continue': S = SIM.load(); UI.startGame(); UI.resume(); return;
      case 'create': UI.cr = null; UI.create(); return;
      case 'crAv': UI.cr.av = a; UI.create(); return;
      case 'crDiff': UI.cr.diff = a; if (D.DIFF[a].cash < D.ODV.find(o => o.id === UI.cr.odv).start + 500) UI.cr.odv = 'kaviaren'; UI.create(); return;
      case 'crOdv': UI.cr.odv = a; UI.create(); return;
      case 'crStart': {
        const c = UI.cr, odv = D.ODV.find(o => o.id === c.odv);
        SIM.newGame({ name: c.name || 'Michal', av: c.av, diff: c.diff, odv: c.odv, firmName: c.firmName || `${odv.n} ${c.name || 'Michal'}` });
        S.seenVer = ''; SIM.save(); UI.tab = 'home'; UI.startGame(); return;
      }
      case 'tab': UI.tab = a; UI.render(); window.scrollTo(0, 0); return;
      case 'speed': S.speed = +a; UI.top(); return;
      case 'pick': S.active = +a; break;
      case 'openFirm': S.active = +a; UI.tab = 'firma'; window.scrollTo(0, 0); break;
      case 'goAlert': UI.tab = a; if (b.dataset.b !== '') S.active = +b.dataset.b; window.scrollTo(0, 0); break;
      case 'mode': f.mode = a; break;
      case 'restock': { const c = SIM.restock(f); UI.toast(`🚚 Doplnené za ${UI.eur(c, 0)}`); break; }
      case 'restockOne': { const p = odvOf(f).p.find(x => x.id === a); if (S.cash >= 0) SIM.restockOne(f, p); break; }
      case 'hire': SIM.hire(f, +a); break;
      case 'hireRec': { const r = SIM.recStaff(f); UI.toast(`👥 ${r > f.staff ? 'Prijatých ' + (r - f.staff) : 'Prepustených ' + (f.staff - r)}`); f.staff = r; break; }
      case 'levelUp': if (SIM.levelUp(f)) UI.toast(`📈 ${lvOf(f).n}!`, 'gold'); break;
      case 'upg': SIM.buyUpg(f, odvOf(f).u.find(u => u.id === a)); break;
      case 'pob': SIM.buyPob(f); break;
      case 'rival': SIM.buyRival(f, +a); break;
      case 'borrow': SIM.borrow(+a); break;
      case 'repay': SIM.repay(a === 'all' ? S.loan : +a); break;
      case 'payTax': SIM.payTax(); break;
      case 'auto': SIM.buyAuto(D.AUTO.find(x => x.id === a)); break;
      case 'lux': if (SIM.buyLux(D.LUX.find(x => x.id === a))) UI.toast('🛍️ Gratulujem k novej veci!', 'gold'); break;
      case 'newFirm': UI.newFirmModal(); return;
      case 'newFirmGo': {
        const o = D.ODV.find(x => x.id === a), nf = SIM.newFirm(o, `${o.n} ${S.name}`);
        if (nf) { S.active = S.firms.length - 1; UI.tab = 'firma'; UI.toast(`${o.e} Nová firma založená!`, 'gold'); }
        UI.closeModal(); return;
      }
      case 'evPick': {
        const { f: ef, ev } = UI.curEvent, msg = SIM.applyChoice(ef, ev, ev.a[+a]);
        UI.closeModal(); if (msg) UI.toast(msg); return;
      }
      case 'closeModal': UI.closeModal(); return;
      case 'seenVer': S.seenVer = D.VERSION; SIM.save(); UI.closeModal(); return;
      case 'whatsNew': UI.whatsNew(); return;
      case 'theme': S.light = !S.light; document.body.classList.toggle('light', S.light); break;
      case 'resetAsk': UI.modal(`<h2>🗑️ Začať novú hru?</h2><p class="mut">Celý postup sa vymaže.</p><div class="btns"><button class="btn bad" data-act="reset">Áno, vymazať</button><button class="btn sec" data-act="closeModal">Nie</button></div>`); return;
      case 'reset': localStorage.removeItem(SAVE_KEY); location.reload(); return;
    }
    SIM.save(); UI.render(true); UI.top();
  },
};

if (typeof window !== 'undefined' && typeof document !== 'undefined') window.addEventListener('DOMContentLoaded', UI.boot);
if (typeof module !== 'undefined') module.exports = { SIM, UI, getS: () => S, setS: s => { S = s; } };
