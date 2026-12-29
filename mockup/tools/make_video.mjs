// Video di circa 2 minuti e mezzo con i sottotitoli del pitch, registrato dal mockup vero (Chrome senza interfaccia + ffmpeg).
// Uso (dalla cartella mockup/tools, dopo python3 build_test.py):
//   node make_video.mjs out_test.html ../../video/Un-solo-viaggio_video-sottotitolato_v16.mp4
// Scrive anche il file .srt con i sottotitoli accanto al video. Servono ffmpeg e Node 22+.
// FRAMES_DIR = cartella per i fotogrammi temporanei (di default nella cartella temporanea del sistema). FAKEDATE come nelle prove.
// I testi dei sottotitoli sono quelli di docs/Pitch.md, senza la riga con i nomi (i nomi li dite voi a voce, se volete).
import { resolve, join, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { openChrome, sleep } from './cdp.mjs';

const [html = 'out_test.html', outMp4 = '../../video/Un-solo-viaggio_video-sottotitolato_v16.mp4'] = process.argv.slice(2);
const W = 1600, H = 900, DSF = 1.2; /* fotogrammi 1920 x 1080 */
const framesDir = process.env.FRAMES_DIR || join(tmpdir(), 'usv-frames-' + process.pid);
rmSync(framesDir, { recursive: true, force: true }); mkdirSync(framesDir, { recursive: true });

const OVERLAY_CSS = `
#vcap{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:2147483000;max-width:1180px;width:max-content;box-sizing:border-box;padding:10px 20px 12px;border-radius:3px;background:rgba(22,32,44,.9);color:#fff;font:400 27px/1.32 "Viaggio Sans",Carlito,Calibri,sans-serif;text-align:center;border-left:6px solid #FF6C31}
#vcap.r{left:auto;right:24px;transform:none;max-width:930px;text-align:left}
#vcard{position:fixed;inset:0;z-index:2147482000;display:grid;place-items:center;background:#164A82 var(--plus-w);color:#fff;font-family:"Viaggio Sans",Carlito,Calibri,sans-serif;text-align:center}
#vcard .k{font-size:30px;color:#D6E4F5;margin-bottom:10px}
#vcard h1{font-size:96px;line-height:1;margin:0 0 18px;font-weight:700;letter-spacing:.01em;text-transform:uppercase}
#vcard .big{font-size:150px;line-height:1;font-weight:700;color:#fff}
#vcard .big b{color:#FF6C31}
#vcard p{font-size:38px;line-height:1.3;margin:14px auto 0;max-width:22em}
#vcard small{display:block;margin-top:22px;font-size:24px;color:#D6E4F5}
#vcard .bar{width:120px;height:8px;background:#FF6C31;margin:26px auto 0}
#vcur{position:fixed;left:-60px;top:-60px;z-index:2147483600;width:30px;height:30px;margin:-4px 0 0 -6px;pointer-events:none;transition:left .65s cubic-bezier(.4,0,.2,1),top .65s cubic-bezier(.4,0,.2,1)}
#vcur svg{width:30px;height:30px;display:block}
#vcur::after{content:"";position:absolute;left:-14px;top:-14px;width:40px;height:40px;border-radius:50%;border:4px solid #FF6C31;opacity:0}
#vcur.tap::after{animation:vtap .45s ease-out}
@keyframes vtap{from{opacity:1;transform:scale(.3)}to{opacity:0;transform:scale(1.3)}}
.is-hint{animation:none!important}.live-h i{animation:none!important}.toast{display:none!important}html{scroll-behavior:auto!important}.demo{min-height:1300px}.stick{position:static!important}
.screen{height:500px!important}
`;
const OVERLAY_JS = `
(function(){
  const st = document.createElement('style'); st.textContent = ${JSON.stringify(OVERLAY_CSS)}; document.head.appendChild(st);
  const cap = document.createElement('div'); cap.id = 'vcap'; cap.hidden = true; document.body.appendChild(cap);
  const card = document.createElement('div'); card.id = 'vcard'; card.hidden = true; document.body.appendChild(card);
  const cur = document.createElement('div'); cur.id = 'vcur';
  cur.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 2.5l15 9.2-6.6 1.6 3.9 6.9-3 1.7-3.9-6.9L4 20z" fill="#fff" stroke="#16202C" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  document.body.appendChild(cur);
  const dot = document.createElement('div'); dot.id = 'vdot'; dot.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;background:#000;opacity:.01;z-index:2147483647;pointer-events:none'; document.body.appendChild(dot);
  window.T = window.__t;
  window.__v = {
    el: function (s) { const e = typeof s === 'string' ? document.querySelector(s) : s; if (!e) throw new Error('manca ' + s); return e; },
    cap: function (t) { cap.textContent = t || ''; cap.hidden = !t; this.nudge(); },
    /* Chrome manda un fotogramma solo quando la pagina cambia: dopo ogni cambio ne forzo qualcuno, così l'ultimo stato arriva sempre nel video. */
    nudge: function () { let n = 0; const dot = document.getElementById('vdot'); (function f() { dot.style.opacity = String(0.01 + (n % 2) * 0.01); if (++n < 6) requestAnimationFrame(f); })(); },
    /* sottotitoli al centro (copertine, prima schermata, piè di pagina) o a destra, sopra la console, per non coprire il telefono */
    side: function () {}, /* dalla versione 16 i sottotitoli stanno sempre al centro */
    card: function (h) { card.innerHTML = h || ''; card.hidden = !h; this.nudge(); },
    at: function (x, y) { cur.style.left = x + 'px'; cur.style.top = y + 'px'; },
    move: function (s) { const r = this.el(s).getBoundingClientRect(); this.at(r.left + Math.min(r.width / 2, 60), r.top + r.height / 2); },
    click: function (s) { const e = this.el(s); cur.classList.remove('tap'); void cur.offsetWidth; cur.classList.add('tap'); e.click(); },
    scroll: function (y, ms) { y = Math.max(0, Math.min(y, document.documentElement.scrollHeight - innerHeight)); return new Promise(function (res) { const y0 = scrollY, t0 = performance.now(); function f(t) { const k = Math.min(1, (t - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; scrollTo(0, y0 + (y - y0) * e); if (k < 1) requestAnimationFrame(f); else res(); } requestAnimationFrame(f); }); },
    yOf: function (s, off) { return this.el(s).getBoundingClientRect().top + scrollY - (off === undefined ? 84 : off); },
    /* porta un elemento nella finestra, se serve, scorrendo con calma */
    ensure: function (s, ms) { const r = this.el(s).getBoundingClientRect(); if (r.top >= 96 && r.bottom <= innerHeight - 110) return Promise.resolve(); return this.scroll(scrollY + r.top - innerHeight * 0.42, ms || 700); }
  };
})(); 1`;

const c = await openChrome(W, H);
await c.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: DSF, mobile: false });
if (process.env.FAKEDATE) {
  await c.send('Page.addScriptToEvaluateOnNewDocument', { source: "(function(){const target=new Date('" + process.env.FAKEDATE + "T10:30:00').getTime();const D=Date;const off=target-D.now();function F(...a){if(!new.target)return new D(D.now()+off).toString();if(a.length===0)return new D(D.now()+off);return new D(...a);}F.prototype=D.prototype;F.now=()=>D.now()+off;F.UTC=D.UTC;F.parse=D.parse;window.Date=F;})();" });
}
await c.send('Page.navigate', { url: pathToFileURL(resolve(html)).href });
await sleep(2000);
await c.evaluate(OVERLAY_JS);

