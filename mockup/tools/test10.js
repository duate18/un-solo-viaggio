// Prove della versione 16: calcolatore, uno schermo alla volta, biglietto nel calendario e su carta, e il percorso guidato
// fatto toccando SOLO ciò che è arancione (se si blocca, la pagina non è intuitiva).
(async () => {
  const T = window.__t; const out = []; let fails = 0;
  const ok = (n, c, x) => { if (!c) fails++; out.push((c ? 'OK   ' : 'FAIL ') + n + (x !== undefined && !c ? '  -> ' + x : '')); };
  const q = (s) => document.querySelector(s), qa = (s) => Array.from(document.querySelectorAll(s));
  const txt = (e) => e ? e.textContent.replace(/\s+/g, ' ').trim() : '';
  const vis = (e) => !!e && e.getClientRects().length > 0;

  // calcolatore: tutte le combinazioni
  const codes = T.E.CODES, bad = []; let n = 0;
  for (const com of Object.keys(T.rules.travel)) for (const m of ['car', 'bus']) for (let mask = 0; mask < 8; mask++) {
    q('#cCom').value = com; q('#calcForm input[value=' + m + ']').checked = true;
    codes.forEach((c, i) => { q('#calcForm input[value=' + c + ']').checked = !!(mask & (1 << i)); });
    q('#cCom').dispatchEvent(new Event('change', { bubbles: true })); n++;
    const t = txt(q('#heroSheet'));
    if (!mask ? !t.includes('Scegli almeno una') : /undefined|NaN|null/.test(t) || !(t.includes('viaggi in meno') || t.includes('viaggio in meno') || t.includes('bast') || t.includes('richiama'))) bad.push(com + m + mask + ': ' + t.slice(0, 60));
    const f = t.match(/Una alla volta: (\d).*Tutto insieme: (\d)/); if (f && +f[2] >= +f[1]) bad.push(com + m + mask + ' non risparmia');
    if (m === 'bus' && mask && t.includes('Una alla volta') && !/bus \d\d:\d\d, ritorno/.test(t)) bad.push(com + ' senza corsa');
  }
  ok('calcolatore: ' + n + ' combinazioni sensate', !bad.length, bad.slice(0, 4).join(' | '));

  // parti della pagina e un solo schermo alla volta
  ok('ogni voce del menu porta a una parte che esiste', qa('.top-nav a, #drawerNav a').every((a) => q(a.getAttribute('href'))));
  for (const v of ['patient', 'care', 'console']) { T.goTo(3, true); T.ui.view = v; if (v !== 'console') T.ui.phone = v; T.renderAll();
    ok('vista ' + v + ': si vede solo quella', [['patient', '#phPatient'], ['care', '#phCare'], ['console', '#console']].every((x) => vis(q(x[1])) === (x[0] === v))); }

  // il percorso toccando solo l'arancione
  T.ui.travel = 'car'; T.goTo(0, true);
  const path = []; let stuck = '';
  for (let i = 0; i < 60 && T.ui.scene < 5; i++) {
    const h = qa('.is-hint').filter((e) => vis(e) && !e.disabled && !e.closest('#nowbar') && (!e.closest('.tour-nav') || true));
    const main = h.length ? h : qa('#nowbar .is-hint').filter(vis);
    if (!main.length) { stuck = 'passaggio ' + (T.ui.scene + 1) + ': ' + txt(q('#tour .hint')); break; }
    const kinds = new Set(main.map((e) => e.dataset.act || 'chk'));
    if (kinds.size > 1) { stuck = 'due azioni arancioni insieme al passaggio ' + (T.ui.scene + 1) + ': ' + [...kinds].join(); break; }
    const e = main[0]; path.push((T.ui.scene + 1) + ' ' + txt(e)); (e.querySelector('input') || e).click();
  }
  ok('dal passaggio 1 al 6 toccando solo l’arancione', !stuck && T.ui.scene === 5, stuck + ' [' + path.slice(-4).join(' > ') + ']');
  if (T.ui.scene !== 5) T.goTo(5, true);
  const mp = q('#r-maxPause'); mp.value = '30'; mp.dispatchEvent(new Event('input', { bubbles: true }));
  ok('passaggio 6: cambiata la regola, «Avanti» si accende', T.SCENES[5].done() && !!q('#tour .is-hint'));
  T.rules.maxPause = 90;

  // annullo: prima il motivo nel telefono, poi la console
  T.goTo(3, true); T.ACT.time(1); T.renderAll();
  q('#trayPatient [data-k="cancel"]').click(); q('#trayPatient [data-k="cancelyes"]').click();
  ok('dopo l’annullo si resta nel telefono per il motivo', T.ui.view === 'patient' && vis(q('#trayPatient [data-act="reason"]')));
  q('#trayPatient [data-act="reason"]').click(); ok('poi si passa alla segreteria', T.ui.view === 'console');

  // chi approva dal fondo della console si ritrova all'inizio del telefono, non più giù nella pagina
  T.goTo(1, true); T.ACT.chk(true); T.renderAll();
  window.scrollTo({ top: q('#console').getBoundingClientRect().bottom + scrollY - innerHeight, behavior: 'instant' });
  q('#console [data-act="approve"]').click(); await new Promise((r) => setTimeout(r, 200));
  const top = q('#tryMain').getBoundingClientRect().top;
  ok('dopo l’approvazione si vede il telefono dall’inizio', T.ui.view === 'patient' && top > -5 && top < innerHeight / 2, top);

  // calendario e stampa
  T.goTo(2, true); ok('niente calendario prima della conferma', !vis(q('#chatPatient .tk-act')));
  q('#trayPatient [data-act="p-confirm"]').click(); ok('calendario e stampa dopo la conferma', vis(q('#chatPatient [data-act="ics"]')) && vis(q('#chatPatient [data-act="print"]')));
  let blob = null; const o = URL.createObjectURL; URL.createObjectURL = (b) => { blob = b; return 'blob:x'; }; q('#chatPatient [data-act="ics"]').click(); URL.createObjectURL = o;
  const ics = blob ? await blob.text() : '';
  ok('file del calendario valido e senza nomi di prestazioni', /^BEGIN:VCALENDAR\r\n[\s\S]*DTSTART:\d{8}T\d{6}\r\n[\s\S]*END:VCALENDAR\r\n$/.test(ics) && !/prelievo|cardio/i.test(ics), ics.slice(0, 200));
  let printed = 0; const wp = window.print; window.print = () => { printed++; };
  q('#chatPatient [data-act="print"]').click(); ok('stampa: biglietto di Maria', printed === 1 && txt(q('#printBox')).includes('Maria R.') && txt(q('#printBox')).includes('Cosa portare'));
  T.ui.view = 'console'; T.ui.req = 'franco'; T.renderAll(); q('#console [data-act="print"]').click();
  ok('stampa dalla console: biglietto di Franco, da Atella', printed === 2 && txt(q('#printBox')).includes('Franco B.') && txt(q('#printBox')).includes('Atella'));
  window.print = wp; document.body.classList.remove('is-print');

  // le sezioni aperte restano aperte dopo un ridisegno
  q('#console [data-keep="memo"]').open = true; await new Promise((r) => setTimeout(r, 60)); T.renderAll();
  ok('una sezione aperta resta aperta', q('#console [data-keep="memo"]').open);
  return { fails, out };
})()
