# Portfolio Marco Caporaletti — marcocaporaletti.it

Sito statico (HTML, CSS, JavaScript), in italiano e in inglese, pronto per Vercel.

## Cosa c'è

- `index.html` e `en/index.html`: home in italiano e in inglese
- `progetti/` e `en/progetti/`: CircoRaee, Spellbound, Kodawari
- `privacy.html`, `cookie.html` (e le versioni in `en/`), `404.html`
- `assets/`: CSS dei font, JavaScript, font ospitati sul sito, immagini, icone
- `vercel.json`: indirizzi puliti (senza .html) e intestazioni di sicurezza
- `sitemap.xml`, `robots.txt`, `site.webmanifest`

## Sicurezza e privacy

- Nessun tracciamento, nessuna statistica, nessun cookie: non serve il banner.
- Font e immagini sono sul sito stesso: nessuna chiamata a Google o ad altri.
- Il sito esegue solo il proprio script (`assets/js/main.js`).
- Le intestazioni in `vercel.json` bloccano script esterni, l'inserimento del sito in altre pagine (clickjacking) e l'accesso a camera, microfono e posizione. Forzano anche HTTPS.
- Il modulo ha i campi obbligatori, la casella per il consenso alla privacy e un campo nascosto anti-spam.

## Il modulo "Richiesta progetto"

Finché non lo colleghi a Formspree, il pulsante apre l'app di posta di chi scrive, già compilata.
Per ricevere le richieste direttamente:

1. Crea un account gratuito su formspree.io con marco@marcocaporaletti.it e crea un nuovo form.
2. Copia il codice che Formspree ti dà (es. `xyzabcd`, nell'indirizzo `https://formspree.io/f/xyzabcd`).
3. In `index.html` e in `en/index.html` sostituisci `FORMSPREE_ID` con quel codice (c'è una volta per file).

## Cose da completare

- Progetti 04 e 05, sezione Extra e foto: nascosti finché non sono pronti.
- Strumenti usati: le righe "Strumenti" sono nascoste finché non le compili.
- LinkedIn e Behance: nel footer c'è solo Instagram.
