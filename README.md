# Un solo viaggio

Candidatura alla **Polimedica Digital Health Challenge 2026** (premio 1.000 € lordi, scadenza 31 dicembre 2026, ore 24.00), in squadra di due persone.

«Un solo viaggio» è un servizio non clinico che mette insieme in una sola giornata le prestazioni sanitarie già prescritte, per ridurre i viaggi di chi vive lontano da Melfi. Promemoria con risposta in un tocco (o con una telefonata a tasti) che arrivano prima del termine per disdire, numero verificato al primo contatto, giornata compatibile con le corse del bus per chi non guida, accesso del familiare solo con il consenso del paziente e fino a una data, lista d'attesa condivisa, console per gli operatori con l'agenda da file.

Questo repository è **privato** e non è affiliato a Polimedica: è il materiale di lavoro dei due partecipanti. Tutti i dati nel mockup sono inventati e il servizio non ha nessuna funzione clinica.

## Cosa c'è

| Percorso | Contenuto |
|---|---|
| `mockup/Un-solo-viaggio_mockup.html` | Il mockup navigabile (versione 16), un solo file HTML da aprire in qualunque browser, senza connessione. |
| `mockup/src/dev.html` | Lo stesso mockup senza il carattere incorporato, leggibile e modificabile. |
| `mockup/tools/` | Script per ricostruire il file, prove automatiche, generazione del PDF illustrato e del video (vedi sotto). |
| `mockup/FONT-LICENSE.txt` | Avviso di copyright e licenza SIL OFL 1.1 del carattere incorporato. |
| `pdf/Un-solo-viaggio_percorso-illustrato_v16.pdf` | PDF illustrato di 20 pagine con le schermate della versione 16, generato dal mockup con `make_pdf.mjs`. |
| `video/Un-solo-viaggio_video-sottotitolato_v16.mp4` | Video di 2′31″ (1920 × 1080) registrato dal mockup, con i sottotitoli del pitch; accanto il file `.srt`. Niente musica, niente nomi. |
| `docs/Scheda-progetto_snapshot-2026-11-14.pdf` | La scheda progetto (Allegato A), copia del 14 novembre 2026. L'originale è un documento su claude.ai e continua a cambiare. |
| `docs/Pitch.md` | Testo del pitch di 2 minuti e mezzo (è anche il testo dei sottotitoli del video). |
| `docs/Ricerca-servizi-simili.md` | Ricerca su servizi simili nel mondo, con le fonti. |
| `docs/Guida-per-il-compagno.md` | Per il primo partecipante: che cosa resta da fare, passo per passo, con i testi da incollare in Claude. |
| `docs/Consegna-finale.md` | **Da leggere per primo:** lista di controllo per la consegna e testi da incollare nella scheda. |
| `docs/Stato-candidatura.md` | Stato del lavoro, regole del bando, decisioni prese, cose da fare. |
| `CLAUDE.md` | Contesto del progetto per Claude (e per chi lo legge per la prima volta). |

Non ci sono, di proposito: il Regolamento e gli Allegati A, B e C (sono di Polimedica: si scaricano dal [sito della Challenge](https://www.polimedica.net/polimedica-digital-health-challenge-2026/)), e qualunque dato personale (email, telefono, CV, documenti, firme).

## Aprire e ricostruire il mockup

Per vederlo basta aprire `mockup/Un-solo-viaggio_mockup.html` nel browser.

Per modificarlo si lavora su `mockup/src/dev.html` e poi si ricostruisce il file completo:

```
python3 mockup/tools/build.py
```

Lo script rimette i due blocchi del carattere (che prende dal file già costruito) al posto dei segnaposto `base64,XXX`.

Prove automatiche (servono Node 22 o più recente e Google Chrome, in `/usr/bin/google-chrome`):

```
python3 mockup/tools/build_test.py          # crea mockup/tools/out_test.html con un gancio per i test
cd mockup/tools
node run.mjs out_test.html test1.js 1440 900
node run.mjs out_test.html test2.js 1440 900       # test2 va lanciato senza MOCKVOICE
MOCKVOICE=1 node run.mjs out_test.html test3.js 1440 900   # test3 vuole la voce simulata
node run.mjs out_test.html test8.js 1440 900       # le novità della versione 15
node run.mjs out_test.html test9.js 390 844 1      # contrasti e sovrapposizioni su tutta la pagina, anche a 1440, 820 e 600
FAKEDATE=2027-01-04 node run.mjs out_test.html test8.js 1440 900   # prova con un'altra data di apertura
```

`run.mjs` apre Chrome senza interfaccia, carica la pagina ed esegue lo script di prova. Per lanciare tutto insieme, in circa mezzo minuto: `bash mockup/tools/test_all.sh`. test10 percorre la prova guidata toccando solo i pulsanti arancioni. Le variabili `FAKEDATE` (AAAA-MM-GG) e `MOCKVOICE=1` simulano un'altra data di apertura e la presenza di una voce italiana locale.

## Rifare il PDF illustrato e il video

Dopo ogni modifica al mockup si possono rigenerare dalla cartella `mockup/tools`, dopo `build_test.py`:

```
node make_pdf.mjs out_test.html ../../pdf/Un-solo-viaggio_percorso-illustrato_v16.pdf
node make_video.mjs out_test.html ../../video/Un-solo-viaggio_video-sottotitolato_v16.mp4
```

Il PDF si fa in meno di un minuto; il video si registra in tempo reale (2 minuti e mezzo) e poi `ffmpeg` lo codifica: serve `ffmpeg` installato. Entrambi usano solo Chrome e Node (`cdp.mjs`), senza librerie. Le date nelle schermate dipendono dal giorno in cui si generano; con `FAKEDATE` si fissa la data. Per aggiungere la vostra voce al video basta registrarla sopra leggendo `docs/Pitch.md`: i tempi dei sottotitoli sono nel file `.srt`.

## Diritti, AI e componenti di terzi

- **Diritti.** Il progetto è dei due partecipanti. Il repository **non ha una licenza**, quindi tutti i diritti sono riservati: chi lo vede non può riusarlo. È una scelta voluta: il Regolamento (art. 11) richiede un accordo scritto per qualunque uso operativo, ed è su quello che si basa il passo successivo del progetto. Non aggiungere una licenza open source senza deciderlo insieme.
- **Intelligenza artificiale.** Il progetto è stato ideato e scritto con l'aiuto di Claude (Anthropic): idea, struttura della scheda, testi, codice del mockup e script che generano PDF illustrato e video. I partecipanti hanno rivisto e adattato i contenuti e ne rispondono. L'uso è dichiarato nella sezione 12 della scheda, come chiede l'art. 15 del Regolamento.
- **Carattere.** Il mockup incorpora «Viaggio Sans», una versione modificata e rinominata di Carlito (Copyright 2013 The Carlito Project Authors, basato su Lato), con licenza SIL Open Font License 1.1. L'avviso e il testo della licenza sono in testa al CSS del mockup e in `mockup/FONT-LICENSE.txt`. È l'unico componente di terzi: nessuna libreria, nessun framework, nessun servizio in rete. PDF e video usano lo stesso carattere; il video non ha musica né immagini di terzi.
- **Aspetto.** Il mockup si ispira alla struttura di un sito di struttura sanitaria, ma non riproduce nomi, marchi, loghi, foto o testi di Polimedica o di terzi. La struttura mostrata («Poliambulatorio Demo») è inventata, come le corse del bus.
