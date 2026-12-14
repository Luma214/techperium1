// TechImpérium 3.3 – AI konkurencia (firmy na burze), akcie, prevzatia, IPO, krypto a menové kurzy.
D.RIV_PRE = ['Tatra', 'Danubia', 'Karpaty', 'Euro', 'Nova', 'Prima', 'Orion', 'Sigma', 'Baltic', 'Alpine', 'Metro', 'Royal', 'Vega', 'Zenit', 'Atlas', 'Polaris'];
D.CRYPTO = [
  { id: 'btc', n: 'Bitcoin', e: '🟠', p: 90000, vol: 0.035 }, { id: 'eth', n: 'Ethereum', e: '🔷', p: 3500, vol: 0.045 },
  { id: 'sol', n: 'Solana', e: '🟣', p: 180, vol: 0.06 }, { id: 'doge', n: 'Dogecoin', e: '🐕', p: 0.2, vol: 0.08 },
];
M.CUR = { CZ: 'CZK', HU: 'HUF', PL: 'PLN', UA: 'UAH', GB: 'GBP', CH: 'CHF', SE: 'SEK', NO: 'NOK', DK: 'DKK', TR: 'TRY', RO: 'RON', BG: 'BGN', RS: 'RSD',
  US: 'USD', CA: 'CAD', MX: 'MXN', BR: 'BRL', AR: 'ARS', AE: 'AED', SA: 'SAR', JP: 'JPY', KR: 'KRW', CN: 'CNY', HK: 'HKD', SG: 'SGD', IN: 'INR', TH: 'THB', AU: 'AUD', EG: 'EGP', NG: 'NGN', ZA: 'ZAR' };

