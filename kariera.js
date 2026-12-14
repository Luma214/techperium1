// TechImpérium 3.4 – kariéra v kapitolách, týždenné úlohy, výskum, B2B tendre, animované mesto a zvuky.
const _cities = () => new Set(S.locs.map(l => l.city));
const _ccs = () => new Set(S.locs.map(l => cityOf(l.city).cc));
const _skCities = () => [..._cities()].filter(c => cityOf(c).cc === 'SK').length;
const _nw = () => E.netWorth();
D.CHAPTERS = [
  { n: 'Študent', e: '🎒', story: 'Máš 18, 500 € a veľké sny. Každý magnát raz začínal v malom.', reward: 500,
    m: [['Založ si prvý biznis', () => S.cos.length >= 1], ['Zarob prvých 1 000 € čistého majetku', () => _nw() >= 1000], ['Zmaturuj', () => !S.school]] },
  { n: 'Mladý podnikateľ', e: '🚀', story: 'Maturita je za tebou. Teraz ukáž, že vieš postaviť skutočnú firmu.', reward: 3000,
    m: [['Založ malý biznis (kaviareň, pizzeria…)', () => S.cos.some(c => odvOf(c.id).tier >= 1)], ['Maj 3 prevádzky', () => S.locs.length >= 3], ['Čistý majetok 25 000 €', () => _nw() >= 25000]] },
  { n: 'Lokálny hráč', e: '🏘️', story: 'V Michalovciach ťa už poznajú. Čas rozšíriť sa po východe.', reward: 15000,
    m: [['Pôsob v 5 mestách', () => _cities().size >= 5], ['Postav sklad', () => S.wh.length >= 1], ['Spusti e-shop', () => S.cos.some(c => c.es && c.es.lvl)], ['Čistý majetok 150 000 €', () => _nw() >= 150000]] },
  { n: 'Krajský šampión', e: '🏆', story: 'Sám to už nestíhaš. Potrebuješ ľudí, ktorým môžeš veriť.', reward: 60000,
    m: [['Pôsob v 15 mestách', () => _cities().size >= 15], ['Prijmi manažéra', () => (S.ppl || []).length >= 1], ['Prevádzka na 5. úrovni', () => S.locs.some(l => l.lvl >= 4)], ['Čistý majetok 1 mil. €', () => _nw() >= 1e6]] },
  { n: 'Slovenská jednotka', e: '🇸🇰', story: 'Celé Slovensko pozná tvoje meno. Média o tebe píšu.', reward: 400000,
    m: [['Pôsob v 40 slovenských mestách', () => _skCities() >= 40], ['Postav distribučné centrum', () => S.wh.some(w => w.type === 'dc')], ['Vlastni 5 firiem', () => S.cos.length >= 5], ['Čistý majetok 10 mil. €', () => _nw() >= 1e7]] },
  { n: 'Stredoeurópan', e: '🇨🇿', story: 'Hranice ťa nezastavia. Praha, Viedeň, Budapešť čakajú.', reward: 2e6,
    m: [['Podnikaj v 3 krajinách', () => _ccs().size >= 3], ['Preber konkurenta cez burzu', () => (S.takeovers || 0) >= 1], ['Dokonči výskum', () => S.cos.some(c => c.rd && Object.values(c.rd).some(x => x >= 1))], ['Čistý majetok 50 mil. €', () => _nw() >= 5e7]] },
  { n: 'Európsky gigant', e: '🇪🇺', story: 'Si jedným z najväčších podnikateľov v Európe. Investori stoja v rade.', reward: 2e7,
    m: [['Podnikaj v 10 krajinách', () => _ccs().size >= 10], ['Uveď holding na burzu (IPO)', () => !!S.ipo], ['Maj 300 prevádzok', () => S.locs.length >= 300], ['Čistý majetok 500 mil. €', () => _nw() >= 5e8]] },
  { n: 'Globálny hráč', e: '🌍', story: 'New York, Tokio, Dubaj. Tvoja značka je všade.', reward: 2e8,
    m: [['Podnikaj mimo Európy', () => S.locs.some(l => ctry(l.city).reg === 'svet')], ['Založ AI firmu alebo automobilku', () => !!(E.co('ai') || E.co('automobilka'))], ['Maj 1 000 prevádzok', () => S.locs.length >= 1000], ['Čistý majetok 5 mld. €', () => _nw() >= 5e9]] },
  { n: 'Titan', e: '⚡', story: 'Tvoje rozhodnutia hýbu svetovými trhmi.', reward: 2e9,
    m: [['Založ energetiku', () => !!E.co('energetika')], ['Vlastni 20 firiem', () => S.cos.length >= 20], ['Podnikaj v 25 krajinách', () => _ccs().size >= 25], ['Čistý majetok 50 mld. €', () => _nw() >= 5e10]] },
  { n: 'Ako Musk', e: '🚀', story: 'Zostáva posledná hranica – vesmír.', reward: 0,
    m: [['Založ vesmírnu firmu', () => !!E.co('vesmir')], ['Kozmodróm na 10. úrovni (kolónia na Marse)', () => S.locs.some(l => l.co === 'vesmir' && l.lvl >= 9)], ['Čistý majetok 100 mld. €', () => _nw() >= 1e11]] },
];
// výskum: každá firma má 4 smery, každý 5 úrovní
D.RD = [
  { id: 'brand', n: 'Vlastná značka', e: '🏷️', d: '+4 % ceny za úroveň', k: 0.8, days: 20 },
  { id: 'prod', n: 'Nové produkty', e: '🧪', d: '+5 % zákazníkov za úroveň (nové varianty)', k: 1, days: 25 },
  { id: 'eff', n: 'Efektivita výroby', e: '⚙️', d: '−3 % nákupné ceny za úroveň', k: 1.2, days: 30 },
  { id: 'auto', n: 'Automatizácia', e: '🦾', d: '+8 % kapacita personálu za úroveň', k: 1.5, days: 30 },
];
D.TENDERS = [
  ['Mesto hľadá dodávateľa', '🏛️'], ['Nemocnica vypísala tender', '🏥'], ['Ministerstvo hľadá partnera', '🏢'], ['Nadnárodná firma hľadá dodávateľa', '🌐'], ['Armáda vypísala zákazku', '🎖️'],
];

