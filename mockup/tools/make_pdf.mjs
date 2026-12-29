// Rifà il PDF illustrato dal mockup: una pagina per ogni momento del percorso, con le schermate vere.
// Uso (dalla cartella mockup/tools, dopo python3 build_test.py):
//   node make_pdf.mjs out_test.html ../../pdf/Un-solo-viaggio_percorso-illustrato_v16.pdf
// FAKEDATE=AAAA-MM-GG fissa la data di apertura (le date nelle schermate dipendono dal giorno in cui si genera).
import { resolve, dirname } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { openChrome, sleep } from './cdp.mjs';

const [html = 'out_test.html', outPdf = '../../pdf/Un-solo-viaggio_percorso-illustrato_v16.pdf'] = process.argv.slice(2);
const here = dirname(fileURLToPath(import.meta.url));
const W = 1440, H = 1100, DSF = 1.5, VERSION = '16';

/* Le pagine. go: che cosa fare nel mockup (codice eseguito nella pagina, con T = window.__t). */
const PAGES = [
  { n: '', title: 'Un solo viaggio · percorso illustrato', cover: true, go: `T.goTo(0, true); scrollTo(0, 0);` },
  { n: 1, title: 'La richiesta', text: 'Maria scrive alla struttura dal telefono che usa già e manda la foto delle ricette. Per sicurezza la segreteria le chiede di confermare che il numero è suo: finché non lo fa non parte nessuna proposta. A sinistra c’è sempre una sola cosa da fare; i pulsanti arancioni la indicano.',
    go: `T.goTo(0, true); T.ACT.send(); T.renderAll(); at('.try');` },
  { n: 1, title: 'Come verrà', text: 'Dopo il numero, una domanda sola: in auto o con il bus. In auto il tempo di viaggio serve per l’ora di partenza e le ore di guida; con il bus contano le corse, che la struttura scrive tra le regole.',
    go: `T.goTo(0, true); T.ACT.send(); T.ACT.idv('yes'); T.renderAll(); at('.try');` },
  { n: 2, title: 'La proposta', text: 'L’operatore controlla la ricetta e sceglie le prestazioni dal catalogo della struttura. Il sistema confronta agende e regole e mostra tre modi di organizzarle, ciascuno con i suoi viaggi, le ore di viaggio e i giorni di attesa in più. L’operatore decide.',
    go: `T.goTo(1, true); T.ACT.chk(true); T.renderAll(); at('.try');` },
  { n: 2, title: 'Con il bus', text: 'Per chi viene con il bus le corse sono una regola della struttura, come la pausa massima: la giornata comincia dopo l’arrivo della corsa, più il tratto a piedi e l’accettazione, e finisce prima dell’ultimo ritorno. Le corse qui sono inventate.',
    go: `T.ui.travel = 'bus'; T.goTo(1, true); T.ACT.chk(true); T.renderAll(); at('#console .seg2', 190); T.ui.travel = 'car';` },
  { n: 2, title: 'Le altre richieste dell’elenco', text: 'La console gestisce più richieste insieme, ognuna con il suo stato e la sua cronologia. Elena viene con il bus e ha già ricevuto la proposta: per provare i casi la console simula la sua risposta. Franco ha già una giornata confermata.',
    go: `T.goTo(1, true); T.ui.req = 'elena'; T.renderAll(); at('.try');` },
  { n: 3, title: 'La conferma', text: 'Maria riceve la giornata come un biglietto: una data, un’unica ora di arrivo, le prestazioni in fila. Conferma con un tocco e il biglietto si timbra. Può salvarlo nel calendario o stamparlo; la segreteria può stamparlo per chi non usa il telefono.',
    go: `T.goTo(2, true); T.ACT.patient('confirm'); T.renderAll(); at('.try'); chatTo('.tkmsg');` },
  { n: 3, title: 'La scheda «Prima di venire»', text: 'Con la conferma arriva la scheda: che cosa portare, la preparazione per ogni prestazione, come arrivare e che cosa fare se si tarda. I testi li scrive la struttura; il sistema li allega alla giornata e non li legge né li corregge.',
    go: `T.goTo(2, true); T.ACT.patient('confirm'); T.renderAll(); at('.try'); document.querySelectorAll('#chatPatient .carry details')[0].open = true; chatTo('.carry');` },
  { n: 3, title: 'Il familiare, fino a una data', text: 'Maria sceglie che cosa può vedere e fare Anna. La condivisione vale fino al giorno dopo la giornata e poi scade da sola; Maria può revocarla prima. Anna non vede la ricetta né i messaggi con la struttura.',
    go: `T.goTo(2, true); T.ACT.patient('confirm'); T.ui.consent = true; T.renderAll(); at('.try');` },
  { n: 4, title: 'Il primo promemoria, prima del termine', text: 'Il primo promemoria arriva il giorno lavorativo prima del termine per disdire, saltando festivi e fine settimana, e dice la data del termine: così un posto liberato va in tempo a un’altra persona. Il termine è una regola della struttura.',
    go: `T.goTo(3, true); T.ACT.time(1); T.renderAll(); at('.try');` },
  { n: 4, title: 'La telefonata a tasti', text: 'Chi preferisce riceve i promemoria come telefonata automatica e risponde con i tasti 1, 2 e 3. Prima di annullare, il telefono chiede conferma. Nel mockup la chiamata è simulata: non parte nulla.',
    go: `T.goTo(3, true); T.ACT.channel(); T.ACT.time(1); T.ACT.reply('cancel'); T.renderAll(); at('.try');` },
  { n: 4, title: 'I promemoria arrivano anche ad Anna', text: 'Anna riceve gli stessi promemoria e, perché Maria lo ha permesso, risponde al suo posto con un tocco. La risposta compare in console con il nome di chi ha risposto.',
    go: `T.goTo(3, true); T.ACT.time(1); T.ACT.reply('confirm', 'anna'); T.ui.phone = T.ui.view = 'care'; T.renderAll(); at('.try');` },
  { n: 4, title: 'Se Maria tarda', text: 'La mattina stessa Maria risponde «Sono in ritardo» e dice di quanto (qui 20 minuti): il telefono le mostra che cosa slitta e le propone di venire comunque, spostare o annullare. In console l’avviso compare con l’effetto su ogni prestazione.',
    go: `T.goTo(3, true); T.ACT.time(3); T.ACT.reply('late'); T.ACT.reply('l20'); T.renderAll(); at('.try');` },
  { n: 4, title: 'La giornata in diretta', text: 'Quando Maria arriva, la segreteria segna l’arrivo e ogni prestazione conclusa. Maria, e Anna se Maria ha scelto così, vedono a che punto è la giornata: solo stati e orari in agenda, nessuna stima di attesa, nessun esito.',
    go: `T.goTo(3, true); T.ACT.time(3); T.ACT.liveArrive(); T.ACT.liveDone('PRE'); T.renderAll(); at('.try');` },
  { n: 5, title: 'Se qualcuno annulla', text: 'Il giorno prima, già oltre il termine, Maria annulla. I tre posti tornano liberi lo stesso e per ognuno il sistema indica chi, in lista d’attesa, fa in tempo ad arrivare. L’operatore decide a chi offrirlo. Maria può dire perché, solo con motivi organizzativi.',
    go: `T.goTo(4, true); T.renderAll(); at('.try');` },
  { n: 5, title: 'Anche una telefonata libera posti', text: 'Franco aveva una giornata confermata. Se telefona per annullare, la segreteria lo registra con un tocco: i posti entrano nella stessa lista d’attesa e chi ha già un’offerta per un altro posto non viene proposto una seconda volta.',
    go: `T.goTo(4, true); T.ACT.phoneCall('cancel', T.OT[0]); T.ui.req = 'franco'; T.renderAll(); at('.try');` },
  { n: 6, title: 'Le regole della struttura', text: 'Le regole le scrive la struttura e il sistema le applica: durate, anticipo, pausa massima, il termine per disdire, il ritardo che si può assorbire, i tempi in auto e le corse del bus. Cambiane una e le proposte si ricalcolano.',
    go: `T.goTo(5, true); T.ui.open.term = T.ui.open.late = true; T.renderAll(); at('.try');` },
  { n: 6, title: 'I testi della scheda «Prima di venire»', text: 'La struttura scrive una volta sola la preparazione per ogni prestazione, come arrivare e che cosa fare se si tarda, e vede subito come comparirà nel telefono di Maria. Qui i testi sono segnaposto.',
    go: `T.goTo(5, true); T.renderAll(); const d = document.querySelector('#console details.infoed'); d.open = true; at('#console details.infoed', 200);` },
  { n: 7, title: 'Dove manca un posto, e l’agenda da file', text: 'Il sistema confronta le richieste dell’ultimo mese con agenda e regole e indica dove un posto in più toglierebbe viaggi. Non apre posti e non scrive nell’agenda: decide la struttura. Nel pilota l’agenda arriva da file CSV: qui si carica e si esportano le giornate confermate.',
    go: `T.goTo(6, true); T.renderAll(); at('.try');` },
  { n: 7, title: 'Gli indicatori del pilota', text: 'Otto indicatori, tra cui le disdette nei termini e i posti liberati riassegnati. Qui nascono dal caso simulato; nel pilota si misurano su pazienti reali dopo due settimane di misura iniziale, e solo allora si fissano gli obiettivi.',
    go: `T.goTo(6, true); T.ui.tab = 'kpi'; T.renderAll(); at('.try');` }
];