var FIN = {
  // ---------- inicializácia ----------
  init() {
    if (S.riv) return;
    S.riv = []; S.port = {}; S.crypto = {}; S.cp = {}; S.fx = {};
    D.CRYPTO.forEach(c => S.cp[c.id] = c.p);
    let k = 0;
    D.ODV.forEach(o => {
      const n = o.tier >= 4 ? 1 : 2;
      for (let i = 0; i < n; i++) {
        const pre = D.RIV_PRE[(k * 7 + i * 3) % D.RIV_PRE.length]; k++;
        const name = `${pre} ${o.n}`, tk = (pre.slice(0, 2) + o.id.slice(0, 2)).toUpperCase();
        const r = { id: 'r' + k, name, tk, ind: o.id, cities: {}, shares: 1e6, mine: 0, sent: 1, alive: true, hist: [] };
        // štartovná sieť podľa veľkosti odvetvia: veľké mestá v regióne
        const reg = o.tier <= 1 ? ['sk'] : o.tier <= 3 ? ['sk', 'cee'] : ['sk', 'cee', 'eu'];
        const cs = M.CITIES.filter(c => reg.includes(M.C[c[2]][2])).sort((a, b) => b[5] - a[5]).slice(0, 4 + Math.floor(Math.random() * (6 + o.tier * 3)));
        cs.forEach(c => { if (Math.random() < 0.7) r.cities[c[0]] = rnd(0.4, 1.4); });
        r.price = FIN.value(r) / r.shares;
        S.riv.push(r);
      }
    });
  },
  value(r) { // trhová hodnota konkurenta
    const o = odvOf(r.ind);
    return Object.entries(r.cities).reduce((s, [c, st]) => s + st * E.cityF(c) * o.start * 6, 0) * S.econ.cycle * r.sent + o.start * 20;
  },
  comp(oid, city) { // sila konkurencie v meste pre dané odvetvie
    if (!S.riv) return 0; let c = 0;
    for (const r of S.riv) if (r.alive && r.ind === oid && r.cities[city]) c += r.cities[city];
    return c;
  },
  war(oid, cc) { return (S.wars || []).find(w => w.ind === oid && w.cc === cc && w.until > S.day); },
  // ---------- denný krok ----------
  daily() {
    FIN.init();
    const ec = S.econ;
    // konkurenti rastú a expandujú
    S.riv.forEach(r => {
      if (!r.alive) return;
      const o = odvOf(r.ind);
      for (const c in r.cities) r.cities[c] = Math.min(3, r.cities[c] * (1 + rnd(-0.002, 0.004) * ec.cycle));
      if (Math.random() < 0.012 * ec.cycle) { // nové mesto
        const reg = ['sk', 'cee', 'eu', 'svet'].slice(0, 1 + Math.min(3, o.tier + Math.floor(S.day / 900)));
        const opt = M.CITIES.filter(c => !r.cities[c[0]] && reg.includes(M.C[c[2]][2])).sort((a, b) => b[5] - a[5]).slice(0, 25);
        if (opt.length) { const c = opt[Math.floor(Math.random() * opt.length)]; r.cities[c[0]] = 0.5; if (E.locsOf(r.ind, c[0]).length) E.log('⚔️', `${r.name} otvoril pobočku v meste ${c[1]} – konkurencia pre tvoju firmu.`); }
      }
      // cenová vojna proti hráčovi
      if (Math.random() < 0.004 && E.locsOf(r.ind).length) {
        const myCc = [...new Set(E.locsOf(r.ind).map(l => cityOf(l.city).cc))].filter(cc => Object.keys(r.cities).some(c => cityOf(c).cc === cc));
        if (myCc.length) { const cc = myCc[0]; (S.wars || (S.wars = [])).push({ ind: r.ind, cc, until: S.day + 14, by: r.name }); E.log('💣', `${r.name} spustil cenovú vojnu v krajine ${M.C[cc][0]} – tvoje ${odvOf(r.ind).n} majú 14 dní menej zákazníkov.`); }
      }
      r.sent = clamp(r.sent * (1 + rnd(-0.02, 0.02)) + (1 - r.sent) * 0.03, 0.5, 1.8);
      const old = r.price;
      r.price = Math.max(0.5, FIN.value(r) / r.shares * (1 + (r.mine / r.shares) * 0.4));
      r.hist.push(Math.round(r.price * 100) / 100); if (r.hist.length > 120) r.hist.shift();
      if (r.mine) S.cash = r2(S.cash + r.mine * old * 0.025 / 365); // dividenda 2,5 % ročne
    });
    S.wars = (S.wars || []).filter(w => w.until > S.day);
    // krypto
    D.CRYPTO.forEach(c => {
      let ret = rnd(-1, 1) * c.vol * 1.7 + 0.0006;
      if (Math.random() < 0.004) { ret = rnd(-0.35, 0.45); E.log(c.e, `${c.n} ${ret > 0 ? 'vystrelil' : 'sa prepadol'} o ${Math.round(Math.abs(ret) * 100)} %!`); }
      S.cp[c.id] = Math.max(c.p * 0.001, S.cp[c.id] * (1 + ret));
    });
    // menové kurzy (odchýlka od priemeru)
    Object.keys(M.CUR).forEach(cc => { S.fx[cc] = clamp((S.fx[cc] || 1) * (1 + rnd(-0.004, 0.004)) + (1 - (S.fx[cc] || 1)) * 0.01, 0.75, 1.25); });
    // IPO: dividenda akcionárom a cena akcie
    if (S.ipo) {
      const y = S.yesterday ? S.yesterday.profit : 0;
      if (y > 0) { const div = r2(y * S.ipo.float * 0.5); S.cash = r2(S.cash - div); S.month.fixed += div; }
      S.ipo.price = Math.max(0.01, E.bizValue() / S.ipo.shares * rnd(0.97, 1.03));
      (S.ipo.hist || (S.ipo.hist = [])).push(Math.round(S.ipo.price * 100) / 100); if (S.ipo.hist.length > 120) S.ipo.hist.shift();
    }
  },
  // ---------- akcie ----------
  buy(rid, pct) {
    const r = S.riv.find(x => x.id === rid); if (!r || !r.alive) return 'nie';
    const n = Math.min(r.shares - r.mine, Math.round(r.shares * pct)); if (n <= 0) return 'nie';
    const prem = 1 + (r.mine / r.shares) * 0.4 + pct * 0.2;  // čím viac kupuješ, tým drahšie
    const cost = r2(n * r.price * prem * 1.0025); if (S.cash < cost) return 'málo peňazí';
    S.cash = r2(S.cash - cost); r.mine += n; r.cost = (r.cost || 0) + cost;
    if (r.mine / r.shares > 0.5) FIN.takeover(r);
    E.checkAch(); return '';
  },
  sell(rid, pct) {
    const r = S.riv.find(x => x.id === rid); if (!r || !r.mine) return 'nie';
    const n = Math.min(r.mine, Math.round(r.shares * pct)), v = r2(n * r.price * 0.9975 * (1 - pct * 0.1));
    S.cash = r2(S.cash + v); r.cost = (r.cost || 0) * (1 - n / r.mine); r.mine -= n; return '';
  },
  takeover(r) { // nad 50 % – firma je tvoja, jej prevádzky prejdú pod teba
    r.alive = false;
    const o = odvOf(r.ind);
    if (!E.co(r.ind)) S.cos.push({ id: r.ind, name: r.name, mode: 'normal', upg: [], trend: o.prod.map(() => 1), founded: S.day, inv: 0 });
    let n = 0;
    Object.entries(r.cities).sort((a, b) => b[1] - a[1]).slice(0, 40).forEach(([c, st]) => {
      if (E.locsOf(r.ind, c).length >= E.maxLocs(c)) return;
      const lvl = clamp(Math.round(st * 2), 0, 6), inv = o.start * E.setupF(c) * (1 + lvl);
      S.locs.push({ uid: E.id(), co: r.ind, city: c, lvl, staff: 1, rep: 60, founder: false, acc: o.prod.map(() => 0), capAcc: 0, dd: null, t: E.emptyDay(), inv, built: S.day });
      E.co(r.ind).inv += inv; n++;
    });
    S.locs.forEach(l => { if (l.co === r.ind) l.staff = E.recStaff(l); });
    E.log('🦈', `PREVZATIE! ${r.name} je tvoja – získal si ${n} prevádzok a zbavil sa konkurenta.`);
    S.takeovers = (S.takeovers || 0) + 1;
  },
  portValue() { return (S.riv || []).reduce((s, r) => s + (r.alive ? r.mine * r.price : 0), 0) + D.CRYPTO.reduce((s, c) => s + (S.crypto[c.id] || 0) * S.cp[c.id], 0); },
  // ---------- IPO ----------
  canIpo() { return !S.ipo && E.netWorth() >= 50e6 && E.bizValue() >= 20e6; },
  ipo() {
    if (!FIN.canIpo()) return 'potrebuješ čistý majetok 50 mil. € a firmy v hodnote 20 mil. €';
    const val = E.bizValue(), raise = r2(val * 0.25);
    S.ipo = { shares: 100e6, float: 0.25, price: val / 100e6, day: S.day, raised: raise, hist: [] };
    S.cash = r2(S.cash + raise); E.log('🔔', `IPO! Tvoj holding vstúpil na burzu a predal 25 % akcií za ${UI.big(raise)}.`); E.checkAch(); return '';
  },
  buyback() {
    if (!S.ipo || S.ipo.float <= 0) return 'nie';
    const part = Math.min(S.ipo.float, 0.05), cost = r2(S.ipo.shares * part * S.ipo.price * 1.1);
    if (S.cash < cost) return 'málo peňazí';
    S.cash = r2(S.cash - cost); S.ipo.float = Math.round((S.ipo.float - part) * 100) / 100; E.log('🔁', `Spätný odkup 5 % akcií za ${UI.big(cost)}.`); return '';
  },
  // ---------- krypto ----------
  cbuy(id, eur) { if (S.cash < eur) return 'málo peňazí'; S.cash = r2(S.cash - eur); S.crypto[id] = (S.crypto[id] || 0) + eur * 0.995 / S.cp[id]; return ''; },
  csell(id) { const q = S.crypto[id] || 0; if (!q) return 'nie'; S.cash = r2(S.cash + q * S.cp[id] * 0.995); S.crypto[id] = 0; return ''; },
};