var KR = {
  // ---------- kapitoly ----------
  ch() { return D.CHAPTERS[Math.min(S.chap || 0, D.CHAPTERS.length - 1)]; },
  check() {
    if (S.chap === undefined) S.chap = 0;
    const c = D.CHAPTERS[S.chap]; if (!c) return;
    if (c.m.every(m => m[1]())) {
      S.cash = r2(S.cash + c.reward); E.log(c.e, `Kapitola „${c.n}“ dokončená!${c.reward ? ' Odmena ' + UI.big(c.reward) + '.' : ''}`);
      SND.play('win'); UI.ticker && UI.ticker(`${c.e} Kapitola ${S.chap + 1} dokončená!`);
      S.chap++; if (D.CHAPTERS[S.chap]) E.log(D.CHAPTERS[S.chap].e, `Nová kapitola: ${D.CHAPTERS[S.chap].n} – ${D.CHAPTERS[S.chap].story}`);
    }
  },
  // ---------- týždenné úlohy ----------
  newQuests() {
    const nw = Math.max(1000, _nw()), r = x => Math.max(50, Math.round(x / 50) * 50), q = [];
    const sold = S.sold, cities = _cities().size, locs = S.locs.length;
    q.push({ t: `Predaj ${UI.num(Math.max(30, (S.yesterday ? S.yesterday.served : 10) * 5.5))} kusov za týždeň`, k: 'sold', base: sold, need: Math.max(30, Math.round((S.yesterday ? S.yesterday.served : 10) * 5.5)), rw: r(nw * 0.02) });
    const nl = locs < 10 ? 1 : Math.ceil(locs * 0.05);
    q.push({ t: nl === 1 ? 'Otvor novú prevádzku' : `Otvor ${nl} nových prevádzok`, k: 'locs', base: locs, need: locs < 10 ? 1 : Math.ceil(locs * 0.05), rw: r(nw * 0.03) });
    q.push({ t: 'Rozšír sa do nového mesta', k: 'cities', base: cities, need: 1, rw: r(nw * 0.025) });
    if (S.yesterday && S.yesterday.profit > 0) q.push({ t: `Zarob ${UI.big(S.yesterday.profit * 9)} čistého za týždeň`, k: 'cash', base: S.cash, need: S.yesterday.profit * 9, rw: r(nw * 0.03) });
    S.quests = { until: S.day + 7, list: q.slice(0, 3) };
  },
  qProg(q) {
    const now = { sold: S.sold, locs: S.locs.length, cities: _cities().size, cash: S.cash }[q.k];
    return clamp((now - q.base) / q.need, 0, 1);
  },
  quests() {
    if (!S.quests || S.quests.until <= S.day) { if (S.quests) S.quests.list.filter(q => !q.done).forEach(q => E.log('⌛', `Úloha nesplnená: ${q.t}`)); KR.newQuests(); }
    S.quests.list.forEach(q => { if (!q.done && KR.qProg(q) >= 1) { q.done = true; S.cash = r2(S.cash + q.rw); E.log('✅', `Úloha splnená: ${q.t} (+${UI.big(q.rw)})`); SND.play('coin'); UI.ticker && UI.ticker('✅ Úloha splnená!'); } });
  },
  // ---------- výskum ----------
  rdCost(co, r) { const lv = (co.rd || {})[r.id] || 0; return r2(odvOf(co.id).start * r.k * Math.pow(2.6, lv) * 2 * S.econ.infl); },
  rdStart(co, rid) {
    const r = D.RD.find(x => x.id === rid); co.rd = co.rd || {};
    if (co.rdq) return 'už prebieha výskum'; if ((co.rd[rid] || 0) >= 5) return 'max';
    const c = KR.rdCost(co, r); if (S.cash < c) return 'málo peňazí';
    S.cash = r2(S.cash - c); co.inv += c; co.rdq = { id: rid, until: S.day + r.days + ((co.rd[rid] || 0) * 10) };
    E.log('🔬', `${co.name}: výskum „${r.n}“ začal.`); return '';
  },
  rdDaily() {
    S.cos.forEach(co => {
      if (co.rdq && co.rdq.until <= S.day) {
        co.rd = co.rd || {}; co.rd[co.rdq.id] = (co.rd[co.rdq.id] || 0) + 1;
        const r = D.RD.find(x => x.id === co.rdq.id); E.log(r.e, `${co.name}: výskum „${r.n}“ dokončený (úroveň ${co.rd[co.rdq.id]}).`);
        co.rdq = null; S.locs.forEach(l => { if (l.co === co.id) l.dd = null; }); SND.play('win');
      }
    });
  },
  rdLv(co, id) { return (co && co.rd && co.rd[id]) || 0; },
  // ---------- B2B tendre ----------
  tender() {
    if (!S.cos.length || S.inbox.length >= 3 || Math.random() > 0.08) return;
    const co = S.cos[Math.floor(Math.random() * S.cos.length)], o = odvOf(co.id), t = D.TENDERS[Math.floor(Math.random() * D.TENDERS.length)];
    const y = E.locsOf(co.id).reduce((s, l) => s + (l.y ? l.y.rev : 0), 0);
    const monthly = Math.max(500, Math.round(y * 30 * rnd(0.05, 0.2) / 100) * 100), months = [6, 12, 24][Math.floor(Math.random() * 3)];
    const l = E.locsOf(co.id)[0]; if (!l) return;
    S.inbox.push({ id: E.id(), loc: l.uid, exp: S.day + 5, k: 1, tender: { co: co.id, monthly, months },
      ev: { e: t[1], t: `${t[0]}: ${o.n}`, d: `Zmluva ${UI.big(monthly)} mesačne na ${months} mesiacov. Čím nižšia ponuka, tým väčšia šanca vyhrať.`,
        a: [{ n: 'Nízka ponuka (−20 %, šanca 75 %)', bid: 0.8, win: 0.75 }, { n: 'Férová ponuka (šanca 45 %)', bid: 1, win: 0.45 }, { n: 'Vysoká ponuka (+25 %, šanca 20 %)', bid: 1.25, win: 0.2 }, { n: 'Nezapojiť sa' }] } });
  },
  contracts() {
    if (!S.contracts) return;
    S.contracts = S.contracts.filter(c => {
      if (!E.co(c.co)) return false;
      const pay = r2(c.monthly / 30); S.cash = r2(S.cash + pay); S.today.rev += pay; S.today.cogs += pay * 0.45;
      return c.until > S.day;
    });
  },
};

