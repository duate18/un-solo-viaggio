(async () => {
  const T = window.__t; const out = []; let fails = 0;
  const ok = (name, cond, extra) => { if (!cond) fails++; if (!cond) out.push('FAIL ' + name + (extra !== undefined ? '  -> ' + extra : '')); };
  const q = (s) => document.querySelector(s);
  const today = new Date(); today.setHours(0,0,0,0);
  const GG = ['domenica','lunedì','martedì','mercoledì','giovedì','venerdì','sabato'];
  const MM = ['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'];
  const re = new RegExp('(' + GG.join('|') + ')\\s+(\\d{1,2})\\s+(' + MM.join('|') + ')', 'g');
  const check = (label, txt) => {
    let m, n = 0;
    while ((m = re.exec(txt))) {
      n++;
      const mi = MM.indexOf(m[3]); let y = today.getFullYear(); let d = new Date(y, mi, +m[2]); if (d < today) d = new Date(y + 1, mi, +m[2]);
      ok(label + ': ' + m[0] + ' giorno della settimana coerente', GG[d.getDay()] === m[1], GG[d.getDay()]);
      ok(label + ': ' + m[0] + ' non nel passato e entro 60 giorni', d >= today && (d - today) / 864e5 <= 60, ((d - today) / 864e5).toFixed(0));
    }
    return n;
  };
  let total = 0;
  const chatTxt = () => document.querySelector('#chatPatient').innerText + ' ' + document.querySelector('#chatCare').innerText;
  // conferma con le date
  T.goTo(2, true); T.ACT.patient('confirm'); T.renderAll(); total += check('conferma', chatTxt());
  // promemoria 1-3
  T.goTo(3, true); T.ACT.time(1); T.renderAll(); total += check('promemoria 1', chatTxt());
  T.ACT.reply('confirm'); T.ACT.time(2); T.renderAll(); total += check('promemoria 2', chatTxt());
  T.ACT.time(3); T.renderAll(); total += check('promemoria 3', chatTxt());
  // telefonata + domanda prima di annullare
  T.goTo(3, true); T.ACT.channel(); T.ACT.time(1); T.ACT.reply('cancel'); T.renderAll(); total += check('telefonata e domanda', chatTxt());
  // console
  T.ui.view = 'console'; T.ui.req = 'maria'; T.renderAll(); total += check('console', document.querySelector('#console').innerText);
  // altri scenari: annullo e posto liberato
  T.goTo(5, true); T.renderAll(); total += check('scena 5', chatTxt() + ' ' + document.querySelector('#console').innerText);
  ok('almeno qualche data controllata', total >= 8, total);
  return { fails, total, out: out.slice(0, 8), today: today.toDateString() };
})()
