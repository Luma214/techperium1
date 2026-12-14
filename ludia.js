// TechImpérium 3.2 – manažéri s menami, schopnosťami, školeniami a povýšeniami. Riadia firmu za teba.
D.ROLES = {
  vedouci: { n: 'Vedúci prevádzky', e: '🧑‍💼', wage: 1800, min: 0, d: 'Riadi jednu prevádzku: sám nastaví personál, +kapacita.' },
  mesto: { n: 'Riaditeľ mesta', e: '🏙️', wage: 3500, min: 40, d: 'Riadi firmu v jednom meste: personál, vylepšovanie prevádzok, +zákazníci.' },
  krajina: { n: 'Riaditeľ krajiny', e: '🗺️', wage: 8000, min: 60, d: 'Riadi firmu v celej krajine: expanzia do nových miest, zásoby, +zákazníci.' },
  ceo: { n: 'Generálny riaditeľ (CEO)', e: '👔', wage: 15000, min: 75, d: 'Riadi celú firmu: ceny, zásoby, reklama, personál, +ceny.' },
};
D.ROLE_ORDER = ['vedouci', 'mesto', 'krajina', 'ceo'];
D.NAMES_M = ['Peter', 'Martin', 'Tomáš', 'Jakub', 'Lukáš', 'Michal', 'Marek', 'Ján', 'Filip', 'Adam', 'Patrik', 'Dávid', 'Samuel', 'Matej', 'Andrej', 'Juraj', 'Roman', 'Erik', 'Richard', 'Viktor'];
D.NAMES_F = ['Jana', 'Lucia', 'Zuzana', 'Katarína', 'Veronika', 'Monika', 'Simona', 'Petra', 'Martina', 'Ivana', 'Barbora', 'Kristína', 'Nikola', 'Adriana', 'Laura', 'Natália', 'Ema', 'Sofia', 'Dominika', 'Tereza'];
D.SURN = ['Novák', 'Kováč', 'Horváth', 'Varga', 'Tóth', 'Nagy', 'Baláž', 'Szabó', 'Molnár', 'Lukáč', 'Kollár', 'Bartoš', 'Šimko', 'Hudák', 'Fedor', 'Popovič', 'Kočiš', 'Halász', 'Ďurica', 'Polák'];
D.INVEST = [[0, 'Nič – len riadia'], [0.1, 'Opatrne (10 %)'], [0.25, 'Stredne (25 %)'], [0.5, 'Agresívne (50 %)']];

