// Contrasti e scorrimento su tutta la pagina della versione 15: prima schermata con i biglietti, linea dei passaggi, guida,
// telefono e console con il bus, blocco dell'agenda da file, timbri. Da lanciare a 1440, 820, 600 e 390 px.
(async () => {
  const T = window.__t; const out = []; let fails = 0;
  const ok = (name, cond, extra) => { if (!cond) fails++; out.push((cond ? 'OK   ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  -> ' + extra : '')); };
  const q = (s) => document.querySelector(s);
  const qa = (s) => Array.from(document.querySelectorAll(s));
  const W = innerWidth;
  const view = (v) => { T.ui.view = v; if (v !== 'console') T.ui.phone = v; T.renderAll(); };
  const rgb = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); const a = m[1].split(',').map((x) => parseFloat(x)); return { r: a[0], g: a[1], b: a[2], a: a.length > 3 ? a[3] : 1 }; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const ratio = (a, b) => { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
  const bgOf = (el) => { let e = el; while (e) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.a > 0.95) return c; e = e.parentElement; } return { r: 255, g: 255, b: 255, a: 1 }; };
  const contrastBad = (root, label) => {
    const bad = [];
    qa(root + ' *').forEach((e) => {
      const own = Array.from(e.childNodes).filter((n) => n.nodeType === 3 && n.textContent.trim()).length;
      if (!own) return; const r = e.getBoundingClientRect(); if (!r.width || !r.height) return;
      if (e.closest('.sr')) return;
      const cs = getComputedStyle(e); if (cs.visibility === 'hidden') return;
      const fg = rgb(cs.color), bg = bgOf(e); const size = parseFloat(cs.fontSize), bold = parseInt(cs.fontWeight) >= 700;
      const large = size >= 24 || (size >= 18.66 && bold); const need = large ? 3 : 4.5; const cr = ratio(fg, bg);
      if (cr < need) bad.push(e.tagName + '.' + e.className + ' "' + e.textContent.trim().slice(0, 24) + '" ' + cr.toFixed(2) + '<' + need);
    });
    ok(label + ': contrasto del testo a ' + W + ' px', bad.length === 0, bad.slice(0, 6).join(' ; '));
  };
  const noHScroll = (label) => ok(label + ': nessuno scorrimento orizzontale a ' + W + ' px', document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1, document.documentElement.scrollWidth + ' > ' + document.documentElement.clientWidth);
  const inside = (sel, box, label) => { const b = q(box).getBoundingClientRect(); const bad = qa(sel).filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > b.right + 1 || r.left < b.left - 1); }); ok(label + ': dentro il riquadro', bad.length === 0, bad.map((e) => e.className).join()); };
  T.ui.travel = 'car';

  // prima schermata, linea dei passaggi, guida, piè di pagina
  T.goTo(0, true);
  noHScroll('prima schermata');
  contrastBad('.hero', 'prima schermata');
  contrastBad('#steps', 'linea dei passaggi');
  contrastBad('#tour', 'guida');
  contrastBad('.foot', 'piè di pagina');
  inside('.hero .stamp', '.bigticket', 'timbro della prima schermata');
  const st = q('.hero .stamp').getBoundingClientRect();
  const covered = qa('.bigticket .bt-date, .bigticket li').filter((e) => { const r = e.getBoundingClientRect(); return !(r.right < st.left || r.left > st.right || r.bottom < st.top || r.top > st.bottom) && e.textContent.trim(); });
  ok('il timbro della prima schermata non copre testo', covered.length === 0, covered.map((e) => e.textContent.trim().slice(0, 20)).join(' | '));
  for (let i = 0; i < 7; i++) { T.goTo(i, true); contrastBad('#steps', 'passaggio ' + (i + 1)); }
  T.goTo(6, true); T.ui.tab = 'kpi'; T.renderAll(); contrastBad('#tour', 'guida finita');

  // telefono e console con il bus
  T.ui.travel = 'bus'; T.goTo(2, true); view('patient');
  noHScroll('biglietto del bus'); contrastBad('#phPatient', 'telefono con il bus');
  inside('#chatPatient .ticket', '#chatPatient', 'biglietto');
  T.ACT.patient('confirm'); view('patient');
  await new Promise((r) => setTimeout(r, 700)); // il timbro arriva con un'animazione di 0,45 s
  contrastBad('#chatPatient', 'biglietto timbrato');
  const sp = q('#chatPatient .tkmsg .stamp').getBoundingClientRect(), date = q('#chatPatient .tkmsg .day-date').getBoundingClientRect();
  ok('il timbro del biglietto non copre la data', sp.left >= date.right - 1 || sp.top >= date.bottom - 1 || sp.bottom <= date.top + 1, JSON.stringify([sp.left, sp.top, sp.bottom, date.right, date.top, date.bottom]));
  T.goTo(1, true); T.ui.req = 'maria'; view('console'); noHScroll('console con il bus'); contrastBad('#console', 'console con il bus');
  T.ui.travel = 'car';
  // domande al primo contatto e motivi dell'annullo
  T.goTo(0, true); T.ACT.send(); view('patient'); contrastBad('#phPatient', 'domanda sul numero'); inside('#trayPatient .btn', '#trayPatient', 'tasti del numero');
  T.ACT.idv('yes'); view('patient'); contrastBad('#phPatient', 'domanda sul viaggio'); inside('#trayPatient .btn', '#trayPatient', 'tasti del viaggio');
  T.goTo(4, true); view('patient'); contrastBad('#trayPatient', 'motivi dell’annullo'); inside('#trayPatient .btn', '#trayPatient', 'tasti dei motivi');
  ok('i tasti dei motivi sono alti almeno 44 px', qa('#trayPatient [data-act="reason"]').every((b) => b.getBoundingClientRect().height >= 44));
  // agenda da file e regole
  T.goTo(6, true); view('console'); noHScroll('agenda'); contrastBad('#console', 'agenda con il CSV');
  T.ui.tab = 'rules'; T.renderAll(); noHScroll('regole'); contrastBad('#console', 'regole con termine e corse');
  T.ui.tab = 'kpi'; T.renderAll(); noHScroll('indicatori'); contrastBad('#console', 'otto indicatori');
  // Anna con la scadenza
  T.goTo(3, true); view('care'); contrastBad('#phCare', 'telefono di Anna'); view('patient'); contrastBad('#headPatient', 'fascia con la scadenza');
  return { fails, out: out.filter((l) => l.startsWith('FAIL')).concat(['controlli: ' + out.length]) };
})()
