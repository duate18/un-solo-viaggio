(async () => {
  const T = window.__t; const out = []; let fails = 0;
  const ok = (name, cond, extra) => { if (!cond) fails++; out.push((cond ? 'OK   ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  -> ' + extra : '')); };
  const q = (s) => document.querySelector(s);
  const qa = (s) => Array.from(document.querySelectorAll(s));
  const W = innerWidth;
  const narrow = W < 1000;
  document.documentElement.classList.add('has-voice'); // mostra «Ascolta» per misurarlo
  const noHScroll = (label) => ok(label + ': nessuno scorrimento orizzontale a ' + W + ' px', document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1, document.documentElement.scrollWidth + ' > ' + document.documentElement.clientWidth);
  const clipped = (sel, label) => { const bad = qa(sel).filter(e => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== 'auto').map(e => e.className + ':' + e.scrollWidth + '>' + e.clientWidth); ok(label + ': testo non tagliato', bad.length === 0, bad.join(' ; ')); };
  const view = (v) => { T.ui.view = v; if (v !== 'console') T.ui.phone = v; T.renderAll(); };
  // contrasto
  const rgb = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); const a = m[1].split(',').map(x => parseFloat(x)); return { r: a[0], g: a[1], b: a[2], a: a.length > 3 ? a[3] : 1 }; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const ratio = (a, b) => { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
  const bgOf = (el) => { let e = el; while (e) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.a > 0.95) return c; e = e.parentElement; } return { r: 255, g: 255, b: 255, a: 1 }; };
  const contrastBad = (root, label) => {
    const bad = [];
    qa(root + ' *').forEach(e => {
      const own = Array.from(e.childNodes).filter(n => n.nodeType === 3 && n.textContent.trim()).length;
      if (!own) return; const r = e.getBoundingClientRect(); if (!r.width || !r.height) return;
      const cs = getComputedStyle(e); const fg = rgb(cs.color), bg = bgOf(e); const size = parseFloat(cs.fontSize), bold = parseInt(cs.fontWeight) >= 700;
      const large = size >= 24 || (size >= 18.66 && bold); const need = large ? 3 : 4.5; const cr = ratio(fg, bg);
      if (cr < need) bad.push(e.tagName + '.' + e.className + ' "' + e.textContent.trim().slice(0, 24) + '" ' + cr.toFixed(2) + '<' + need);
    });
    ok(label + ': contrasto del testo', bad.length === 0, bad.slice(0, 6).join(' ; '));
  };
  const nonText = (a, b, label) => { const cr = ratio(a, b); ok(label + ': contrasto non testuale ' + cr.toFixed(2), cr >= 3, cr.toFixed(2)); };

  // A. telefonata con tastierino
  T.goTo(3, true); q('#trayPatient [data-act="channel"]').click(); q('[data-act="time"][data-k="1"]').click();
  view('patient'); noHScroll('telefonata'); clipped('#trayPatient .key', 'tasti'); clipped('#chatPatient .call-h *', 'testata chiamata');
  const tray = q('#trayPatient'), keypad = q('#trayPatient .keypad');
  ok('il tastierino sta nel vassoio', keypad.getBoundingClientRect().right <= tray.getBoundingClientRect().right + 1 && keypad.getBoundingClientRect().left >= tray.getBoundingClientRect().left - 1);
  ok('tasti alti almeno 44 px', qa('#trayPatient .key').every(k => k.getBoundingClientRect().height >= 44), qa('#trayPatient .key').map(k => k.getBoundingClientRect().height).join());
  contrastBad('#phPatient', 'telefono di Maria (telefonata)');
  const ch = q('#chatPatient'); ok('la chiamata sta nella chat (non esce a destra)', Array.from(ch.querySelectorAll('.msg')).every(m => m.getBoundingClientRect().right <= ch.getBoundingClientRect().right + 1));
  // domanda di conferma
  q('#trayPatient .key[data-k="cancel"]').click(); view('patient'); clipped('#trayPatient .key', 'tasti della domanda'); contrastBad('#phPatient', 'telefono di Maria (domanda)');
  // B. riquadro in diretta
  T.goTo(3, true); T.ACT.time(3); T.ACT.liveArrive(); T.ACT.liveDone('PRE'); view('patient'); noHScroll('in diretta');
  clipped('#livePatient .lv li', 'tappe'); contrastBad('#livePatient', 'riquadro in diretta');
  const lv = q('#livePatient'); ok('il riquadro in diretta ha altezza ragionevole (<190 px)', lv.getBoundingClientRect().height < 190, lv.getBoundingClientRect().height);
  const ch2 = q('#chatPatient'); ok('resta spazio per la chat (>=170 px)', ch2.getBoundingClientRect().height >= 170, ch2.getBoundingClientRect().height);
  const nds = qa('#livePatient .lv .nd'); const white = { r: 255, g: 255, b: 255, a: 1 };
  nonText(rgb(getComputedStyle(nds[2]).borderTopColor), white, 'tappa da fare');   // prima tappa non fatta: ECG (is-cur: bordo scuro su arancione)
  nonText(rgb(getComputedStyle(nds[3]).borderTopColor), white, 'tappa da fare (bordo)');
  nonText(rgb(getComputedStyle(nds[0]).backgroundColor), white, 'tappa fatta');
  nonText(rgb(getComputedStyle(nds[2]).borderTopColor), rgb(getComputedStyle(nds[2]).backgroundColor), 'tappa corrente: bordo su arancione');
  // Anna
  T.goTo(3, true); T.ACT.time(3); T.ACT.liveArrive(); view('care'); noHScroll('Anna in diretta'); contrastBad('#phCare', 'telefono di Anna');
  // C. finestra di condivisione
  T.goTo(2, true); T.ACT.patient('confirm'); view('patient'); q('#trayPatient [data-act="share-open"]').click();
  const sh = q('#sheet .in'), scr = q('#phPatient .screen');
  ok('la finestra di condivisione sta nello schermo del telefono (o scorre)', sh.getBoundingClientRect().bottom <= scr.getBoundingClientRect().bottom + 1 && sh.getBoundingClientRect().top >= scr.getBoundingClientRect().top - 1, 'sheet ' + sh.getBoundingClientRect().top + '-' + sh.getBoundingClientRect().bottom + ' screen ' + scr.getBoundingClientRect().top + '-' + scr.getBoundingClientRect().bottom);
  const btns = qa('#sheet .actions .btn'); ok('i due pulsanti della finestra si raggiungono', btns.length === 2 && btns.every(b => { const r = b.getBoundingClientRect(); return r.bottom <= scr.getBoundingClientRect().bottom + 1; }) || sh.scrollHeight > sh.clientHeight, btns.map(b => b.getBoundingClientRect().bottom).join());
  contrastBad('#sheet', 'finestra di condivisione'); q('#sheet [data-act="share-cancel"]').click();
  // D. console, blocco in diretta
  T.goTo(3, true); T.ACT.time(3); T.ui.req = 'maria'; view('console'); noHScroll('console in diretta'); clipped('#console .rem-row', 'righe della giornata in diretta'); contrastBad('#console', 'console (giornata in diretta)');
  T.ACT.liveArrive(); T.renderAll(); contrastBad('#console', 'console (in struttura)');
  T.goTo(3, true); T.ACT.time(1); T.ACT.channel(); T.ui.req = 'maria'; view('console'); contrastBad('#console', 'console (telefonata)'); noHScroll('console telefonata');
  // E. ritocchi: la conferma in chat
  T.goTo(2, true); T.ACT.patient('confirm'); view('patient'); noHScroll('conferma con le date'); contrastBad('#chatPatient', 'chat dopo la conferma');
  return { fails, out };
})()
