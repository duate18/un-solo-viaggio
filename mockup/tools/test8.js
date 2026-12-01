// Prove della versione 15: promemoria nei termini, numero verificato, consenso con scadenza, motivo dell'annullo,
// otto indicatori, viaggio in bus, agenda da file CSV, timbro sul biglietto, ora simulata nel telefono.
(async () => {
  const T = window.__t; const out = []; let fails = 0;
  const ok = (name, cond, extra) => { if (!cond) fails++; out.push((cond ? 'OK   ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  -> ' + extra : '')); };
  const txt = (el) => el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
  const q = (s) => document.querySelector(s);
  const qa = (s) => Array.from(document.querySelectorAll(s));
  const click = (s) => { const e = typeof s === 'string' ? q(s) : s; if (!e) throw new Error('manca ' + s); e.click(); };
  const view = (v) => { T.ui.view = v; if (v !== 'console') T.ui.phone = v; T.renderAll(); };
  const wdBetween = (a, b) => { let n = 0; const x = new Date(a.getTime()); for (x.setDate(x.getDate() + 1); x < b; x.setDate(x.getDate() + 1)) if (T.isWork(x)) n++; return n; };
  T.ui.travel = 'car';

  // ---------- A1: promemoria nei termini ----------
  T.goTo(3, true);
  const visit = T.WD[T.S.plan.days[0].d], r1 = T.remDate(1), term = T.termOf();
  ok('A1: il termine è 2 giorni lavorativi prima della giornata', T.isWork(term) && wdBetween(term, visit) === 1, term + ' / ' + visit);
  ok('A1: il primo promemoria è un giorno lavorativo prima del termine', T.isWork(r1) && wdBetween(r1, term) === 0 && r1 < term, r1 + ' / ' + term);
  ok('A1: etichetta «Prima del termine»', txt(q('[data-act="time"][data-k="1"]')) === 'Prima del termine', txt(q('[data-act="time"][data-k="1"]')));
  click('[data-act="time"][data-k="1"]');
  const m1 = qa('#chatPatient .msg.org').map(txt).slice(-1)[0];
  ok('A1: il promemoria dice entro quando disdire', m1.includes('entro ' + T.fLong(term)), m1);
  ok('A1: senza «tra 3 giorni»', !m1.includes('tra 3 giorni'), m1);
  click('#trayPatient [data-act="reply"][data-k="cancel"]'); click('#trayPatient [data-act="reply"][data-k="cancelyes"]');
  ok('A1: disdetta al primo promemoria = nei termini', T.S.inTerm === true, T.S.inTerm);
  ok('A1: registro «nei termini»', T.S.log.some((l) => l.includes('nei termini')), T.S.log.join(' | '));
  T.goTo(4, true);
  ok('A1: disdetta il giorno prima = dopo il termine', T.S.inTerm === false, T.S.inTerm);
  view('console'); T.ui.req = 'maria'; T.renderAll();
  ok('A1: la console lo dice', txt(q('#console')).includes('dopo il termine per disdire'));
  T.rules.cancelWd = 0; T.goTo(3, true);
  ok('A1: senza termine l’etichetta torna «Primo promemoria»', txt(q('[data-act="time"][data-k="1"]')) === 'Primo promemoria' && T.termOf() === null);
  T.rules.cancelWd = 2;

  // ---------- A2: numero verificato ----------
  T.goTo(0, true); click('#trayPatient [data-act="send"]');
  ok('A2: domanda sul numero dopo la foto', txt(qa('#chatPatient .msg.org').slice(-1)[0]).includes('questo numero è di Maria R.'));
  T.ACT.chk(true); T.ACT.approve();
  ok('A2: senza verifica la proposta non parte', T.S.phase === 'requested');
  view('console'); T.ui.req = 'maria'; T.renderAll();
  ok('A2: console «Numero da verificare» e pulsante disattivato', txt(q('#console')).includes('Numero da verificare') && q('#console [data-act="approve"]').disabled);
  view('patient'); click('#trayPatient [data-act="idv"][data-k="no"]');
  ok('A2: «No, non sono io» blocca tutto', T.S.idv === 'no' && txt(q('#trayPatient')).includes('Conversazione sospesa'));
  view('console'); ok('A2: console «Numero non confermato»', txt(q('#console')).includes('Numero non confermato'));
  T.goTo(0, true); click('#trayPatient [data-act="send"]'); click('#trayPatient [data-act="idv"][data-k="yes"]');
  ok('A2: dopo il sì, domanda sul viaggio con due tasti', qa('#trayPatient [data-act="mode"]').length === 2);
  ok('A2: la scena 1 non è finita finché non si sceglie il viaggio', !T.SCENES[0].done());
  click('#trayPatient [data-act="mode"][data-k="car"]');
  ok('A2: scena 1 finita', T.SCENES[0].done());

  // ---------- A3: consenso del familiare con scadenza ----------
  T.goTo(2, true); T.ACT.patient('confirm'); view('patient'); click('#trayPatient [data-act="share-open"]');
  ok('A3: la finestra dice fino a quando vale', txt(q('#sheet')).includes('Vale fino al'));
  click('#chkLive'); click('[data-act="share-save"]');
  const until = new Date(T.WD[T.S.plan.days[T.S.plan.days.length - 1].d].getTime()); until.setDate(until.getDate() + 1);
  ok('A3: scadenza = il giorno dopo la giornata', T.S.share.until && T.S.share.until.getTime() === until.getTime(), String(T.S.share.until));
  ok('A3: la fascia dice «fino al»', txt(q('#headPatient')).includes('fino al ' + until.getDate()), txt(q('#headPatient')));
  T.ACT.time(4); T.renderAll();
  ok('A3: il giorno dopo Anna sa che scade', txt(q('#chatCare')).includes('Oggi scade la condivisione'));

  // ---------- A4: motivo dell'annullo ----------
  T.goTo(4, true); view('patient');
  ok('A4: quattro motivi, nessun campo libero', qa('#trayPatient [data-act="reason"]').length === 4 && qa('#trayPatient textarea, #trayPatient input').length === 0);
  click('#trayPatient [data-act="reason"][data-k="travel"]');
  ok('A4: motivo registrato', T.S.reason === 'travel' && txt(q('#chatPatient')).includes('Problemi di viaggio') && T.S.log.some((l) => l.startsWith('Motivo dell’annullo')));
  ok('A4: dopo la risposta i tasti spariscono', qa('#trayPatient [data-act="reason"]').length === 0);
  T.goTo(3, true); T.ACT.time(1); T.ACT.reply('cancel', 'anna'); T.ACT.reply('cancelyes', 'anna'); T.renderAll();
  ok('A4: se annulla Anna, il motivo lo chiede ad Anna', qa('#trayCare [data-act="reason"]').length === 4 && qa('#trayPatient [data-act="reason"]').length === 0);

  // ---------- A5: otto indicatori ----------
  T.goTo(6, true); T.ui.tab = 'kpi'; view('console');
  const kt = txt(q('#console'));
  ok('A5: otto righe', qa('#console tbody tr').length === 8, qa('#console tbody tr').length);
  ok('A5: «Disdette nei termini» e «Posti liberati riassegnati»', kt.includes('Disdette nei termini') && kt.includes('Posti liberati riassegnati'));
  ok('A5: il motivo compare tra gli indicatori', kt.includes('problemi di viaggio'));

  // ---------- C: viaggio in bus ----------
  T.ui.travel = 'bus'; T.goTo(2, true);
  const d0 = T.S.proposal.days[0], bus = T.rules.bus[T.S.pat.comune], tm = T.E.tm;
  ok('C: la scelta della prima scena vale per le altre', T.S.mode === 'bus' && !!d0.bus);
  ok('C: la prima prestazione dopo la corsa, l’accettazione e il tratto a piedi', d0.items[0].start >= tm(bus.arr) + T.rules.walk + T.rules.lead, d0.items[0].start);
  ok('C: si torna con una corsa del pomeriggio', bus.back.map(tm).indexOf(d0.bus.back) >= 0 && d0.bus.back >= d0.items[d0.items.length - 1].end + T.rules.walk);
  ok('C: biglietto con il bus', txt(q('#chatPatient')).includes('Bus da Rionero in Vulture') && txt(q('#chatPatient')).includes('Bus di ritorno'));
  T.ACT.patient('confirm'); T.ACT.time(1); T.renderAll();
  ok('C: il promemoria dice quale bus prendere', txt(qa('#chatPatient .msg.org').slice(-1)[0]).includes('Prenda il bus delle ' + bus.dep));
  T.goTo(1, true);
  ok('C: tutte le opzioni rispettano le corse', T.S.opts.list.length > 0 && T.S.opts.list.every((p) => p.bus && p.days.every((d) => d.items[0].start >= tm(bus.arr) + T.rules.walk + T.rules.lead)));
  T.ACT.modeSet('car');
  ok('C: in console si torna all’auto e le opzioni si ricalcolano', T.S.mode === 'car' && T.S.opts.list.every((p) => !p.bus));
  T.ui.travel = 'car';
  ok('C: Elena viene con il bus', T.OT[1].mode === 'bus' && T.OT[1].proposal.bus);
  T.goTo(2, true);
  ok('C: in auto nessuna corsa', !T.S.proposal.bus && !txt(q('#chatPatient')).includes('Bus da'));

  // ---------- D: agenda da file ----------
  const C = T.csv;
  ok('D: CSV disponibile', !!C);
  const tpl = C.template(), lines = tpl.trim().split(/\r\n/);
  let slots = 0; for (let d = 1; d <= T.E.N_DAYS; d++) T.E.CODES.forEach((c) => { slots += T.E.slots(d, c).length; });
  ok('D: il modello ha un’intestazione e una riga per posto', lines[0] === 'giorno;prestazione;ora' && lines.length - 1 === slots, lines.length + ' vs ' + slots);
  const back = C.parse(tpl);
  ok('D: il modello si rilegge uguale', back.rows === slots && back.errors.length === 0 && back.outside === 0);
  const bad = C.parse('giorno;prestazione;ora\n2001-01-01;PRE;08:00\nxx;PRE;08:00\n' + lines[1].split(';')[0] + ';TAC;08:00\n' + lines[1].split(';')[0] + ';PRE;25:00\n' + lines[1] + '\n' + lines[1]);
  ok('D: righe fuori periodo, giorno, prestazione e ora non validi, doppie', bad.outside === 1 && bad.errors.length === 3 && bad.rows === 1 && bad.dup === 1, JSON.stringify(bad));
  // un'agenda con la visita cardiologica solo l'ultimo giorno
  const custom = lines.slice(1).filter((l) => l.split(';')[1] !== 'CAR').concat([T.WD[10].getFullYear() + '-' + String(T.WD[10].getMonth() + 1).padStart(2, '0') + '-' + String(T.WD[10].getDate()).padStart(2, '0') + ';Visita cardiologica;11:30']).join('\n');
  T.goTo(1, true);
  const res = C.parse(custom);
  ok('D: il nome per esteso della prestazione è accettato', res.errors.length === 0, JSON.stringify(res.errors));
  T.ui.tab = 'agenda'; view('console');
  ok('D: blocco «Agenda da file» in console', txt(q('#console')).includes('Agenda da file') && !!q('#agFile'));
  // carico come farebbe il file scelto
  const dt = new DataTransfer(); dt.items.add(new File([custom], 'prova.csv', { type: 'text/csv' }));
  const inp = q('#agFile'); inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true }));
  await new Promise((r) => setTimeout(r, 300));
  ok('D: agenda caricata dal file', !T.E.agendaIsDefault() && T.E.slots(10, 'CAR').length === 1 && T.E.slots(5, 'CAR').length === 0);
  ok('D: le opzioni di Maria si ricalcolano (visita solo l’ultimo giorno)', T.S.opts.list.every((p) => p.items.find((i) => i.code === 'CAR').d === 10), JSON.stringify(T.S.opts.list.map((p) => p.sig)));
  ok('D: la console dice quante righe', txt(q('#console')).includes('Agenda caricata da «prova.csv»'));
  click('#console [data-act="csv-reset"]');
  ok('D: si torna all’agenda d’esempio', T.E.agendaIsDefault() && T.S.opts.list.some((p) => p.trips === 1));
  // un file senza posti validi non cambia nulla
  const dt2 = new DataTransfer(); dt2.items.add(new File(['giorno;prestazione;ora\n2001-01-01;PRE;08:00'], 'vuoto.csv', { type: 'text/csv' }));
  const inp2 = q('#agFile'); inp2.files = dt2.files; inp2.dispatchEvent(new Event('change', { bubbles: true }));
  await new Promise((r) => setTimeout(r, 300));
  ok('D: file senza posti validi: agenda invariata e avviso', T.E.agendaIsDefault() && txt(q('#console')).includes('non ci sono posti validi'));
  T.goTo(2, true); T.ACT.patient('confirm');
  const exp = C.confirmed();
  ok('D: esportazione con Maria e Franco', exp.split(/\r\n/)[0].startsWith('giorno;ora;prestazione') && exp.includes('Maria R.') && exp.includes('Franco B.'), exp);
  // il download crea un file CSV
  let made = null; const orig = URL.createObjectURL; URL.createObjectURL = (b) => { made = b; return 'blob:prova'; };
  T.ui.tab = 'agenda'; view('console'); click('#console [data-act="csv-template"]'); URL.createObjectURL = orig;
  ok('D: «Scarica il modello» crea un file CSV', made && made.type.startsWith('text/csv'));

  // ---------- timbro e ora simulata ----------
  T.goTo(2, true); view('patient');
  const stamp = () => q('#chatPatient .tkmsg .stamp');
  ok('timbro nascosto prima della risposta', stamp() && stamp().hidden);
  click('#trayPatient [data-act="p-confirm"]');
  ok('timbro «Confermato» dopo la conferma', !stamp().hidden && txt(stamp()) === 'Confermato');
  T.goTo(2, true); view('patient'); click('#trayPatient [data-act="p-other"]'); view('patient');
  ok('timbro «Sostituito» con «Altra proposta»', txt(stamp()) === 'Sostituito');
  T.goTo(4, true); view('patient');
  ok('timbro «Annullato» dopo l’annullo', txt(stamp()) === 'Annullato');
  T.goTo(3, true); view('patient');
  ok('ora simulata nel telefono', /^\d{2}:\d{2}/.test(txt(q('#headPatient .p-status'))), txt(q('#headPatient .p-status')));
  T.ACT.time(2); T.renderAll();
  ok('l’ora segue il tempo simulato', txt(q('#headPatient .p-status')).startsWith('09:00'), txt(q('#headPatient .p-status')));

  return { fails, out };
})()