const HELPERS = `window.at = function (sel, off) { const e = document.querySelector(sel); if (e) window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - (off || 84)); };
window.atText = function (sel, t, off) { const e = Array.from(document.querySelectorAll(sel)).find(function (x) { return x.textContent.trim() === t; }); if (e) window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - (off || 84)); };
window.chatTo = function (sel) { const c = document.querySelector('#chatPatient'), e = c.querySelector(sel); if (e) c.scrollTop = Math.max(0, e.offsetTop - c.offsetTop - 8); };
window.T = window.__t;`;
const FREEZE = `.demo{min-height:1300px}html{scroll-behavior:auto!important}.stick{position:static!important}*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}.toast{display:none!important}`;

const c = await openChrome(W, H);
await c.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: DSF, mobile: false });
if (process.env.FAKEDATE) {
  await c.send('Page.addScriptToEvaluateOnNewDocument', { source: "(function(){const target=new Date('" + process.env.FAKEDATE + "T10:30:00').getTime();const D=Date;const off=target-D.now();function F(...a){if(!new.target)return new D(D.now()+off).toString();if(a.length===0)return new D(D.now()+off);return new D(...a);}F.prototype=D.prototype;F.now=()=>D.now()+off;F.UTC=D.UTC;F.parse=D.parse;window.Date=F;})();" });
}
await c.send('Page.navigate', { url: pathToFileURL(resolve(html)).href });
await sleep(1800);
await c.evaluate(HELPERS + `; const st = document.createElement('style'); st.textContent = ${JSON.stringify(FREEZE)}; document.head.appendChild(st); 1`);

