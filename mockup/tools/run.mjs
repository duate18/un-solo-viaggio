// usage: node run.mjs <html> <testfile.js> [width=1440] [height=900] [mobile=0]
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const [html, testFile, W = '1440', H = '900', MOB = '0'] = process.argv.slice(2);
const PORT = 9300 + Math.floor(Math.random() * 600);
const chrome = spawn('/usr/bin/google-chrome', ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--hide-scrollbars', '--force-device-scale-factor=1', `--remote-debugging-port=${PORT}`, `--user-data-dir=/tmp/cprof-${PORT}`, `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let wsUrl;
for (let i = 0; i < 80; i++) { try { const j = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); const p = j.find((x) => x.type === 'page'); if (p) { wsUrl = p.webSocketDebuggerUrl; break; } } catch {} await sleep(250); }
const ws = new WebSocket(wsUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 0; const pending = new Map(); const errors = [];
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') { errors.push('EXC ' + JSON.stringify(d.params.exceptionDetails).slice(0, 300)); } else if (d.method === 'Runtime.consoleAPICalled' && (d.params.type === 'error' || d.params.type === 'warning')) { errors.push('CON ' + d.params.type + ' ' + JSON.stringify(d.params.args.map(a => a.value || a.description)).slice(0, 300)); } };
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: +W, height: +H, deviceScaleFactor: 1, mobile: MOB === '1' });
if (process.env.FAKEDATE) {
  await send('Page.addScriptToEvaluateOnNewDocument', { source: "(function(){const target=new Date('" + process.env.FAKEDATE + "T10:30:00').getTime();const D=Date;const off=target-D.now();function F(...a){if(!new.target)return new D(D.now()+off).toString();if(a.length===0)return new D(D.now()+off);return new D(...a);}F.prototype=D.prototype;F.now=()=>D.now()+off;F.UTC=D.UTC;F.parse=D.parse;window.Date=F;})();" });
}
if (process.env.MOCKVOICE) {
  await send('Page.addScriptToEvaluateOnNewDocument', { source: "(function(){const voices=[{lang:'it-IT',localService:true,name:'Mock'}];window.__spoken=[];Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>voices,speak:(u)=>window.__spoken.push(u.text+'|'+u.lang+'|'+u.rate),cancel(){window.__cancels=(window.__cancels||0)+1},addEventListener(){}},configurable:true});window.SpeechSynthesisUtterance=function(t){this.text=t};})();" });
}
await send('Page.navigate', { url: pathToFileURL(resolve(html)).href });
await sleep(2200);
globalThis.__send = send; globalThis.__sleep = sleep;
const code = readFileSync(testFile, 'utf8');
const r = await send('Runtime.evaluate', { expression: code, awaitPromise: true, returnByValue: true });
if (r.result && r.result.exceptionDetails) console.log('ERRORE NEL TEST', JSON.stringify(r.result.exceptionDetails).slice(0, 800));
else console.log(JSON.stringify(r.result.result.value, null, 1));
// screenshot requests: the test may set window.__shots = [{name, ...}] handled by separate script
console.log('ERRORI PAGINA:', errors.length ? errors : 'nessuno');
ws.close(); chrome.kill(); process.exit(0);