// ===== napojenie na engine =====
(function () {
  const dem0 = E.dayDem, end0 = E.endDay, nw0 = E.netWorth, biz0 = E.bizValue, ach0 = E.checkAch, ctry0 = M.country;
  M.country = function (cc) { const c = ctry0(cc); if (S && S.fx && S.fx[cc]) { c.price *= S.fx[cc]; c.wage *= S.fx[cc]; } return c; };
  E.dayDem = function (l) {
    const d = dem0(l); if (!S.riv) return d;
    const comp = FIN.comp(l.co, l.city), war = FIN.war(l.co, cityOf(l.city).cc);
    const m = 1 / (1 + 0.15 * comp) * (war ? 0.85 : 1);
    return d.map(x => x * m);
  };
  E.endDay = function (q) { FIN.daily(); end0(q); };
  E.bizValue = function () { const v = biz0(); return S.ipo ? v * (1 - S.ipo.float) : v; };
  E.netWorth = function () { return nw0() + (S.riv ? FIN.portValue() : 0); };
  D.ACH.push(['akcie', 'Investor', '📈', 'Kúp prvé akcie', 0], ['prevz', 'Nepriateľské prevzatie', '🦈', 'Preber konkurenta cez burzu', 0], ['ipo', 'Zvonček na burze', '🔔', 'Uveď holding na burzu (IPO)', 0], ['krypto', 'HODL', '🪙', 'Kúp kryptomenu', 0]);
  E.checkAch = function () {
    if (S && S.riv) {
      const ok = { akcie: S.riv.some(r => r.mine > 0), prevz: (S.takeovers || 0) > 0, ipo: !!S.ipo, krypto: Object.values(S.crypto || {}).some(x => x > 0) };
      for (const k in ok) if (ok[k] && S.ach[k] === undefined) { const a = D.ACH.find(x => x[0] === k); S.ach[k] = S.day; E.log(a[2], 'Úspech: ' + a[1]); }
    }
    ach0();
  };
  D.VERSION = '3.3';
  D.NEWS.unshift('3.3: Živá AI konkurencia – firmy rastú, expandujú do miest a spúšťajú cenové vojny', 'Burza: kupuj akcie konkurentov, dostávaj dividendy, nad 50 % ich prevezmeš aj s prevádzkami', 'IPO tvojho holdingu od 50 mil. € čistého majetku', 'Krypto (Bitcoin, Ethereum, Solana, Dogecoin) a menové kurzy v zahraničí');
})();