const shots = [];
for (const pg of PAGES) {
  await c.evaluate('(function(){' + pg.go + '})(); 1');
  await sleep(450);
  const s = await c.send('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
  shots.push(s.result.data);
  process.stdout.write('.');
}
const today = await c.evaluate(`(function(){ const d = new Date(); return d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear(); })()`);
console.log(' schermate', shots.length);

/* Il carattere del mockup, preso dal file costruito: lo stesso nel PDF. */
const built = readFileSync(resolve(here, '../Un-solo-viaggio_mockup.html'), 'utf8');
const fonts = (built.match(/@font-face\{[^}]+\}/g) || []).join('\n');
const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const N = PAGES.length;
const page = (pg, i) => {
  const foot = '<div class="ft"><span>Un solo viaggio · percorso illustrato, versione ' + VERSION + ' del mockup · dati inventati, nessuna funzione clinica</span><span>' + (i + 1) + ' / ' + N + '</span></div>';
  if (pg.cover) {
    return '<section class="pg cover"><img class="shot small" src="data:image/jpeg;base64,' + shots[i] + '" alt="">' +
      '<div class="cols"><div><h2>Che cosa mostra</h2><ul>' +
      ['Il calcolatore: quanti viaggi si risparmiano, da ogni comune d’esempio', 'La richiesta dal telefono che si usa già, con il numero verificato', 'Una proposta con il minor numero di viaggi, in auto o con il bus', 'La giornata come un biglietto, anche nel calendario o su carta', 'Il familiare, solo con il consenso e fino a una data', 'Promemoria nei termini per disdire, anche con telefonata a tasti', 'Il ritardo della mattina e la giornata in diretta', 'I posti liberati, riassegnati dalla lista d’attesa', 'Regole e testi della struttura, agenda da file CSV', 'Dove manca un posto, e gli otto indicatori del pilota'].map((t) => '<li>' + esc(t) + '</li>').join('') + '</ul></div>' +
      '<div><h2>Come si usa</h2><p>Queste pagine sono le schermate della versione interattiva, nell’ordine dei sette passaggi del percorso guidato. La versione interattiva è un unico file web: si apre con un doppio clic in qualsiasi browser, senza installare nulla e senza connessione.</p><p>In ogni pagina, a sinistra, c’è il passaggio con la sola cosa da fare; a destra uno schermo alla volta: il telefono di Maria, quello di Anna o la console della segreteria.</p></div>' +
      '<div><h2>Che cosa non fa</h2><p>Non legge le ricette, non interpreta esami, non dà indicazioni cliniche e non apre posti in agenda: le prestazioni le sceglie l’operatore, i testi di preparazione li scrive la struttura. Persone, ricette, orari, agende, corse del bus, liste d’attesa, richieste e tempi di viaggio sono inventati.</p></div></div>' +
      '<p class="note">Realizzato per una candidatura alla Polimedica Digital Health Challenge. Schermate generate il ' + today + ': le date dipendono dal giorno di apertura.</p>' + foot + '</section>';
  }
  return '<section class="pg"><header><span class="nb">' + pg.n + '</span><div><h1>' + esc(pg.title) + '</h1><p>' + esc(pg.text) + '</p></div></header>' +
    '<img class="shot" src="data:image/jpeg;base64,' + shots[i] + '" alt="">' + foot + '</section>';
};
const doc = '<!doctype html><html lang="it"><head><meta charset="utf-8"><title>Un solo viaggio – percorso illustrato</title><style>' + fonts + `
@page{size:1500px 1400px;margin:0}
*{box-sizing:border-box}html,body{margin:0;padding:0}
body{font-family:"Viaggio Sans",Carlito,Calibri,sans-serif;color:#16202C;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.pg{position:relative;width:1500px;height:1400px;padding:34px 30px 0;background:#E6EEF7;page-break-after:always;break-after:page;overflow:hidden}
.pg:last-child{page-break-after:auto;break-after:auto}
header{display:flex;gap:18px;align-items:flex-start;margin:0 0 18px;min-height:128px}
.nb{flex:none;display:grid;place-items:center;width:56px;height:56px;border-radius:3px;background:#FF6C31;color:#16202C;font-weight:700;font-size:30px}
h1{margin:0 0 6px;font-size:36px;line-height:1.1;color:#1C5DA0;font-weight:700}
header p{margin:0;font-size:20.5px;line-height:1.42;color:#3B4552;max-width:1280px}
.shot{display:block;width:1440px;height:1100px;border:1px solid #BFC9D5;background:#fff}
.cover .shot.small{height:auto;width:1440px;max-height:760px;object-fit:cover;object-position:top}
.cols{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:20px}
.cols>div{background:#fff;border-top:6px solid #1C5DA0;padding:18px 20px}
.cols>div:nth-child(2){border-top-color:#FF6C31}
.cols h2{margin:0 0 10px;font-size:24px;color:#134378}
.cols ul{margin:0;padding-left:20px;font-size:17.5px;line-height:1.45}
.cols p{margin:0 0 10px;font-size:17.5px;line-height:1.5;color:#3B4552}
.note{margin:14px 0 0;font-size:15px;color:#3B4552}
.ft{position:absolute;left:30px;right:30px;bottom:22px;display:flex;justify-content:space-between;font-size:15px;color:#3B4552}
</style></head><body>` + PAGES.map(page).join('') + '</body></html>';
const tmp = resolve(here, 'out_pdf.html');
writeFileSync(tmp, doc);
await c.send('Emulation.clearDeviceMetricsOverride');
await c.send('Page.navigate', { url: pathToFileURL(tmp).href });
await sleep(1500);
const pdf = await c.send('Page.printToPDF', { printBackground: true, preferCSSPageSize: true, marginTop: 0, marginBottom: 0, marginLeft: 0, marginRight: 0 });
writeFileSync(resolve(outPdf), Buffer.from(pdf.result.data, 'base64'));
unlinkSync(tmp);
console.log('scritto', resolve(outPdf), Math.round(Buffer.from(pdf.result.data, 'base64').length / 1024) + ' KB', c.errors.length ? c.errors : 'nessun errore');
c.close();
process.exit(0);