var PP = {
  name() {
    const f = Math.random() < 0.5, n = (f ? D.NAMES_F : D.NAMES_M)[Math.floor(Math.random() * 20)], s = D.SURN[Math.floor(Math.random() * 20)];
    return n + ' ' + (f ? (/ó$/.test(s) ? s.slice(0, -1) + 'ová' : s + 'ová') : s);
  },
  wageOf(p) { return D.ROLES[p.role].wage * (0.7 + p.skill / 100 * 0.8) * S.econ.infl; },
  candidates() { // trh práce – obnovuje sa každý týždeň
    if (!S.cand || S.candDay + 7 <= S.day) {
      S.candDay = S.day; S.cand = [];
      const big = Math.min(1, Math.log10(Math.max(10, E.netWorth())) / 9);
      for (let i = 0; i < 6; i++) {
        const role = D.ROLE_ORDER[Math.min(3, Math.floor(Math.random() * (1 + big * 4)))];
        const skill = Math.round(clamp(D.ROLES[role].min + rnd(0, 22) + big * 8, 10, 95));
        S.cand.push({ id: E.id(), name: PP.name(), role, skill, mot: Math.round(rnd(60, 90)), exp: 0 });
      }
    }
    return S.cand;
  },
  hire(cid) {
    const c = (S.cand || []).find(x => x.id === cid); if (!c) return 'nie';
    const fee = PP.wageOf(c) * 2; if (S.cash < fee) return 'málo peňazí (nábor stojí 2 mesačné platy)';
    S.cash = r2(S.cash - fee); S.cand = S.cand.filter(x => x !== c);
    (S.ppl || (S.ppl = [])).push({ ...c, at: null, hired: S.day, train: 0 });
    E.log('🤝', `Prijatý ${D.ROLES[c.role].n}: ${c.name} (schopnosti ${c.skill}).`); E.checkAch(); return '';
  },
  fire(id) { const p = PP.get(id); if (!p) return; S.ppl = S.ppl.filter(x => x !== p); E.log('👋', `${p.name} odišiel z firmy (odstupné ${UI.eur(PP.wageOf(p))}).`); S.cash = r2(S.cash - PP.wageOf(p)); },
  get(id) { return (S.ppl || []).find(p => p.id === id); },
  // priradenie: vedúci → prevádzka (uid), mesto → firma|mesto, krajina → firma|krajina, ceo → firma
  assign(id, at) { const p = PP.get(id); if (!p) return; (S.ppl || []).forEach(x => { if (x !== p && x.role === p.role && x.at === at) x.at = null; }); p.at = at; },
  trainCost(p) { return r2(PP.wageOf(p) * 1.5); },
  train(id) { const p = PP.get(id), c = PP.trainCost(p); if (!p || p.train > S.day || p.skill >= 100 || S.cash < c) return 'nie'; S.cash = r2(S.cash - c); p.train = S.day + 14; p.mot = Math.min(100, p.mot + 10); E.log('🎓', `${p.name} ide na školenie (14 dní).`); return ''; },
  promote(id) {
    const p = PP.get(id), i = D.ROLE_ORDER.indexOf(p.role), nx = D.ROLE_ORDER[i + 1];
    if (!nx || p.skill < D.ROLES[nx].min) return 'potrebuje vyššie schopnosti';
    p.role = nx; p.at = null; p.mot = Math.min(100, p.mot + 20); E.log('⬆️', `${p.name} povýšený na ${D.ROLES[nx].n}.`); E.checkAch(); return '';
  },
  raise(id) { const p = PP.get(id); p.bonus = (p.bonus || 0) + 0.1; p.mot = Math.min(100, p.mot + 15); },
  pay(p) { return PP.wageOf(p) * (1 + (p.bonus || 0)); },
  eff(p) { return p.train > S.day ? 0 : p.skill / 100 * (0.5 + p.mot / 200); }, // 0..1
  // kto riadi danú prevádzku / mesto / krajinu / firmu
  boss(l) {
    const P = S.ppl || [], cc = cityOf(l.city).cc;
    return {
      ved: P.find(p => p.role === 'vedouci' && p.at === 'L' + l.uid),
      mesto: P.find(p => p.role === 'mesto' && p.at === l.co + '|' + l.city),
      krajina: P.find(p => p.role === 'krajina' && p.at === l.co + '|' + cc),
      ceo: P.find(p => p.role === 'ceo' && p.at === l.co),
    };
  },
  // ---------- denné riadenie ----------
  daily() {
    const P = S.ppl || []; if (!P.length) return;
    let wages = 0;
    P.forEach(p => {
      wages += PP.pay(p) / 30;
      if (p.at && p.train <= S.day) { p.exp += 1; if (p.exp % 60 === 0 && p.skill < 100) p.skill++; }
      if (p.train > 0 && p.train === S.day) { p.skill = Math.min(100, p.skill + 8); E.log('🎓', `${p.name} dokončil školenie (schopnosti ${p.skill}).`); }
      const fair = D.ROLES[p.role].wage * (0.7 + p.skill / 100 * 0.8) * S.econ.infl;
      p.mot = clamp(p.mot + (PP.pay(p) >= fair * 1.05 ? 0.15 : -0.05) + (p.at ? 0 : -0.3), 0, 100);
      if (p.mot < 15 && Math.random() < 0.03) { S.ppl = S.ppl.filter(x => x !== p); E.log('😤', `${p.name} dal výpoveď – bol nespokojný.`); }
    });
    wages = r2(wages); S.cash = r2(S.cash - wages); S.month.fixed += wages;
    // investičný rozpočet manažérov
    let budget = Math.max(0, S.cash - 5000) * (S.mInvest || 0);
    const spend = (c, fn) => { if (c > 0 && c <= budget && S.cash - c > 5000) { if (!fn()) { budget -= c; return true; } } return false; };
    for (const p of P) {
      if (!p.at || p.train > S.day) continue;
      if (p.role === 'vedouci') { const l = S.locs.find(x => 'L' + x.uid === p.at); if (l) l.staff = E.recStaff(l); continue; }
      const [coId, area] = p.at.split('|'), co = E.co(coId); if (!co) { p.at = null; continue; }
      const ls = E.locsOf(coId).filter(l => p.role === 'ceo' || (p.role === 'mesto' ? l.city === area : cityOf(l.city).cc === area));
      ls.forEach(l => l.staff = E.recStaff(l));
      // vylepšovanie prevádzok s dobrou návratnosťou (zisk > 0)
      ls.filter(l => l.y && l.y.profit > 0 && l.lvl < 9 && !(S.school && l.lvl >= 2)).sort((a, b) => E.lvlCost(a) - E.lvlCost(b)).slice(0, 2).forEach(l => spend(E.lvlCost(l), () => E.levelUp(l)));
      if (p.role === 'krajina' || p.role === 'ceo') {
        E.restockCo(coId);
        const cc = p.role === 'krajina' ? area : null;
        const avgP = ls.length ? ls.reduce((s, l) => s + (l.y ? l.y.profit : 0), 0) / ls.length : 0;
        if (avgP > 0) {
          const target = M.CITIES.filter(c => (!cc || c[2] === cc) && E.cityOpen(c[0]) && !E.canOpen(coId, c[0]) && E.locsOf(coId, c[0]).length < 1 + Math.floor(c[5] / 300))
            .sort((a, b) => b[5] - a[5])[0];
          if (target) spend(E.openCost(coId, target[0]), () => E.open(coId, target[0]));
        }
      }
      if (p.role === 'ceo') {
        const want = ls.reduce((s, l) => s + (l.y ? l.y.want : 0), 0), cap = ls.reduce((s, l) => s + E.cap(l), 0), idx = D.PRICE_ORDER.indexOf(co.mode), load = want / Math.max(1, cap);
        if (load > 1.12 && idx < 3) co.mode = D.PRICE_ORDER[idx + 1]; else if (load < 0.6 && idx > 0) co.mode = D.PRICE_ORDER[idx - 1];
        if (co.es && co.es.lvl) { ES.autoBudget(co); if (co.es.y) co.es.support = Math.ceil(co.es.y.tickets / 70); }
      }
    }
  },
};