const P = (js) => c.evaluate('(async function(){ ' + js + ' })()');
const frames = [], caps = [];
c.on((d) => {
  if (d.method !== 'Page.screencastFrame') return;
  const f = join(framesDir, 'f' + String(frames.length).padStart(6, '0') + '.jpg');
  writeFileSync(f, Buffer.from(d.params.data, 'base64'));
  frames.push({ ts: d.params.metadata.timestamp || Date.now() / 1000, f });
  c.send('Page.screencastFrameAck', { sessionId: d.params.sessionId });
});
const cap = async (t) => { await P('__v.cap(' + JSON.stringify(t) + ')'); caps.push({ t: Date.now() / 1000, text: t }); };
const card = (h) => P('__v.card(' + JSON.stringify(h) + ')');
const click = async (sel, pause = 500) => { await P('await __v.ensure(' + JSON.stringify(sel) + '); __v.move(' + JSON.stringify(sel) + ')'); await sleep(750); await P('__v.click(' + JSON.stringify(sel) + ')'); await sleep(pause); };
const hover = async (sel) => { await P('__v.move(' + JSON.stringify(sel) + ')'); await sleep(750); };
const scrollTo = (sel, ms = 900, off) => P('await __v.scroll(__v.yOf(' + JSON.stringify(sel) + (off === undefined ? '' : ', ' + off) + '), ' + ms + ')');
let tStart;
const until = async (sec) => { const w = tStart + sec * 1000 - Date.now(); if (w > 0) await sleep(w); };

