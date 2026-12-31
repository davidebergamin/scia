# Attivare "Accedi con Google" (circa 10 minuti, gratis)
Finché non lo fai il gioco funziona lo stesso: il pulsante Google resta nascosto. I nomi dei menu possono cambiare leggermente.

## 1. Crea il progetto
1. Apri https://console.cloud.google.com ed entra con il tuo account Google. Se te lo chiede, accetta i termini. Non serve inserire una carta.
2. In alto a sinistra clicca il selettore dei progetti, poi **Nuovo progetto**.
3. Nome: `Scia`. Clicca **Crea**, poi seleziona il progetto appena creato.

## 2. Prepara la schermata di accesso
1. Nella barra di ricerca in alto scrivi `Google Auth Platform` e aprila.
2. Clicca **Inizia**.
3. **Informazioni sull'app**: nome `Scia`, la tua e-mail come assistenza. **Avanti**.
4. **Pubblico**: scegli **Esterno**. **Avanti**.
5. **Dati di contatto**: la tua e-mail. **Avanti**, accetta le norme, **Crea**.
6. Non aggiungere ambiti (scope) e non caricare un logo: al gioco non servono e il logo può richiedere una verifica.

## 3. Crea l'ID client
1. Nel menu a sinistra apri **Client**, poi **Crea client**.
2. Tipo di applicazione: **Applicazione web**. Nome: `Scia web`.
3. In **Origini JavaScript autorizzate** clicca **Aggiungi URI** e incolla esattamente, senza barra finale:
   `https://scia.davidebergamin.workers.dev`
4. Lascia vuoto **URI di reindirizzamento autorizzati**.
5. Clicca **Crea** e copia l'**ID client**: finisce con `.apps.googleusercontent.com`.
   L'ID client è pubblico. Il **client secret** non serve: non copiarlo e non mandarlo a nessuno.

## 4. Apri l'accesso a tutti
Nel menu **Pubblico**, se lo stato è "Test", clicca **Pubblica app** e conferma. In "Test" possono entrare solo gli utenti che aggiungi a mano.

## 5. Collega l'ID al gioco
1. Apri https://dash.cloudflare.com, poi **Workers e Pages** (Workers & Pages) e clicca **scia**.
2. **Impostazioni** (Settings), sezione **Variabili e segreti** (Variables and Secrets), **Aggiungi** (Add).
3. Tipo **Testo** (Text), nome `GOOGLE_CLIENT_ID`, valore l'ID copiato. Clicca **Distribuisci** (Deploy).

In alternativa manda l'ID client a Claude: va inserito anche nella configurazione del progetto, altrimenti una pubblicazione successiva può cancellare la variabile.

## 6. Prova
Aspetta qualche minuto (a volte Google ci mette di più), ricarica il gioco e apri il profilo: compare il pulsante Google.
- "origin_mismatch" o "origin is not allowed": l'indirizzo al punto 3.3 non è identico a quello del gioco.
- Il pulsante non compare: controlla il nome della variabile, tutto maiuscolo.
- Se un giorno usi un dominio tuo, aggiungi anche quello fra le origini.