// ===== obrazovky: záložky v Peniazoch + konkurencia vo Firmách =====
if (typeof UI !== 'undefined') {
  const pen0 = UI.v_peniaze, firmy0 = UI.v_firmy;
  UI.spark = function (h) {
    if (!h || h.length < 3) return '';
    const mn = Math.min(...h), mx = Math.max(...h), W = 80, H = 22, up = h[h.length - 1] >= h[0];
    return `<svg viewBox="0 0 ${W} ${H}" style="width:80px;height:22px"><polyline fill="none" stroke="${up ? 'var(--ok)' : 'var(--bad)'}" stroke-width="1.5" points="${h.map((x, i) => `${(i / (h.length - 1) * W).toFixed(1)},${(H - (x - mn) / Math.max(1e-9, mx - mn) * (H - 2) - 1).toFixed(1)}`).join(' ')}"/></svg>`;
  };
  UI.v_peniaze = function () {
    FIN.init();
    const sub = UI.penSub || 'banka';
    const tabs = `<div class="tabs">${[['banka', '🏦 Banka'], ['burza', '📈 Burza'], ['krypto', '🪙 Krypto'], ['meny', '💱 Meny']].map(([k, n]) => `<button class="${sub === k ? 'on' : ''}" data-act="fnSub" data-a="${k}">${n}</button>`).join('')}</div>`;
    if (sub === 'banka') return tabs + pen0();
    if (sub === 'burza') {
      const mine = new Set(S.cos.map(c => c.id)), list = S.riv.filter(r => r.alive).sort((a, b) => (mine.has(b.ind) - mine.has(a.ind)) || (a.price * a.shares - b.price * b.shares));
      return tabs + `<div class="card hero"><h2>📈 Burza</h2><div class="stats">${UI.stat('Moje akcie', UI.big(S.riv.reduce((s, r) => s + (r.alive ? r.mine * r.price : 0), 0)))}${UI.stat('Prevzaté firmy', S.takeovers || 0)}</div>
          <div class="mut sm" style="margin-top:6px">Každá firma na burze je tvoj konkurent. Akcie vyplácajú dividendu 2,5 % ročne. Keď kúpiš viac ako 50 %, firmu prevezmeš aj s jej prevádzkami.</div></div>
        <div class="card"><h2>🔔 Môj holding na burze</h2>${S.ipo ? `<div class="row sb"><span>Cena akcie</span><b>${UI.eur(S.ipo.price)}</b>${UI.spark(S.ipo.hist)}</div><div class="mut sm">Na burze je ${Math.round(S.ipo.float * 100)} % akcií. Akcionárom ide polovica ich podielu zo zisku.</div>
            <button class="btn sm sec" style="margin-top:8px" data-act="fnBuyback" ${S.ipo.float > 0 ? '' : 'disabled'}>🔁 Spätne odkúpiť 5 %</button>` :
          `<div class="mut sm">Predaj 25 % holdingu investorom a získaj obrovskú hotovosť na expanziu. Dostupné od čistého majetku 50 mil. € a hodnoty firiem 20 mil. €.</div><button class="btn full" style="margin-top:8px" data-act="fnIpo" ${FIN.canIpo() ? '' : 'disabled'}>🔔 IPO – získať ≈ ${UI.big(E.bizValue() * 0.25)}</button>`}</div>
        <div class="card"><h2>🏢 Konkurenti na burze</h2><div class="list">${list.map(r => {
          const pct = r.mine / r.shares * 100, ch = r.hist.length > 30 ? (r.price / r.hist[r.hist.length - 31] - 1) * 100 : 0;
          return `<div class="li" style="display:block"><div class="row"><div class="ico">${odvOf(r.ind).e}</div><div class="grow"><div class="t sm">${r.name} <span class="badge">${r.tk}</span></div>
              <div class="mut xs">${Object.keys(r.cities).length} miest · hodnota ${UI.big(r.price * r.shares)} · ${UI.eur(r.price)}/akcia <b class="${ch >= 0 ? 'pos' : 'neg'}">${ch >= 0 ? '+' : ''}${ch.toFixed(1)} %</b></div></div>${UI.spark(r.hist.slice(-60))}</div>
            ${pct ? `<div class="row sb xs" style="margin-top:4px"><span>Môj podiel ${pct.toFixed(1)} %</span><span>${UI.big(r.mine * r.price)}</span></div>${UI.bar(pct * 2, pct > 40 ? 'warn' : 'ok')}` : ''}
            <div class="row wrapf" style="gap:6px;margin-top:6px">${[0.01, 0.05, 0.1, 0.25].map(p => `<button class="btn sm" data-act="fnBuy" data-a="${r.id}" data-b="${p}">+${p * 100} % · ${UI.big(r.shares * p * r.price * (1 + pct / 250 + p * 0.2))}</button>`).join('')}
              ${r.mine ? `<button class="btn sm sec" data-act="fnSell" data-a="${r.id}">Predať všetko</button>` : ''}</div></div>`;
        }).join('')}</div></div>`;
    }
    if (sub === 'krypto') return tabs + `<div class="card hero"><h2>🪙 Krypto</h2><div class="mut sm">Veľké výkyvy – môžeš zbohatnúť aj prísť o všetko. Poplatok 0,5 %.</div></div>
        <div class="card"><div class="list">${D.CRYPTO.map(c => { const q = S.crypto[c.id] || 0; return `<div class="li" style="display:block"><div class="row"><div class="ico">${c.e}</div><div class="grow"><div class="t sm">${c.n}</div><div class="mut xs">${UI.eur(S.cp[c.id])}${q ? ' · mám ' + q.toPrecision(4) + ' = <b>' + UI.big(q * S.cp[c.id]) + '</b>' : ''}</div></div></div>
          <div class="row wrapf" style="gap:6px;margin-top:6px">${[100, 1000, 10000, 100000, 1e6].map(x => `<button class="btn sm" data-act="fnCbuy" data-a="${c.id}" data-b="${x}" ${S.cash >= x ? '' : 'disabled'}>+${UI.big(x)}</button>`).join('')}${q ? `<button class="btn sm sec" data-act="fnCsell" data-a="${c.id}">Predať</button>` : ''}</div></div>`; }).join('')}</div></div>`;
    const ccs = [...new Set(S.locs.map(l => cityOf(l.city).cc))].filter(cc => M.CUR[cc]);
    return tabs + `<div class="card hero"><h2>💱 Menové kurzy</h2><div class="mut sm">Tržby aj náklady v zahraničí sa prepočítavajú na eurá. Keď mena posilní, zarábaš v eurách viac.</div></div>
      <div class="card"><div class="list">${Object.entries(M.CUR).filter(([cc]) => E.regionOpen(M.C[cc][2]) || ccs.includes(cc)).map(([cc, cur]) => { const f = S.fx[cc] || 1; return `<div class="li"><div class="ico">${M.C[cc][1]}</div><div class="grow"><div class="t sm">${cur} · ${M.C[cc][0]}</div><div class="mut xs">${ccs.includes(cc) ? 'tu podnikáš' : ''}</div></div><b class="${f >= 1 ? 'pos' : 'neg'}">${f >= 1 ? '+' : ''}${((f - 1) * 100).toFixed(1)} %</b></div>`; }).join('') || '<div class="mut sm">Meny sa zobrazia, keď sa ti otvoria zahraničné trhy.</div>'}</div></div>`;
  };
  UI.v_firmy = function () {
    const h = firmy0(); if (!S.cos.length || !UI.coSel || !S.riv) return h;
    const rs = S.riv.filter(r => r.alive && r.ind === UI.coSel), wars = (S.wars || []).filter(w => w.ind === UI.coSel);
    if (!rs.length && !wars.length) return h;
    return h + `<div class="card"><h2>⚔️ Konkurencia</h2>${wars.map(w => `<div class="badge bad" style="margin-bottom:6px">💣 Cenová vojna: ${w.by} v krajine ${M.C[w.cc][0]} do ${UI.dstr(w.until)}</div>`).join('')}
      <div class="list">${rs.map(r => { const shared = Object.keys(r.cities).filter(c => E.locsOf(r.ind, c).length).length; return `<div class="li"><div class="ico">🏢</div><div class="grow"><div class="t sm">${r.name}</div><div class="mut xs">${Object.keys(r.cities).length} miest · v ${shared} tvojich mestách ti berie zákazníkov · podiel ${(r.mine / r.shares * 100).toFixed(1)} %</div></div><button class="btn sm sec" data-act="fnGoBurza">📈</button></div>`; }).join('')}</div></div>`;
  };
  const click0 = UI.onClick;
  UI.onClick = function (e) {
    const b = e.target.closest('[data-act]'); if (!b || b.disabled || !b.dataset.act.startsWith('fn')) return click0(e);
    const a = b.dataset.a, bb = b.dataset.b;
    switch (b.dataset.act) {
      case 'fnSub': UI.penSub = a; break;
      case 'fnGoBurza': UI.tab = 'peniaze'; UI.penSub = 'burza'; window.scrollTo(0, 0); break;
      case 'fnBuy': UI.msg(FIN.buy(a, +bb), '📈 Kúpené'); break;
      case 'fnSell': { const r = S.riv.find(x => x.id === a); UI.msg(FIN.sell(a, r.mine / r.shares), '💶 Predané'); break; }
      case 'fnIpo': UI.msg(FIN.ipo()); break;
      case 'fnBuyback': UI.msg(FIN.buyback()); break;
      case 'fnCbuy': UI.msg(FIN.cbuy(a, +bb), '🪙 Kúpené'); break;
      case 'fnCsell': UI.msg(FIN.csell(a), '💶 Predané'); break;
    }
    E.save(); UI.render(true); UI.top();
  };
}