/* ---- il copione: tempi del pitch ---- */
await P(`T.goTo(0, true); scrollTo(0, 0); __v.at(1000, 700); __v.card('<div><div class="k">Polimedica Digital Health Challenge 2026</div><h1>Un solo viaggio</h1><p>Più prestazioni già prescritte, una sola giornata.</p><div class="bar"></div></div>')`);
await sleep(600);
await c.send('Page.startScreencast', { format: 'jpeg', quality: 88, maxWidth: 1920, maxHeight: 1080, everyNthFrame: 1 });
tStart = Date.now();
await sleep(300);
/* il pannello a sinistra segue il racconto, senza ricominciare lo stato */
const scene = (i) => P(`T.ui.scene = ${i}; T.renderAll()`);
// 0:00 chi siamo
await cap('Presentiamo «Un solo viaggio», un servizio per ridurre i viaggi di chi vive lontano da Melfi.');
await until(10);
// 0:10 il caso
await card('');
await cap('Maria vive a Rionero in Vulture. Il medico le ha prescritto un prelievo, un elettrocardiogramma e una visita cardiologica.');
await hover('.hero .minis .mini:nth-child(1)'); await sleep(1200); await hover('.hero .minis .mini:nth-child(2)'); await sleep(1200); await hover('.hero .minis .mini:nth-child(3)');
await until(19);
await cap('Se ogni prestazione cade in un giorno diverso, Maria fa tre viaggi.');
await hover('.hero .bigticket'); await sleep(1500); await hover('.hero .stamp');
await until(24);
await cap('Maria è un caso inventato, ma il problema è reale per chi vive nell’entroterra.');
await until(30);
// 0:30 il problema
await card('<div><div class="big"><b>79,5%</b></div><p>dei lucani viveva in aree interne nel 2023, lontano dai servizi essenziali</p><small>ISTAT, BesT Basilicata</small></div>');
await cap('Nel 2023 il 79,5% dei lucani viveva in aree interne, lontane dai servizi essenziali: lo dice l’ISTAT.');
await until(40);
await card('<div><div class="big">oltre <b>40.000</b></div><p>persone l’anno, da tutta la regione e dalle province vicine</p><small>dato dichiarato da Polimedica</small></div>');
await cap('Polimedica dichiara oltre quarantamila persone l’anno, da tutta la regione e dalle province vicine.');
await until(49);
await card('<div><div class="big"><b>15′</b></div><p>prima, all’accettazione: chi arriva in ritardo passa per ultimo</p></div>');
await cap('E chi arriva in ritardo passa per ultimo.');
await until(55);
// 0:55 la soluzione
await card('');
await cap('Un solo viaggio mette insieme le prestazioni già prescritte in una sola giornata. Non decide che cosa serve: lo decide il medico. Organizza solo quando farle.');
await P(`T.goTo(0, true); __v.side(true)`);
await scrollTo('.try', 1100, 84);
await click('#trayPatient [data-act="send"]', 700);
await click('#trayPatient [data-act="idv"][data-k="yes"]', 700);
await click('#trayPatient [data-act="mode"][data-k="bus"]', 600);
await until(63);
await cap('L’operatore approva la proposta e Maria risponde con un tocco, su WhatsApp o a voce.');
await scene(1);
await click('#chkRx', 400);
await click('#console [data-act="approve"]', 900);
await scrollTo('.try', 700, 84);
await scene(2);
await click('#trayPatient [data-act="p-confirm"]', 900);
await until(70.5);
await cap('Poi arrivano i promemoria: confermo, sposto o annullo, anche con una telefonata a tasti.');
await P(`T.ACT.shareYes(true, true); T.ui.consent = false; T.ui.scene = 3; T.renderAll()`);
await click('#trayPatient [data-act="channel"]', 500);
await click('[data-act="time"][data-k="1"]', 1300);
await click('#trayPatient .key[data-k="confirm"]', 600);
await until(78);
await cap('Se la mattina stessa tarda, lo dice e il telefono le mostra che cosa slitta.');
await click('[data-act="time"][data-k="3"]', 700);
await click('#trayPatient .key[data-k="late"]', 500);
await click('#trayPatient .key[data-k="l20"]', 1200);
await click('#trayPatient .key[data-k="come"]', 300);
await until(84);
await cap('Sua figlia Anna può ricevere gli stessi messaggi e seguire la giornata in diretta, ma solo se Maria è d’accordo.');
await click('#viewtabs [data-v="console"]', 300);
await click('#console [data-act="live-arrive"]', 400);
await click('#console [data-act="live-done"][data-c="PRE"]', 300);
await scrollTo('.try', 600, 84);
await click('#viewtabs [data-v="care"]', 300);
await until(90);
await P('__v.side(false)');
await card('<div><div class="k">Sul sito della struttura</div><div class="big" style="font-size:88px">«Un solo viaggio»</div><p>una sezione che spiega il servizio e porta alla richiesta: WhatsApp, centralino o richiamata</p></div>');
await cap('Sul sito di Polimedica potrebbe esserci una sezione dedicata, «Un solo viaggio», che spiega il servizio e porta alla richiesta: WhatsApp, centralino o richiamata.');
await until(95);
// 1:35 che cosa non fa
await card(''); await P('__v.side(false)');
await cap('Non fa diagnosi, non dà consigli clinici, non tratta referti. Nel mockup tutti i dati sono inventati.');
await scrollTo('#foot', 1400, 120);
await hover('#foot .foot-cols > div:nth-child(2) h2'); await sleep(2600); await hover('#foot .foot-cols > div:nth-child(1) h2');
await until(110);
// 1:50 il pilota
await P('__v.side(true)');
await cap('Il passo successivo è un pilota di novanta giorni con Polimedica.');
await scrollTo('.try', 1300, 84);
await click('#viewtabs [data-v="console"]', 300);
await scene(6);
await click('#console [data-act="tab"][data-t="kpi"]', 600);
await until(116);
await cap('Si misurano, tra le altre cose, le mancate presentazioni non comunicate, i giorni di viaggio per paziente, i minuti di lavoro dell’operatore e come è andata la giornata.');
await P(`await __v.scroll(__v.yOf('#console .kpis', 120), 1600)`);
await sleep(2500);
await P(`await __v.scroll(__v.yOf('#console .tw', 110), 2200)`);
await hover('#console tbody tr:nth-child(1) th'); await sleep(1200); await hover('#console tbody tr:nth-child(4) th'); await sleep(1200); await hover('#console tbody tr:nth-child(6) th');
await until(129);
await cap('Gli obiettivi numerici si fissano dopo la prima misura, non prima.');
await until(135);
// 2:15 la richiesta
await P('__v.side(false)');
await card('<div><div class="k">La nostra richiesta</div><div class="big" style="font-size:92px">Un incontro,<br><b>un percorso</b> da provare</div><small>Un solo viaggio · dati inventati, nessuna funzione clinica</small></div>');
await cap('Chiediamo un primo passo piccolo: un incontro con un referente di Polimedica per scegliere un solo percorso di cura da provare. Grazie.');
await until(150);
await cap('');
await sleep(400);
await c.send('Page.stopScreencast');
await sleep(500);
const tEnd = Date.now() / 1000;
console.log('fotogrammi', frames.length, 'errori pagina', c.errors.length ? c.errors : 'nessuno');
c.close();

