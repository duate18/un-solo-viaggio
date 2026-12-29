# Guida per il primo partecipante (da usare con Claude)

Scritta il 29 dicembre 2026 dal secondo partecipante, con Claude. Serve a finire la candidatura in poche ore. **Scadenza: 31 dicembre 2026, ore 24.00. Puntiamo a inviare il 30.**

> **Aggiornamento del 29 dicembre, primo pomeriggio:** la pull request n. 2 è stata unita e i testi del passo 2 sono già nella scheda come suggerimenti (17 nuovi: in tutto 35 aperti). **Per consegnare vale `docs/Guida-alla-consegna.md`**: i passi 1, 2 e 4 qui sotto sono superati. Restano utili il passo 3 (iscrizione), il passo 5 (proposte facoltative) e le regole per Claude.

Come si usa: segui i passi in ordine e incolla in Claude i testi nei riquadri, uno alla volta. I passi 1-4 servono per consegnare. Il passo 5 è facoltativo.

## In breve

| Che cosa | Stato | Chi |
|---|---|---|
| Mockup, PDF illustrato, video (versione 16) | pronti, 37 prove su 37 | da guardare e approvare |
| Pull request n. 2 | aperta | tu |
| Scheda (Allegato A) | da allineare e completare | tu con Claude, poi la rileggiamo in due |
| Dati personali, firme, documenti, CV | mancano | ognuno i suoi |
| Iscrizione e invio | da fare | noi, **mai Claude** |

## Passo 1. Guarda e unisci la versione 16 (15 minuti)

