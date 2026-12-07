# Grishaverse GDR

Skin e script del forum **Grishaverse GDR** (grishaverseprove.forumfree.it), un GDR play by forum ambientato nel
Grishaverse di Leigh Bardugo (*Tenebre e ossa*, *Sei di Corvi*, *Il re delle cicatrici*): si comincia con gli eventi
dell'inizio della trilogia, con personaggi originali, in tutto il mondo (Ravka, Kerch, Fjerda, Shu Han, Novyi Zem,
l'Isola Errante, il Mare Vero). Sistema di gioco: **One More Notch** (Blades in the Dark &times; Grishaverse, di Pamela
Punzalan), con due classi nuove: l'Evocatore del Sole e l'Evocatore d'Ombra.

Il motore (barra in alto, pannelli, il Fascicolo con piu' personaggi per account, "Chi scrive?", Tocca a te,
calendario delle giocate, schede, profilo, il Samovar) deriva da quello di Incantatio, Excelsior e Oltre la Foschia;
identita' grafica, homepage, scheda e statistiche sono nuove.

## File

| File | Cosa contiene | Dove viene caricato |
|---|---|---|
| `gv-boot.js` | Avvio: dati salvati, tema Sole/Ombra, ingresso riservato (la Faglia che si apre davanti alla luce) | Riquadro "in cima", per primo |
| `gv.css` | Tutta la grafica del forum (Ombra e Sole), homepage compresa | Riquadro "in cima" |
| `gv.js` | Tutti gli script | Riquadro "in cima" |
| `forumfree/` | Il codice da incollare nei riquadri di ForumFree e in "Colori e stili" | — |

`forumfree/colori-e-stili.css` e' una base di emergenza: vale solo se i file di GitHub non arrivano e
nelle pagine di errore, dove ForumFree non carica i riquadri HTML.

## L'identita'

- **Ombra** (predefinito): nero caldo d'inchiostro, foglia d'oro e avorio, con una cornice sottile attorno allo
  schermo e polvere di stelle. **Sole** (giorno): avorio, inchiostro e oro brunito. Il pulsante con l'eclissi,
  in alto a destra, cambia tema.
- Le carte hanno gli **angoli intagliati**; i ritratti stanno in **cornici d'icona** con l'arco a chiglia delle
  chiese di legno, e gli Evocatori hanno l'aureola.
- Le foto sono in seppia dorata a riposo e prendono colore quando le guardi.
- La **Faglia d'Ombra** attraversa la homepage e la sua sezione: buio che si muove e uno skiff che passa.
- Caratteri: Playfair Display (titoli), Old Standard TT (racconto ed etichette), Crimson Pro (testo), Cutive Mono
  (date e timbri).
- Foto da Unsplash; eclissi, aureole, cornici e simboli degli ordini sono disegnati in codice.

## La homepage

Una chiesa di legno nella neve, di notte, con l'eclissi del Sole e dell'Ombra; l'**Almanacco** (data, stagione,
il santo del giorno, il cielo su Os Alta e su Ketterdam da Open-Meteo); la **Faglia** con l'ultima traversata;
gli **Evocatori** e i **tre ordini** con quanti personaggi indossano ogni colore; i dispacci, le ultime attivita',
chi e' a corte, lo staff e i nuovi volti. Nessun muro della fama.

Nel riquadro homepage, `data-gv-year` decide l'anno mostrato nell'almanacco (vuoto = nessun anno).

## Le schede

Una scheda e' il primo messaggio di una discussione in Schede approvate (o in revisione), con righe
`Campo: valore`. Campi letti: Nome, Ritratto, Volto, Citazione, Soprannome, Classe, Ordine, Nazione, Fazione,
Occupazione, Background, Vizio, Et&agrave;, Residenza, le dodici azioni (Cacciare, Studiare, Osservare,
Armeggiare, Destreggiarsi, Sgattaiolare, Combattere, Distruggere, Sintonizzarsi, Comandare, Frequentare,
Persuadere, da 0 a 4; si accettano anche i nomi inglesi), Stress, Traumi, Monete, Riserva, Abilit&agrave; speciali,
Amplificatore, Interpretato da, Moodboard. Parti del racconto (in grassetto): Aspetto, Carattere, Storia, Poteri,
Legami, Moodboard.

L'ordine (e il suo colore) si ricava dalla classe se manca il campo Ordine. Ogni account puo' avere fino a
**6 personaggi** (`pgLimit` in `WG_CONFIG`). Gli ordini stanno in `gv.js` (blocco `VILL`), le classi in
`GV_CLASSES`, le azioni in `AZIONI`, le sezioni in `WG_CONFIG.sections`.

## Aggiornare

I file arrivano al forum tramite jsDelivr con il codice di un commit fisso (per esempio `@1a2b3c...`).
Una modifica qui diventa visibile sul forum solo quando si scrive il codice del nuovo commit nel riquadro
"in cima" di ForumFree (tre volte, piu' una per gv-boot.js).

## Regole

- Solo codice: niente immagini o file pesanti in questo progetto.
- Niente password, chiavi o dati privati: il progetto e' pubblico.
- Le pubblicita' e i crediti di ForumFree non vengono toccati.
- Niente stemmi o loghi ufficiali: i simboli degli ordini e l'eclissi sono disegni originali.
- Nessun testo dei libri o del manuale copiato: tutto e' scritto con parole nostre.
- Foto da Unsplash (licenza Unsplash).

Codice di Skylark. Tutti i diritti riservati.
