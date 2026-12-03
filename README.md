# Diario Avventura 3.6

Web app personale in italiano, installabile dalla schermata Home di iPhone. I dati sono locali al dispositivo e all’indirizzo dell’app.

## Aggiornamento su GitHub Pages

1. Dalla versione in uso, apri **Impostazioni → Esporta backup** e conserva il JSON in File.
2. Estrai lo ZIP e pubblica il contenuto nella stessa directory GitHub Pages della versione precedente. `index.html`, `sw.js` e la directory `treasures/` devono restare allo stesso livello.
3. Apri l’app con connessione attiva. Dopo che la pagina ha finito di caricare, riaprila o aggiornala. In **Aggiornamenti** controlla che compaia **3.6**.
4. Se l’archivio non è già visibile, ripristina il backup da **Impostazioni → Ripristina backup**. Il ripristino sostituisce i dati locali dopo conferma.

## Uso e criteri

- Il profilo apre **Grado avventura e ricompense** e **Statistiche dell’avventura**. Il capitolo Terra richiede 109.200 EXP per il grado 100. Si guadagnano 10 primogemme per grado e altre 40 a ogni multiplo di cinque. I tesori, ogni dieci gradi, si sbloccano al riscatto. I riscatti sono unici e i tesori già ottenuti restano in vetrina.
- L’editor missione contiene i valori della settimana tipo. I modelli nuovi li usano come predefiniti. Le missioni importate mantengono i valori personalizzati finché non si applica un modello. La stima fissa usa durata, impegno e difficoltà. Per le missioni orarie la stima imposta una tariffa per ora. La motivazione moltiplica le primogemme.
- Il negozio mostra i due saldi e consente di cambiare la ripartizione delle entrate future. I saldi possono riflettere un debito se si annulla una ricompensa dopo averla spesa. Per i vecchi premi senza scelta salvata, quelli fino a 400 primogemme usano Piccoli piaceri. Si può cambiare il portafoglio dall’editor.
- Le statistiche usano il registro dei completamenti. Ore e minuti seguono i giorni effettivi. Ricompense e conteggio usano il giorno dell’occorrenza. Le durate mancanti sono indicate separatamente. Le attività orarie con durata sconosciuta sono completate senza assegnazione oraria finché la durata non viene corretta.
- L’app conserva le durate presenti nei backup. Per vecchie registrazioni senza un orario effettivo, la ripartizione storica è disponibile solo dopo una correzione della durata o degli orari.

## Struttura

| File | Funzione |
|---|---|
| `index.html`, `style.css`, `app.js` | Struttura, stile, navigazione, profilo e dialoghi |
| `archive36.js`, `features36.js`, `calendar36.js` | Archivio missioni e premi, registrazione delle durate, calendario |
| `economy36.js`, `shop36.js` | Settimana tipo, portafogli, stime, acquisti e vetrina |
| `ranks36.js`, `achievements36.js`, `stats36.js` | Avanzamento Terra, obiettivi e aggregazioni |
| `categories36.js`, `notes36.js`, `storage36.js` | Categorie, editor e migrazioni |
| `treasures/`, immagini PNG, `sw.js` | Risorse locali e cache offline |

Il registro e la migrazione sono indipendenti dal layout e dai servizi esterni. `rankThreshold36` accetta un capitolo con parametri propri. Un adattatore futuro può accedere ai dati attraverso i punti di caricamento e salvataggio senza dipendere dai dialoghi. Gli eventi conservano ID, regole di ripetizione e orari locali.

## Test

```sh
node tests/storage.test.cjs /percorso/backup.json
node tests/core.test.cjs
```

Per eseguire anche il collaudo browser, installare Playwright e Chromium in un ambiente di test, avviare `python3 -m http.server 8765` nella directory estratta e lanciare `node tests/browser.test.cjs /percorso/backup.json`. Si può indicare un eseguibile Chromium esistente con la variabile `CHROMIUM`. Il percorso del backup è facoltativo e va tenuto fuori dalla directory pubblicata.

### Verifica su Safari e iPhone

1. Aprire la 3.6 in Safari e dalla schermata Home. Verificare che profilo, saldo, calendario, note e foto corrispondano al backup.
2. In una prova separata, creare un’attività 23:30–00:30. Verificare entrambe le date e completarla dalla seconda. In Statistiche controllare 30 minuti per ciascun giorno e una sola ricompensa. Correggere la durata e annullare il completamento.
3. Aprire la vetrina online, attivare la modalità aereo e riaprire l’app. Controllare calendario, note e illustrazioni dei tesori.
4. Verificare la tastiera nell’editor blu, l’inserimento di una foto e la riapertura di una nota modificata.