// ===== zvuky (generované, bez súborov) =====
var SND = {
  ctx: null,
  init() { if (!SND.ctx && typeof AudioContext !== 'undefined') try { SND.ctx = new AudioContext(); } catch (e) { } },
  play(kind) {
    if (typeof S === 'undefined' || !S || S.sound === false || !SND.ctx) return;
    const t = SND.ctx.currentTime, notes = { coin: [988, 1319], win: [523, 659, 784, 1047], click: [660], bad: [330, 247] }[kind] || [660];
    notes.forEach((f, i) => {
      const o = SND.ctx.createOscillator(), g = SND.ctx.createGain();
      o.type = kind === 'bad' ? 'sawtooth' : 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + i * 0.09); g.gain.exponentialRampToValueAtTime(0.12, t + i * 0.09 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.09 + 0.22);
      o.connect(g).connect(SND.ctx.destination); o.start(t + i * 0.09); o.stop(t + i * 0.09 + 0.25);
    });
  },
};

// ===== napojenie na engine =====
(function () {
  const end0 = E.endDay, dem0 = E.dayDem, cap0 = E.cap, price0 = E.price, uc0 = E.unitCost, dec0 = E.decide, ach0 = E.checkAch;
  E.endDay = function (q) { KR.rdDaily(); KR.contracts(); if (!q) KR.tender(); end0(q); KR.quests(); KR.check(); };
  E.dayDem = function (l) { const d = dem0(l), lv = KR.rdLv(E.co(l.co), 'prod'); return lv ? d.map(x => x * (1 + lv * 0.05)) : d; };
  E.cap = function (l) { const lv = KR.rdLv(E.co(l.co), 'auto'); return cap0(l) * (1 + lv * 0.08); };
  E.price = function (co, p, city) { return price0(co, p, city) * (1 + KR.rdLv(co, 'brand') * 0.04); };
  E.unitCost = function (co, p, city) { return uc0(co, p, city) * (1 - KR.rdLv(co, 'eff') * 0.03); };
  E.decide = function (x, i, auto) {
    if (!x.tender) return dec0(x, i, auto);
    S.inbox = S.inbox.filter(z => z !== x);
    const c = x.ev.a[i]; if (!c.bid) { E.log('📄', `${x.ev.t}: nezapojil si sa.`); return; }
    if (Math.random() < c.win) {
      const m = Math.round(x.tender.monthly * c.bid); (S.contracts || (S.contracts = [])).push({ co: x.tender.co, monthly: m, until: S.day + x.tender.months * 30, n: x.ev.t });
      E.log('🏅', `Vyhral si tender! ${x.ev.t} – ${UI.big(m)} mesačne na ${x.tender.months} mesiacov.`); SND.play('win');
    } else E.log('📄', `${x.ev.t}: tender vyhral niekto iný.`);
  };
  D.ACH.push(['tender', 'Štátna zákazka', '🏅', 'Vyhraj tender', 0], ['rd5', 'Inovátor', '🔬', 'Výskum na 5. úrovni', 0], ['kap5', 'Slovenská jednotka', '🇸🇰', 'Dokonči 5. kapitolu', 0], ['kap10', 'Príbeh dokončený', '🌌', 'Dokonči všetky kapitoly', 0]);
  E.checkAch = function () {
    if (S) {
      const ok = { tender: (S.contracts || []).length > 0, rd5: S.cos.some(c => c.rd && Object.values(c.rd).some(x => x >= 5)), kap5: (S.chap || 0) >= 5, kap10: (S.chap || 0) >= 10 };
      for (const k in ok) if (ok[k] && S.ach[k] === undefined) { const a = D.ACH.find(x => x[0] === k); S.ach[k] = S.day; E.log(a[2], 'Úspech: ' + a[1]); }
    }
    ach0();
  };
  D.VERSION = '3.4';
  D.RELEASE = '14. 12. 2026';
  D.NEWS.unshift('3.4: Kariéra v 10 kapitolách – od študenta po „Ako Musk“, s príbehom a odmenami', 'Týždenné úlohy s odmenami', 'Výskum pre každú firmu: vlastná značka, nové produkty, efektivita, automatizácia', 'B2B tendre – vyhraj zákazku od mesta, nemocnice či armády', 'Tvoje mesto rastie v Prehľade, zvuky pri úspechoch (vypneš v Cieľoch)');
})();

