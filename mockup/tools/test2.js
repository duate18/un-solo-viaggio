(async () => {
  const T = window.__t; const out = []; let fails = 0;
  const ok = (name, cond, extra) => { if (!cond) fails++; out.push((cond ? 'OK   ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  -> ' + extra : '')); };
  const txt = (el) => el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
  const q = (s) => document.querySelector(s);
  const qa = (s) => Array.from(document.querySelectorAll(s));
  const click = (s) => { const e = typeof s === 'string' ? q(s) : s; if (!e) throw new Error('manca ' + s); e.click(); };
  const vis = (el) => { if (!el) return false; const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
  const keysOf = (sel) => qa(sel + ' [data-act="reply"]').map(b => b.dataset.k).join();

  // ================= TELEFONATA =================
  T.goTo(3, true);
  ok('canale iniziale: messaggi', T.S.channel === 'wa');
  ok('pulsante «Preferisco la telefonata» nel vassoio', txt(q('#trayPatient [data-act="channel"]')) === 'Preferisco la telefonata', txt(q('#trayPatient')));
  click('#trayPatient [data-act="channel"]');
  ok('canale: telefonata', T.S.channel === 'call');
  ok('messaggio di Maria e risposta', txt(q('#chatPatient')).includes('Preferisco la telefonata') && txt(q('#chatPatient')).includes('da ora i promemoria sono una telefonata'));
  ok('la risposta della struttura non è una «chiamata» (t=0)', qa('#chatPatient .msg.call').length === 0);
  ok('console: nota sul canale telefonata', (T.ui.view = 'console', T.ui.req = 'maria', T.renderAll(), txt(q('#console')).includes('Maria ha scelto la telefonata')));
  T.ui.view = 'patient'; T.renderAll();
  ok('Anna: avviso sul canale', txt(q('#chatCare')).includes('riceverà i promemoria con una telefonata'));
  click('[data-act="time"][data-k="1"]');
  let calls = qa('#chatPatient .msg.call');
  ok('promemoria 1 è una chiamata automatica', calls.length === 1, calls.length);
  const legend = txt(q('#chatPatient .msg.call .call-keys'));
  ok('la voce dice i tasti: 1 conferma, 2 sposta, 3 annulla', legend.includes('Prema 1 se conferma') && legend.includes('Prema 2 se deve spostare') && legend.includes('Prema 3 se non può venire'), legend);
  ok('tastierino con 3 tasti numerati', qa('#trayPatient .keypad .key').length === 3 && qa('#trayPatient .keypad .key b').map(txt).join('') === '123', qa('#trayPatient .keypad .key').map(txt).join('|'));
  ok('il tasto 3 è «Non posso venire»', txt(q('#trayPatient .key[data-k="cancel"]')) === '3Non posso venire', txt(q('#trayPatient .key[data-k="cancel"]')));
  ok('Anna riceve messaggi normali, non chiamate', qa('#chatCare .msg.call').length === 0);
  ok('Ascolta presente nel DOM ma nascosto senza voce', !!q('.listen') && !vis(q('.listen')) && !document.documentElement.classList.contains('has-voice'));
  click('#trayPatient .key[data-k="cancel"]');
  ok('«Tasto 3: Non posso venire»', txt(q('#chatPatient')).includes('Tasto 3: Non posso venire'), txt(q('#chatPatient')).slice(-200));
  ok('domanda a voce con tasti 1/2/3', (() => { const l = txt(qa('#chatPatient .msg.call').slice(-1)[0]); return l.includes('Vuole annullare') && l.includes('Prema 1 se resta') && l.includes('Prema 2 per spostare') && l.includes('Prema 3 per annullare'); })(), txt(qa('#chatPatient .msg.call').slice(-1)[0]));
  ok('tastierino con i 3 tasti della domanda', keysOf('#trayPatient') === 'cancelno,cancelmove,cancelyes');
  click('#trayPatient .key[data-k="cancelno"]');
  ok('tasto 1: resta, confermato', T.S.rem[1].st === 'confirmed' && T.S.phase === 'confirmed');
  const lastCall = qa('#chatPatient .msg.call').slice(-1)[0];
  ok('la risposta finale è parlata ma senza tasti', txt(lastCall).includes('La aspettiamo') && !lastCall.querySelector('.call-keys'));
  // torna ai messaggi
  ok('pulsante «Preferisco i messaggi»', txt(q('#trayPatient [data-act="channel"]')) === 'Preferisco i messaggi', txt(q('#trayPatient')));
  click('#trayPatient [data-act="channel"]');
  ok('canale: messaggi', T.S.channel === 'wa');
  ok('il messaggio di ritorno è normale', !qa('#chatPatient .msg').slice(-1)[0].classList.contains('call'));
  click('[data-act="time"][data-k="2"]');
  ok('promemoria 2 come messaggio', !qa('#chatPatient .msg').slice(-1)[0].classList.contains('call') && qa('#trayPatient .keypad').length === 0);
  // mattina e giorno dopo in telefonata
  click('#trayPatient [data-act="reply"][data-k="confirm"]');
  click('#trayPatient [data-act="channel"]');
  click('[data-act="time"][data-k="3"]');
  ok('mattina in telefonata: tastierino a 2 tasti', qa('#trayPatient .keypad .key').length === 2 && keysOf('#trayPatient') === 'ok,late', keysOf('#trayPatient'));
  ok('mattina: «Se tarda, ce lo dica»', txt(qa('#chatPatient .msg.call').slice(-1)[0]).includes('ce lo dica'));
  click('#trayPatient .key[data-k="late"]');
  ok('ritardo: 3 tasti con i minuti', keysOf('#trayPatient') === 'l10,l20,l30');
  click('#trayPatient .key[data-k="l10"]');
  ok('ritardo: tasti come/move/cancel', keysOf('#trayPatient') === 'come,move,cancel');
  click('#trayPatient .key[data-k="come"]');
  ok('arriva comunque', T.S.rem[3].st === 'lateok');
  click('[data-act="time"][data-k="4"]');
  ok('giorno dopo in telefonata: tasti good/mid/bad', keysOf('#trayPatient') === 'good,mid,bad', keysOf('#trayPatient'));
  ok('giorno dopo: «ci richiami», non «ci scriva»', (() => { const l = txt(qa('#chatPatient .msg.call').slice(-1)[0]); return l.includes('ci richiami') && !l.includes('ci scriva'); })());
  click('#trayPatient .key[data-k="good"]');
  ok('questionario risposto, percorso concluso', T.S.phase === 'done' && T.S.survey === 'good');

  // ================= GIORNATA IN DIRETTA =================
  T.goTo(3, true);
  ok('prima della mattina: nessun blocco in diretta', (T.ui.view = 'console', T.ui.req = 'maria', T.renderAll(), !txt(q('#console')).includes('La giornata, in diretta')));
  T.ui.view = 'patient'; T.renderAll();
  click('[data-act="time"][data-k="3"]');
  T.ui.view = 'console'; T.renderAll();
  ok('mattina: blocco «La giornata, in diretta» in console', txt(q('#console')).includes('La giornata, in diretta'));
  ok('c\'è «Segna l\'arrivo» e le prestazioni sono «Da fare»', !!q('[data-act="live-arrive"]') && qa('#console .rem-row').filter(r => txt(r).includes('Da fare')).length >= 4);
  ok('nessuna stima di attesa nel blocco', !/attesa di|minuti di attesa|circa \d+ minuti d/i.test(txt(q('#console .sec h3 + .small'))), txt(q('#console')).slice(0, 10));
  T.ui.view = 'patient'; T.renderAll();
  ok('prima dell\'arrivo: nessun riquadro nel telefono', q('#livePatient').hidden && q('#liveCare').hidden);
  T.ui.view = 'console'; T.renderAll();
  click('[data-act="live-arrive"]');
  ok('arrivata', T.S.day.arrived === true);
  ok('console: pillola «In struttura» e arrivo segnato', txt(q('#console')).includes('In struttura') && txt(q('#console')).includes('Arrivata'));
  T.ui.view = 'patient'; T.ui.phone = 'patient'; T.renderAll();
  ok('telefono di Maria: riquadro in diretta visibile', !q('#livePatient').hidden && vis(q('#livePatient')));
  const li = qa('#livePatient .lv li');
  ok('5 tappe: Arrivo, Prelievo, ECG, Visita, Fine', li.map(txt).join() === 'Arrivo,Prelievo,ECG,Visita,Fine', li.map(txt).join());
  ok('Arrivo fatto, Prelievo corrente', li[0].classList.contains('is-done') && li[1].classList.contains('is-cur') && !li[2].classList.contains('is-cur'));
  const items = T.S.plan.days[0].items;
  ok('testo: Ora Prelievo alle ora prevista; Poi ECG', (() => { const t = txt(q('#livePatient .live-now')); return t.includes('Ora: Prelievo, alle ' + T.E.hm(items[0].start)) && t.includes('Poi: Elettrocardiogramma, alle ' + T.E.hm(items[1].start)); })(), txt(q('#livePatient .live-now')));
  ok('riquadro nascosto ai lettori di schermo (annuncia la chat)', q('#livePatient').getAttribute('aria-hidden') === 'true');
  ok('Maria: messaggio di arrivo segnato', txt(q('#chatPatient')).includes('Il Suo arrivo è segnato'));
  ok('in struttura niente più risposte ai promemoria', T.replyKeys() === null && qa('#trayPatient [data-act="reply"]').length === 0 && !q('#trayPatient [data-act="channel"]'));
  ok('Anna vede il riquadro (ha scelto «segue la giornata»)', (T.ui.phone = 'care', T.ui.view = 'care', T.renderAll(), !q('#liveCare').hidden && txt(q('#liveCare .live-now')).startsWith('Ora per Maria: Prelievo')), txt(q('#liveCare')));
  ok('Anna: messaggio «Maria è arrivata in struttura»', txt(q('#chatCare')).includes('Maria è arrivata in struttura'));
  T.ui.phone = 'patient'; T.ui.view = 'patient'; T.renderAll();
  // ordine delle prestazioni: non si salta
  T.ACT.liveDone('ECG'); ok('ECG prima del prelievo: ignorato', T.S.day.done.length === 0);
  T.ACT.liveEnd(); ok('chiudere prima della fine: ignorato', !T.S.day.end);
  T.ui.view = 'console'; T.renderAll();
  click('[data-act="live-done"][data-c="PRE"]');
  ok('prelievo concluso', T.S.day.done.join() === 'PRE');
  ok('messaggio «Prelievo concluso. Ora: Elettrocardiogramma»', txt(q('#chatPatient')).includes('Prelievo concluso. Ora: Elettrocardiogramma'));
  T.ui.view = 'patient'; T.renderAll();
  const li2 = qa('#livePatient .lv li');
  ok('riquadro: Prelievo fatto, ECG corrente', li2[1].classList.contains('is-done') && li2[2].classList.contains('is-cur'));
  T.ui.view = 'console'; T.renderAll();
  click('[data-act="live-done"][data-c="ECG"]');
  ok('«Visita cardiologica» è la prossima e il testo dice «conclusa» al femminile', (() => { T.ACT.liveDone('CAR'); T.renderAll(); const m = qa('#chatPatient .msg').map(txt).find(t => t.startsWith('Visita cardiologica conclusa')); return !!m; })());
  ok('tutte concluse; la giornata non è ancora chiusa', T.S.day.done.length === 3 && !T.S.day.end);
  T.ui.view = 'console'; T.renderAll();
  ok('console: «Chiudi la giornata»', !!q('[data-act="live-end"]'));
  click('[data-act="live-end"]');
  ok('giornata chiusa', T.S.day.end);
  T.ui.view = 'patient'; T.renderAll();
  ok('riquadro: «Giornata conclusa»', txt(q('#livePatient .live-h')).startsWith('Giornata conclusa') && qa('#livePatient .lv li.is-done').length === 5, txt(q('#livePatient .live-h')));
  ok('vassoio: messaggio sul giorno dopo', txt(q('#trayPatient')).includes('Giornata conclusa'));
  // il giorno dopo il questionario si può ancora compilare
  click('[data-act="time"][data-k="4"]');
  ok('giorno dopo: tasti questionario', keysOf('#trayPatient') === 'good,mid,bad', keysOf('#trayPatient'));
  click('#trayPatient [data-act="reply"][data-k="mid"]');
  ok('questionario ok, fase done', T.S.phase === 'done' && T.S.survey === 'mid');

  // Anna senza «segue la giornata»
  T.goTo(2, true); T.ACT.patient('confirm'); T.ACT.shareYes(true, false);
  T.ACT.time(3); T.ACT.liveArrive(); T.ui.phone = 'care'; T.ui.view = 'care'; T.renderAll();
  ok('Anna senza consenso live: nessun riquadro', q('#liveCare').hidden);
  ok('Anna senza consenso live: nessun messaggio sull\'arrivo', !txt(q('#chatCare')).includes('arrivata in struttura'), txt(q('#chatCare')).slice(-200));
  T.ui.view = 'console'; T.ui.req = 'maria'; T.renderAll();
  ok('console dice che Anna non vede la giornata', txt(q('#console')).includes('Il giorno stesso non vede a che punto è la giornata'));
  ok('console: blocco in diretta dice «Maria vede» e non «Anna»', txt(q('#console')).includes('Maria vede nel telefono'), '');

  // revoca a metà giornata
  T.goTo(3, true); T.ACT.time(3); T.ACT.liveArrive();
  T.ui.phone = 'care'; T.ui.view = 'care'; T.renderAll();
  ok('con consenso: riquadro di Anna visibile', !q('#liveCare').hidden);
  T.ACT.revoke(); T.renderAll();
  ok('revoca: il riquadro di Anna scompare', q('#liveCare').hidden);

  // ritardo + arrivo: orari slittati
  T.goTo(3, true); T.ACT.time(3); T.ACT.reply('late'); T.ACT.reply('l20'); T.ACT.reply('come'); T.ACT.liveArrive();
  const it0 = T.S.plan.days[0].items[0];
  ok('con 20′ di ritardo la prima prestazione è slittata di 20′', T.liveStart(0) === it0.start + 20, T.liveStart(0) + ' vs ' + it0.start);
  T.ui.phone = 'patient'; T.ui.view = 'patient'; T.renderAll();
  ok('il riquadro mostra l\'orario slittato', txt(q('#livePatient .live-now')).includes('alle ' + T.E.hm(it0.start + 20)), txt(q('#livePatient .live-now')));

  // annullare/spostare azzera la giornata in diretta
  T.goTo(3, true); T.ACT.time(2); T.ACT.reply('cancel'); T.ACT.reply('cancelyes');
  ok('annullata: nessun riquadro e giornata azzerata', !T.S.day.arrived && (T.renderAll(), q('#livePatient').hidden));

  return { fails, out };
})()
