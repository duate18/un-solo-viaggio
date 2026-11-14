(async()=>{const T=window.__t;const out=[];let fails=0;
 const ok=(n,c,x)=>{if(!c){fails++;out.push('FAIL '+n+(x!==undefined?' -> '+x:''))}};
 // tutte le date di apertura: giorni feriali e non festivi
 const GG=['domenica','lunedì','martedì','mercoledì','giovedì','venerdì','sabato'];
 T.goTo(2,true);T.ACT.patient('confirm');T.renderAll();
 const txt=document.querySelector('#chatPatient').innerText;
 const m=txt.match(/(lunedì|martedì|mercoledì|giovedì|venerdì|sabato|domenica) \d{1,2} [a-zì]+/g)||[];
 const seen=[...new Set(m)];
 // la visita è la data più lontana citata
 return {fails,out,seen,now:new Date().toDateString()}})()