// ===== obrazovky =====
if (typeof UI !== 'undefined') {
  const home0 = UI.v_home, firmy0 = UI.v_firmy, ciele0 = UI.v_ciele, click0 = UI.onClick, tick0 = UI.ticker;
  UI.ticker = function (t) { tick0(t); };
  UI.skyline = function () { // mesto rastie podľa počtu a úrovne prevádzok
    const n = Math.min(40, Math.ceil(Math.sqrt(S.locs.length) * 4)), W = 340, H = 90;
    if (!n) return '';
    const lv = S.locs.reduce((s, l) => s + l.lvl, 0) / Math.max(1, S.locs.length);
    let b = '', x = 4, seed = 7;
    const rr = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < n && x < W - 6; i++) {
      const w = 6 + rr() * 10, h = 12 + rr() * (18 + lv * 6 + Math.log10(Math.max(10, E.netWorth())) * 3);
      const win = Array.from({ length: Math.floor(h / 9) }, (_, j) => `<rect x="${(x + 2).toFixed(1)}" y="${(H - h + 3 + j * 9).toFixed(1)}" width="${(w - 4).toFixed(1)}" height="3" fill="var(--gold)" opacity="${rr() > 0.4 ? 0.8 : 0.15}"/>`).join('');
      b += `<g class="bld" style="animation-delay:${i * 40}ms"><rect x="${x.toFixed(1)}" y="${(H - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="1.5" fill="color-mix(in srgb,var(--acc) ${30 + rr() * 40}%,var(--card2))"/>${win}</g>`;
      x += w + 2;
    }
    return `<svg viewBox="0 0 ${W} ${H}" class="sky" style="width:100%;height:auto;display:block;margin-top:8px">${b}<rect x="0" y="${H - 1}" width="${W}" height="1" fill="var(--line)"/></svg>`;
  };
  UI.v_home = function () {
    const c = KR.ch(), q = (S.quests || { list: [] }).list;
    const story = `<div class="card hero"><div class="row sb"><h2>${c.e} Kapitola ${Math.min((S.chap || 0) + 1, 10)}/10: ${c.n}</h2></div><div class="mut sm">${c.story}</div>
      <div class="list" style="margin-top:6px">${c.m.map(m => `<div class="li sm"><span>${m[1]() ? '✅' : '⬜'}</span><div class="grow">${m[0]}</div></div>`).join('')}</div>
      ${c.reward ? `<div class="mut xs">Odmena za kapitolu: ${UI.big(c.reward)}</div>` : ''}${UI.skyline()}</div>
      ${q.length ? `<div class="card"><h2>🎯 Týždenné úlohy</h2><div class="list">${q.map(x => `<div class="li" style="display:block"><div class="row sb sm"><span>${x.done ? '✅' : '🎯'} ${x.t}</span><b>${UI.big(x.rw)}</b></div>${UI.bar(KR.qProg(x) * 100, x.done ? 'ok' : '')}</div>`).join('')}</div><div class="mut xs">Nové úlohy ${UI.dstr(S.quests.until)}.</div></div>` : ''}
      ${(S.contracts || []).length ? `<div class="card"><h2>🏅 Zmluvy z tendrov</h2><div class="list">${S.contracts.map(k => `<div class="li sm"><span>📄</span><div class="grow">${k.n}<div class="mut xs">do ${UI.dstr(k.until)}</div></div><b>${UI.big(k.monthly)}/mes</b></div>`).join('')}</div></div>` : ''}`;
    return story + home0();
  };
  UI.v_firmy = function () {
    const h = firmy0(); if (!S.cos.length || !UI.coSel) return h;
    const co = E.co(UI.coSel); if (!co) return h;
    return h + `<div class="card"><h2>🔬 Výskum a vývoj</h2>${co.rdq ? `<div class="badge acc" style="margin-bottom:6px">⏳ ${D.RD.find(r => r.id === co.rdq.id).n} – hotové ${UI.dstr(co.rdq.until)}</div>` : '<div class="mut sm">Naraz beží jeden výskum. Každý smer má 5 úrovní.</div>'}
      <div class="list">${D.RD.map(r => { const lv = KR.rdLv(co, r.id), c = KR.rdCost(co, r); return `<div class="li"><div class="ico">${r.e}</div><div class="grow"><div class="t sm">${r.n} <span class="badge">${lv}/5</span></div><div class="mut xs">${r.d} · ${r.days + lv * 10} dní</div></div>
        ${lv >= 5 ? '<span class="badge ok">max</span>' : `<button class="btn sm" data-act="krRd" data-a="${r.id}" ${co.rdq || S.cash < c ? 'disabled' : ''}>${UI.big(c)}</button>`}</div>`; }).join('')}</div></div>`;
  };
  UI.v_ciele = function () {
    return ciele0().replace('<button class="btn sm bad" data-act="resetAsk">', `<button class="btn sm sec" data-act="krSound">${S.sound === false ? '🔇 Zvuky vypnuté' : '🔊 Zvuky zapnuté'}</button><button class="btn sm bad" data-act="resetAsk">`)
      .replace('<div class="card hero"><h2>🏆 Úspechy</h2>', `<div class="card"><h2>📖 Kariéra</h2><div class="list">${D.CHAPTERS.map((c, i) => `<div class="li" ${i <= (S.chap || 0) ? '' : 'style="opacity:.45"'}><div class="ico">${i < (S.chap || 0) ? '✅' : c.e}</div><div class="grow"><div class="t sm">${i + 1}. ${c.n}</div><div class="mut xs">${i <= (S.chap || 0) ? c.story : '???'}</div></div></div>`).join('')}</div></div><div class="card hero"><h2>🏆 Úspechy</h2>`);
  };
  UI.onClick = function (e) {
    SND.init(); if (SND.ctx && SND.ctx.state === 'suspended') SND.ctx.resume();
    const b = e.target.closest('[data-act]'); if (!b || b.disabled || !b.dataset.act.startsWith('kr')) return click0(e);
    if (b.dataset.act === 'krRd') UI.msg(KR.rdStart(E.co(UI.coSel), b.dataset.a), '🔬 Výskum začal');
    if (b.dataset.act === 'krSound') { S.sound = S.sound === false; if (S.sound) SND.play('coin'); }
    E.save(); UI.render(true); UI.top();
  };
  // zvuk pri úspechoch a výsledkoch
  const msg0 = UI.msg; UI.msg = function (r, ok) { msg0(r, ok); SND.play(r ? 'bad' : ok ? 'coin' : 'click'); };
}
