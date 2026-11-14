(async () => {
  const T = window.__t; const out = []; let fails = 0;
  const ok = (name, cond, extra) => { if (!cond) fails++; out.push((cond ? 'OK   ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  -> ' + extra : '')); };
  const q = (s) => document.querySelector(s);
  const vis = (el) => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).display !== 'none'; };
  ok('con una voce italiana locale: classe has-voice', document.documentElement.classList.contains('has-voice'));
  T.goTo(3, true);
  q('#trayPatient [data-act="channel"]').click();
  q('[data-act="time"][data-k="1"]').click();
  const b = q('#chatPatient .msg.call .listen');
  ok('«Ascolta» visibile nella chiamata', vis(b));
  b.click();
  ok('la voce legge il messaggio con i tasti, in italiano', window.__spoken && window.__spoken.length === 1 && window.__spoken[0].includes('Prema 1 se conferma') && window.__spoken[0].includes('|it-IT|'), JSON.stringify(window.__spoken));
  ok('il testo letto non contiene tag', !/[<>]/.test(window.__spoken[0]));
  const before = window.__cancels || 0;
  T.goTo(4, true);
  ok('cambiando passaggio la lettura si interrompe', (window.__cancels || 0) > before);
  return { fails, out };
})()