1. Apri `mockup/Un-solo-viaggio_mockup.html` su computer e telefono. Fai la prova guidata toccando solo i pulsanti arancioni.
2. Guarda il video e sfoglia il PDF.
3. Se ti va bene, unisci la [pull request n. 2](https://github.com/duate18/un-solo-viaggio/pull/2) e scarica il repository aggiornato.

Apri Claude Code sul repository e incolla:

```text
Leggi CLAUDE.md, docs/Consegna-finale.md e docs/Guida-per-il-compagno.md. Sono il primo partecipante.
Controlla di essere sull'ultima versione di main e lancia bash mockup/tools/test_all.sh.
Poi dimmi in dieci righe che cosa manca per consegnare entro il 30 dicembre. Non modificare ancora niente.
```

Se `docs/Guida-per-il-compagno.md` non si trova, la pull request non è ancora unita: passa al branch `claude/mockup-v16`.

## Passo 2. Completa la scheda (1-2 ore)

L'originale è il documento su claude.ai del tuo account (il link è in `docs/Stato-candidatura.md`). Nel repository c'è solo una copia PDF del 14 novembre: il documento può essere cambiato da allora.

**2a. I 18 suggerimenti aperti.** Decidi tu; fatti aiutare così:

```text
Apri la scheda progetto su claude.ai (link in docs/Stato-candidatura.md) e leggi i suggerimenti ancora aperti.
Fammi una tabella: sezione, che cosa cambia, consiglio (accetta o respingi) e perché, in una riga.
Segnala quelli superati dai testi in docs/Consegna-finale.md, punto 2. Non accettarne nessuno: decido io.
```

**2b. I testi nuovi.** Dopo aver deciso i suggerimenti:

```text
Prendi i testi in docs/Consegna-finale.md, punto 2, e proponili come suggerimenti nella scheda, ognuno nella sua sezione.
Non toccare la sezione 3 (è a 1.474 caratteri su 1.500). Non togliere le sezioni 14 e 15: le chiede l'art. 6 del Regolamento.
Se un testo ripete o contraddice quello che c'è già, dimmelo invece di aggiungerlo.
```

**2c. I campi vuoti.** Compilali a mano nel documento, non nel repository:
- [ ] Sezione 2: nome, email e telefono di tutti e due; corso ed ente del secondo partecipante (glieli chiedi).
- [ ] Sezione 2: referente unico.
- [ ] Sezione 10: link al mockup, oppure togliere la frase «Link al mockup online (facoltativo)».
- [ ] Sezione 11: due firme.

**2d. Controllo finale.** Quando è tutto a posto:

```text
Rileggi tutta la scheda come un commissario che non conosce il progetto. Usa i criteri in CLAUDE.md (110 punti).
Cerca: parti ancora da compilare; frasi che non corrispondono al mockup versione 16; numeri senza fonte;
frasi che sembrano promettere funzioni cliniche; ripetizioni.
Dammi al massimo dieci correzioni, dalla più importante. Non cambiare niente senza il mio sì.
```

Poi **la rileggiamo tutti e due per intero**: la sezione 12 dichiara che l'abbiamo rivista e ne rispondiamo.

## Passo 3. Iscrizione (la facciamo noi)

- [ ] Verificare i requisiti dell'art. 4, tutti e due. Se un laureando si laurea o qualcuno compie 27 anni, controllate il caso.
- [ ] Allegato B e Allegato C: uno a testa, firmati. Il Regolamento non spiega come fa una squadra; questa è la scelta prudente.
- [ ] Documento d'identità e CV breve, uno a testa.
- [ ] Referente e divisione del premio: decisi insieme e scritti nell'email.

Gli allegati si scaricano dalla [pagina ufficiale della Challenge](https://www.polimedica.net/polimedica-digital-health-challenge-2026/).

**Non mettere nel repository** documenti, CV, firme, email o telefoni, e non incollarli in Claude: non servono per questi passi.

## Passo 4. Prepara e invia

```text
Prepara fuori dal repository una cartella per la consegna con: mockup in uno .zip, PDF illustrato versione 16
e un elenco dei file con il loro peso. Controlla che il mockup estratto dallo .zip si apra.
Scrivimi una bozza di email per la candidatura, con spazi vuoti per nomi, referente e divisione del premio.
Non inviare niente: invio io.
```

- [ ] Video: caricarlo su Drive o simili e provare il link da una finestra anonima.
- [ ] Scheda esportata in PDF, senza parentesi quadre con «da compilare».
- [ ] Dichiarazione di originalità e di non uso di dati reali (testo in `docs/Consegna-finale.md`).
- [ ] Invio a challenge1@polimedica.net entro il 30 dicembre; salvare la conferma.

## Passo 5. Che cosa propongo, se avanza tempo

In ordine di utilità. Sono proposte: decidi tu. **Il primo giro è la consegna; dalla sera del 30 il mockup non si tocca più.**

| | Proposta | Perché | Tempo tuo |
|---|---|---|---|
| 1 | **Il pilota in una pagina:** chi, che cosa, quando, che cosa si misura, che cosa serve da Polimedica | Lo sviluppo futuro vale 20 punti su 110, più di ogni altro criterio | mezz'ora di revisione |
| 2 | **La frase sul bus nel pitch:** «E per chi non guida, la giornata rispetta le corse del bus.» | È il punto più nuovo e il pitch non lo dice | 5 minuti |
| 3 | **La voce sul video**, letta da uno di noi | Rende il pitch più efficace dei soli sottotitoli | 1 ora |
| 4 | **Scadenza delle offerte:** se chi riceve un posto liberato non risponde, si passa al successivo | Chiude il caso «nessuno risponde». Tocca il mockup: solo se le altre sono fatte | 1 ora, con le prove |

Sconsiglio, a due giorni dalla scadenza, altri cambi di grafica, nuove funzioni o un sito pubblico.

Per la proposta 1:

```text
Scrivi una pagina «Il pilota in 90 giorni» partendo solo da quello che c'è già nella scheda (sezioni 13 e 15) e nel mockup.
Settimane, prestazioni coinvolte, ruoli, indicatori, rischi, che cosa serve da Polimedica.
Niente numeri inventati e niente obiettivi già fissati: si fissano dopo la prima misura.
Mostramela prima di salvarla.
```

Per la 2, se la aggiungi, cambia anche i sottotitoli:

```text
Aggiungi a docs/Pitch.md, dopo «Organizza solo quando farle», la frase: «E per chi non guida, la giornata rispetta le corse del bus.»
Aggiorna i sottotitoli in mockup/tools/make_video.mjs, rigenera video e .srt, e controlla i fotogrammi. Serve ffmpeg.
```

Per la 4:

```text
Nel mockup aggiungi alle offerte dei posti liberati una scadenza, scritta tra le regole della struttura.
Se la persona non risponde in tempo, la console lo segnala e propone il successivo in lista: decide sempre l'operatore.
Lavora su un branch, modifica solo mockup/src/dev.html, aggiungi una prova e lancia mockup/tools/test_all.sh.
Poi rifai PDF e video se le schermate cambiano, e apri una pull request.
```

## Regole da ricordare a Claude

Sono in `CLAUDE.md`, che Claude Code legge da solo. Le più importanti:
- niente dati reali e niente funzioni cliniche: sono cause di esclusione;
- non scrive a Polimedica e non invia la candidatura;
- la scheda si cambia solo con suggerimenti;
- si modifica `mockup/src/dev.html`, mai il file costruito, e dopo si lanciano le prove;
- il repository resta privato e senza licenza.

## Se qualcosa va storto

- **Una modifica rompe il mockup:** la versione 16 funzionante è quella della pull request n. 2. Chiedi a Claude di tornare a quella.
- **Il tempo stringe:** salta il passo 5. Una candidatura completa vale più di una funzione in più.
- **Un dubbio sul bando:** si può scrivere a challenge1@polimedica.net, ma a fine anno la risposta può non arrivare in tempo. Nel dubbio, scegli la strada più completa.
