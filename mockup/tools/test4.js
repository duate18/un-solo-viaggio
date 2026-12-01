(async () => {
  const T = window.__t; const out = []; let fails = 0;
  const ok = (name, cond, extra) => { if (!cond) fails++; out.push((cond ? 'OK   ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  -> ' + extra : '')); };
  const txt = (el) => el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
  const q = (s) => document.querySelector(s);
  const qa = (s) => Array.from(document.querySelectorAll(s));
  const click = (s) => { const e = typeof s === 'string' ? q(s) : s; if (!e) throw new Error('manca ' + s); e.click(); };
  const today = new Date(); today.setHours(0,0,0,0);
  const isWeekday = (d) => d.getDay() !== 0 && d.getDay() !== 6;

  // 1. percorso completo dalla UI
  T.goTo(0, true);
  ok('scena 1: tasto «Invia la foto»', !!q('#trayPatient [data-act="send"]'));
  click('#trayPatient [data-act="send"]');
  ok('dopo la foto: domanda sul numero', !!q('#trayPatient [data-act="idv"][data-k="yes"]'));
  click('#trayPatient [data-act="idv"][data-k="yes"]'); ok('numero verificato', T.S.idv === 'ok');
  click('#trayPatient [data-act="mode"][data-k="car"]'); ok('viene in auto', T.S.mode === 'car');
  ok('richiesta in console', T.S.phase === 'requested' && T.S.opts && T.S.opts.list.length >= 1, T.S.phase);
  T.ui.view = 'console'; T.ui.req = 'maria'; T.renderAll();
  ok('elenco: Maria, Franco, Elena', qa('#console .inbox .row').length === 3, qa('#console .inbox .row').length);
  click('#chkRx'); ok('ricetta controllata', T.S.checked);
  click('#console [data-act="approve"]'); ok('proposta inviata', T.S.phase === 'proposed');
  T.ui.view = 'patient'; T.renderAll();
  click('#trayPatient [data-act="p-confirm"]'); ok('confermata', T.S.phase === 'confirmed');
  const p = T.S.plan.days[0], first = T.WD[p.d];
  ok('la data della giornata è un giorno feriale futuro', isWeekday(first) && first > today, String(first));
  click('#trayPatient [data-act="share-open"]');
  ok('finestra di condivisione con le due scelte', !!q('#sheet #chkLive') && !!q('#sheet #chkReply') && q('#sheet').hidden === false);
  ok('le due scelte non sono spuntate di default', !q('#chkLive').checked && !q('#chkReply').checked);
  ok('il fuoco va sulla prima scelta', document.activeElement === q('#chkLive'));
  click('#chkLive'); click('[data-act="share-save"]');
  ok('condiviso: Anna segue la giornata, non risponde', T.S.share.on && T.S.share.live && !T.S.share.reply, JSON.stringify(T.S.share));
  T.ui.phone = 'care'; T.ui.view = 'care'; T.renderAll();
  ok('Anna: «Ai promemoria risponde solo Maria» e «Il giorno stesso vede a che punto è la giornata»', txt(q('#chatCare')).includes('Il giorno stesso vede a che punto è la giornata') && txt(q('#chatCare')).includes('risponde solo Maria'));
  click('#trayCare, #trayCare'); 
  T.ui.phone = 'patient'; T.ui.view = 'patient'; T.renderAll();
  // un secondo revoca + ripensamento
  click('#headPatient [data-act="revoke"]'); ok('revocata', !T.S.share.on);
  ok('dopo la revoca la domanda torna nel vassoio', !!q('#trayPatient [data-act="share-open"]'));

  // 2. altre richieste
  T.goTo(4, true); // annullata, posti liberi
  T.ui.view = 'console'; T.ui.tab = 'req'; T.ui.req = 'maria'; T.renderAll();
  ok('scena 5: 3 posti liberati nella console di Maria', qa('#console .slot').length === 3, qa('#console .slot').length);
  click('#console [data-act="open-req"][data-r="franco"]');
  ok('Franco: giornata confermata, «Se Franco telefona»', txt(q('#console')).includes('Se Franco telefona'));
  click('#console [data-act="phone-call"][data-k="cancel"]');
  T.ui.req = 'maria'; T.renderAll();
  const allFreed = T.S.freed.length + T.OT[0].freed.length;
  ok('Franco ha annullato: 5 posti liberati in tutto', allFreed === 5, allFreed);
  click('#console [data-act="offer"]');
  click('#console [data-act="offer-reply"][data-v="1"]');
  ok('un posto riassegnato', T.S.freed.some(s => s.status === 'assigned'));
  // nessuna persona in lista è assegnata a due posti
  const toList = [].concat(T.S.freed, T.OT[0].freed, T.OT[1].freed).filter(s => s.status === 'assigned' || s.status === 'offered').map(s => s.to);
  ok('nessuno in lista con due posti', new Set(toList).size === toList.length, toList.join());
  click('#console [data-act="open-req"][data-r="elena"]');
  ok('Elena: simulazione risposta', txt(q('#console')).includes('Simulazione: risposta di Elena'));
  click('#console [data-act="p-confirm"]'); ok('Elena conferma', T.OT[1].phase === 'confirmed');

  // 3. regole, agenda, indicatori
  T.ui.tab = 'rules'; T.renderAll();
  const inp = q('#r-maxPause');
  ok('regole: campo pausa massima', !!inp);
  T.ui.tab = 'agenda'; T.renderAll(); ok('agenda: titolo', txt(q('#console')).includes('Dove manca un posto'));
  T.ui.tab = 'kpi'; T.renderAll();
  ok('indicatori: otto righe + 4 riquadri', qa('#console .kpi').length === 4 && qa('#console tbody tr').length === 8, qa('#console tbody tr').length);
  ok('indicatori: «Arrivi in ritardo» e «Soddisfazione»', txt(q('#console')).includes('Arrivi in ritardo') && txt(q('#console')).includes('Soddisfazione'));
  ok('indicatori: «Gli otto indicatori»', txt(q('#console')).includes('Gli otto indicatori'));

  // 4. tutte le scene, dalla prima all'ultima, tornando indietro
  for (let i = 0; i < 7; i++) { T.goTo(i, true); }
  for (let i = 6; i >= 0; i--) { T.goTo(i, true); }
  ok('percorso avanti e indietro senza errori', true);
  // 5. avanzamento del tempo fino in fondo per ogni scelta di ritardo
  for (const m of ['l10', 'l20', 'l30']) {
    T.goTo(3, true); T.ACT.time(3); T.ACT.reply('late'); T.ACT.reply(m); T.renderAll();
    ok('ritardo ' + m + ': risposta con orari', /verso le/.test(txt(q('#chatPatient'))));
  }
  // 6. scheda «Prima di venire»
  T.goTo(2, true); T.ACT.patient('confirm'); T.renderAll();
  ok('scheda «Prima di venire» in chat', !!q('#chatPatient .carry'));
  // 7. nessuna cifra «tre giorni prima» obsoleta nel messaggio di conferma
  const conf = txt(qa('#chatPatient .msg.org').find(m => txt(m).startsWith('Perfetto')));
  ok('conferma senza il vecchio testo', !conf.includes('3 giorni prima'), conf);
  return { fails, out };
})()
