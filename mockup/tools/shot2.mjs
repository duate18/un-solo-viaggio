// usage: node shot2.mjs <html> <outdir> <W> <H> <mobile 0|1> <plan.json>   plan: [{name, js, clip}]
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const [html, outdir, W, H, MOB, planFile] = process.argv.slice(2);
mkdirSync(outdir, { recursive: true });
const plan = JSON.parse(readFileSync(planFile, 'utf8'));
const PORT = 9300 + Math.floor(Math.random() * 600);
const chrome = spawn('/usr/bin/google-chrome', ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--hide-scrollbars', '--force-device-scale-factor=1', `--remote-debugging-port=${PORT}`, `--user-data-dir=/tmp/cprof-${PORT}`, `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let wsUrl;
for (let i = 0; i < 80; i++) { try { const j = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); const p = j.find((x) => x.type === 'page'); if (p) { wsUrl = p.webSocketDebuggerUrl; break; } } catch {} await sleep(250); }
const ws = new WebSocket(wsUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 0; const pending = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); } };
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: +W, height: +H, deviceScaleFactor: 1, mobile: MOB === '1' });
if (process.env.MOCKVOICE) await send('Page.addScriptToEvaluateOnNewDocument', { source: "(function(){const voices=[{lang:'it-IT',localService:true,name:'Mock'}];Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>voices,speak(){},cancel(){},addEventListener(){}},configurable:true});window.SpeechSynthesisUtterance=function(t){this.text=t};})();" });
await send('Page.navigate', { url: pathToFileURL(resolve(html)).href });
await sleep(2200);
for (const st of plan) {
  const r = await send('Runtime.evaluate', { expression: '(async()=>{' + st.js + '; await new Promise(r=>setTimeout(r,250)); ' + (st.clip ? 'const e=document.querySelector(' + JSON.stringify(st.clip) + '); if(!e) return null; e.scrollIntoView({block:"center"}); await new Promise(r=>setTimeout(r,200)); const b=e.getBoundingClientRect(); return {x:b.left+scrollX,y:b.top+scrollY,w:b.width,h:b.height};' : 'return null;') + '})()', awaitPromise: true, returnByValue: true });
  if (r.result.exceptionDetails) { console.log(st.name, 'ERRORE', JSON.stringify(r.result.exceptionDetails).slice(0, 300)); continue; }
  const c = r.result.result.value;
  const params = { format: 'png' };
  if (c) { params.clip = { x: c.x - 6, y: c.y - 6, width: c.w + 12, height: c.h + 12, scale: 1 }; params.captureBeyondViewport = true; }
  const s = await send('Page.captureScreenshot', params);
  writeFileSync(outdir + '/' + st.name + '.png', Buffer.from(s.result.data, 'base64'));
  console.log('ok', st.name);
}
ws.close(); chrome.kill(); process.exit(0);
