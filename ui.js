// TechImpérium 3.0 – obrazovky. Žiadne vyskakovacie okná: všetko je na stránkach a v paneloch.
var UI = {
  tab: 'home', city: 'michalovce', coSel: null, openCity: {}, confirm: null, foundOpen: false, last: 0, mapReady: false,

  // ---------- formát ----------
  eur(x, dec) {
    const n = Math.abs(x) < 100 && dec !== 0 ? 2 : 0;
    return (x < 0 ? '−' : '') + Math.abs(x).toLocaleString('sk-SK', { minimumFractionDigits: n, maximumFractionDigits: n }) + ' €';
  },
  big(x) {
    const a = Math.abs(x), s = x < 0 ? '−' : '';
    if (a >= 1e12) return s + (a / 1e12).toFixed(2).replace('.', ',') + ' bil €';
    if (a >= 1e9) return s + (a / 1e9).toFixed(2).replace('.', ',') + ' mld €';
    if (a >= 1e6) return s + (a / 1e6).toFixed(2).replace('.', ',') + ' mil €';
    if (a >= 1e4) return s + Math.round(a / 100) / 10 + ' tis €';
    return UI.eur(x);
  },
  num(x) { return Math.round(x).toLocaleString('sk-SK'); },
  esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); },
  $(id) { return document.getElementById(id); },
  stat(l, v, cls) { return `<div class="stat"><small>${l}</small><b class="${cls || ''}">${v}</b></div>`; },
  bar(p, cls) { return `<div class="bar ${cls || ''}"><i style="width:${clamp(p, 0, 100)}%"></i></div>`; },
  dstr(d) { const t = dateOf(d); return `${t.getDate()}. ${t.getMonth() + 1}. ${t.getFullYear()}`; },

  // ---------- štart ----------
  boot() {
    document.addEventListener('click', UI.onClick);
    document.addEventListener('change', UI.onChange);
    ['pointerdown', 'touchstart', 'scroll'].forEach(ev => document.addEventListener(ev, () => { UI.touchT = performance.now(); }, { passive: true }));
    UI.title(E.load());
  },
  title(s) {
    UI.$('app').innerHTML = `<div class="title-screen"><div class="logo-ico">🌍</div><div class="logo">TechImpérium</div>
      <div class="mut">Verzia ${D.VERSION} · Od študenta s 500 € po svetového magnáta</div>
      ${s ? `<button class="btn" data-act="continue">▶️ Pokračovať (${UI.esc(s.name)} · ${UI.big(s.cash)})</button>` : ''}
      <button class="btn ${s ? 'sec' : ''}" data-act="create">✨ Nová hra</button></div>`;
  },
  cr: { name: '', av: '🧑' },
  create() {
    const AV = ['🧑', '👨', '👩', '🧔', '👱', '🧑‍🦱', '👨‍🦰', '🧑‍💼', '😎', '🤠'];
    UI.$('app').innerHTML = `<div class="create"><h1>✨ Nová hra</h1>
      <div class="card"><div class="mentor"><div class="av">🎒</div><div><b>Máš 18 rokov, chodíš do školy a máš 500 €.</b>
      <div class="mut sm">Bývaš v Petrovciach nad Laborcom. Popri škole si otvoríš prvý malý biznis. Po maturite (30. 6. 2027) sa ti otvorí celý svet podnikania.</div></div></div></div>
      <div class="card"><label class="f">Tvoje meno</label><input type="text" id="crName" maxlength="20" placeholder="Michal" value="${UI.esc(UI.cr.name)}">
      <label class="f">Postava</label><div class="row wrapf">${AV.map(a => `<button class="round" style="${UI.cr.av === a ? 'border-color:var(--acc);background:color-mix(in srgb,var(--acc) 25%,var(--card2))' : ''}" data-act="crAv" data-a="${a}">${a}</button>`).join('')}</div></div>
      <button class="btn full" data-act="crStart">🚀 Začať</button></div>`;
  },

  startGame() {
    document.body.classList.toggle('light', !!S.light);
    UI.$('app').innerHTML = `<header id="top"><div class="tb">
        <div class="tb-sun" id="sun">☀️</div><div class="tb-date"><b id="tbDate"></b><small id="tbTime"></small></div>
        <div class="tb-cash"><b id="tbCash"></b><small id="tbNw"></small></div>
        <div class="spd" id="spd">${[0, 1, 2, 5, 10].map(s => `<button data-act="speed" data-a="${s}">${s ? s + '×' : '⏸'}</button>`).join('')}</div></div></header>
      <div id="wrap"><nav id="nav">${[['home', '🏠', 'Prehľad'], ['mapa', '🗺️', 'Mapa'], ['firmy', '🏢', 'Firmy'], ['eshop', '🛒', 'E-shop'], ['tim', '👔', 'Tím'], ['log', '📦', 'Sklady'], ['peniaze', '🏦', 'Peniaze'], ['ciele', '🏆', 'Ciele']]
        .map(([id, e, n]) => `<button data-act="tab" data-a="${id}" id="nav_${id}"><i>${e}</i>${n}<span class="dot hidden" id="dot_${id}"></span></button>`).join('')}</nav>
      <main id="main"></main></div><div id="ticker" class="hidden"></div>`;
    UI.render();
    clearInterval(UI.timer); UI.last = performance.now(); UI.timer = setInterval(UI.tick, 100);
    clearInterval(UI.saver); UI.saver = setInterval(E.save, 8000);
    if (!UI.visHook) { UI.visHook = true; document.addEventListener('visibilitychange', () => { if (!S) return; if (document.hidden) E.save(); else UI.resume(); }); }
  },
  resume() {
    if (!S || !S.savedAt) return;
    const sec = (Date.now() - S.savedAt) / 1000;
    if (sec > 90 && S.speed) { const r = E.offline(sec); if (r && r.hours > 2) { S.away = r; E.log('👋', `Kým si bol preč (${r.days} dní), firmy zarobili ${UI.eur(r.cash, 0)}.`); } }
    UI.last = performance.now();
  },
  tick() {
    const now = performance.now(), dt = Math.min(1, (now - UI.last) / 1000); UI.last = now;
    E.advance(dt); UI.top();
    UI.acc = (UI.acc || 0) + dt;
    if (UI.acc >= 1) {
      UI.acc = 0;
      const a = document.activeElement, touching = now - (UI.touchT || 0) < 900;
      if (!touching && !(a && (a.tagName === 'INPUT' || a.tagName === 'SELECT'))) UI.render(true);
      if (UI.tab === 'mapa') MAP.update();
    }
  },
  ticker(t) {
    const el = UI.$('ticker'); if (!el) return;
    el.textContent = t; el.classList.remove('hidden'); clearTimeout(UI.tkT); UI.tkT = setTimeout(() => el.classList.add('hidden'), 3500);
  },
  top() {
    const dt = dateOf(S.day), h = Math.floor(S.hour), mi = Math.floor((S.hour - h) * 6) * 10;
    UI.$('tbDate').textContent = `${D.DAYS[(dt.getDay() + 6) % 7]} ${dt.getDate()}. ${D.MONTHS[dt.getMonth()]} ${dt.getFullYear()}`;
    UI.$('tbTime').textContent = `${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')} · ${h >= OPEN_H && h < CLOSE_H ? 'otvorené' : 'zatvorené'}`;
    UI.$('sun').textContent = h < 6 || h >= 20 ? '🌙' : h < 8 ? '🌅' : h >= 18 ? '🌇' : '☀️';
    document.body.classList.toggle('night', h < 6 || h >= 20);
    const c = UI.$('tbCash'); c.textContent = UI.big(S.cash); c.className = S.cash < 0 ? 'neg' : '';
    UI.$('tbNw').textContent = 'majetok ' + UI.big(E.netWorth());
    UI.$('spd').querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.a === S.speed));
    UI.$('dot_home').classList.toggle('hidden', !(S.inbox.length || UI.alerts().length));
  },

  // ---------- upozornenia ----------
  alerts() {
    const a = [];
    if (S.cash < 0) a.push(['bad', '💸', `Čerpáš kontokorent (${UI.big(-S.cash)}), úrok 12 %. Zváž úver alebo predaj stratových prevádzok.`, 'peniaze']);
    if (S.taxDue) a.push(['warn', '🧾', `Zaplať daň ${UI.eur(S.taxDue.amt, 0)} do ${UI.dstr(S.taxDue.due)}.`, 'peniaze']);
    if (!S.auto.restock) S.cos.forEach(co => {
      const ls = E.locsOf(co.id), out = ls.filter(l => l.y && l.y.out).length;
      if (out) a.push(['warn', '📦', `${co.name}: v ${out} prevádzkach chýbal tovar. Doplň zásoby.`, 'firmy', co.id]);
    });
    S.cos.forEach(co => { const es = co.es; if (es && es.lvl && es.y && es.y.lost > 2) a.push(['warn', '🛒', `${co.name}: e-shop zrušil ${UI.num(es.y.lost)} objednávok – doplň expedičný sklad alebo zvýš úroveň e-shopu.`, 'eshop', co.id]); });
    if (!S.auto.hr) S.cos.forEach(co => {
      const ls = E.locsOf(co.id).filter(l => l.y && l.y.want > 5 && l.y.served / l.y.want < 0.85 && !l.y.out);
      if (ls.length) a.push(['warn', '👥', `${co.name}: ${ls.length} prevádzok nestíha zákazníkov – prijmi ľudí.`, 'firmy', co.id]);
    });
    return a;
  },

  // ---------- render ----------
  render(soft) {
    const m = UI.$('main'); if (!m) return;
    document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b.dataset.a === UI.tab));
    if (UI.tab === 'mapa') {
      if (!UI.$('mapWrap')) { m.innerHTML = `<div class="card" style="padding:0;overflow:hidden"><div id="mapWrap"></div>
          <div class="row wrapf" style="gap:6px;padding:8px"><button class="btn sm sec" data-act="mapZoom" data-a="sk">🇸🇰 Slovensko</button><button class="btn sm sec" data-act="mapZoom" data-a="cee">🇨🇿 Susedia</button><button class="btn sm sec" data-act="mapZoom" data-a="eu">🇪🇺 Európa</button><button class="btn sm sec" data-act="mapZoom" data-a="svet">🌍 Svet</button></div></div><div id="mapPanel"></div>`; MAP.init(); }
      UI.$('mapPanel').innerHTML = UI.v_cityPanel();
      return;
    }
    MAP.destroy();
    const y = window.scrollY;
    m.innerHTML = UI['v_' + UI.tab]();
    if (soft) window.scrollTo(0, y);
  },

  // ================= PREHĽAD =================
  v_home() {
    const nw = E.netWorth(), y = S.yesterday || { rev: 0, profit: 0 }, al = UI.alerts();
    const cities = new Set(S.locs.map(l => l.city)), countries = new Set([...cities].map(c => cityOf(c).cc));
    let guide = '';
    if (!S.cos.length) guide = `<div class="card warnc"><div class="mentor"><div class="av">💡</div><div><b>Prvý krok</b><div class="mut sm">Choď na <b>🗺️ Mapu</b>, vyber mesto (odporúčam Michalovce – Petrovce sú malá dedina) a založ si študentský biznis za pár stoviek eur.</div>
      <button class="btn sm" style="margin-top:8px" data-act="tab" data-a="mapa">🗺️ Otvoriť mapu</button></div></div></div>`;
    else if (S.school) guide = `<div class="card"><div class="mentor"><div class="av">🎒</div><div><b>Si študent</b><div class="mut sm">Do maturity (${UI.dstr(SCHOOL_END)}) môžeš mať max 2 prevádzky do 3. úrovne a pracuješ len na polovicu. Šetri na prvú poriadnu firmu!</div>${UI.bar(S.day / SCHOOL_END * 100)}</div></div></div>`;
    return `${guide}
      <div class="card hero"><div class="row"><div class="ico" style="font-size:26px;width:50px;height:50px">${S.av}</div><div class="grow"><div class="t">${UI.esc(S.name)}</div>
        <div class="mut sm">${S.school ? 'Študent' : S.cos.length > 3 ? 'Majiteľ holdingu' : 'Podnikateľ'} · ${S.cos.length} firiem · ${S.locs.length} prevádzok · ${cities.size} miest · ${countries.size} krajín</div></div></div>
        <div class="mut sm" style="margin-top:12px">Čistý majetok</div><div class="big">${UI.big(nw)}</div>${UI.chart()}
        <div class="stats" style="margin-top:10px">${UI.stat('Hotovosť', UI.big(S.cash), S.cash < 0 ? 'neg' : '')}${UI.stat('Dnes tržby', UI.big(S.today.rev))}${UI.stat('Včera zisk', UI.big(y.profit), y.profit < 0 ? 'neg' : 'pos')}${UI.stat('Ekonomika', S.econ.recess ? '📉 recesia' : S.econ.cycle > 1.05 ? '📈 boom' : '➖ stabilná', S.econ.recess ? 'neg' : '')}</div></div>
      ${S.inbox.length ? `<div class="card warnc"><h2>📬 Rozhodnutia (${S.inbox.length})</h2><div class="mut xs">Ak nerozhodneš do 5 dní, vyberie sa posledná možnosť.</div>${S.inbox.map(x => {
        const l = S.locs.find(z => z.uid === x.loc); if (!l) return '';
        return `<div class="li" style="display:block"><div class="t">${x.ev.e} ${x.ev.t}</div><div class="mut xs">${odvOf(l.co).e} ${odvOf(l.co).n} · ${cityOf(l.city).n} · ${x.ev.d}</div>
          <div class="btns" style="margin-top:6px">${x.ev.a.map((c, i) => `<button class="btn sm ${i ? 'sec' : ''}" data-act="decide" data-a="${x.id}" data-b="${i}">${c.n.replace('{X}', UI.eur(-(c.cash || 0) * Math.min(x.k, 200), 0))}</button>`).join('')}</div></div>`;
      }).join('')}</div>` : ''}
      ${al.length ? `<div class="card"><h2>🔔 Upozornenia</h2><div class="list">${al.slice(0, 8).map(x => `<button class="li" style="width:100%;text-align:left" data-act="goAlert" data-a="${x[3]}" data-b="${x[4] || ''}"><div class="ico">${x[1]}</div><div class="grow sm">${x[2]}</div><span class="mut">›</span></button>`).join('')}</div></div>` : ''}
      ${S.cos.length ? `<div class="card"><h2>🏢 Moje firmy</h2><div class="list">${S.cos.map(co => {
        const o = odvOf(co.id), ls = E.locsOf(co.id), p = ls.reduce((s, l) => s + (l.y ? l.y.profit : 0), 0);
        return `<button class="li" style="width:100%;text-align:left" data-act="openCo" data-a="${co.id}"><div class="ico">${o.e}</div><div class="grow"><div class="t">${UI.esc(co.name)}</div><div class="mut xs">${ls.length} prevádzok · ${new Set(ls.map(l => l.city)).size} miest</div></div>
          <div style="text-align:right"><b class="${p < 0 ? 'neg' : 'pos'}">${UI.big(p)}</b><div class="mut xs">včera</div></div></button>`;
      }).join('')}</div></div>` : ''}
      <div class="card"><h2>📜 Denník</h2><div class="list">${S.log.slice(0, 25).map(l => `<div class="li sm"><span>${l.e}</span><div class="grow">${UI.esc(l.t)}</div><span class="mut xs">${dateOf(l.d).getDate()}.${dateOf(l.d).getMonth() + 1}.</span></div>`).join('')}</div></div>`;
  },
  chart() {
    const h = S.hist.slice(-365); if (h.length < 3) return '';
    const v = h.map(x => x.nw), mn = Math.min(...v), mx = Math.max(...v), W = 320, H = 60;
    const pts = v.map((x, i) => `${(i / (v.length - 1) * W).toFixed(1)},${(H - (x - mn) / Math.max(1, mx - mn) * (H - 6) - 3).toFixed(1)}`).join(' ');
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:60px;margin-top:6px"><polyline points="${pts}" fill="none" stroke="var(--acc)" stroke-width="2" vector-effect="non-scaling-stroke"/></svg><div class="row sb mut xs"><span>pred ${h.length} dňami</span><span>dnes</span></div>`;
  },

  // ================= MAPA / MESTO =================
  v_cityPanel() {
    const c = cityOf(UI.city), k = ctry(UI.city), open = E.cityOpen(UI.city), reg = M.REG[k.reg];
    const mine = S.locs.filter(l => l.city === UI.city), whs = E.whIn(UI.city);
    const sel = `<select id="citySel">${Object.keys(M.REG).map(r => `<optgroup label="${M.REG[r].n}">${M.CITIES.filter(x => M.C[x[2]][2] === r).sort((a, b) => b[5] - a[5]).map(x => `<option value="${x[0]}" ${x[0] === UI.city ? 'selected' : ''}>${M.C[x[2]][1]} ${x[1]}${S.locs.some(l => l.city === x[0]) ? ' ✅' : ''}</option>`).join('')}</optgroup>`).join('')}</select>`;
    let h = `<div class="card">${sel}<h2 style="margin-top:10px">${k.flag} ${c.n}</h2>
      <div class="stats">${UI.stat('Obyvatelia', UI.num(c.pop * 1000))}${UI.stat('Veľkosť trhu', '×' + E.cityF(UI.city).toFixed(1))}${UI.stat('Ceny', '×' + k.price.toFixed(2))}${UI.stat('Mzdy', '×' + E.wageF(UI.city).toFixed(2))}</div>
      ${open ? '' : `<div class="badge bad" style="margin-top:10px">🔒 ${reg.n} sa odomkne pri čistom majetku ${UI.big(reg.nw)}</div>`}</div>`;
    if (mine.length) h += `<div class="card"><h2>📍 Moje prevádzky tu (${mine.length})</h2><div class="list">${mine.slice(0, 30).map(l => UI.locRow(l)).join('')}</div></div>`;
    if (open) {
      // otvoriť ďalšiu prevádzku existujúcej firmy
      if (S.cos.length) h += `<div class="card"><h2>➕ Otvoriť prevádzku</h2><div class="list">${S.cos.map(co => {
        const o = odvOf(co.id), why = E.canOpen(co.id, UI.city), cost = E.openCost(co.id, UI.city);
        return `<div class="li"><div class="ico">${o.e}</div><div class="grow"><div class="t sm">${UI.esc(co.name)}</div><div class="mut xs">${E.locsOf(co.id, UI.city).length}/${E.maxLocs(UI.city)} v meste${why && why !== 'málo peňazí' ? ' · ' + why : ''}</div></div>
          <button class="btn sm" data-act="openLoc" data-a="${co.id}" ${why ? 'disabled' : ''}>${UI.big(cost)}</button></div>`;
      }).join('')}</div></div>`;
      // založiť novú firmu
      h += `<div class="card"><div class="row sb"><h2>🏢 Založiť novú firmu tu</h2><button class="btn sm sec" data-act="toggleFound">${UI.foundOpen ? 'Skryť' : 'Zobraziť'}</button></div>
        ${UI.foundOpen ? D.GROUPS.map(g => {
          const list = D.ODV.filter(o => o.g === g[0]); return `<h3>${g[2]} ${g[1]}</h3>` + list.map(o => {
            const why = E.canFound(o) || E.canOpen(o.id, UI.city), cost = E.openCost(o.id, UI.city), owned = !!E.co(o.id);
            return `<div class="li" ${owned ? 'style="opacity:.5"' : ''}><div class="ico">${o.e}</div><div class="grow"><div class="t sm">${o.n} <span class="badge">${D.TIER[o.tier].n}</span></div><div class="mut xs">${o.d}${why && why !== 'málo peňazí' ? ' · <b>' + why + '</b>' : ''}</div></div>
              <button class="btn sm" data-act="found" data-a="${o.id}" ${why ? 'disabled' : ''}>${owned ? '✓' : UI.big(cost)}</button></div>`;
          }).join('');
        }).join('') : '<div class="mut sm">30 odvetví – od Bazošu po vesmírnu firmu.</div>'}</div>`;
      // sklady
      h += `<div class="card"><h2>🏬 Sklady v meste</h2>${whs.length ? `<div class="list">${whs.map(w => UI.whRow(w)).join('')}</div>` : '<div class="mut sm">Bez skladu máš 7 dní zásob v prevádzkach a nakupuješ drahšie u lokálneho veľkoobchodu.</div>'}
        <div class="list" style="margin-top:6px">${D.WH_ORDER.filter(t => !whs.some(w => w.type === t)).map(t => {
          const W = D.WH[t], cost = E.whCost(UI.city, t), dcBlock = t === 'dc' && E.dcFor(UI.city);
          return `<div class="li"><div class="ico">${W.e}</div><div class="grow"><div class="t sm">${W.n}</div><div class="mut xs">${W.d} · nájom ${UI.eur(W.rent * E.rentF(UI.city), 0)}/mes${dcBlock ? ' · <b>v krajine už máš DC</b>' : ''}</div></div>
            <button class="btn sm" data-act="buildWh" data-a="${t}" ${S.cash >= cost && !dcBlock && !S.school ? '' : 'disabled'}>${UI.big(cost)}</button></div>`;
        }).join('')}</div></div>`;
    }
    return h;
  },
  locRow(l) {
    const o = odvOf(l.co), y = l.y || { rev: 0, profit: 0, want: 0, served: 0 }, nx = l.lvl < 9 ? E.lvlCost(l) : 0, rec = E.recStaff(l);
    return `<div class="li" style="display:block"><div class="row"><div class="ico">${o.e}</div><div class="grow"><div class="t sm">${o.n} · ${cityOf(l.city).n}${l.founder ? ' 🏠' : ''}</div>
        <div class="mut xs">${D.lvName(o, l.lvl)} (${l.lvl + 1}/10) · ❤️ ${Math.round(l.rep)} · ${y.served}/${y.want} zák. · zisk <b class="${y.profit < 0 ? 'neg' : 'pos'}">${UI.big(y.profit)}</b>/deň${y.out ? ' · <b class="wrn">chýbal tovar</b>' : ''}</div></div></div>
      <div class="row wrapf" style="gap:6px;margin-top:6px">
        ${S.auto.hr ? `<span class="badge ok">👥 ${l.staff} (HR)</span>` : `<button class="btn sm sec" data-act="staff" data-a="${l.uid}" data-b="-1" ${l.staff ? '' : 'disabled'}>➖</button><span class="badge">${o.staff[1]} ${l.staff}${rec !== l.staff ? ' → ' + rec : ''}</span><button class="btn sm sec" data-act="staff" data-a="${l.uid}" data-b="1">➕</button>${rec !== l.staff ? `<button class="btn sm ok" data-act="staffRec" data-a="${l.uid}">✅ ${rec}</button>` : ''}`}
        ${nx ? `<button class="btn sm" data-act="lvl" data-a="${l.uid}" ${S.cash >= nx ? '' : 'disabled'}>⬆️ ${UI.big(nx)}</button>` : '<span class="badge ok">👑 max</span>'}
        ${l.founder ? '' : `<button class="btn sm sec" data-act="sellAsk" data-a="${l.uid}">💼</button>`}
        ${UI.confirm === 'sell' + l.uid ? `<button class="btn sm bad" data-act="sell" data-a="${l.uid}">Predať za ${UI.big(l.inv * 0.5)}?</button>` : ''}</div></div>`;
  },
  whRow(w) {
    const W = D.WH[w.type], A = D.WH_AUTO[w.auto], nx = D.WH_AUTO[w.auto + 1], c = E.whAutoCost(w);
    return `<div class="li"><div class="ico">${W.e}</div><div class="grow"><div class="t sm">${W.n} · ${cityOf(w.city).n}</div><div class="mut xs">${A.e} ${A.n} (manipulácia ${(A.handle * 100).toFixed(1)} %)</div></div>
      ${nx ? `<button class="btn sm sec" data-act="whAuto" data-a="${w.uid}" ${S.cash >= c ? '' : 'disabled'}>${nx.e} ${UI.big(c)}</button>` : '<span class="badge ok">🤖 max</span>'}</div>`;
  },

  // ================= FIRMY =================
  v_firmy() {
    if (!S.cos.length) return `<div class="card"><h2>🏢 Zatiaľ nemáš firmu</h2><div class="mut sm">Na mape vyber mesto a založ si prvý biznis.</div><button class="btn sm" style="margin-top:8px" data-act="tab" data-a="mapa">🗺️ Na mapu</button></div>`;
    if (!UI.coSel || !E.co(UI.coSel)) UI.coSel = S.cos[0].id;
    const co = E.co(UI.coSel), o = odvOf(co.id), ls = E.locsOf(co.id);
    const y = ls.reduce((s, l) => { const t = l.y || {}; s.rev += t.rev || 0; s.profit += t.profit || 0; s.want += t.want || 0; s.served += t.served || 0; return s; }, { rev: 0, profit: 0, want: 0, served: 0 });
    const q = E.quoteCo(co.id), cities = [...new Set(ls.map(l => l.city))];
    const lvlAll = ls.filter(l => l.lvl < 9).reduce((s, l) => s + E.lvlCost(l), 0);
    const recAll = ls.filter(l => E.recStaff(l) !== l.staff).length;
    const byCity = cities.map(c => ({ c, ls: ls.filter(l => l.city === c) })).map(x => ({ ...x, p: x.ls.reduce((s, l) => s + (l.y ? l.y.profit : 0), 0) })).sort((a, b) => b.p - a.p);
    return `<div class="tabs">${S.cos.map(c => `<button class="${c.id === co.id ? 'on' : ''}" data-act="pickCo" data-a="${c.id}">${odvOf(c.id).e} ${UI.esc(c.name)}</button>`).join('')}</div>
      <div class="card hero"><div class="row"><div class="ico" style="font-size:24px">${o.e}</div><div class="grow"><div class="t">${UI.esc(co.name)}</div><div class="mut sm">${o.n} · ${D.TIER[o.tier].n} · ${ls.length} prevádzok v ${cities.length} mestách</div></div></div>
        <div class="stats" style="margin-top:10px">${UI.stat('Včera tržby', UI.big(y.rev))}${UI.stat('Včera zisk', UI.big(y.profit), y.profit < 0 ? 'neg' : 'pos')}${UI.stat('Zákazníci', UI.num(y.served) + ' / ' + UI.num(y.want))}${UI.stat('Hodnota investícií', UI.big(co.inv))}</div></div>
      <div class="card"><h2>⚡ Hromadné akcie</h2><div class="btns">
        ${o.stock !== 'none' ? `<button class="btn sm" data-act="restockCo" data-a="${co.id}" ${q > 0 ? '' : 'disabled'}>🚚 Doplniť zásoby ${q > 0 ? UI.big(q) : '(plné)'}</button>` : ''}
        ${!S.auto.hr && recAll ? `<button class="btn sm ok" data-act="staffAll" data-a="${co.id}">👥 Personál všade podľa odporúčania (${recAll})</button>` : ''}
        ${lvlAll ? `<button class="btn sm sec" data-act="lvlAll" data-a="${co.id}" ${S.cash >= lvlAll ? '' : 'disabled'}>⬆️ Všetky o úroveň ${UI.big(lvlAll)}</button>` : ''}
        <button class="btn sm sec" data-act="expand" data-a="${co.id}">🗺️ Rozšíriť do 5 najväčších miest</button></div>
        <div class="mut xs" style="margin-top:6px">${o.stock === 'none' ? 'Táto firma predáva služby – nepotrebuje sklad.' : 'Zásoby: ' + ({ dc: 'z distribučného centra', velko: 'z veľkoobchodného skladu', local: 'u lokálneho veľkoobchodu (+8 %)' })[E.source(co.id, cities[0] || UI.city).type] + '.'}${S.auto.restock ? ' Dopĺňa logistický manažér.' : ''}</div></div>
      <div class="card"><h2>🏷️ Ceny ${S.auto.price ? '<span class="badge ok">AUTO</span>' : ''}</h2><div class="row wrapf" style="gap:6px">${D.PRICE_ORDER.map(k => `<button class="btn sm ${co.mode === k ? '' : 'sec'}" data-act="mode" data-a="${k}" ${S.auto.price ? 'disabled' : ''}>${D.PRICE[k].e} ${D.PRICE[k].n}</button>`).join('')}</div>
        <div class="list" style="margin-top:8px">${o.prod.map((p, i) => `<div class="li sm" ${p.lvl > 1 + Math.max(0, ...ls.map(l => l.lvl)) ? 'style="opacity:.45"' : ''}><span>${p.e}</span><div class="grow">${p.n} ${co.trend[i] > 1.15 ? '🔥' : co.trend[i] < 0.85 ? '❄️' : ''}<div class="mut xs">${p.lvl > 1 ? 'od ' + p.lvl + '. úrovne · ' : ''}${p.svc ? 'služba' : 'nákup ' + UI.eur(E.unitCost(co, p, 'michalovce'))}</div></div><b>${UI.eur(E.price(co, p, 'michalovce'))}</b></div>`).join('')}</div>
        <div class="mut xs">Ceny pre Slovensko, v zahraničí sa prepočítajú podľa cenovej hladiny.</div></div>
      <div class="card"><h2>🔧 Vylepšenia firmy</h2><div class="list">${D.UPG.map(u => {
        const own = co.upg.includes(u[0]), c = E.upgCost(co, u), eff = Object.entries(u[4]).map(([k, v]) => ({ dem: `+${v * 100}% zákazníkov`, cap: `+${v * 100}% kapacita`, price: `+${v * 100}% ceny`, rep: `+${v} reputácia`, buy: `${v * 100}% nákup` })[k]).join(', ');
        return `<div class="li"><div class="ico">${u[2]}</div><div class="grow"><div class="t sm">${u[1]}</div><div class="mut xs">${eff}</div></div>${own ? '<span class="badge ok">✓</span>' : `<button class="btn sm" data-act="upg" data-a="${u[0]}" ${S.cash >= c ? '' : 'disabled'}>${UI.big(c)}</button>`}</div>`;
      }).join('')}</div></div>
      <div class="card"><h2>📍 Prevádzky podľa miest</h2><div class="list">${byCity.slice(0, UI.showAll ? 999 : 15).map(x => {
        const exp = UI.openCity[co.id] === x.c;
        return `<button class="li" style="width:100%;text-align:left" data-act="expCity" data-a="${x.c}"><div class="ico">${ctry(x.c).flag}</div><div class="grow"><div class="t sm">${cityOf(x.c).n}</div><div class="mut xs">${x.ls.length} prevádzok · úrovne ${x.ls.map(l => l.lvl + 1).join(', ')}</div></div><b class="${x.p < 0 ? 'neg' : 'pos'}">${UI.big(x.p)}</b><span class="mut">${exp ? '▾' : '›'}</span></button>
          ${exp ? x.ls.map(l => UI.locRow(l)).join('') : ''}`;
      }).join('')}</div>${byCity.length > 15 ? `<button class="btn sm sec full" style="margin-top:8px" data-act="showAll">${UI.showAll ? 'Menej' : 'Zobraziť všetkých ' + byCity.length + ' miest'}</button>` : ''}</div>`;
  },

  // ================= E-SHOP =================
  v_eshop() {
    if (!S.cos.length) return `<div class="card"><h2>🛒 E-shop</h2><div class="mut sm">Najprv si založ firmu na mape.</div></div>`;
    if (!UI.coSel || !E.co(UI.coSel)) UI.coSel = S.cos[0].id;
    const co = E.co(UI.coSel), o = odvOf(co.id), es = ES.of(co), L = D.ES.LV[es.lvl], nx = D.ES.LV[es.lvl + 1], c = ES.lvlCost(co), y = es.y;
    const tabs = `<div class="tabs">${S.cos.map(x => `<button class="${x.id === co.id ? 'on' : ''}" data-act="pickCoEs" data-a="${x.id}">${odvOf(x.id).e} ${UI.esc(x.name)}${x.es && x.es.lvl ? ' 🛒' : ''}</button>`).join('')}</div>`;
    if (!es.lvl) return tabs + `<div class="card hero"><h2>🛒 ${UI.esc(co.name)} zatiaľ nepredáva online</h2><div class="mut sm">E-shop predáva zo skladu jedného mesta po celej krajine – bez nájmu ďalších prevádzok. Návštevnosť rastie s počtom tvojich prevádzok, reputáciou a reklamou.</div>
      <button class="btn full" style="margin-top:10px" data-act="esUp" ${S.cash >= c ? '' : 'disabled'}>🚀 ${nx.n} – ${UI.big(c)}</button></div>`;
    const stars = '★'.repeat(Math.round(es.rating)) + '☆'.repeat(5 - Math.round(es.rating));
    const cities = [...new Set(E.locsOf(co.id).map(l => l.city))];
    const hasGoods = o.prod.some(p => !p.svc);
    return tabs + `<div class="card hero"><div class="row sb"><h2>🛒 ${L.n}</h2><span class="stars">${stars}</span></div>
        <div class="stats">${UI.stat('Návštevy včera', UI.num(y ? y.visits : 0))}${UI.stat('Objednávky', UI.num(y ? y.orders : 0) + (y && y.lost ? ` <small class="neg">−${UI.num(y.lost)}</small>` : ''))}${UI.stat('Tržby', UI.big(y ? y.rev : 0))}${UI.stat('Zisk po reklame', UI.big(y ? y.profit : 0), y && y.profit < 0 ? 'neg' : 'pos')}</div>
        <div class="mut xs" style="margin-top:6px">Konverzia ${(ES.conv(co) * 100).toFixed(2)} % · kapacita ${UI.num(L.cap)} objednávok/deň · hodnotenie ${es.rating.toFixed(1)}/5${y && y.lost ? ' · <b class="wrn">objednávky zrušené – chýbal tovar alebo kapacita</b>' : ''}</div>
        ${nx ? `<button class="btn full" style="margin-top:10px" data-act="esUp" ${S.cash >= c ? '' : 'disabled'}>⬆️ ${nx.n} – ${UI.big(c)}</button>` : '<div class="badge ok" style="margin-top:8px">🌍 Maximálna úroveň</div>'}</div>
      ${hasGoods ? `<div class="card"><h2>🏬 Expedičný sklad</h2><div class="mut sm">Odtiaľto sa posielajú objednávky. Doplň tu zásoby alebo postav distribučné centrum.</div>
        <select id="esHub" style="margin-top:8px">${cities.map(x => `<option value="${x}" ${x === es.hub ? 'selected' : ''}>${ctry(x).flag} ${cityOf(x).n}</option>`).join('')}</select>
        ${(() => { const q = E.quote(co.id, es.hub).cost; return `<button class="btn sm full" style="margin-top:8px" data-act="esRestock" ${q > 0 ? '' : 'disabled'}>🚚 Doplniť sklad ${q > 0 ? UI.big(q) : '(plný)'}</button>`; })()}</div>` : ''}
      <div class="card"><h2>📣 Marketing ${S.auto.price ? `<button class="btn sm ${es.autoAds ? 'ok' : 'sec'}" data-act="esAuto">${es.autoAds ? '🤖 AUTO zapnuté' : '🤖 Auto rozpočet'}</button>` : ''}</h2>
        <div class="mut sm">Denný rozpočet na kanál. Viac peňazí = viac návštev, ale každé ďalšie euro prináša menej.</div>
        <div class="list">${D.ES.CH.map(ch => { const b = es.bud[ch.id] || 0, v = ES.paid(co, ch); return `<div class="li" style="display:block"><div class="row sb"><span class="t sm">${ch.e} ${ch.n}</span><span class="mut xs">${b ? '≈ ' + UI.num(v) + ' návštev/deň' : 'vypnuté'}</span></div>
          <div class="row wrapf" style="gap:4px;margin-top:6px">${D.ES.BUDGETS.map(x => `<button class="btn sm ${b === x ? '' : 'sec'}" data-act="esBud" data-a="${ch.id}" data-b="${x}" ${es.autoAds ? 'disabled' : ''}>${x ? UI.big(x) : 'Vyp.'}</button>`).join('')}</div></div>`; }).join('')}</div>
        <div class="mut xs" style="margin-top:6px">Včera minuté na reklamu: ${UI.big(y ? y.ads : 0)} · organické návštevy ≈ ${UI.num(ES.organic(co))}/deň</div></div>
      ${hasGoods ? `<div class="card"><h2>🚚 Doprava</h2><div class="list">${D.ES.COURIER.map(k => { const dis = k.need === 'truck' && !S.trucks; return `<button class="li" style="width:100%;text-align:left;${dis ? 'opacity:.45' : ''}" data-act="esCourier" data-a="${k.id}" ${dis ? 'disabled' : ''}><div class="ico">${k.e}</div><div class="grow"><div class="t sm">${k.n} ${es.courier === k.id ? '<span class="badge ok">✓</span>' : ''}</div><div class="mut xs">${UI.eur(k.cost)}/balík · ${k.d}</div></div></button>`; }).join('')}</div>
        <label class="row" style="margin-top:8px;gap:8px"><input type="checkbox" id="esFree" ${es.free ? 'checked' : ''}><span class="sm">Doprava zadarmo (+25 % objednávok, dopravu platíš ty)</span></label></div>` : ''}
      <div class="card"><h2>🎧 Zákaznícka podpora a reklamácie</h2><div class="stats">${UI.stat('Operátori', es.support)}${UI.stat('Tikety včera', UI.num(y ? y.tickets : 0))}${UI.stat('Vybavia', UI.num(es.support * 70) + '/deň')}${UI.stat('Vrátenia', UI.big(y ? y.ret : 0))}</div>
        <div class="row" style="gap:8px;margin-top:8px"><button class="btn sec" data-act="esSup" data-a="-1" ${es.support ? '' : 'disabled'}>➖</button><div class="grow" style="text-align:center"><b>${es.support}</b> operátorov (1 100 €/mes)</div><button class="btn" data-act="esSup" data-a="1">➕</button></div>
        ${y && y.tickets > es.support * 70 ? `<button class="btn sm ok full" style="margin-top:8px" data-act="esSupRec">✅ Nastaviť na ${Math.ceil(y.tickets / 70)} operátorov</button>` : ''}
        <div class="mut xs" style="margin-top:6px">Nevybavené tikety a zrušené objednávky znižujú hodnotenie, a tým aj konverziu.</div></div>`;
  },

  // ================= LOGISTIKA =================
  v_log() {
    const dcs = S.wh.filter(w => w.type === 'dc');
    return `<div class="card hero"><h2>📦 Logistika</h2><div class="stats">${UI.stat('Sklady', S.wh.length)}${UI.stat('Distribučné centrá', dcs.length)}${UI.stat('Kamióny', S.trucks)}${UI.stat('Na ceste', S.ships.length + ' zásielok')}</div>
        <div class="mut sm" style="margin-top:8px">Bez skladov nakupuješ u lokálnych veľkoobchodov o 8 % drahšie. Veľkoobchodný sklad zlacní nákup v meste, distribučné centrum zásobuje kamiónmi celú krajinu o 10 % lacnejšie.</div>
        <div class="btns"><button class="btn sm" data-act="restockAll" ${S.cos.length ? '' : 'disabled'}>🚚 Doplniť všetky firmy</button><button class="btn sm sec" data-act="tab" data-a="mapa">🗺️ Postaviť sklad na mape</button></div></div>
      <div class="card"><h2>🚛 Vlastná flotila</h2><div class="mut sm">Externý dopravca stojí ${UI.eur(D.TRUCK.km * 2)}/km. S vlastnými kamiónmi len ${UI.eur(D.TRUCK.km)}/km. Údržba 1 500 €/mes za kamión.</div>
        <button class="btn sm" style="margin-top:8px" data-act="truck" ${S.cash >= D.TRUCK.cost * S.econ.infl && !S.school ? '' : 'disabled'}>🚛 Kúpiť kamión – ${UI.big(D.TRUCK.cost * S.econ.infl)}</button></div>
      <div class="card"><h2>🏬 Moje sklady</h2>${S.wh.length ? `<div class="list">${S.wh.map(w => UI.whRow(w)).join('')}</div>` : '<div class="mut sm">Zatiaľ žiadne. Sklad postavíš na mape v ľubovoľnom meste.</div>'}</div>
      <div class="card"><h2>🛣️ Zásielky na ceste</h2>${S.ships.length ? `<div class="list">${S.ships.slice(0, 30).map(s => {
        const now = S.day * 24 + S.hour, p = (now - s.dep) / Math.max(1, s.arr - s.dep) * 100;
        return `<div class="li" style="display:block"><div class="row sb sm"><span>🚛 ${odvOf(s.co).e} ${cityOf(s.from).n} → ${cityOf(s.to).n}</span><b>${UI.big(s.value)}</b></div>${UI.bar(p, 'ok')}</div>`;
      }).join('')}</div>` : '<div class="mut sm">Žiadne kamióny na ceste. Zásielky jazdia z distribučných centier.</div>'}</div>
      <div class="card"><h2>📋 Potreba zásob podľa firiem</h2><div class="list">${S.cos.filter(co => odvOf(co.id).stock !== 'none').map(co => { const q = E.quoteCo(co.id); return `<div class="li"><div class="ico">${odvOf(co.id).e}</div><div class="grow sm">${UI.esc(co.name)}</div><button class="btn sm ${q ? '' : 'sec'}" data-act="restockCo" data-a="${co.id}" ${q ? '' : 'disabled'}>${q ? UI.big(q) : 'plné'}</button></div>`; }).join('') || '<div class="mut sm">–</div>'}</div></div>`;
  },

  // ================= PENIAZE =================
  v_peniaze() {
    const lim = E.loanLimit(), free = Math.max(0, lim - S.loan), m = S.month, nf = Math.max(1, S.cos.length);
    return `<div class="card hero"><h2>🏦 Banka</h2><div class="stats">${UI.stat('Hotovosť', UI.big(S.cash), S.cash < 0 ? 'neg' : '')}${UI.stat('Úver (8 %)', UI.big(S.loan))}${UI.stat('Limit úveru', UI.big(lim))}${UI.stat('Kontokorent (12 %)', UI.big(E.overdraft()))}</div>
        <div class="btns">${[1000, 5000, 25000, 100000, 1e6, 1e7, 1e8].filter(x => x <= free).slice(-4).map(x => `<button class="btn sm" data-act="borrow" data-a="${x}">+ ${UI.big(x)}</button>`).join('') || '<span class="mut sm">Bez voľného limitu.</span>'}</div>
        ${S.loan > 0 ? `<div class="btns"><button class="btn sm sec" data-act="repay" data-a="all">Splatiť úver</button></div>` : ''}
        <div class="mut xs" style="margin-top:6px">Kontokorent automaticky pokryje nákup tovaru, keď ti chýba hotovosť.</div></div>
      <div class="card ${S.taxDue ? 'warnc' : ''}"><h2>🧾 Dane a odvody</h2>${S.auto.acc ? '<div class="mut sm">Všetko platí účtovná firma automaticky.</div>' : S.taxDue ? `<div>Daň za ${S.taxDue.label}: <b>${UI.eur(S.taxDue.amt, 0)}</b> · termín ${UI.dstr(S.taxDue.due)}</div><button class="btn full" style="margin-top:8px" data-act="payTax" ${S.cash >= S.taxDue.amt ? '' : 'disabled'}>Zaplatiť</button>` : '<div class="mut sm">Všetko zaplatené.</div>'}
        <div class="mut xs" style="margin-top:6px">Daň zo zisku 15 % (nad 100 000 € ročne 21 %). Odvody 36,2 % sú v mzdách. DPH 23 % platia zákazníci navyše – odvádza sa automaticky. ${S.school ? '' : 'Tvoje odvody živnostníka 420 €/mes.'}</div></div>
      <div class="card"><h2>📊 Tento mesiac</h2><div class="stats">${UI.stat('Tržby', UI.big(m.rev))}${UI.stat('Tovar', UI.big(m.cogs))}${UI.stat('Prevádzka, mzdy, réžia', UI.big(m.fixed))}${UI.stat('Zisk', UI.big(m.rev - m.cogs - m.fixed), m.rev - m.cogs - m.fixed < 0 ? 'neg' : 'pos')}</div>
        <div class="mut xs" style="margin-top:6px">Réžia centrály: ${(E.overhead() * 100).toFixed(1)} % z tržieb (rastie s počtom prevádzok).</div>
        ${S.months.length ? `<div class="scroll-x" style="margin-top:8px"><table><tr><th>Mesiac</th><th>Tržby</th><th>Zisk</th><th>Daň</th></tr>${S.months.slice(0, 12).map(x => `<tr><td>${x.label}</td><td>${UI.big(x.rev)}</td><td class="${x.profit < 0 ? 'neg' : 'pos'}">${UI.big(x.profit)}</td><td>${UI.big(x.tax)}</td></tr>`).join('')}</table></div>` : ''}</div>
      <div class="card"><h2>🤖 Automatizácie</h2><div class="mut sm">Platia pre celý holding (poplatok × ${nf} firiem).</div><div class="list">${D.AUTO.map(a => `<div class="li"><div class="ico">${a.e}</div><div class="grow"><div class="t sm">${a.n}</div><div class="mut xs">${a.d} ${UI.eur(a.fee * nf, 0)}/mes.</div></div>
        ${S.auto[a.id] ? '<span class="badge ok">✓</span>' : `<button class="btn sm" data-act="auto" data-a="${a.id}" ${S.cash >= a.cost ? '' : 'disabled'}>${UI.big(a.cost)}</button>`}</div>`).join('')}</div></div>
      <div class="card"><h2>🛍️ Majetok</h2><div class="mut sm">Prestíž ${E.prestige()} → +${Math.min(30, E.prestige() * 0.3).toFixed(1)} % zákazníkov vo všetkých firmách.</div><div class="list">${D.LUX.map(x => `<div class="li"><div class="ico">${x[2]}</div><div class="grow"><div class="t sm">${x[1]}</div><div class="mut xs">+${x[4]} prestíž</div></div>
        ${S.lux.includes(x[0]) ? '<span class="badge ok">Tvoje</span>' : `<button class="btn sm" data-act="lux" data-a="${x[0]}" ${S.cash >= x[3] ? '' : 'disabled'}>${UI.big(x[3])}</button>`}</div>`).join('')}</div></div>`;
  },

  // ================= CIELE =================
  v_ciele() {
    const n = Object.keys(S.ach).length, cities = new Set(S.locs.map(l => l.city));
    return `<div class="card hero"><h2>🏆 Úspechy</h2><div class="mut sm">${n} / ${D.ACH.length}</div>${UI.bar(n / D.ACH.length * 100)}
        <div class="list" style="margin-top:8px">${D.ACH.map(a => { const ok = S.ach[a[0]] !== undefined; return `<div class="li" ${ok ? '' : 'style="opacity:.5"'}><div class="ico">${ok ? a[2] : '🔒'}</div><div class="grow"><div class="t sm">${a[1]}</div><div class="mut xs">${a[3]}${a[4] ? ' · +' + UI.eur(a[4], 0) : ''}${ok ? ' · ' + UI.dstr(S.ach[a[0]]) : ''}</div></div></div>`; }).join('')}</div></div>
      <div class="card"><h2>📈 Štatistiky</h2><div class="stats">${UI.stat('Dní v hre', UI.num(S.day))}${UI.stat('Predané kusy', UI.num(S.sold))}${UI.stat('Mestá', cities.size)}${UI.stat('Zamestnanci', UI.num(S.locs.reduce((s, l) => s + l.staff, 0)))}</div></div>
      <div class="card"><h2>🗺️ Regióny</h2><div class="list">${Object.entries(M.REG).map(([k, r]) => `<div class="li"><div class="ico">${E.regionOpen(k) ? '🔓' : '🔒'}</div><div class="grow"><div class="t sm">${r.n}</div><div class="mut xs">${r.nw ? 'od čistého majetku ' + UI.big(r.nw) : 'od začiatku'}</div></div></div>`).join('')}</div></div>
      <div class="card"><h2>ℹ️ Verzia ${D.VERSION} – novinky</h2><div class="list">${D.NEWS.map(x => `<div class="li sm"><span>✅</span><div class="grow">${x}</div></div>`).join('')}</div></div>
      <div class="card"><h2>⚙️ Nastavenia</h2><div class="btns"><button class="btn sm sec" data-act="theme">${S.light ? '🌙 Tmavý' : '☀️ Svetlý'} režim</button><button class="btn sm bad" data-act="resetAsk">🗑️ Nová hra</button>
        ${UI.confirm === 'reset' ? '<button class="btn sm bad" data-act="reset">Naozaj vymazať celý postup?</button>' : ''}</div><div class="mut xs" style="margin-top:6px">Hra sa ukladá automaticky.</div></div>`;
  },

  // ---------- akcie ----------
  onChange(e) {
    if (e.target.id === 'citySel') { UI.city = e.target.value; UI.render(); MAP.focus(UI.city); }
    if (e.target.id === 'esHub') { const es = ES.of(E.co(UI.coSel)); es.hub = e.target.value; es.planDay = -1; E.save(); UI.render(true); }
    if (e.target.id === 'esFree') { const es = ES.of(E.co(UI.coSel)); es.free = e.target.checked; es.planDay = -1; E.save(); UI.render(true); }
  },
  msg(r, ok) { if (r) UI.ticker('⚠️ ' + r); else if (ok) UI.ticker(ok); },
  onClick(e) {
    const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
    const a = b.dataset.a, bb = b.dataset.b, act = b.dataset.act;
    const loc = () => S.locs.find(l => l.uid === +a);
    if (act !== 'sellAsk' && act !== 'resetAsk') UI.confirm = null;
    switch (act) {
      case 'continue': S = E.load(); UI.startGame(); UI.resume(); return;
      case 'create': UI.create(); return;
      case 'crAv': UI.cr.name = UI.$('crName').value.trim(); UI.cr.av = a; UI.create(); return;
      case 'crStart': { const n = UI.$('crName').value.trim() || 'Michal'; E.newGame({ name: n, av: UI.cr.av }); S.seenVer = D.VERSION; E.save(); UI.tab = 'home'; UI.startGame(); return; }
      case 'tab': UI.tab = a; UI.render(); window.scrollTo(0, 0); return;
      case 'speed': S.speed = +a; UI.top(); return;
      case 'goAlert': UI.tab = a; if (bb) UI.coSel = bb; window.scrollTo(0, 0); break;
      case 'openCo': case 'pickCo': UI.tab = 'firmy'; UI.coSel = a; if (act === 'openCo') window.scrollTo(0, 0); break;
      case 'decide': { const x = S.inbox.find(z => z.id === +a); if (x) E.decide(x, +bb); break; }
      case 'mapZoom': MAP.zoom(a); return;
      case 'toggleFound': UI.foundOpen = !UI.foundOpen; break;
      case 'found': { const o = odvOf(a); UI.msg(E.found(a, UI.city, o.n + ' ' + S.name), `${o.e} Založená firma ${o.n}!`); UI.foundOpen = false; break; }
      case 'openLoc': UI.msg(E.open(a, UI.city), '📍 Nová prevádzka otvorená'); break;
      case 'buildWh': UI.msg(E.buildWh(UI.city, a), '🏬 Sklad postavený'); break;
      case 'whAuto': UI.msg(E.whAuto(S.wh.find(w => w.uid === +a))); break;
      case 'staff': { const l = loc(); l.staff = Math.max(0, l.staff + +bb); l.dd = null; break; }
      case 'staffRec': { const l = loc(); l.staff = E.recStaff(l); break; }
      case 'staffAll': E.locsOf(a).forEach(l => l.staff = E.recStaff(l)); UI.ticker('👥 Personál nastavený'); break;
      case 'lvl': UI.msg(E.levelUp(loc())); break;
      case 'lvlAll': { let n = 0; E.locsOf(a).sort((x, y) => E.lvlCost(x) - E.lvlCost(y)).forEach(l => { if (!E.levelUp(l)) n++; }); UI.ticker(`⬆️ Vylepšených ${n} prevádzok`); break; }
      case 'expand': {
        const cs = M.CITIES.map(c => c[0]).filter(c => E.cityOpen(c) && !E.canOpen(a, c)).sort((x, y) => cityOf(y).pop - cityOf(x).pop).slice(0, 5);
        let n = 0; cs.forEach(c => { if (!E.open(a, c)) n++; }); UI.ticker(n ? `🗺️ Otvorených ${n} prevádzok` : '⚠️ Nie je kde rozšíriť (peniaze, limity, regióny)'); break;
      }
      case 'sellAsk': UI.confirm = 'sell' + a; break;
      case 'sell': UI.msg(E.sell(loc())); break;
      case 'expCity': UI.openCity[UI.coSel] = UI.openCity[UI.coSel] === a ? null : a; break;
      case 'showAll': UI.showAll = !UI.showAll; break;
      case 'restockCo': { const c = E.restockCo(a); UI.ticker(`🚚 Objednané za ${UI.big(c)}`); break; }
      case 'restockAll': UI.ticker(`🚚 Objednané za ${UI.big(E.restockAll())}`); break;
      case 'mode': E.co(UI.coSel).mode = a; E.locsOf(UI.coSel).forEach(l => l.dd = null); break;
      case 'upg': UI.msg(E.buyUpg(E.co(UI.coSel), D.UPG.find(u => u[0] === a))); break;
      case 'pickCoEs': UI.coSel = a; break;
      case 'esRestock': { const co = E.co(UI.coSel); UI.ticker(`🚚 Objednané za ${UI.big(E.restockCity(co.id, ES.of(co).hub))}`); break; }
      case 'esUp': UI.msg(ES.upgrade(E.co(UI.coSel)), '🛒 E-shop vylepšený'); break;
      case 'esBud': ES.of(E.co(UI.coSel)).bud[a] = +bb; ES.of(E.co(UI.coSel)).planDay = -1; break;
      case 'esAuto': { const es = ES.of(E.co(UI.coSel)); es.autoAds = !es.autoAds; break; }
      case 'esCourier': ES.of(E.co(UI.coSel)).courier = a; ES.of(E.co(UI.coSel)).planDay = -1; break;
      case 'esSup': { const es = ES.of(E.co(UI.coSel)); es.support = Math.max(0, es.support + +a); break; }
      case 'esSupRec': { const es = ES.of(E.co(UI.coSel)); es.support = Math.ceil(es.y.tickets / 70); break; }
      case 'truck': UI.msg(E.buyTruck()); break;
      case 'borrow': UI.msg(E.borrow(+a)); break;
      case 'repay': UI.msg(E.repay(S.loan)); break;
      case 'payTax': UI.msg(E.payTax()); break;
      case 'auto': UI.msg(E.buyAuto(D.AUTO.find(x => x.id === a))); break;
      case 'lux': UI.msg(E.buyLux(D.LUX.find(x => x[0] === a)), '🛍️ Gratulujem!'); break;
      case 'theme': S.light = !S.light; document.body.classList.toggle('light', S.light); MAP.tiles(); break;
      case 'resetAsk': UI.confirm = 'reset'; break;
      case 'reset': localStorage.removeItem(SAVE_KEY); location.reload(); return;
    }
    E.save(); UI.render(true); UI.top();
  },
};

