# Un solo viaggio: contesto per Claude

Leggi questo file prima di toccare qualcosa. Poi `docs/Stato-candidatura.md` per lo stato dettagliato e le decisioni prese.

## Il progetto in breve

Candidatura in squadra di due persone alla **Polimedica Digital Health Challenge 2026** (Polimedica è un poliambulatorio accreditato SSN a Melfi, in Basilicata). Premio: 1.000 € lordi al miglior progetto; la commissione può anche non assegnarlo. **Scadenza: 31 dicembre 2026, ore 24.00**, a challenge1@polimedica.net (o sulla piattaforma indicata).

**«Un solo viaggio»** è un servizio **non clinico** che mette insieme in una giornata le prestazioni *già prescritte* di una persona che viene da lontano:
- la persona (o un familiare) scrive su WhatsApp o chiama; al primo contatto conferma che il numero è suo (finché non lo fa non parte nessuna proposta) e dice se viene in auto o con il bus; l'operatore apre la console, il sistema propone la giornata con meno viaggi (agenda e regole della struttura; per chi viene con il bus anche le corse, che sono una regola della struttura), l'operatore approva;
- la persona conferma con un tocco la giornata, che è un «biglietto» e si timbra; riceve la scheda «Prima di venire» e i promemoria (confermo / sposto / annullo), anche come telefonata automatica a tasti 1-2-3; il primo promemoria arriva prima del termine per disdire (regola della struttura, 2 giorni lavorativi come nel DL 73/2024) e lo dice;
- il familiare (nel mockup, Anna per Maria) vede date e orari solo se la persona lo autorizza, per ambito, revocabile e fino al giorno dopo la giornata; la «giornata in diretta» ha un consenso a parte;
- ogni annullamento libera un posto per la lista d'attesa condivisa; chi annulla può dire perché, solo con motivi organizzativi e senza testo libero; la vista «Dove manca un posto» dice all'operatore dove un posto in più toglierebbe viaggi (non apre posti, non scrive nell'agenda); l'agenda si può caricare da file CSV e le giornate confermate si esportano;
- la mattina stessa «Sono in ritardo» mostra che cosa slitta; decide l'accettazione.

Idea collegata: una sezione «Un solo viaggio» sul sito di Polimedica (voce del menu o pagina collegata da Prenotazioni e Contatti). Sta solo nella scheda e nel pitch, **non** nel mockup.

## Regole del bando che non si possono sbagliare

(Regolamento e allegati sono di Polimedica e non stanno in questo repository: si scaricano dal sito della Challenge.)
- **Vietati** dati personali o sanitari reali, diagnosi, triage, prescrizioni, interpretazione di esami, qualunque funzione da dispositivo medico. Cause di esclusione: candidatura tardiva o incompleta, dati reali, funzioni cliniche, dichiarazioni false o fuorvianti, violazioni di diritti o licenze (art. 14).
- L'uso significativo di AI e di componenti di terzi va **dichiarato nella scheda** (sezione 12; art. 15). I partecipanti rispondono dell'originalità.
- I diritti restano ai partecipanti; Polimedica può valutare, conservare, presentare internamente e citare titolo, nomi e sintesi non riservata; ogni uso operativo richiede un accordo scritto separato (art. 11). Polimedica non è obbligata a realizzare nulla.
- La candidatura è: scheda (Allegato A) + mockup/demo/video + dichiarazione di originalità e di non uso di dati reali. L'iscrizione è a parte (Allegato B firmato, documento, CV breve, accettazione del Regolamento, Allegato C firmato).
- Criteri (110 punti): bisogno 15, qualità della soluzione 15, orientamento al paziente 15, fattibilità 10, innovazione 15, sicurezza/privacy/perimetro sanitario 10, presentazione e mockup (con il pitch) 10, sviluppo futuro 20.

## Regole di lavoro concordate finora

Sono le scelte fatte dal primo partecipante: chi lavora sul repository può cambiarle, ma dichiaralo.
- **Lingua e tono:** italiano, informale con il «tu», risposte brevi e concrete.
- **Mai** mandare email o messaggi a Polimedica e **mai** presentare la candidatura al posto dei partecipanti: iscrizione e invio li fanno loro.
- **Niente dati reali**, niente funzioni cliniche. I dati del mockup sono tutti inventati.
- **Niente logo** e niente nome, marchio, foto o testo di Polimedica o di terzi nel mockup. Non costruire una pagina che imiti polimedica.net: il mockup si ispira alla struttura, non copia nulla.
- **Non copiare** design, testi, marchi o codice di altri servizi: se ci si ispira a uno schema (conferma con le date, telefonata a tasti, stato condiviso) lo si rifà da zero e lo si dichiara nella sezione 12 della scheda.
- **Prima di cambiare la scheda o il mockup, chiedere.** La scheda si rivede a mano: le riscritture si propongono come suggerimenti, non si impongono. I fatti dichiarati dai partecipanti si scrivono direttamente.
- **Nessuna fascia vistosa «Mockup dimostrativo»**; l'avviso che i dati sono inventati sta nel piè di pagina e nella scheda. La seconda fascia del piè di pagina ha una sola frase.
- **Grafica:** un solo tema chiaro; blu #1C5DA0 e arancione #FF6C31; niente ombre, angoli a 3 px; niente verdi acqua (tonalità tra 150° e 195°); sull'arancione testo scuro; contrasti WCAG (4,5 per il testo, 3 per i controlli).
- **Il repository è privato e senza licenza.** Non aggiungere LICENSE, non renderlo pubblico e non metterci dati personali (email, telefono, CV, documenti, firme) senza decisione dei due partecipanti.
- **Il tempo di viaggio** si descrive sempre così: serve per l'ora di partenza consigliata, per le ore di guida e per capire se un posto liberato è raggiungibile in tempo; non decide quale giornata si propone. **Cambiata il 1° dicembre (versione 15), su richiesta del secondo partecipante:** per chi viene con il bus decidono anche le corse, che la struttura scrive tra le regole come la pausa massima (la giornata comincia dopo l'arrivo della corsa, più il tratto a piedi e l'accettazione, e finisce prima dell'ultimo ritorno). Le corse del mockup sono inventate.
- **Grafica dalla versione 15:** stessi vincoli di sopra; la giornata è un biglietto con il timbro (confermato, annullato, spostato, sostituito), i sette passaggi sono le fermate di una linea (dalla 16 in verticale, accanto alla guida), il telefono ha l'ora simulata in alto. I timbri non devono coprire testo (lo controlla test9).
- Le citazioni di dati esterni vanno nella scheda con la fonte; per le cifre dei fornitori si preferiscono studi (vedi `docs/Ricerca-servizi-simili.md`).