// ===== napojenie na engine =====
(function () {
  const cap0 = E.cap, dem0 = E.dayDem, price0 = E.price, end0 = E.endDay, ach0 = E.checkAch;
  E.cap = function (l) { const b = (S.ppl && S.ppl.length) ? PP.boss(l) : {}; return cap0(l) * (1 + (b.ved ? PP.eff(b.ved) * 0.2 : 0)); };
  E.dayDem = function (l) {
    const d = dem0(l); if (!S.ppl || !S.ppl.length) return d;
    const b = PP.boss(l), m = 1 + (b.ved ? PP.eff(b.ved) * 0.05 : 0) + (b.mesto ? PP.eff(b.mesto) * 0.1 : 0) + (b.krajina ? PP.eff(b.krajina) * 0.06 : 0) + (b.ceo ? PP.eff(b.ceo) * 0.04 : 0);
    return d.map(x => x * m);
  };
  E.price = function (co, p, city) {
    const pr = price0(co, p, city); if (!S.ppl || !S.ppl.length) return pr;
    const ceo = S.ppl.find(x => x.role === 'ceo' && x.at === co.id); return ceo ? pr * (1 + PP.eff(ceo) * 0.06) : pr;
  };
  E.endDay = function (q) { PP.daily(); end0(q); };
  D.ACH.push(['mg1', 'Prvý manažér', '👔', 'Prijmi prvého manažéra', 1000], ['ceo', 'Mám CEO', '🏢', 'Dosaď generálneho riaditeľa', 0], ['tim20', 'Silný tím', '👥', 'Maj 20 manažérov', 0]);
  E.checkAch = function () {
    if (S && S.ppl) {
      const ok = { mg1: S.ppl.length > 0, ceo: S.ppl.some(p => p.role === 'ceo' && p.at), tim20: S.ppl.length >= 20 };
      for (const k in ok) if (ok[k] && S.ach[k] === undefined) { const a = D.ACH.find(x => x[0] === k); S.ach[k] = S.day; S.cash = r2(S.cash + a[4]); E.log(a[2], 'Úspech: ' + a[1]); }
    }
    ach0();
  };
  D.VERSION = '3.2';
  D.NEWS.unshift('3.2: Manažéri s menami a schopnosťami – vedúci, riaditelia miest a krajín, CEO', 'Manažéri riadia za teba: personál, vylepšovanie, expanzia, zásoby, ceny aj reklama', 'Školenia, povýšenia, motivácia a platy – nespokojný manažér môže odísť', 'Nastav, koľko peňazí môžu manažéri sami investovať');
})();

