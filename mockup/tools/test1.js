(async () => {
  const T = window.__t; const out = []; let fails = 0;
  const ok = (name, cond, extra) => { if (!cond) fails++; out.push((cond ? 'OK   ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  -> ' + extra : '')); };
  const txt = (el) => el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
  const q = (s) => document.querySelector(s);
  const qa = (s) => Array.from(document.querySelectorAll(s));
  const click = (s) => { const e = typeof s === 'string' ? q(s) : s; if (!e) throw new Error('manca ' + s); e.click(); };
  const chatTexts = (id) => qa('#' + id + ' .msg, #' + id + ' .sysmsg').map(txt);

  // ---------- RITOCCO 1: conferma con le date ----------
  T.goTo(2, true);   // scena «La conferma»: proposta inviata, Maria non ha ancora risposto
  ok('scena 3: fase proposta', T.S.phase === 'proposed', T.S.phase);
  click('[data-act="p-confirm"]');
  ok('dopo Confermo: fase confermata', T.S.phase === 'confirmed');
  const last = chatTexts('chatPatient');
  const conf = last.find(t => t.startsWith('Perfetto'));
  const p0 = T.S.plan.days[0];
  const dateTxt = T.fLong(T.WD[p0.d]);
  ok('conferma contiene la data del giorno', conf && conf.includes(dateTxt), conf);
  ok('conferma contiene l\'ora di arrivo', conf && conf.includes(T.E.hm(p0.arrive)), conf);
  ok('conferma contiene «Che cosa succede adesso»', conf && conf.includes('Che cosa succede adesso'), conf);
  const first = T.WD[p0.d];
  const addD = (d, n) => { const x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; };
  ok('conferma contiene la data del primo promemoria (prima del termine)', !T.remAvail(1) || (conf && conf.includes(T.fLong(T.remDate(1)))), conf);
  ok('conferma contiene la data del promemoria il giorno prima', conf && conf.includes(T.fLong(addD(first, -1))), conf);
  ok('conferma contiene il termine per disdire', conf && conf.includes('entro ' + T.fLong(T.termOf())), conf);
  ok('conferma dice «la mattina stessa»', conf && conf.includes('la mattina stessa'));

  // ---------- RITOCCO 2: domanda prima di annullare ----------
  T.goTo(3, true);  // promemoria, Anna con tutto
  ok('scena 4: Anna segue la giornata', T.S.share.on && T.S.share.live && T.S.share.reply);
  click('[data-act="time"][data-k="1"]');
  ok('promemoria 1 inviato', T.S.t === 1 && T.S.rem[1].st === 'sent');
  const trayBefore = qa('#trayPatient [data-act="reply"]').map(b => b.dataset.k);
  ok('tasti iniziali: confirm, move, cancel', trayBefore.join() === 'confirm,move,cancel', trayBefore.join());
  click('#trayPatient [data-act="reply"][data-k="cancel"]');
  ok('«Non posso venire» NON annulla subito', T.S.phase === 'confirmed' && T.S.rem[1].ask === true, T.S.phase + ' ask=' + T.S.rem[1].ask);
  ok('nessun posto liberato ancora', T.S.freed.length === 0);
  const qtxt = chatTexts('chatPatient').slice(-1)[0];
  ok('la struttura chiede «Vuole annullare»', qtxt.includes('Vuole annullare') && qtxt.includes(dateTxt) === true || qtxt.includes('Vuole annullare'), qtxt);
  const askKeys = qa('#trayPatient [data-act="reply"]').map(b => b.dataset.k);
  ok('tasti della domanda: cancelno, cancelmove, cancelyes', askKeys.join() === 'cancelno,cancelmove,cancelyes', askKeys.join());
  ok('il primo tasto è «No, resto»', txt(q('#trayPatient [data-act="reply"]')) === 'No, resto', txt(q('#trayPatient [data-act="reply"]')));
  // Anna vede la domanda e può rispondere
  const careAsk = chatTexts('chatCare').slice(-1)[0];
  ok('Anna vede la domanda', careAsk.includes('Annullare'), careAsk);
  // console: stato «Sta decidendo»
  T.ui.view = 'console'; T.ui.tab = 'req'; T.ui.req = 'maria'; T.renderAll();
  ok('console: «Sta decidendo se annullare»', txt(q('#console')).includes('Sta decidendo se annullare'));
  T.ui.view = 'patient'; T.renderAll();
  // «No, resto» = conferma
  click('#trayPatient [data-act="reply"][data-k="cancelno"]');
  ok('«No, resto»: promemoria confermato', T.S.rem[1].st === 'confirmed' && !T.S.rem[1].ask && T.S.phase === 'confirmed', JSON.stringify(T.S.rem[1]));
  ok('«No, resto»: la giornata resta, nessun posto liberato', T.S.freed.length === 0);
  ok('log: confermato', T.S.log.some(l => l.includes('ha confermato (promemoria')));

  // «Meglio spostare»
  T.goTo(3, true); click('[data-act="time"][data-k="1"]');
  click('#trayPatient [data-act="reply"][data-k="cancel"]');
  click('#trayPatient [data-act="reply"][data-k="cancelmove"]');
  ok('«Meglio spostare»: la richiesta torna da riprogrammare, 3 posti liberati', T.S.phase === 'requested' && T.S.freed.length === 3, T.S.phase + ' ' + T.S.freed.length);

  // «Sì, annulla»
  T.goTo(3, true); click('[data-act="time"][data-k="1"]');
  click('#trayPatient [data-act="reply"][data-k="cancel"]');
  click('#trayPatient [data-act="reply"][data-k="cancelyes"]');
  ok('«Sì, annulla»: annullata, 3 posti liberati', T.S.phase === 'cancelled' && T.S.freed.length === 3, T.S.phase + ' ' + T.S.freed.length);
  ok('«Sì, annulla»: giornata azzerata', !T.S.day.arrived);

  // Anna risponde alla domanda
  T.goTo(3, true); click('[data-act="time"][data-k="1"]');
  click('#trayPatient [data-act="reply"][data-k="cancel"]');
  T.ui.phone = 'care'; T.ui.view = 'care'; T.renderAll();
  const annaKeys = qa('#trayCare [data-act="reply"]').map(b => b.dataset.k + ':' + txt(b));
  ok('Anna ha i tre tasti della domanda', annaKeys.length === 3, annaKeys.join('|'));
  click('#trayCare [data-act="reply"][data-k="cancelyes"]');
  ok('Anna: «Sì, annulla per Maria» annulla', T.S.phase === 'cancelled');
  ok('log: Anna ha annullato', T.S.log.some(l => l.startsWith('Anna ha annullato')), T.S.log.join(' | '));

  // domanda a promemoria 3 dopo ritardo
  T.goTo(3, true); click('[data-act="time"][data-k="3"]');
  ok('mattina: tasti ok/late', qa('#trayPatient [data-act="reply"]').map(b => b.dataset.k).join() === 'ok,late', qa('#trayPatient [data-act="reply"]').map(b => b.dataset.k).join());
  click('#trayPatient [data-act="reply"][data-k="late"]');
  click('#trayPatient [data-act="reply"][data-k="l20"]');
  ok('dopo 20 minuti: tasti come/move/cancel', qa('#trayPatient [data-act="reply"]').map(b => b.dataset.k).join() === 'come,move,cancel');
  click('#trayPatient [data-act="reply"][data-k="cancel"]');
  const qt3 = chatTexts('chatPatient').slice(-1)[0];
  ok('ritardo + annullo: domanda «giornata di oggi»', qt3.includes('la giornata di oggi'), qt3);
  click('#trayPatient [data-act="reply"][data-k="cancelno"]');
  ok('ritardo + «No, resto» = arriva comunque', T.S.rem[3].st === 'lateok', T.S.rem[3].st);

  // le scene 5, 6, 7 ripartono dallo stato giusto con le due risposte
  for (const i of [4, 5, 6]) { T.goTo(i, true); ok('scena ' + (i + 1) + ': annullata e 3 posti', T.S.phase === 'cancelled' && T.S.freed.length >= 3, T.S.phase + ' ' + T.S.freed.length); }

  // il tempo avanza con la domanda in sospeso
  T.goTo(3, true); click('[data-act="time"][data-k="1"]'); click('#trayPatient [data-act="reply"][data-k="cancel"]');
  ok('domanda in sospeso prima di avanzare', T.S.rem[1].ask === true);
  click('[data-act="time"][data-k="2"]');
  ok('avanzando, la domanda decade e il promemoria 1 è senza risposta', T.S.rem[1].st === 'noreply' && !T.S.rem[1].ask, JSON.stringify(T.S.rem[1]));

  return { fails, out };
})()