// ================= MAPA (Leaflet, záloha bez internetu) =================
var MAP = {
  map: null, mk: {}, trucks: {}, layer: null,
  VIEWS: { sk: [[48.7, 19.6], 7], cee: [[49.3, 18.5], 5], eu: [[50, 12], 4], svet: [[25, 20], 2] },
  init() {
    const el = UI.$('mapWrap'); if (!el) return;
    el.style.height = Math.round(Math.min(window.innerHeight * 0.5, 420)) + 'px';
    if (typeof L === 'undefined') { el.innerHTML = '<div class="mut sm" style="padding:16px">Mapa sa nenačítala (bez internetu). Mestá vyberieš v zozname nižšie.</div>'; return; }
    MAP.map = L.map(el, { zoomControl: true, attributionControl: true, worldCopyJump: true }).setView(MAP.VIEWS.sk[0], MAP.VIEWS.sk[1]);
    MAP.tiles();
    MAP.mk = {}; MAP.trucks = {};
    M.CITIES.forEach(c => {
      const m = L.circleMarker([c[3], c[4]], { radius: 4, weight: 1.5 }).addTo(MAP.map);
      m.on('click', () => { UI.city = c[0]; UI.foundOpen = false; UI.render(); });
      m.bindTooltip(c[1], { direction: 'top' });
      MAP.mk[c[0]] = m;
    });
    MAP.update(); MAP.focus(UI.city, true);
  },
  tiles() {
    if (!MAP.map) return;
    if (MAP.layer) MAP.map.removeLayer(MAP.layer);
    const base = S.light ? 'World_Light_Gray_Base' : 'World_Dark_Gray_Base';
    MAP.layer = L.tileLayer(`https://services.arcgisonline.com/ArcGIS/rest/services/Canvas/${base}/MapServer/tile/{z}/{y}/{x}`, { maxZoom: 12, attribution: 'Tiles © Esri' }).addTo(MAP.map);
  },
  destroy() { if (MAP.map) { MAP.map.remove(); MAP.map = null; } },
  zoom(k) { if (MAP.map) MAP.map.setView(MAP.VIEWS[k][0], MAP.VIEWS[k][1]); },
  focus(id, keepZoom) { const c = cityOf(id); if (MAP.map && c) MAP.map.setView([c.lat, c.lon], keepZoom ? MAP.map.getZoom() : Math.max(MAP.map.getZoom(), 6)); },
  update() {
    if (!MAP.map) return;
    const cnt = {}; S.locs.forEach(l => cnt[l.city] = (cnt[l.city] || 0) + 1);
    const wh = new Set(S.wh.map(w => w.city));
    M.CITIES.forEach(c => {
      const m = MAP.mk[c[0]], n = cnt[c[0]] || 0, open = E.cityOpen(c[0]), sel = c[0] === UI.city;
      const col = n ? (wh.has(c[0]) ? '#ffd25e' : '#2fcf86') : open ? '#4f8cff' : '#5d6a82';
      m.setStyle({ color: sel ? '#fff' : col, fillColor: col, fillOpacity: open ? 0.75 : 0.35, weight: sel ? 3 : 1.5 });
      m.setRadius(3 + Math.log10(c[5] + 1) * 2.2 + (n ? Math.min(8, Math.sqrt(n) * 1.5) : 0));
    });
    // kamióny
    const now = S.day * 24 + S.hour, live = new Set();
    S.ships.forEach(s => {
      live.add(s.id);
      const A = cityOf(s.from), B = cityOf(s.to), p = clamp((now - s.dep) / Math.max(1, s.arr - s.dep), 0, 1);
      const pos = [A.lat + (B.lat - A.lat) * p, A.lon + (B.lon - A.lon) * p];
      if (!MAP.trucks[s.id]) MAP.trucks[s.id] = L.marker(pos, { icon: L.divIcon({ className: 'truck-ic', html: '🚛', iconSize: [18, 18] }), interactive: false }).addTo(MAP.map);
      else MAP.trucks[s.id].setLatLng(pos);
    });
    for (const id in MAP.trucks) if (!live.has(+id)) { MAP.map.removeLayer(MAP.trucks[id]); delete MAP.trucks[id]; }
  },
};

window.addEventListener('DOMContentLoaded', UI.boot);