/* ---- montaggio: ogni fotogramma resta a schermo fino al successivo; poi 30 fotogrammi al secondo in H.264 ---- */
const t0 = tStart / 1000;
const keep = frames.filter((x, i) => i === 0 || x.ts >= t0 - 0.05);
let list = 'ffconcat version 1.0\n';
keep.forEach((x, i) => {
  const next = i + 1 < keep.length ? keep[i + 1].ts : tEnd;
  const start = Math.max(x.ts, t0);
  list += "file '" + x.f + "'\nduration " + Math.max(0.001, next - start).toFixed(4) + '\n';
});
list += "file '" + keep[keep.length - 1].f + "'\n";
const listFile = join(framesDir, 'list.txt');
writeFileSync(listFile, list);
mkdirSync(dirname(resolve(outMp4)), { recursive: true });
const ff = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', listFile, '-vf', 'fps=30,scale=1920:1080:flags=lanczos,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '21', '-movflags', '+faststart', resolve(outMp4)], { stdio: 'inherit' });
if (ff.status !== 0) { console.error('ffmpeg non è riuscito'); process.exit(1); }

/* ---- sottotitoli .srt, con gli stessi tempi ---- */
const fmt = (s) => { s = Math.max(0, s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), sec = Math.floor(s % 60), ms = Math.round((s - Math.floor(s)) * 1000); return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') + ':' + String(sec).padStart(2, '0') + ',' + String(Math.min(ms, 999)).padStart(3, '0'); };
let srt = '', k = 0;
caps.forEach((x, i) => { if (!x.text) return; const end = i + 1 < caps.length ? caps[i + 1].t : tEnd; srt += (++k) + '\n' + fmt(x.t - t0) + ' --> ' + fmt(end - t0) + '\n' + x.text + '\n\n'; });
writeFileSync(resolve(outMp4).replace(/\.mp4$/, '.srt'), srt);
rmSync(framesDir, { recursive: true, force: true });
console.log('scritto', resolve(outMp4), 'e i sottotitoli .srt');
process.exit(0);