## Versione 16 (29 dicembre 2026)

Chiesta dal secondo partecipante: pagina «più semplice, organizzata, utile e intuitiva».
- **Quattro parti:** calcolatore («Quanti viaggi risparmi?»), come funziona, prova guidata, domande frequenti. Tolte la fascetta in alto e la linea orizzontale dei passaggi.
- **Prova guidata:** uno schermo alla volta (Maria, Anna, Segreteria), a sinistra la sola cosa da fare. Ogni scena ha `text` (due frasi), `more` (a richiesta) e `hint` (funzione dello stato). **Regola:** l'arancione che pulsa (`is-hint`) indica una sola azione alla volta; lo controlla test10.
- **Aggiunte:** biglietto nel calendario (.ics, senza nomi di prestazioni) e su carta; riga sull'assistenza in «Prima di venire»; sezioni della console che si aprono (`fold`, `ui.open`).
- **Consegna:** `docs/Guida-alla-consegna.md` (29 dicembre, dopo l'unione della PR n. 2) dice che cosa fare, in ordine, fino all'invio, con le bozze delle email: se qualcuno chiede che cosa manca, partire da lì. `docs/Consegna-finale.md` ha la lista di controllo e dice che cosa fanno i suggerimenti messi nella scheda. `docs/Guida-per-il-compagno.md` è la guida del secondo partecipante, in parte superata dalla precedente.
- Tutte le prove: `bash mockup/tools/test_all.sh`.

## Stato al 29 dicembre 2026

- **Mockup versione 16** (`mockup/Un-solo-viaggio_mockup.html`, circa 290 KB), su `main` dal 29 dicembre (pull request n. 2 unita). La 15 aveva aggiunto promemoria nei termini per disdire, numero verificato, consenso del familiare con scadenza, motivo dell'annullo senza testo libero, otto indicatori, viaggio in bus, agenda da file CSV e il redesign grafico (dettagli in `docs/Stato-candidatura.md`, sezione «Versione 15»). Provata con `mockup/tools/test_all.sh` (37 prove, a 1440, 820, 600 e 390 px e su 13 date di apertura).
- **PDF illustrato**: rifatto per la versione 16 (`pdf/Un-solo-viaggio_percorso-illustrato_v16.pdf`, 20 pagine, circa 5 MB), generato dal mockup con `make_pdf.mjs`. La versione 12 è stata tolta (resta nella storia del repository).
- **Video**: `video/Un-solo-viaggio_video-sottotitolato_v16.mp4`, 2′31″, 1920 × 1080, circa 11 MB, con i sottotitoli del pitch (anche in `.srt`); generato con `make_video.mjs`. Niente voce, niente musica, niente nomi.
- **Scheda** (Allegato A): vive come documento su claude.ai; qui c'è una copia PDF del 14 novembre (revisione 105). Nel documento ci sono **35 suggerimenti ancora da accettare o respingere**: 18 vecchi (6 del 12 novembre, 12 del 14 novembre) e 17 del 29 dicembre, scritti da Claude per allineare la scheda alla versione 16 e al bando (che cosa fanno: `docs/Consegna-finale.md`, punto 2). Nessuno è stato accettato o respinto: la decisione è dei partecipanti. La sezione 3 è a 1.474 caratteri su 1.500: non aggiungere nulla.
- **Pitch**: `docs/Pitch.md`, 319 parole, poco meno di 2 minuti e mezzo. Non registrato a voce: il video ha i sottotitoli con lo stesso testo.
- **Punteggio** stimato (ottimista): circa 80 su 110 al 14 novembre; i punti deboli erano innovazione, presentazione, sviluppo futuro. La versione 15 lavora su innovazione (bus), presentazione (PDF e video), fattibilità e privacy.

## Da fare a cura dei partecipanti (non di Claude)

Passo per passo, con le bozze delle email: `docs/Guida-alla-consegna.md`. In sintesi: decidere i 35 suggerimenti aperti nella scheda (compresa la formula su cosa fanno dopo il premio); compilare nella scheda nome, email, telefono, corso ed ente di tutti e due e indicare il referente unico e come si divide il premio; mettere le due firme (sezione 11); rileggere tutta la scheda (la sezione 12 dice che l'hanno rivista e ne rispondono) ed esportarla in PDF a suggerimenti chiusi; CV brevi; aggiungere la voce al video se vogliono; iscrizione di entrambi e invio, meglio entro il 30 dicembre. La pull request n. 2 è già unita.

Domande aperte per Polimedica, da girare a challenge1@polimedica.net: come si compila l'Allegato B per una squadra (il Regolamento ufficiale, riletto il 29 dicembre, non lo dice); se la struttura rientra nel DL 73/2024 e nel CUP regionale (la scheda cita la ricetta SSN).

Ritocchi al mockup proposti e **non approvati**: riepilogo fisso in alto sul telefono, pulsante per il testo più grande.

## Come è fatto il mockup

- **Un solo file HTML** con CSS e JavaScript leggibili, nessuna libreria, nessun servizio in rete. Il carattere («Viaggio Sans», Carlito modificato, licenza SIL OFL 1.1) è incorporato in base64; avviso e licenza stanno in testa al CSS e in `mockup/FONT-LICENSE.txt`. Non togliere né accorciare l'avviso.
- **Si modifica `mockup/src/dev.html`** (senza il carattere) e si ricostruisce con `python3 mockup/tools/build.py`: lo script prende i due blocchi del carattere dal file già costruito. Non modificare a mano il file costruito.
- Il codice è una funzione che si esegue subito (IIFE). Pezzi principali: `S` (stato di Maria e della richiesta), `OT` (le richieste di Franco ed Elena), `ui` (interfaccia), `ACT` (azioni), `SCENES` (le 7 scene del percorso guidato, con gli stati di partenza `ST_*`), `WD` (giorni lavorativi a partire da domani, senza i festivi), `TODAY`, `fLong` (formato delle date), `REM` e `remDate`/`termOf` (i promemoria e il termine per disdire), `REPLY` (le risposte), `rules` (regole della struttura, con `cancelWd`, `walk` e le corse `bus`), `CSV` (agenda da file). Nel motore (`Engine`): `bestChain`/`options` accettano la finestra delle corse, `setAgenda`/`resetAgenda` cambiano l'agenda. Per richiesta: `idv` (numero verificato), `mode` (auto o bus), `tk` (timbri dei biglietti), `reason`, `inTerm`. Le date sono sempre relative al giorno in cui si apre il file: provarle con date di apertura diverse.
- **Prove:** `python3 mockup/tools/build_test.py` crea `out_test.html` con il gancio `window.__t`; poi `node run.mjs out_test.html test1.js 1440 900` (Node 22+, Chrome headless via CDP). Ci sono nove script: test1…test7 per percorsi, layout, contrasti e date; test8 per le novità della versione 15; test9 per contrasti e sovrapposizioni su tutta la pagina (da lanciare a 1440, 820, 600 e 390). `FAKEDATE=AAAA-MM-GG` cambia la data di apertura, `MOCKVOICE=1` simula la voce locale (test3 va lanciato solo con, test2 solo senza). Dopo ogni modifica: rilancia le prove, guarda le schermate a 1440 e 390 px, controlla che non ci siano errori in console né scorrimento orizzontale.
- **PDF e video** si rifanno dal mockup: `node make_pdf.mjs out_test.html ../../pdf/…_v16.pdf` e `node make_video.mjs out_test.html ../../video/…_v16.mp4` (serve `ffmpeg`). Usano `cdp.mjs`, senza librerie.
- «Ascolta» è stato provato solo con una voce simulata, non con le voci vere di un dispositivo.

## Struttura del repository

```
README.md                       come aprire e ricostruire; diritti, AI, carattere
CLAUDE.md                       questo file
mockup/Un-solo-viaggio_mockup.html   il mockup costruito (versione 16)
mockup/src/dev.html             sorgente, senza carattere
mockup/FONT-LICENSE.txt         avviso e licenza del carattere
mockup/tools/                   build.py, build_test.py, run.mjs, shot2.mjs, test1-10.js, test_all.sh, plan_v14.json, cdp.mjs, make_pdf.mjs, make_video.mjs
docs/                           scheda (PDF, copia del 14/11), pitch, ricerca, stato
pdf/                            PDF illustrato (versione 16)
video/                          video sottotitolato (versione 16) e sottotitoli .srt
```

Le copie in `docs/` sono istantanee: gli originali sono documenti su claude.ai che continuano a cambiare. Se aggiorni una copia, scrivi la data nel nome o in testa.