// ===== obrazovka Tím =====
if (typeof UI !== 'undefined') {
  UI.v_tim = function () {
    const P = S.ppl || [], cand = PP.candidates(), wages = P.reduce((s, p) => s + PP.pay(p), 0);
    const areaName = p => {
      if (!p.at) return '<b class="wrn">nepriradený</b>';
      if (p.role === 'vedouci') { const l = S.locs.find(x => 'L' + x.uid === p.at); return l ? `${odvOf(l.co).e} ${odvOf(l.co).n} · ${cityOf(l.city).n}` : '–'; }
      const [c, a] = p.at.split('|'); const co = E.co(c); if (!co) return '–';
      return `${odvOf(c).e} ${UI.esc(co.name)}${p.role === 'mesto' ? ' · ' + cityOf(a).n : p.role === 'krajina' ? ' · ' + M.C[a][1] + ' ' + M.C[a][0] : ''}`;
    };
    const options = p => {
      let o = [];
      if (p.role === 'vedouci') S.locs.forEach(l => o.push(['L' + l.uid, `${odvOf(l.co).n} · ${cityOf(l.city).n}`]));
      else if (p.role === 'mesto') S.cos.forEach(co => [...new Set(E.locsOf(co.id).map(l => l.city))].forEach(c => o.push([co.id + '|' + c, `${co.name} · ${cityOf(c).n}`])));
      else if (p.role === 'krajina') S.cos.forEach(co => [...new Set(E.locsOf(co.id).map(l => cityOf(l.city).cc))].forEach(c => o.push([co.id + '|' + c, `${co.name} · ${M.C[c][0]}`])));
      else S.cos.forEach(co => o.push([co.id, co.name]));
      return `<select data-pp="${p.id}" class="ppAssign" style="margin-top:6px"><option value="">— priradiť —</option>${o.slice(0, 300).map(([v, n]) => `<option value="${v}" ${p.at === v ? 'selected' : ''}>${UI.esc(n)}</option>`).join('')}</select>`;
    };
    return `<div class="card hero"><h2>👔 Tím manažérov</h2><div class="stats">${UI.stat('Manažéri', P.length)}${UI.stat('Platy', UI.big(wages) + '/mes')}${UI.stat('Priradení', P.filter(p => p.at).length)}${UI.stat('Na školení', P.filter(p => p.train > S.day).length)}</div>
        <div class="mut sm" style="margin-top:8px">Manažéri riadia za teba. Vedúci nastaví personál v prevádzke, riaditeľ mesta aj vylepšuje prevádzky, riaditeľ krajiny otvára nové mestá a dopĺňa zásoby a CEO riadi celú firmu vrátane cien a reklamy.</div>
        <label class="f">Koľko z voľnej hotovosti môžu manažéri denne investovať</label>
        <div class="row wrapf" style="gap:6px">${D.INVEST.map(([v, n]) => `<button class="btn sm ${(S.mInvest || 0) === v ? '' : 'sec'}" data-act="ppInvest" data-a="${v}">${n}</button>`).join('')}</div></div>
      ${P.length ? `<div class="card"><h2>👥 Moji manažéri</h2><div class="list">${P.map(p => {
        const R = D.ROLES[p.role], nx = D.ROLES[D.ROLE_ORDER[D.ROLE_ORDER.indexOf(p.role) + 1]];
        return `<div class="li" style="display:block"><div class="row"><div class="ico">${R.e}</div><div class="grow"><div class="t sm">${UI.esc(p.name)}</div><div class="mut xs">${R.n} · ${areaName(p)}</div></div><div style="text-align:right"><b class="sm">${UI.big(PP.pay(p))}</b><div class="mut xs">mesačne</div></div></div>
          <div class="row sb xs mut" style="margin-top:6px"><span>💪 Schopnosti ${p.skill}</span><span>${p.mot > 60 ? '😊' : p.mot > 30 ? '😐' : '😠'} Motivácia ${Math.round(p.mot)}</span><span>${p.train > S.day ? '🎓 na školení' : '⭐ ' + p.exp + ' dní praxe'}</span></div>
          ${UI.bar(p.skill, 'ok')}${options(p)}
          <div class="row wrapf" style="gap:6px;margin-top:6px"><button class="btn sm sec" data-act="ppTrain" data-a="${p.id}" ${p.train > S.day || S.cash < PP.trainCost(p) ? 'disabled' : ''}>🎓 Školenie ${UI.big(PP.trainCost(p))}</button>
            ${nx ? `<button class="btn sm sec" data-act="ppPromo" data-a="${p.id}" ${p.skill >= nx.min ? '' : 'disabled'}>⬆️ Povýšiť${p.skill >= nx.min ? '' : ' (od ' + nx.min + ')'}</button>` : ''}
            <button class="btn sm sec" data-act="ppRaise" data-a="${p.id}">💶 +10 % plat</button><button class="btn sm sec" data-act="ppFireAsk" data-a="${p.id}">👋</button>
            ${UI.confirm === 'fire' + p.id ? `<button class="btn sm bad" data-act="ppFire" data-a="${p.id}">Prepustiť?</button>` : ''}</div></div>`;
      }).join('')}</div></div>` : ''}
      <div class="card"><h2>📋 Trh práce</h2><div class="mut sm">Uchádzači sa menia každý týždeň. Nábor stojí 2 mesačné platy. Čím je tvoje impérium väčšie, tým lepší ľudia prichádzajú.</div><div class="list">${cand.map(c => {
        const R = D.ROLES[c.role], fee = PP.wageOf(c) * 2;
        return `<div class="li"><div class="ico">${R.e}</div><div class="grow"><div class="t sm">${UI.esc(c.name)}</div><div class="mut xs">${R.n} · schopnosti ${c.skill} · ${UI.big(PP.wageOf(c))}/mes<br>${R.d}</div></div><button class="btn sm" data-act="ppHire" data-a="${c.id}" ${S.cash >= fee ? '' : 'disabled'}>${UI.big(fee)}</button></div>`;
      }).join('')}</div></div>`;
  };
  const click0 = UI.onClick, change0 = UI.onChange;
  UI.onClick = function (e) {
    const b = e.target.closest('[data-act]'); if (!b || b.disabled || !b.dataset.act.startsWith('pp')) return click0(e);
    const a = b.dataset.a; UI.confirm = null;
    switch (b.dataset.act) {
      case 'ppInvest': S.mInvest = +a; break;
      case 'ppHire': UI.msg(PP.hire(+a), '🤝 Prijatý'); break;
      case 'ppTrain': UI.msg(PP.train(+a), '🎓 Na školení'); break;
      case 'ppPromo': UI.msg(PP.promote(+a), '⬆️ Povýšený'); break;
      case 'ppRaise': PP.raise(+a); break;
      case 'ppFireAsk': UI.confirm = 'fire' + a; break;
      case 'ppFire': PP.fire(+a); break;
    }
    E.save(); UI.render(true); UI.top();
  };
  UI.onChange = function (e) {
    if (e.target.classList && e.target.classList.contains('ppAssign')) { PP.assign(+e.target.dataset.pp, e.target.value || null); S.locs.forEach(l => l.dd = null); E.save(); UI.render(true); return; }
    change0(e);
  };
}
